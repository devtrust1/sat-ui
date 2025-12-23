import apiClient, { APIResponse } from '@/config/api.config';
import {
  AdminSettings,
  ToneSelectors,
  SubjectSettings,
  LanguageSettings,
  RetentionDuration,
} from '../store/adminSettingsStore';

/**
 * Admin API Service - Production Implementation
 *
 * Design Philosophy: Single endpoint with partial updates (BEST PRACTICE)
 * Benefits:
 * - Better performance (fewer API calls)
 * - Atomic updates (all changes in one transaction)
 * - Simpler backend logic
 * - Easier to maintain and cache
 *
 * API Endpoints:
 * - GET    /api/admin/settings         - Get all settings
 * - PATCH  /api/admin/settings         - Update settings (partial)
 * - POST   /api/admin/settings/reset   - Reset to defaults
 * - GET    /api/admin/stats            - Get dashboard stats
 */

// Response types
export interface AdminSettingsResponse extends AdminSettings {
  id?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface AdminStatsResponse {
  totalSessions: number;
  averageSessionDuration: string;
  activeUsers: number;
  totalUsers?: number;
  newUsersThisWeek?: number;
}

class AdminApiService {
  private readonly baseUrl = '/admin/settings';

  /**
   * Get current admin settings
   * Automatically creates default settings if none exist
   */
  async getSettings(): Promise<AdminSettingsResponse> {
    const response = await apiClient.get<APIResponse<AdminSettingsResponse>>(this.baseUrl);
    return response.data.data!;
  }

  /**
   * Update admin settings (partial update)
   * ✅ BEST PRACTICE: Single endpoint for all updates
   *
   * This method accepts any subset of settings and only updates those fields.
   * The backend merges the updates with existing settings.
   *
   * @param settings - Partial settings to update
   * @returns Updated complete settings
   *
   * @example
   * // Update only AI prompts
   * await adminApi.updateSettings({ aiSystemPrompt: ['New prompt'] });
   *
   * // Update only languages
   * await adminApi.updateSettings({ languages: { englishUS: true, ... } });
   *
   * // Update multiple fields at once
   * await adminApi.updateSettings({
   *   safetyMode: false,
   *   dataRetention: true,
   *   retentionDuration: '90'
   * });
   */
  async updateSettings(settings: Partial<AdminSettings>): Promise<AdminSettingsResponse> {
    const response = await apiClient.patch<APIResponse<AdminSettingsResponse>>(
      this.baseUrl,
      settings
    );
    return response.data.data!;
  }

  /**
   * Convenience methods for specific updates
   * These all use the same PATCH endpoint but provide better developer experience
   */

  async updateAIPrompts(prompts: string[]): Promise<AdminSettingsResponse> {
    return this.updateSettings({ aiSystemPrompt: prompts });
  }

  async updateToneSelectors(toneSelectors: ToneSelectors): Promise<AdminSettingsResponse> {
    return this.updateSettings({ toneSelectors });
  }

  async updateSubjects(subjects: SubjectSettings): Promise<AdminSettingsResponse> {
    return this.updateSettings({ subjects });
  }

  async updateLanguages(languages: LanguageSettings): Promise<AdminSettingsResponse> {
    return this.updateSettings({ languages });
  }

  async updateSpeechEngines(
    speechEngine: string,
    voiceEngine: string
  ): Promise<AdminSettingsResponse> {
    return this.updateSettings({ speechEngine, voiceEngine });
  }

  async updateDataRetention(
    dataRetention: boolean,
    retentionDuration: RetentionDuration
  ): Promise<AdminSettingsResponse> {
    return this.updateSettings({ dataRetention, retentionDuration });
  }

  async updateSafetyMode(safetyMode: boolean): Promise<AdminSettingsResponse> {
    return this.updateSettings({ safetyMode });
  }

  /**
   * Get admin dashboard stats
   */
  async getStats(): Promise<AdminStatsResponse> {
    const response = await apiClient.get<APIResponse<AdminStatsResponse>>('/admin/stats');
    return response.data.data!;
  }

  /**
   * Reset all settings to defaults
   */
  async resetToDefaults(): Promise<AdminSettingsResponse> {
    const response = await apiClient.post<APIResponse<AdminSettingsResponse>>(
      `${this.baseUrl}/reset`
    );
    return response.data.data!;
  }
}

// Export singleton instance
export const adminApi = new AdminApiService();
