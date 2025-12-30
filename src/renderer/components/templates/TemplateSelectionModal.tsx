import React, { useState } from 'react';
import { TEMPLATES, Template } from '../../../main/templates/templateDefinitions';
import { X, Check } from 'lucide-react';

interface TemplateSelectionModalProps {
  isOpen: boolean;
  onSelect: (templateId: string) => void;
  onClose: () => void;
}

export const TemplateSelectionModal: React.FC<TemplateSelectionModalProps> = ({
  isOpen,
  onSelect,
  onClose
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('blank');
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSelect = () => {
    onSelect(selectedTemplate);
  };

  const categories = {
    general: TEMPLATES.filter(t => t.category === 'general'),
    agile: TEMPLATES.filter(t => t.category === 'agile'),
    product: TEMPLATES.filter(t => t.category === 'product'),
    research: TEMPLATES.filter(t => t.category === 'research')
  };

  const categoryLabels = {
    general: 'General',
    agile: 'Agile & Development',
    product: 'Product Management',
    research: 'Research & Discovery'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-gray-200 rounded-lg shadow-2xl max-w-4xl w-full mx-4 max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">Choose a Template</h2>
            <p className="text-sm text-gray-600 mt-1">
              Select a template to structure your note (recording is already in progress)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Template Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {Object.entries(categories).map(([categoryKey, templates]) => (
            <div key={categoryKey} className="mb-8 last:mb-0">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                {categoryLabels[categoryKey as keyof typeof categoryLabels]}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {templates.map((template) => {
                  const isSelected = selectedTemplate === template.id;
                  const isHovered = hoveredTemplate === template.id;

                  return (
                    <button
                      key={template.id}
                      onClick={() => setSelectedTemplate(template.id)}
                      onMouseEnter={() => setHoveredTemplate(template.id)}
                      onMouseLeave={() => setHoveredTemplate(null)}
                      className={`
                        relative p-4 rounded-lg border-2 text-left transition-all
                        ${isSelected
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-gray-100'
                        }
                      `}
                    >
                      {/* Selection Indicator */}
                      {isSelected && (
                        <div className="absolute top-3 right-3">
                          <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      )}

                      {/* Template Header */}
                      <div className="flex items-start gap-3 mb-2">
                        <span className="text-3xl">{template.icon}</span>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 text-base mb-1">
                            {template.name}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {template.description}
                          </p>
                        </div>
                      </div>

                      {/* Preview Sections */}
                      {(isSelected || isHovered) && template.previewSections.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-xs text-gray-500 mb-2">Includes:</p>
                          <ul className="space-y-1">
                            {template.previewSections.map((section, idx) => (
                              <li key={idx} className="text-xs text-gray-600 flex items-start gap-2">
                                <span className="text-blue-500 mt-0.5">•</span>
                                <span>{section}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-600">
            Recording: <span className="text-green-600 font-medium">● In Progress</span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Skip
            </button>
            <button
              onClick={handleSelect}
              className="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-lg shadow-blue-500/20"
            >
              Use Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
