import React from 'react';
import { useTranslations } from 'next-intl';
import { ToggleButton } from './ToggleButton';
import { useAdminSettingsStore, RetentionDuration } from '../store/adminSettingsStore';
import { adminApi } from '../api/adminApi';
import { toast } from 'sonner';
import { ToggleGroup } from '@/components/ui/ToggleGroup';

/**
 * Privacy & Data Retention section component
 * Handles data retention and safety mode settings with API integration
 */
export function PrivacySection() {
  const t = useTranslations();
  const {
    dataRetention,
    retentionDuration,
    safetyMode,
    setDataRetention,
    setRetentionDuration,
    setSafetyMode,
  } = useAdminSettingsStore();

  const retentionOptions: Array<{ value: RetentionDuration; label: string }> = [
    { value: '7', label: t('admin.days7') },
    { value: '30', label: t('admin.days30') },
    { value: '90', label: t('admin.days90') },
    { value: 'never', label: t('admin.neverStore') },
  ];

  const handleDataRetentionToggle = async (enabled: boolean) => {
    try {
      await adminApi.updateDataRetention(enabled, retentionDuration);
      setDataRetention(enabled);
      toast.success(t('admin.dataRetentionUpdated'));
    } catch (error) {
      console.error('Failed to update data retention:', error);
      toast.error(t('admin.failedToUpdateDataRetention'));
    }
  };

  const handleRetentionDurationChange = async (duration: RetentionDuration) => {
    try {
      await adminApi.updateDataRetention(dataRetention, duration);
      setRetentionDuration(duration);
      toast.success(t('admin.retentionDurationUpdated'));
    } catch (error) {
      console.error('Failed to update retention duration:', error);
      toast.error(t('admin.failedToUpdateRetentionDuration'));
    }
  };

  const handleSafetyModeToggle = async (enabled: boolean) => {
    try {
      await adminApi.updateSafetyMode(enabled);
      setSafetyMode(enabled);
      toast.success(t('admin.safetyModeUpdated'));
    } catch (error) {
      console.error('Failed to update safety mode:', error);
      toast.error(t('admin.failedToUpdateSafetyMode'));
    }
  };

  return (
    <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
      <h2 className="text-card-foreground mb-6 text-[length:--font-size-heading] font-semibold">
        {t('admin.privacyDataRetention')}
      </h2>

      <div className="flex flex-wrap items-center justify-between">
        {/* Data Retention Toggle */}
        <div>
          <label className="text-foreground mb-2 block text-sm font-medium">
            {t('admin.dataRetention')}
          </label>
          <ToggleGroup>
            <ToggleButton
              label={t('admin.on')}
              isActive={dataRetention}
              onToggle={() => handleDataRetentionToggle(true)}
            />
            <ToggleButton
              label={t('admin.off')}
              isActive={!dataRetention}
              onToggle={() => handleDataRetentionToggle(false)}
            />
          </ToggleGroup>
        </div>

        {/* Retention Duration */}
        <div>
          <label className="text-foreground mb-2 block text-sm font-medium">
            {t('admin.retentionDuration')}
          </label>
          <ToggleGroup>
            {retentionOptions.map((option) => (
              <ToggleButton
                key={option.value}
                label={option.label}
                isActive={retentionDuration === option.value}
                onToggle={() => handleRetentionDurationChange(option.value)}
                disabled={!dataRetention}
              />
            ))}
          </ToggleGroup>
        </div>

        {/* Safety Mode Toggle */}
        <div>
          <label className="text-foreground mb-2 block text-sm font-medium">
            {t('admin.safetyMode')}
          </label>
          <ToggleGroup>
            <ToggleButton
              label={t('admin.enable')}
              isActive={safetyMode}
              onToggle={() => handleSafetyModeToggle(true)}
            />
            <ToggleButton
              label={t('admin.disable')}
              isActive={!safetyMode}
              onToggle={() => handleSafetyModeToggle(false)}
            />
          </ToggleGroup>
        </div>
      </div>
    </div>
  );
}
