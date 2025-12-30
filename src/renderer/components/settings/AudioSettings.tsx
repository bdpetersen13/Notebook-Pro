import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Mic, Volume2, AlertCircle, CheckCircle2, Download, ExternalLink } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';

export const AudioSettings: React.FC = () => {
  const { selectedWhisperModel, setSelectedWhisperModel } = useSettings();

  // Fetch available Whisper models
  const { data: availableWhisperModels = [], isLoading: loadingModels } = useQuery({
    queryKey: ['whisperModels'],
    queryFn: async () => {
      const result = await window.electronAPI.ai.listWhisperModels();
      return result.success ? result.models || [] : [];
    },
  });

  const whisperModelInfo = [
    {
      name: 'ggml-base.en.bin',
      size: '141MB',
      speed: '1x (baseline)',
      accuracy: '⭐⭐',
      errorRate: '10-15%',
      bestFor: 'Quick notes, clear audio'
    },
    {
      name: 'ggml-small.en.bin',
      size: '~500MB',
      speed: '2-3x slower',
      accuracy: '⭐⭐⭐⭐',
      errorRate: '3-8%',
      bestFor: 'Most users (recommended)'
    },
    {
      name: 'ggml-medium.en.bin',
      size: '~1.5GB',
      speed: '5-8x slower',
      accuracy: '⭐⭐⭐⭐⭐',
      errorRate: '1-5%',
      bestFor: 'Important meetings, technical content'
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Audio & Recording Settings</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Configure microphone, audio devices, and transcription models
        </p>
      </div>

      {/* Audio Device Setup */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          <h4 className="font-medium text-gray-900 dark:text-gray-100">Audio Device Detection</h4>
        </div>

        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">System Audio Capture Setup</p>
              <p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
                To record system audio (e.g., from Zoom, Google Meet), you'll need to install BlackHole, a free virtual audio device.
              </p>
              <div className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                <p className="font-medium">macOS Setup:</p>
                <ol className="list-decimal list-inside space-y-1 ml-2">
                  <li>Install BlackHole: <code className="bg-blue-100 dark:bg-blue-900 px-2 py-0.5 rounded text-xs">brew install blackhole-2ch</code></li>
                  <li>Restart audio: <code className="bg-blue-100 dark:bg-blue-900 px-2 py-0.5 rounded text-xs">sudo killall coreaudiod</code></li>
                  <li>Open <strong>Audio MIDI Setup</strong> → Create <strong>Multi-Output Device</strong></li>
                  <li>Check both <strong>BlackHole 2ch</strong> and your <strong>speakers/headphones</strong></li>
                  <li>Right-click Multi-Output Device → <strong>Use This Device For Sound Output</strong></li>
                </ol>
              </div>
              <a
                href="https://github.com/ExistentialAudio/BlackHole"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200 mt-3"
              >
                Learn more about BlackHole
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Whisper Model Selection */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Mic className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          <h4 className="font-medium text-gray-900 dark:text-gray-100">Whisper Transcription Model</h4>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          Choose which Whisper model to use for transcription. Larger models are more accurate but slower.
        </p>

        {/* Model Selection */}
        <div className="space-y-2">
          {loadingModels ? (
            <div className="text-sm text-gray-500 dark:text-gray-400">Loading available models...</div>
          ) : availableWhisperModels.length === 0 ? (
            <div className="bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100 mb-1">No Whisper models found</p>
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    Download Whisper models to <code className="bg-yellow-100 dark:bg-yellow-900 px-2 py-0.5 rounded text-xs">~/whisper-models/</code>
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {availableWhisperModels.map((model) => {
                const modelInfo = whisperModelInfo.find(m => m.name === model);
                const isSelected = selectedWhisperModel === model;
                const isRecommended = model === 'ggml-small.en.bin';

                return (
                  <button
                    key={model}
                    onClick={() => setSelectedWhisperModel(model)}
                    className={`
                      w-full p-4 rounded-lg border-2 text-left transition-all
                      ${isSelected
                        ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/30'
                        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      }
                    `}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <code className="text-sm font-medium text-gray-900 dark:text-gray-100">{model}</code>
                        {isRecommended && (
                          <span className="px-2 py-0.5 text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded">
                            Recommended
                          </span>
                        )}
                      </div>
                      {isSelected && <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
                    </div>

                    {modelInfo && (
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-600 dark:text-gray-400">
                        <div><span className="font-medium">Size:</span> {modelInfo.size}</div>
                        <div><span className="font-medium">Speed:</span> {modelInfo.speed}</div>
                        <div><span className="font-medium">Accuracy:</span> {modelInfo.accuracy}</div>
                        <div><span className="font-medium">Error Rate:</span> {modelInfo.errorRate}</div>
                        <div className="col-span-2"><span className="font-medium">Best for:</span> {modelInfo.bestFor}</div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Model Comparison Table */}
        <div className="mt-6">
          <h5 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3">Model Comparison</h5>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 px-3 font-medium text-gray-700 dark:text-gray-300">Model</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-700 dark:text-gray-300">Size</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-700 dark:text-gray-300">Speed</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-700 dark:text-gray-300">Accuracy</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-700 dark:text-gray-300">Best For</th>
                </tr>
              </thead>
              <tbody>
                {whisperModelInfo.map((model) => (
                  <tr key={model.name} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-2 px-3">
                      <code className="text-xs text-gray-900 dark:text-gray-100">{model.name.replace('ggml-', '').replace('.en.bin', '')}</code>
                    </td>
                    <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{model.size}</td>
                    <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{model.speed}</td>
                    <td className="py-2 px-3">{model.accuracy}</td>
                    <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{model.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recording Tips */}
      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <h5 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Pro Tips for Better Transcription</h5>
        <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
          <li className="flex items-start gap-2">
            <span className="text-blue-500 dark:text-blue-400 mt-1">•</span>
            <span>Use a quiet environment with minimal background noise</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 dark:text-blue-400 mt-1">•</span>
            <span>Speak clearly and at a moderate pace</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 dark:text-blue-400 mt-1">•</span>
            <span>Position your microphone 6-12 inches from your mouth</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 dark:text-blue-400 mt-1">•</span>
            <span>Avoid rustling papers or typing during recording</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
