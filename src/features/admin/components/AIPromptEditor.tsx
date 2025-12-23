import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Save } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface AIPromptEditorProps {
  isOpen: boolean;
  onClose: () => void;
  prompts: string[];
  onSave: (prompts: string[]) => void;
}

/**
 * AI Prompt Editor Modal
 * Allows admin to add, edit, and delete AI system prompts
 */
export function AIPromptEditor({ isOpen, onClose, prompts, onSave }: AIPromptEditorProps) {
  const t = useTranslations();
  const [editablePrompts, setEditablePrompts] = useState<string[]>(prompts);
  const [newPrompt, setNewPrompt] = useState('');

  useEffect(() => {
    setEditablePrompts(prompts);
  }, [prompts]);

  const handleAddPrompt = () => {
    if (newPrompt.trim()) {
      setEditablePrompts([...editablePrompts, newPrompt.trim()]);
      setNewPrompt('');
    }
  };

  const handleUpdatePrompt = (index: number, value: string) => {
    const updated = [...editablePrompts];
    updated[index] = value;
    setEditablePrompts(updated);
  };

  const handleDeletePrompt = (index: number) => {
    setEditablePrompts(editablePrompts.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onSave(editablePrompts.filter((p) => p.trim()));
    onClose();
  };

  const handleCancel = () => {
    setEditablePrompts(prompts);
    setNewPrompt('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={handleCancel}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="border-border bg-card relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-xl border shadow-2xl">
          {/* Header */}
          <div className="border-border flex items-center justify-between border-b px-6 py-4">
            <h2 className="text-foreground text-xl font-semibold">{t('admin.editAIPrompts')}</h2>
            <button
              onClick={handleCancel}
              className="text-muted-foreground hover:bg-muted hover:text-foreground focus:ring-primary rounded-lg p-2 transition-colors focus:ring-2 focus:outline-none"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="overflow-y-auto p-6" style={{ maxHeight: 'calc(90vh - 140px)' }}>
            {/* Existing Prompts */}
            <div className="mb-6 space-y-3">
              <label className="text-foreground block text-sm font-medium">
                {t('admin.existingPrompts')}
              </label>
              {editablePrompts.length === 0 ? (
                <p className="text-muted-foreground text-sm italic">{t('admin.noPromptsYet')}</p>
              ) : (
                editablePrompts.map((prompt, index) => (
                  <div key={index} className="flex gap-2">
                    <textarea
                      value={prompt}
                      onChange={(e) => handleUpdatePrompt(index, e.target.value)}
                      className="border-input bg-background text-foreground focus:border-primary focus:ring-primary/20 flex-1 rounded-lg border px-4 py-3 text-sm transition-colors focus:ring-2 focus:outline-none"
                      rows={2}
                      placeholder={t('admin.enterPrompt')}
                    />
                    <button
                      onClick={() => handleDeletePrompt(index)}
                      className="text-destructive hover:bg-destructive/10 focus:ring-destructive rounded-lg p-3 transition-colors focus:ring-2 focus:outline-none"
                      aria-label="Delete prompt"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Add New Prompt */}
            <div className="space-y-3">
              <label className="text-foreground block text-sm font-medium">
                {t('admin.addNewPrompt')}
              </label>
              <div className="flex gap-2">
                <textarea
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) {
                      handleAddPrompt();
                    }
                  }}
                  className="border-input bg-background text-foreground focus:border-primary focus:ring-primary/20 flex-1 rounded-lg border px-4 py-3 text-sm transition-colors focus:ring-2 focus:outline-none"
                  rows={2}
                  placeholder={t('admin.enterNewPrompt')}
                />
                <button
                  onClick={handleAddPrompt}
                  disabled={!newPrompt.trim()}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-primary rounded-lg px-4 py-3 transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Add prompt"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
              <p className="text-muted-foreground text-xs">{t('admin.pressCtrlEnter')}</p>
            </div>
          </div>

          {/* Footer */}
          <div className="border-border flex items-center justify-end gap-3 border-t px-6 py-4">
            <button
              onClick={handleCancel}
              className="border-border bg-background text-foreground hover:bg-muted focus:ring-primary rounded-lg border px-6 py-2 text-sm font-medium transition-colors focus:ring-2 focus:outline-none"
            >
              {t('common.cancel')}
            </button>
            <button
              onClick={handleSave}
              className="bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-primary flex items-center gap-2 rounded-lg px-6 py-2 text-sm font-medium transition-colors focus:ring-2 focus:outline-none"
            >
              <Save className="h-4 w-4" />
              {t('common.save')}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
