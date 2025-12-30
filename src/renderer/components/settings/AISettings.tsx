import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sparkles, CheckCircle2, AlertCircle, ExternalLink, Download } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';

export const AISettings: React.FC = () => {
  const { selectedOllamaModel, setSelectedOllamaModel } = useSettings();

  // Fetch available Ollama models
  const { data: availableModels = [], isLoading: loadingModels } = useQuery({
    queryKey: ['ollamaModels'],
    queryFn: async () => {
      const result = await window.electronAPI.ai.listModels();
      return result.success ? result.models || [] : [];
    },
  });

  const modelRecommendations = [
    {
      name: 'gemma3:12b-it-qat',
      size: '~7GB',
      speed: 'Fast',
      quality: 'High',
      description: 'Recommended for most users - excellent balance of speed and quality'
    },
    {
      name: 'llama3.2:latest',
      size: '~2GB',
      speed: 'Very Fast',
      quality: 'Good',
      description: 'Lightweight and fast, good for quick enhancements'
    },
    {
      name: 'qwen2.5:14b',
      size: '~9GB',
      speed: 'Medium',
      quality: 'Excellent',
      description: 'Best quality, slower processing time'
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">AI Model Settings</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Configure which Ollama models to use for AI-powered note enhancement
        </p>
      </div>

      {/* Ollama Status */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-gray-700" />
          <h4 className="font-medium text-gray-900 dark:text-gray-100">Ollama Connection</h4>
        </div>

        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">About Ollama</p>
              <p className="text-sm text-blue-800 mb-3">
                Ollama runs large language models locally on your machine for AI-powered note enhancement.
                All processing happens on your device - no data is sent to external servers.
              </p>
              <div className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                <p className="font-medium">Installation:</p>
                <ol className="list-decimal list-inside space-y-1 ml-2">
                  <li>Download and install Ollama from <a href="https://ollama.ai" target="_blank" rel="noopener noreferrer" className="underline font-medium">ollama.ai</a></li>
                  <li>Open Terminal and run: <code className="bg-blue-100 dark:bg-blue-900 px-2 py-0.5 rounded text-xs">ollama pull gemma3:12b-it-qat</code></li>
                  <li>Ollama will run automatically in the background</li>
                </ol>
              </div>
              <a
                href="https://ollama.ai/library"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200 mt-3"
              >
                Browse available models
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Model Selection */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900 dark:text-gray-100">Enhancement Model</h4>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          Select which Ollama model to use for enhancing your notes. Larger models provide better quality but require more processing time.
        </p>

        {loadingModels ? (
          <div className="text-sm text-gray-500">Loading available models...</div>
        ) : availableModels.length === 0 ? (
          <div className="bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100 mb-1">No Ollama models found</p>
                <p className="text-sm text-yellow-800 mb-2">
                  Install Ollama and download a model to enable AI-powered note enhancement.
                </p>
                <code className="text-xs bg-yellow-100 dark:bg-yellow-900 px-2 py-1 rounded block">
                  ollama pull gemma3:12b-it-qat
                </code>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {availableModels.map((model) => {
              const isSelected = selectedOllamaModel === model;
              const modelInfo = modelRecommendations.find(m => m.name === model);
              const isRecommended = model === 'gemma3:12b-it-qat';

              return (
                <button
                  key={model}
                  onClick={() => setSelectedOllamaModel(model)}
                  className={`
                    w-full p-4 rounded-lg border-2 text-left transition-all
                    ${isSelected
                      ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/30'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 hover:bg-gray-50'
                    }
                  `}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <code className="text-sm font-medium text-gray-900 dark:text-gray-100">{model}</code>
                      {isRecommended && (
                        <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded">
                          Recommended
                        </span>
                      )}
                    </div>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
                  </div>

                  {modelInfo && (
                    <>
                      <p className="text-sm text-gray-600 mb-2">{modelInfo.description}</p>
                      <div className="flex gap-4 text-xs text-gray-500">
                        <span><span className="font-medium">Size:</span> {modelInfo.size}</span>
                        <span><span className="font-medium">Speed:</span> {modelInfo.speed}</span>
                        <span><span className="font-medium">Quality:</span> {modelInfo.quality}</span>
                      </div>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Model Recommendations */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900 dark:text-gray-100">Recommended Models</h4>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 px-3 font-medium text-gray-700">Model</th>
                <th className="text-left py-2 px-3 font-medium text-gray-700">Size</th>
                <th className="text-left py-2 px-3 font-medium text-gray-700">Speed</th>
                <th className="text-left py-2 px-3 font-medium text-gray-700">Quality</th>
                <th className="text-left py-2 px-3 font-medium text-gray-700">Best For</th>
              </tr>
            </thead>
            <tbody>
              {modelRecommendations.map((model) => (
                <tr key={model.name} className="border-b border-gray-100">
                  <td className="py-2 px-3">
                    <code className="text-xs">{model.name}</code>
                  </td>
                  <td className="py-2 px-3 text-gray-600">{model.size}</td>
                  <td className="py-2 px-3 text-gray-600">{model.speed}</td>
                  <td className="py-2 px-3 text-gray-600">{model.quality}</td>
                  <td className="py-2 px-3 text-gray-600">{model.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <h5 className="text-sm font-medium text-gray-900 mb-2">How to install new models</h5>
          <p className="text-sm text-gray-600 mb-2">
            Open Terminal and run the following command to download a model:
          </p>
          <code className="text-xs bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded block text-gray-800 dark:text-gray-200">
            ollama pull &lt;model-name&gt;
          </code>
          <p className="text-xs text-gray-500 mt-2">
            Example: <code className="bg-gray-100 dark:bg-gray-700 px-1 py-0.5 rounded">ollama pull gemma3:12b-it-qat</code>
          </p>
        </div>
      </div>

      {/* Enhancement Behavior */}
      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <h5 className="text-sm font-medium text-gray-900 mb-2">How AI Enhancement Works</h5>
        <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            <span>Your recorded audio is transcribed using Whisper (offline)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            <span>The transcript is enhanced using your selected Ollama model (offline)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            <span>AI organizes content into sections, formats lists, and improves clarity</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            <span><strong>All processing happens locally</strong> - your notes never leave your device</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
