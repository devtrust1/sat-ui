import React from 'react';
import { useTranslations } from 'next-intl';
import { Select } from '@/components/ui/select';
import { ToggleButton } from './ToggleButton';
import { useAdminSettingsStore } from '../store/adminSettingsStore';
import { adminApi } from '../api/adminApi';
import { toast } from 'sonner';
import { ToggleGroup } from '@/components/ui/ToggleGroup';

/**
 * Languages section component
 * Handles language toggles and speech engine settings with API integration
 */
export function LanguagesSection() {
  const t = useTranslations();
  const { languages, speechEngine, voiceEngine, toggleLanguage, setSpeechEngine, setVoiceEngine } =
    useAdminSettingsStore();

  // Speech Recognition (ASR) Engine Options
  const speechEngineOptions = [
    { value: '', label: 'Select Speech Engine (ASR)' },
    { value: 'whisper', label: 'Whisper' },
    { value: 'google', label: 'Google' },
    { value: 'azure', label: 'Azure' },
    { value: 'deepgram', label: 'Deepgram' },
    { value: 'assembly', label: 'Assembly' },
    { value: 'vosk', label: 'Vosk (on-device)' },
  ];

  // Text-to-Speech (TTS) Engine Options
  const voiceEngineOptions = [
    { value: '', label: 'Select Voice Engine (TTS)' },
    { value: 'azure', label: 'Azure Neural' },
    { value: 'elevenlabs', label: 'ElevenLabs' },
    { value: 'playht', label: 'PlayHT' },
    { value: 'polly', label: 'Amazon Polly' },
    { value: 'coqui', label: 'Coqui' },
  ];

  const handleLanguageToggle = async (language: keyof typeof languages) => {
    const newLanguages = {
      ...languages,
      [language]: !languages[language],
    };

    // Check if at least one language will remain enabled
    const enabledCount = Object.values(newLanguages).filter((v) => v === true).length;
    if (enabledCount === 0) {
      toast.error(t('admin.atLeastOneLanguageRequired'));
      return;
    }

    try {
      await adminApi.updateLanguages(newLanguages);
      toggleLanguage(language);
      toast.success(t('admin.languageUpdated'));
    } catch (error) {
      console.error('Failed to update language:', error);
      toast.error(t('admin.failedToUpdateLanguage'));
    }
  };

  const handleSpeechEngineChange = async (engine: string) => {
    try {
      await adminApi.updateSpeechEngines(engine, voiceEngine);
      setSpeechEngine(engine);
      toast.success(t('admin.speechEngineUpdated'));
    } catch (error) {
      console.error('Failed to update speech engine:', error);
      toast.error(t('admin.failedToUpdateSpeechEngine'));
    }
  };

  const handleVoiceEngineChange = async (engine: string) => {
    try {
      await adminApi.updateSpeechEngines(speechEngine, engine);
      setVoiceEngine(engine);
      toast.success(t('admin.voiceEngineUpdated'));
    } catch (error) {
      console.error('Failed to update voice engine:', error);
      toast.error(t('admin.failedToUpdateVoiceEngine'));
    }
  };

  return (
    <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
      <h2 className="text-card-foreground mb-6 text-[length:--font-size-heading] font-semibold">
        {t('admin.languages')}
      </h2>

      {/* Language Toggles */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(languages) as Array<keyof typeof languages>).map((language) => (
          <div key={language}>
            <label className="text-foreground mb-2 block text-sm font-medium">
              {t(`admin.${language}`)}
            </label>
            <ToggleGroup>
              <ToggleButton
                label={t('admin.enable')}
                isActive={languages[language]}
                onToggle={() => handleLanguageToggle(language)}
              />
              <ToggleButton
                label={t('admin.disable')}
                isActive={!languages[language]}
                onToggle={() => handleLanguageToggle(language)}
              />
            </ToggleGroup>
          </div>
        ))}
      </div>

      {/* Speech & Voice Engine Settings */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Speech Engine (ASR)"
          options={speechEngineOptions}
          value={speechEngine}
          onChange={(e) => handleSpeechEngineChange(e.target.value)}
        />
        <Select
          label="Voice Engine (TTS)"
          options={voiceEngineOptions}
          value={voiceEngine}
          onChange={(e) => handleVoiceEngineChange(e.target.value)}
        />
      </div>
    </div>
  );
}
