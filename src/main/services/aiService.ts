import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';

export interface TranscriptionResult {
  success: boolean;
  transcript?: string;
  error?: string;
}

export interface EnhancementResult {
  success: boolean;
  enhancedContent?: string;
  error?: string;
}

export class AIService {
  private whisperPath: string | null = null;
  private ollamaPath: string | null = null;

  constructor() {
    this.detectAITools();
  }

  private detectAITools(): void {
    // Check for Whisper.cpp binary
    const possibleWhisperPaths = [
      '/opt/homebrew/bin/whisper-cli',
      '/usr/local/bin/whisper-cli',
      '/usr/local/bin/whisper',
      path.join(process.env.HOME || '', '.local', 'bin', 'whisper'),
      'whisper-cli', // In PATH
      'whisper', // In PATH
    ];

    for (const whisperPath of possibleWhisperPaths) {
      if (this.commandExists(whisperPath)) {
        this.whisperPath = whisperPath;
        break;
      }
    }

    // Check for Ollama
    const possibleOllamaPaths = [
      '/usr/local/bin/ollama',
      '/opt/homebrew/bin/ollama',
      'ollama', // In PATH
    ];

    for (const ollamaPath of possibleOllamaPaths) {
      if (this.commandExists(ollamaPath)) {
        this.ollamaPath = ollamaPath;
        break;
      }
    }

    console.log('[AIService] Whisper path:', this.whisperPath || 'Not found');
    console.log('[AIService] Ollama path:', this.ollamaPath || 'Not found');
  }

  private commandExists(command: string): boolean {
    try {
      if (fs.existsSync(command)) return true;
      // Try to execute with --version or --help
      return false; // Simplified for mock
    } catch {
      return false;
    }
  }

  async transcribeAudio(audioFilePath: string, modelName?: string): Promise<TranscriptionResult> {
    console.log('[AIService] Transcribing audio:', audioFilePath);
    console.log('[AIService] Requested model:', modelName || 'auto (default: small)');

    if (!this.whisperPath) {
      return {
        success: false,
        error: 'Whisper not found. Please install Whisper.cpp',
      };
    }

    // Model path in user's home directory
    const modelDir = path.join(os.homedir(), 'whisper-models');

    let modelPath: string | null = null;

    // If a specific model is requested, use it
    if (modelName) {
      const requestedPath = path.join(modelDir, modelName);
      if (fs.existsSync(requestedPath)) {
        modelPath = requestedPath;
        console.log('[AIService] Using requested Whisper model:', modelName);
      } else {
        return {
          success: false,
          error: `Requested model "${modelName}" not found in ${modelDir}`,
        };
      }
    } else {
      // Auto-select: prefer small, then medium, then base
      const modelPreference = [
        'ggml-small.en.bin',   // Default: Good balance
        'ggml-medium.en.bin',  // Fallback to medium if small not available
        'ggml-base.en.bin',    // Last resort
      ];

      for (const modelFile of modelPreference) {
        const candidatePath = path.join(modelDir, modelFile);
        if (fs.existsSync(candidatePath)) {
          modelPath = candidatePath;
          console.log('[AIService] Auto-selected Whisper model:', modelFile);
          break;
        }
      }
    }

    if (!modelPath) {
      return {
        success: false,
        error: `No Whisper model found in ${modelDir}. Please download at least one model.`,
      };
    }

    return new Promise((resolve) => {
      console.log('[AIService] Starting Whisper transcription');
      console.log('[AIService] Whisper path:', this.whisperPath);
      console.log('[AIService] Model path:', modelPath);
      console.log('[AIService] Audio file:', audioFilePath);

      // Whisper saves output to a .txt file with the same name as the audio file
      const outputTxtPath = `${audioFilePath}.txt`;

      const whisper = spawn(this.whisperPath!, [
        '-f', audioFilePath,
        '-m', modelPath,
        '--output-txt',
        '--no-prints',          // Don't print progress to stderr
        '--language', 'en',     // Force English language
        '--beam-size', '5',     // Use beam search for better accuracy (default is 5)
        '--best-of', '5',       // Consider top 5 candidates (improves accuracy)
        '--temperature', '0.0', // Use greedy decoding (more deterministic)
      ]);

      let errorOutput = '';

      whisper.stderr.on('data', (data) => {
        const error = data.toString();
        errorOutput += error;
        console.log('[AIService] Whisper stderr:', error);
      });

      whisper.on('close', (code) => {
        console.log('[AIService] Whisper process closed with code:', code);

        if (code === 0) {
          // Read the generated .txt file
          try {
            if (fs.existsSync(outputTxtPath)) {
              const transcript = fs.readFileSync(outputTxtPath, 'utf-8');

              // Clean up the transcript (remove timestamp markers, etc.)
              const cleanedTranscript = transcript
                .split('\n')
                .filter(line => line.trim().length > 0)
                .filter(line => !line.match(/^\[[\d:]+\s*->\s*[\d:]+\]/)) // Remove timestamp lines
                .join('\n')
                .trim();

              // Delete the temporary .txt file
              try {
                fs.unlinkSync(outputTxtPath);
                console.log('[AIService] Deleted temporary transcript file');
              } catch (unlinkErr) {
                console.warn('[AIService] Could not delete temp file:', unlinkErr);
              }

              if (cleanedTranscript.length > 0) {
                console.log('[AIService] Transcription successful, length:', cleanedTranscript.length);
                console.log('[AIService] Transcript preview:', cleanedTranscript.substring(0, 100));
                resolve({ success: true, transcript: cleanedTranscript });
              } else {
                console.error('[AIService] Transcript file is empty');
                resolve({
                  success: false,
                  error: 'Whisper generated an empty transcript'
                });
              }
            } else {
              console.error('[AIService] Transcript file not found:', outputTxtPath);
              resolve({
                success: false,
                error: `Transcript file not found: ${outputTxtPath}`
              });
            }
          } catch (readErr) {
            console.error('[AIService] Failed to read transcript file:', readErr);
            resolve({
              success: false,
              error: `Failed to read transcript: ${readErr instanceof Error ? readErr.message : 'Unknown error'}`
            });
          }
        } else {
          const errorMsg = errorOutput || 'Whisper process failed';
          console.error('[AIService] Transcription failed:', errorMsg);
          resolve({
            success: false,
            error: `Whisper failed: ${errorMsg}`
          });
        }
      });

      whisper.on('error', (err) => {
        console.error('[AIService] Whisper spawn error:', err);
        resolve({
          success: false,
          error: `Failed to start Whisper: ${err.message}`
        });
      });
    });
  }

