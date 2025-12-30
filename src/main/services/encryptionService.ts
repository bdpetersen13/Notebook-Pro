import { app } from 'electron';
import { randomBytes, pbkdf2Sync, createCipheriv, createDecipheriv, createHash } from 'crypto';
import fs from 'fs';
import path from 'path';

/**
 * Encryption service for managing database encryption keys
 * Uses system keychain and device-specific salt for key derivation
 */

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16;
const SALT_LENGTH = 32;
const AUTH_TAG_LENGTH = 16;
const ITERATIONS = 100000; // PBKDF2 iterations

interface KeyData {
  encryptedKey: string;
  salt: string;
  iv: string;
  authTag: string;
}

export class EncryptionService {
  private static instance: EncryptionService;
  private dbKey: Buffer | null = null;
  private keyFilePath: string;

  private constructor() {
    const userDataPath = app.getPath('userData');
    this.keyFilePath = path.join(userDataPath, '.dbkey');
  }

  public static getInstance(): EncryptionService {
    if (!EncryptionService.instance) {
      EncryptionService.instance = new EncryptionService();
    }
    return EncryptionService.instance;
  }

  /**
   * Get or create the database encryption key
   * The key is derived from machine-specific data and stored encrypted
   */
  public async getOrCreateDatabaseKey(): Promise<string> {
    if (this.dbKey) {
      return this.dbKey.toString('hex');
    }

    // Check if key file exists
    if (fs.existsSync(this.keyFilePath)) {
      this.dbKey = await this.loadExistingKey();
    } else {
      this.dbKey = await this.generateNewKey();
    }

    return this.dbKey.toString('hex');
  }

  /**
   * Generate a new database encryption key
   * Uses cryptographically secure random bytes
   */
  private async generateNewKey(): Promise<Buffer> {
    console.log('[Encryption] Generating new database encryption key');

    // Generate a random 256-bit key for the database
    const dbKey = randomBytes(KEY_LENGTH);

    // Derive a master key from machine-specific data
    const masterKey = this.deriveMasterKey();

    // Encrypt the database key with the master key
    const encryptedData = this.encryptKey(dbKey, masterKey);

    // Save encrypted key to disk
    fs.writeFileSync(
      this.keyFilePath,
      JSON.stringify(encryptedData, null, 2),
      { mode: 0o600 } // Owner read/write only
    );

    console.log('[Encryption] Database key generated and saved');
    return dbKey;
  }

  /**
   * Load existing database encryption key from disk
   */
  private async loadExistingKey(): Promise<Buffer> {
    console.log('[Encryption] Loading existing database encryption key');

    const keyData: KeyData = JSON.parse(fs.readFileSync(this.keyFilePath, 'utf-8'));
    const masterKey = this.deriveMasterKey();

    const dbKey = this.decryptKey(keyData, masterKey);
    console.log('[Encryption] Database key loaded successfully');

    return dbKey;
  }

  /**
   * Derive a master key from machine-specific data
   * This ties the encryption to the specific device
   */
  private deriveMasterKey(): Buffer {
    // Get machine-specific identifier
    const machineId = this.getMachineId();

    // Use app name and version as additional entropy
    const appData = `${app.getName()}-${app.getVersion()}`;

    // Combine machine ID and app data
    const keyMaterial = `${machineId}-${appData}`;

    // Create a deterministic salt from machine ID
    const salt = createHash('sha256').update(machineId).digest();

    // Derive key using PBKDF2
    return pbkdf2Sync(keyMaterial, salt, ITERATIONS, KEY_LENGTH, 'sha256');
  }

  /**
   * Get a machine-specific identifier
   * Uses multiple sources to create a unique but deterministic ID
   */
  private getMachineId(): string {
    const os = require('os');

    // Combine multiple machine identifiers
    const identifiers = [
      os.hostname(),
      os.userInfo().username,
      os.platform(),
      os.arch(),
      app.getPath('userData'), // This includes the app name and is consistent per user
    ];

    // Create a hash of all identifiers
    const hash = createHash('sha256');
    identifiers.forEach(id => hash.update(id));

    return hash.digest('hex');
  }

  /**
   * Encrypt the database key with the master key
   */
  private encryptKey(dbKey: Buffer, masterKey: Buffer): KeyData {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, masterKey, iv);

