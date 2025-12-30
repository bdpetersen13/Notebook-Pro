export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private mixedDestination: MediaStreamAudioDestinationNode | null = null;

  async startRecording(): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('[AudioRecorder] Starting recording with microphone and system audio...');

      // Create audio context for mixing
      this.audioContext = new AudioContext();
      this.mixedDestination = this.audioContext.createMediaStreamDestination();

      // Get microphone stream
      let micStream: MediaStream | null = null;
      try {
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          }
        });
        console.log('[AudioRecorder] Microphone access granted');

        // Connect microphone to mixer
        const micSource = this.audioContext.createMediaStreamSource(micStream);
        micSource.connect(this.mixedDestination);
      } catch (micError) {
        console.warn('[AudioRecorder] Microphone access denied:', micError);
      }

      // Capture system audio using Electron's desktopCapturer API
      // This is more reliable for cross-platform system audio capture
      let systemStream: MediaStream | null = null;
      try {
        console.log('[AudioRecorder] Requesting system audio via desktopCapturer...');

        // Get available audio sources
        const sources = await window.electronAPI.audio.getAudioSources();
        console.log('[AudioRecorder] Available sources:', sources.length);

        if (sources.length > 0) {
          // Use the first available source (typically the entire screen)
          // In a production app, you'd want to let the user choose
          const sourceId = sources[0].id;
          console.log('[AudioRecorder] Using source:', sources[0].name, sourceId);

          // Request the stream with audio enabled
          systemStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              // @ts-ignore - Electron-specific constraints
              mandatory: {
                chromeMediaSource: 'desktop',
                chromeMediaSourceId: sourceId
              }
            },
            video: {
              // @ts-ignore - Electron-specific constraints
              mandatory: {
                chromeMediaSource: 'desktop',
                chromeMediaSourceId: sourceId
              }
            }
          } as any);

          console.log('[AudioRecorder] Desktop capture stream acquired');

          // Stop video track immediately (we only want audio)
          const videoTracks = systemStream.getVideoTracks();
          videoTracks.forEach(track => {
            track.stop();
            systemStream!.removeTrack(track);
          });

          // Check for audio tracks
          const audioTracks = systemStream.getAudioTracks();
          console.log('[AudioRecorder] System audio tracks:', audioTracks.length);

          if (audioTracks.length > 0) {
            console.log('[AudioRecorder] System audio track:', audioTracks[0].label);

            // Connect system audio to mixer
            const systemSource = this.audioContext.createMediaStreamSource(systemStream);
            systemSource.connect(this.mixedDestination);
            console.log('[AudioRecorder] System audio connected to mixer');
          } else {
            console.warn('[AudioRecorder] No system audio track available');
            systemStream.getTracks().forEach(track => track.stop());
            systemStream = null;
          }
        } else {
          console.warn('[AudioRecorder] No desktop capture sources available');
        }
      } catch (err) {
        console.warn('[AudioRecorder] System audio capture failed:', err);
        systemStream = null;
      }

      // Check if we have at least one audio source
      if (!micStream && !systemStream) {
        throw new Error('No audio sources available. Please grant microphone or screen recording permissions.');
      }

      // Log what we're recording
      if (micStream && systemStream) {
        console.log('[AudioRecorder] Recording with BOTH microphone and system audio');
      } else if (micStream) {
        console.log('[AudioRecorder] Recording with microphone ONLY');
      } else if (systemStream) {
        console.log('[AudioRecorder] Recording with system audio ONLY');
      }

      // Use the mixed stream for recording
      this.stream = this.mixedDestination.stream;

      // Store original streams for cleanup
      (this.stream as any)._originalStreams = [micStream, systemStream].filter(Boolean);

      // Create MediaRecorder with the mixed stream
      const mimeType = MediaRecorder.isTypeSupported('audio/wav')
        ? 'audio/wav'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : '';

      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType: mimeType || undefined,
      });

      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.start();
      console.log('[AudioRecorder] Recording started with mixed audio');

      return { success: true };
    } catch (error) {
      console.error('[AudioRecorder] Failed to start recording:', error);

      // Cleanup on error
      if (this.audioContext) {
        this.audioContext.close();
        this.audioContext = null;
      }

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to access audio'
      };
    }
  }

  async stopRecording(): Promise<{ success: boolean; audioBlob?: Blob; error?: string }> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder) {
        resolve({ success: false, error: 'Not recording' });
        return;
      }

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, {
          type: this.mediaRecorder?.mimeType || 'audio/webm'
        });

        // Stop all original streams (microphone and system audio)
        if (this.stream) {
          const originalStreams = (this.stream as any)._originalStreams || [];
          originalStreams.forEach((stream: MediaStream) => {
            if (stream) {
              stream.getTracks().forEach(track => {
                track.stop();
                console.log('[AudioRecorder] Stopped track:', track.kind, track.label);
              });
            }
          });

          // Stop mixed stream tracks
          this.stream.getTracks().forEach(track => track.stop());
          this.stream = null;
        }

        // Close audio context
        if (this.audioContext) {
          this.audioContext.close();
          this.audioContext = null;
        }

        this.mixedDestination = null;
        this.mediaRecorder = null;
        console.log('[AudioRecorder] Stopped recording, blob size:', audioBlob.size);

        resolve({ success: true, audioBlob });
      };

      this.mediaRecorder.stop();
    });
  }

  cancelRecording(): void {
    console.log('[AudioRecorder] Canceling recording...');

    // Stop all streams without saving
    if (this.stream) {
      const originalStreams = (this.stream as any)._originalStreams || [];
      originalStreams.forEach((stream: MediaStream) => {
        if (stream) {
          stream.getTracks().forEach(track => {
            track.stop();
            console.log('[AudioRecorder] Stopped track:', track.kind, track.label);
          });
        }
      });

      // Stop mixed stream tracks
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    // Close audio context
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    // Stop media recorder without saving
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.ondataavailable = null; // Prevent data collection
      this.mediaRecorder.onstop = null; // Prevent stop handler
      this.mediaRecorder.stop();
    }

    this.mixedDestination = null;
    this.mediaRecorder = null;
    this.audioChunks = [];
    console.log('[AudioRecorder] Recording canceled');
  }

  isRecording(): boolean {
    return this.mediaRecorder !== null && this.mediaRecorder.state === 'recording';
  }

  async convertBlobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        resolve(base64.split(',')[1]); // Remove data:audio/webm;base64, prefix
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}
