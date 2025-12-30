import { app } from 'electron';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { spawn } from 'child_process';

export class AudioService {
  private recordingPath: string | null = null;
  private isRecording: boolean = false;

  constructor() {
    this.ensureTempDirectory();
  }

  private ensureTempDirectory(): void {
    const tempDir = path.join(app.getPath('userData'), 'temp', 'audio');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
  }

  startRecording(): { success: boolean; path?: string; error?: string } {
    if (this.isRecording) {
      return { success: false, error: 'Already recording' };
    }

    try {
      const filename = `recording_${uuidv4()}.wav`;
      this.recordingPath = path.join(
        app.getPath('userData'),
        'temp',
        'audio',
        filename
      );

      // Create a placeholder file (in production, this would be an actual audio stream)
      fs.writeFileSync(this.recordingPath, '');

      this.isRecording = true;
      console.log('[AudioService] Started recording:', this.recordingPath);

      return { success: true, path: this.recordingPath };
    } catch (error) {
      console.error('[AudioService] Failed to start recording:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  stopRecording(): { success: boolean; path?: string; error?: string } {
    if (!this.isRecording || !this.recordingPath) {
      return { success: false, error: 'Not recording' };
    }

    try {
      // In production, this would finalize the audio file
      // For now, we'll write dummy audio data
      const dummyWavHeader = Buffer.from([
        0x52, 0x49, 0x46, 0x46, // "RIFF"
        0x24, 0x00, 0x00, 0x00, // File size - 8
        0x57, 0x41, 0x56, 0x45, // "WAVE"
      ]);

      fs.writeFileSync(this.recordingPath, dummyWavHeader);

      const finalPath = this.recordingPath;
      this.isRecording = false;
      this.recordingPath = null;

      console.log('[AudioService] Stopped recording:', finalPath);
      return { success: true, path: finalPath };
    } catch (error) {
      console.error('[AudioService] Failed to stop recording:', error);
      this.isRecording = false;
      this.recordingPath = null;
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }

  saveAudioFromBase64(audioBase64: string, mimeType: string): { success: boolean; path?: string; error?: string } {
    try {
      const extension = mimeType.includes('wav') ? 'wav' : 'webm';
      const filename = `recording_${uuidv4()}.${extension}`;
      const filePath = path.join(
        app.getPath('userData'),
        'temp',
        'audio',
        filename
      );

      // Convert base64 to buffer and save
      const buffer = Buffer.from(audioBase64, 'base64');
      fs.writeFileSync(filePath, buffer);

      console.log('[AudioService] Saved audio file:', filePath, 'Size:', buffer.length);

      return { success: true, path: filePath };
    } catch (error) {
      console.error('[AudioService] Failed to save audio:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async convertToWav(inputPath: string): Promise<{ success: boolean; path?: string; error?: string }> {
    return new Promise((resolve) => {
      try {
        // Check if file is already WAV
        if (inputPath.endsWith('.wav')) {
          resolve({ success: true, path: inputPath });
          return;
        }

        // Generate output WAV path
        const outputPath = inputPath.replace(/\.[^.]+$/, '.wav');

        console.log('[AudioService] Converting audio to WAV');
        console.log('[AudioService] Input:', inputPath);
        console.log('[AudioService] Output:', outputPath);

        // Use ffmpeg to convert to WAV
        // -i: input file
        // -ar 16000: sample rate 16kHz (good for speech recognition)
        // -ac 1: mono audio
        // -c:a pcm_s16le: PCM signed 16-bit little-endian (standard WAV format)
        const ffmpeg = spawn('/opt/homebrew/bin/ffmpeg', [
          '-i', inputPath,
          '-ar', '16000',
          '-ac', '1',
          '-c:a', 'pcm_s16le',
          '-y', // Overwrite output file if it exists
          outputPath
        ]);

        let errorOutput = '';

        ffmpeg.stderr.on('data', (data) => {
          errorOutput += data.toString();
        });

        ffmpeg.on('close', (code) => {
          if (code === 0 && fs.existsSync(outputPath)) {
            console.log('[AudioService] Conversion successful:', outputPath);

            // Delete the original WebM file to save space
            try {
              fs.unlinkSync(inputPath);
              console.log('[AudioService] Deleted original file:', inputPath);
            } catch (err) {
              console.warn('[AudioService] Could not delete original file:', err);
            }

            resolve({ success: true, path: outputPath });
          } else {
            console.error('[AudioService] Conversion failed:', errorOutput);
            resolve({
              success: false,
              error: `ffmpeg failed: ${errorOutput}`
            });
          }
        });

        ffmpeg.on('error', (err) => {
          console.error('[AudioService] ffmpeg spawn error:', err);
          resolve({
            success: false,
            error: `Failed to start ffmpeg: ${err.message}`
          });
        });
      } catch (error) {
        console.error('[AudioService] Conversion error:', error);
        resolve({
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });
  }

  deleteAudioFile(filePath: string): { success: boolean; error?: string } {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log('[AudioService] Deleted audio file:', filePath);
        return { success: true };
      } else {
        console.warn('[AudioService] Audio file not found:', filePath);
        return { success: false, error: 'File not found' };
      }
    } catch (error) {
      console.error('[AudioService] Failed to delete audio file:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  cleanupOldRecordings(maxAgeMs: number = 24 * 60 * 60 * 1000): void {
    try {
      const audioDir = path.join(app.getPath('userData'), 'temp', 'audio');
      if (!fs.existsSync(audioDir)) return;

      const files = fs.readdirSync(audioDir);
      const now = Date.now();

      for (const file of files) {
        const filePath = path.join(audioDir, file);
        const stats = fs.statSync(filePath);

        if (now - stats.mtimeMs > maxAgeMs) {
          fs.unlinkSync(filePath);
          console.log('[AudioService] Cleaned up old recording:', file);
        }
      }
    } catch (error) {
      console.error('[AudioService] Cleanup failed:', error);
    }
  }
}