  async enhanceNoteWithAI(
    noteContent: string,
    transcript?: string,
    model?: string,
    templateStructure?: string
  ): Promise<EnhancementResult> {
    console.log('[AIService] Enhancing note with AI');

    if (!this.ollamaPath) {
      return {
        success: false,
        error: 'Ollama not found. Please install Ollama',
      };
    }

    const selectedModel = model || 'gemma3:12b-it-qat';

    return new Promise((resolve) => {
      const prompt = this.buildEnhancementPrompt(noteContent, transcript, templateStructure);
      console.log(`[AIService] Starting Ollama process with model: ${selectedModel}`);
      console.log('[AIService] Prompt preview (first 500 chars):', prompt.substring(0, 500));
      console.log('[AIService] Note content length:', noteContent?.length || 0);
      console.log('[AIService] Transcript length:', transcript?.length || 0);
      const startTime = Date.now();

      // Use stdin to pass the prompt instead of command-line argument
      // This avoids issues with special characters and long prompts
      const ollama = spawn(this.ollamaPath!, ['run', selectedModel]);

      let output = '';
      let errorOutput = '';

      // Write prompt to stdin
      ollama.stdin.write(prompt);
      ollama.stdin.end();

      ollama.stdout.on('data', (data) => {
        output += data.toString();
        console.log('[AIService] stdout chunk:', data.toString().substring(0, 100));
      });

      ollama.stderr.on('data', (data) => {
        errorOutput += data.toString();
        console.log('[AIService] stderr:', data.toString());
      });

      ollama.on('close', (code) => {
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`[AIService] Ollama completed in ${elapsed}s`);
        console.log(`[AIService] Exit code: ${code}`);
        console.log(`[AIService] Output length: ${output.length}`);
        console.log(`[AIService] Error output: ${errorOutput}`);

        if (code === 0 && output.trim().length > 0) {
          resolve({
            success: true,
            enhancedContent: output.trim()
          });
        } else {
          const errorMsg = errorOutput || 'No output received';
          if (errorMsg.includes('pull') || errorMsg.includes('not found')) {
            resolve({
              success: false,
              error: 'Model not found. Please run: ollama pull gemma3:12b-it-qat'
            });
          } else {
            resolve({
              success: false,
              error: `Ollama failed: ${errorMsg}`
            });
          }
        }
      });

      ollama.on('error', (err) => {
        console.error('[AIService] Spawn error:', err);
        resolve({
          success: false,
          error: `Failed to start Ollama: ${err.message}`
        });
      });
    });
  }

  private buildEnhancementPrompt(noteContent: string, transcript?: string, templateStructure?: string): string {
    let contentToEnhance = '';

    // Combine transcript and notes
    if (transcript && transcript.trim().length > 0) {
      contentToEnhance += transcript.trim();
      if (noteContent && noteContent.trim().length > 0) {
        contentToEnhance += '\n\n' + noteContent.trim();
      }
    } else if (noteContent && noteContent.trim().length > 0) {
      contentToEnhance = noteContent.trim();
    } else {
      // No content to enhance
      return 'No content provided.';
    }

    // Build prompt based on whether a template is provided
    let prompt = '';

    if (templateStructure && templateStructure.trim().length > 0) {
      // Use template-based prompt
      prompt = `You are a note enhancement assistant. Transform the following raw notes/transcript into a well-structured, professional document following the provided template structure.

Template Structure to Follow:
---
${templateStructure}
---

Content to enhance:
---
${contentToEnhance}
---

Instructions:
- Follow the EXACT structure and sections from the template above
- Fill in the template sections with information from the content
- Keep ALL original information from the content - don't remove or summarize anything
- If the content doesn't have information for a section, use placeholders like [To be added] or [Not discussed]
- Format action items as: - [ ] Task description
- Use bullet points (- ) for lists
- Bold important items: **deadline**, **decision**, **names**
- Preserve the template's headings, sections, and organizational structure
- Output ONLY the enhanced Markdown following the template, no explanations or meta-commentary

Enhanced notes:`;
    } else {
      // Use generic enhancement prompt (blank template)
      prompt = `You are a note enhancement assistant. Transform the following raw notes/transcript into a well-structured, professional Markdown document.

Content to enhance:
---
${contentToEnhance}
---

Instructions:
- Keep ALL original information - don't remove or summarize anything
- Organize into clear sections with ## headings
- Format action items as: - [ ] Task description
- Use bullet points (- ) for lists
- Bold important items: **deadline**, **decision**
- Improve clarity and readability while preserving the user's voice
- Output ONLY the enhanced Markdown, no explanations or meta-commentary

Enhanced notes:`;
    }

    return prompt;
  }

  isWhisperAvailable(): boolean {
    return this.whisperPath !== null;
  }

  isOllamaAvailable(): boolean {
    return this.ollamaPath !== null;
  }

  getStatus(): { whisper: boolean; ollama: boolean } {
    return {
      whisper: this.isWhisperAvailable(),
      ollama: this.isOllamaAvailable(),
    };
  }

  async getAvailableModels(): Promise<{ success: boolean; models?: string[]; error?: string }> {
    if (!this.ollamaPath) {
      return {
        success: false,
        error: 'Ollama not found',
      };
    }

    return new Promise((resolve) => {
      const ollama = spawn(this.ollamaPath!, ['list']);
      let output = '';
      let errorOutput = '';

      ollama.stdout.on('data', (data) => {
        output += data.toString();
      });

      ollama.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      ollama.on('close', (code) => {
        if (code === 0) {
          // Parse the output to extract model names
          const lines = output.split('\n').slice(1); // Skip header
          const models = lines
            .filter(line => line.trim().length > 0)
            .map(line => {
              const parts = line.trim().split(/\s+/);
              return parts[0]; // First column is the model name
            })
            .filter(name => name && name.length > 0);

          resolve({
            success: true,
            models,
          });
        } else {
          resolve({
            success: false,
            error: errorOutput || 'Failed to list models',
          });
        }
      });

      ollama.on('error', (err) => {
        resolve({
          success: false,
          error: err.message,
        });
      });
    });
  }

  getAvailableWhisperModels(): { success: boolean; models?: string[]; error?: string } {
    const modelDir = path.join(os.homedir(), 'whisper-models');

    if (!fs.existsSync(modelDir)) {
      return {
        success: false,
        error: 'Whisper models directory not found',
      };
    }

    try {
      const files = fs.readdirSync(modelDir);
      const models = files
        .filter(file => file.startsWith('ggml-') && file.endsWith('.bin'))
        .sort((a, b) => {
          // Sort by preference: small, medium, base, then others
          const order = ['small', 'medium', 'base'];
          const aIndex = order.findIndex(s => a.includes(s));
          const bIndex = order.findIndex(s => b.includes(s));
          if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
          if (aIndex !== -1) return -1;
          if (bIndex !== -1) return 1;
          return a.localeCompare(b);
        });

      return {
        success: true,
        models,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