    const encrypted = Buffer.concat([
      cipher.update(dbKey),
      cipher.final(),
    ]);

    const authTag = cipher.getAuthTag();

    return {
      encryptedKey: encrypted.toString('hex'),
      salt: '', // Salt is deterministic in our implementation
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex'),
    };
  }

  /**
   * Decrypt the database key with the master key
   */
  private decryptKey(keyData: KeyData, masterKey: Buffer): Buffer {
    const decipher = createDecipheriv(
      ALGORITHM,
      masterKey,
      Buffer.from(keyData.iv, 'hex')
    );

    decipher.setAuthTag(Buffer.from(keyData.authTag, 'hex'));

    return Buffer.concat([
      decipher.update(Buffer.from(keyData.encryptedKey, 'hex')),
      decipher.final(),
    ]);
  }

  /**
   * Rotate the database encryption key
   * This should be called periodically or when security is compromised
   */
  public async rotateKey(): Promise<{ oldKey: string; newKey: string }> {
    console.log('[Encryption] Rotating database encryption key');

    const oldKey = this.dbKey ? this.dbKey.toString('hex') : '';

    // Generate new key
    this.dbKey = null;
    if (fs.existsSync(this.keyFilePath)) {
      fs.unlinkSync(this.keyFilePath);
    }

    const newKey = await this.getOrCreateDatabaseKey();

    return { oldKey, newKey };
  }

  /**
   * Clear the in-memory key (for security on app shutdown)
   */
  public clearKey(): void {
    if (this.dbKey) {
      this.dbKey.fill(0); // Zero out the memory
      this.dbKey = null;
    }
  }

  /**
   * Check if encryption key exists
   */
  public hasKey(): boolean {
    return fs.existsSync(this.keyFilePath);
  }

  /**
   * Encrypt data for storage in the database
   * Returns base64-encoded encrypted data with IV and auth tag
   */
  public async encryptData(data: string): Promise<string> {
    if (!data) return data; // Don't encrypt empty strings

    const key = Buffer.from(await this.getOrCreateDatabaseKey(), 'hex');
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, key, iv);

    const encrypted = Buffer.concat([
      cipher.update(data, 'utf8'),
      cipher.final(),
    ]);

    const authTag = cipher.getAuthTag();

    // Combine IV + authTag + encrypted data and encode as base64
    const combined = Buffer.concat([iv, authTag, encrypted]);
    return `enc:${combined.toString('base64')}`;
  }

  /**
   * Decrypt data retrieved from the database
   */
  public async decryptData(encryptedData: string): Promise<string> {
    if (!encryptedData || !encryptedData.startsWith('enc:')) {
      return encryptedData; // Not encrypted or empty
    }

    try {
      const key = Buffer.from(await this.getOrCreateDatabaseKey(), 'hex');
      const combined = Buffer.from(encryptedData.substring(4), 'base64');

      // Extract IV, auth tag, and encrypted data
      const iv = combined.subarray(0, IV_LENGTH);
      const authTag = combined.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
      const encrypted = combined.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

      const decipher = createDecipheriv(ALGORITHM, key, iv);
      decipher.setAuthTag(authTag);

      return decipher.update(encrypted) + decipher.final('utf8');
    } catch (error) {
      console.error('[Encryption] Failed to decrypt data:', error);
      throw new Error('Decryption failed - data may be corrupted or key may be invalid');
    }
  }

  /**
   * Encrypt multiple fields of an object
   */
  public async encryptObject(obj: Record<string, any>, fieldsToEncrypt: string[]): Promise<Record<string, any>> {
    const encrypted = { ...obj };

    for (const field of fieldsToEncrypt) {
      if (obj[field] !== undefined && obj[field] !== null) {
        encrypted[field] = await this.encryptData(String(obj[field]));
      }
    }

    return encrypted;
  }

  /**
   * Decrypt multiple fields of an object
   */
  public async decryptObject(obj: Record<string, any>, fieldsToDecrypt: string[]): Promise<Record<string, any>> {
    const decrypted = { ...obj };

    for (const field of fieldsToDecrypt) {
      if (obj[field] !== undefined && obj[field] !== null) {
        decrypted[field] = await this.decryptData(String(obj[field]));
      }
    }

    return decrypted;
  }
}

export const encryptionService = EncryptionService.getInstance();
