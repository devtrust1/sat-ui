import React, { useState } from 'react';
import { Edit2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ToggleButton } from './ToggleButton';
import { AIPromptEditor } from './AIPromptEditor';
import { useAdminSettingsStore } from '../store/adminSettingsStore';
import { adminApi } from '../api/adminApi';
import { toast } from 'sonner';
import { ToggleGroup } from '@/components/ui/ToggleGroup';

/**
 * AI Settings section component
 * Handles tone selectors and subject toggles with API integration
 */
export function AISettingsSection() {
  const t = useTranslations();
  const {
    toneSelectors,
    subjects,
    aiSystemPrompt,
    toggleTone,
    toggleSubject,
    updateAISystemPrompt,
  } = useAdminSettingsStore();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSavePrompts = async (prompts: string[]) => {
    setIsSaving(true);
    try {
      await adminApi.updateAIPrompts(prompts);
      updateAISystemPrompt(prompts);
      toast.success(t('admin.promptsUpdated'));
    } catch (error) {
      console.error('Failed to update AI prompts:', error);
      toast.error(t('admin.failedToUpdatePrompts'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleToneToggle = async (tone: keyof typeof toneSelectors) => {
    const newToneSelectors = {
      ...toneSelectors,
      [tone]: !toneSelectors[tone],
    };

    try {
      await adminApi.updateToneSelectors(newToneSelectors);
      toggleTone(tone);
      toast.success(t('admin.toneUpdated'));
    } catch (error) {
      console.error('Failed to update tone selector:', error);
      toast.error(t('admin.failedToUpdateTone'));
    }
  };

  const handleSubjectToggle = async (subject: keyof typeof subjects, value: boolean) => {
    const newSubjects = {
      ...subjects,
      [subject]: value,
    };

    try {
      await adminApi.updateSubjects(newSubjects);
      toggleSubject(subject, value);
      toast.success(t('admin.subjectUpdated'));
    } catch (error) {
      console.error('Failed to update subject:', error);
      toast.error(t('admin.failedToUpdateSubject'));
    }
  };

  return (
    <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
      <h2 className="text-card-foreground mb-6 text-[length:--font-size-heading] font-semibold">
        {t('admin.aiSettings')}
      </h2>

      {/* AI System Prompt */}
      <div className="mb-6">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-y-2">
          <label className="text-foreground text-sm font-medium">{t('admin.aiSystemPrompt')}</label>
          <button
            onClick={() => setIsEditorOpen(true)}
            className="text-muted-foreground hover:bg-muted hover:text-foreground focus:ring-primary rounded-lg p-2 transition-all focus:ring-2 focus:outline-none"
            aria-label="Edit AI System Prompt"
            disabled={isSaving}
          >
            <Edit2 className="size-4" />
          </button>
        </div>
        <div className="bg-muted/30 space-y-2 rounded-lg p-4">
          {aiSystemPrompt.length === 0 ? (
            <p className="text-muted-foreground text-sm italic">{t('admin.noPromptsConfigured')}</p>
          ) : (
            aiSystemPrompt.map((prompt, index) => (
              <div key={index} className="flex flex-wrap items-start gap-2">
                <span className="text-muted-foreground mt-1">•</span>
                <p className="text-muted-foreground text-sm">{prompt}</p>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-wrap justify-between space-y-6">
        {/* Tone Selector */}
        <div>
          {' '}
          <label className="text-foreground mb-2 block text-sm font-medium capitalize">
            {t(`admin.toneSelector`)}
          </label>
          <ToggleGroup>
            <ToggleButton
              label={t('admin.friendly')}
              isActive={toneSelectors.friendly}
              onToggle={() => handleToneToggle('friendly')}
            />
            <ToggleButton
              label={t('admin.academic')}
              isActive={toneSelectors.academic}
              onToggle={() => handleToneToggle('academic')}
            />
            <ToggleButton
              label={t('admin.neutral')}
              isActive={toneSelectors.neutral}
              onToggle={() => handleToneToggle('neutral')}
            />
            <ToggleButton
              label={t('admin.motivational')}
              isActive={toneSelectors.motivational}
              onToggle={() => handleToneToggle('motivational')}
            />
          </ToggleGroup>
        </div>

        {/* Subjects */}
        {(Object.keys(subjects) as Array<keyof typeof subjects>).map((subject) => (
          <div key={subject}>
            <label className="text-foreground mb-2 block text-sm font-medium capitalize">
              {t(`admin.${subject}`)}
            </label>
            <ToggleGroup>
              <ToggleButton
                label={t('admin.on')}
                isActive={subjects[subject]}
                onToggle={() => handleSubjectToggle(subject, true)}
              />
              <ToggleButton
                label={t('admin.off')}
                isActive={!subjects[subject]}
                onToggle={() => handleSubjectToggle(subject, false)}
              />
            </ToggleGroup>
          </div>
        ))}
      </div>

      {/* AI Prompt Editor Modal */}
      <AIPromptEditor
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        prompts={aiSystemPrompt}
        onSave={handleSavePrompts}
      />
    </div>
  );
}
