import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Download, ExternalLink } from 'lucide-react';

interface AudioSourceSetupProps {
  onClose: () => void;
}

export function AudioSourceSetup({ onClose }: AudioSourceSetupProps) {
  const [hasMicrophone, setHasMicrophone] = useState(false);
  const [hasBlackHole, setHasBlackHole] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    checkAudioDevices();
  }, []);

  const checkAudioDevices = async () => {
    try {
      // Check for microphone
      const devices = await navigator.mediaDevices.enumerateDevices();
      const microphones = devices.filter(d => d.kind === 'audioinput');
      setHasMicrophone(microphones.length > 0);

      // Check for BlackHole (will show as an audio input device)
      const hasBlackHoleDevice = devices.some(d =>
        d.label.toLowerCase().includes('blackhole')
      );
      setHasBlackHole(hasBlackHoleDevice);
    } catch (error) {
      console.error('Error checking audio devices:', error);
    } finally {
      setChecking(false);
    }
  };

  const platform = navigator.userAgent.includes('Mac') ? 'mac' :
                   navigator.userAgent.includes('Win') ? 'windows' : 'linux';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">Audio Setup for Meeting Recording</h2>

          {/* Current Status */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-3">Current Status</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {hasMicrophone ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                )}
                <span>Microphone: {hasMicrophone ? 'Detected' : 'Not detected'}</span>
              </div>
              <div className="flex items-center gap-2">
                {hasBlackHole ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                )}
                <span>Virtual Audio Device: {hasBlackHole ? 'BlackHole detected' : 'Not installed'}</span>
              </div>
            </div>
          </div>

          {/* What You Can Do Now */}
          <div className="mb-6">
            <h3 className="font-semibold mb-3">✅ What Works Now</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>Record your voice via microphone</li>
              <li>Transcribe and enhance microphone recordings</li>
              {hasBlackHole && <li>Capture meeting audio with BlackHole setup</li>}
            </ul>
          </div>

          {/* Setup Required for Full Features */}
          {!hasBlackHole && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-blue-600" />
                Setup Required for Meeting Recording
              </h3>

              {platform === 'mac' && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-700">
                    To record live virtual meetings (Zoom, Teams, etc.) and capture both your voice
                    and other participants, you need to install BlackHole - a free virtual audio device.
                  </p>

                  <div className="bg-white p-4 rounded border">
                    <h4 className="font-semibold mb-2">Step 1: Install BlackHole</h4>
                    <div className="space-y-2 text-sm">
                      <p>Option A - Using Homebrew (recommended):</p>
                      <code className="block bg-gray-900 text-green-400 p-2 rounded">
                        brew install blackhole-2ch
                      </code>

                      <p className="mt-2">Option B - Manual download:</p>
                      <a
                        href="https://github.com/ExistentialAudio/BlackHole/releases"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-blue-600 hover:underline"
                      >
                        Download from GitHub <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded border">
                    <h4 className="font-semibold mb-2">Step 2: Configure Multi-Output Device</h4>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                      <li>Open <strong>Audio MIDI Setup</strong> (in Applications/Utilities)</li>
                      <li>Click the <strong>+</strong> button → <strong>Create Multi-Output Device</strong></li>
                      <li>Check both <strong>BlackHole 2ch</strong> and your <strong>speakers/headphones</strong></li>
                      <li>Right-click the Multi-Output Device → <strong>Use This Device For Sound Output</strong></li>
                    </ol>
                  </div>

                  <div className="bg-white p-4 rounded border">
                    <h4 className="font-semibold mb-2">Step 3: Set Up Meeting Apps</h4>
                    <p className="text-sm text-gray-700 mb-2">
                      In your meeting app (Zoom, Teams, etc.):
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                      <li>Set <strong>Speaker</strong> to: Multi-Output Device</li>
                      <li>Set <strong>Microphone</strong> to: Your regular microphone</li>
                    </ul>
                  </div>
                </div>
              )}

              {platform === 'windows' && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-700">
                    To record virtual meetings on Windows, install VB-Audio Virtual Cable.
                  </p>
                  <a
                    href="https://vb-audio.com/Cable/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-blue-600 hover:underline"
                  >
                    Download VB-Audio Virtual Cable <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              )}

              {platform === 'linux' && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-700">
                    On Linux, you can use PulseAudio or PipeWire for audio routing.
                  </p>
                  <code className="block bg-gray-900 text-green-400 p-2 rounded text-sm">
                    pactl load-module module-loopback
                  </code>
                </div>
              )}
            </div>
          )}

          {/* For Recorded Meeting Playback */}
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <h3 className="font-semibold mb-2">📹 For Recorded Meeting Playback</h3>
            <p className="text-sm text-gray-700">
              {hasBlackHole
                ? "With BlackHole installed, you can also capture audio from recorded meetings playing on your computer."
                : "Once you install BlackHole, you'll be able to capture audio from recorded meetings playing on your computer."
              }
            </p>
          </div>

          {/* Alternative: Use Meeting App Recording */}
          <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <h3 className="font-semibold mb-2">💡 Alternative: Use Built-in Meeting Recording</h3>
            <p className="text-sm text-gray-700 mb-2">
              Most meeting apps (Zoom, Teams, Google Meet) have built-in recording:
            </p>
            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
              <li>Use your meeting app's record feature</li>
              <li>Download the recording file after the meeting</li>
              <li>Drag the file into this app to transcribe and enhance</li>
            </ol>
            <p className="text-sm text-gray-600 mt-2">
              This is often the simplest option and doesn't require any audio device setup!
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => {
                checkAudioDevices();
              }}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Re-check Devices
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
