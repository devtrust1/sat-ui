import apiClient, { APIResponse } from '@/config/api.config';

/**
 * User API Client
 * Handles all user-related API calls (settings, stats, progress, sessions)
 * Uses apiClient which automatically includes Clerk authentication tokens
 */

// ========== TYPES ==========

export interface AvailableLanguage {
  code: string;
  name: string;
  enabled: boolean;
}

export interface UserSettings {
  id: string;
  userId: string;
  language?: string;

  // UI Preferences
  theme?: 'light' | 'dark' | 'auto';
  fontSize?: 'small' | 'medium' | 'large';
  accentColor?: string;

  // Learning Settings
  difficulty?: 'easy' | 'medium' | 'hard';
  studyGoalHours?: number;
  preferredSubjects?: string[];
  sessionDuration?: number;
  breakDuration?: number;

  // Voice / Speech
  voiceType?: string;
  speechSpeed?: string;

  // From Admin
  availableLanguages?: AvailableLanguage[];
  dataRetention?: boolean;
  retentionDuration?: string;
}

export interface UserPersonalStats {
  totalSessions: number;
  completedSessions: number;
  totalStudyTime: number;
  averageSessionDuration: string;
  totalQuestionsAnswered: number;
  correctAnswers: number;
  accuracy: number;
  currentStreak: number;
  longestStreak: number;
  subjectBreakdown: SubjectStats[];
  recentActivity: RecentActivity[];
  conceptsLearned: number;
  latestSessionDate: number;
  totalStudyTimeThisWeek: number;
}

export interface SubjectStats {
  subject: string;
  sessionsCount: number;
  accuracy: number;
  timeSpent: number;
  level: string;
}

export interface RecentActivity {
  id: string;
  type: 'session' | 'whiteboard' | 'progress';
  title: string;
  date: string;
  duration?: number;
}

export interface Progress {
  id: string;
  userId: string;
  subject: string;
  topic: string | null;
  score: number;
  accuracy: number;
  timeSpent: number;
  questionsAttempted: number;
  questionsCorrect: number;
  questionsWrong: number;
  level: 'beginner' | 'intermediate' | 'advanced';
  metadata: any;
  createdAt: string;
  updatedAt: string;
}

export interface ProgressSummary {
  overallProgress: number;
  subjectProgress: Array<{
    subject: string;
    progress: number;
    level: string;
  }>;
  recentImprovements: string[];
  areasNeedingWork: string[];
}

export interface Session {
  title: string;
  id: string;
  userId: string;
  data: any;
  lastPoint: string | null;
  subject: string | null;
  topic: string | null;
  duration: number;
  completed: boolean;
  questionsAnswered: number;
  correctAnswers: number;
  // Enhanced tracking
  audioModeEnabled: boolean;
  textModeEnabled: boolean;
  photoUploadsCount: number;
  whiteboardSubmissions: number;
  aiInteractions: number;
  spreadingJoyActions: number;
  createdAt: string;
  updatedAt: string;
}

export interface SessionCounts {
  completeCount: number;
  incompleteCount: number;
  totalCount: number;
}

export interface ProgressMetrics {
  // Streaker Medal - 200 continuous days
  currentStreak: number;
  longestStreak: number;
  streakerThreshold: number;
  streakerProgress: number;
  streakerStatus: 'completed' | 'in_progress';

  // Spreading Joy Medal - 100 positive actions
  totalSpreadingJoy: number;
  spreadingJoyThreshold: number;
  spreadingJoyProgress: number;
  spreadingJoyStatus: 'completed' | 'in_progress';

  // Say Cheese Medal - 100 photo uploads
  totalSayCheese: number;
  sayCheeseThreshold: number;
  sayCheeseProgress: number;
  sayCheeseStatus: 'completed' | 'in_progress';

  // Star Progress
  starProgress: number;

  // Today's activity details
  todayActivity: {
    studyMinutes: number;
    questionsAnswered: number;
    photoQuestions: number;
    positiveActions: number;
  };
}

export type MemoryType = 'PROGRESS' | 'PREFERENCE' | 'BOOKMARK' | 'SESSION';

export interface Memory {
  id: string;
  userId: string;
  type: MemoryType;
  title: string;
  content: any;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMemoryData {
  type: MemoryType;
  title: string;
  content: any;
  metadata?: any;
}

export interface LearningProfile {
  preferredSubjects: string[];
  difficulty: string;
  learningStyle: string;
  strengths: string[];
  weaknesses: string[];
  recentTopics: string[];
  totalStudyMinutes: number;
  averageAccuracy: number;
}

export interface Bookmark {
  isSessionCompleted: boolean;
  id: string;
  userId: string;
  type: string; // 'lesson', 'chat', 'exercise', 'whiteboard', 'tutor_response'
  resourceId: string;
  title: string;
  createdAt: string;
  sessionId?: string;
}

export interface CreateBookmarkData {
  type: string;
  resourceId: string;
  title: string;
  metadata?: any;
}

// ========== API CLIENT ==========

export interface UserData {
  id: string;
  clerkId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
  preferredLang: string;
  createdAt: string;
  updatedAt: string;
  settings?: UserSettings;
}

class UserApiClient {
  private readonly baseUrl = '/users';
  private currentUserAbortController: AbortController | null = null;

  // ========== CURRENT USER ==========

  async getCurrentUser(): Promise<UserData> {
    // Abort previous request if still pending
    if (this.currentUserAbortController) {
      this.currentUserAbortController.abort();
    }

    this.currentUserAbortController = new AbortController();

    try {
      const response = await apiClient.get<APIResponse<UserData>>(`${this.baseUrl}/me`, {
        signal: this.currentUserAbortController.signal,
      });
      return response.data.data!;
    } finally {
      this.currentUserAbortController = null;
    }
  }

  // ========== USER SETTINGS ==========

  async getUserSettings(): Promise<UserSettings> {
    const response = await apiClient.get<APIResponse<UserSettings>>(
      `${this.baseUrl}/me/user-settings`
    );
    return response.data.data!;
  }

  async updateUserSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    const response = await apiClient.patch<APIResponse<UserSettings>>(
      `${this.baseUrl}/me/user-settings`,
      settings
    );
    return response.data.data!;
  }

  // ========== PERSONAL STATS ==========

  async getUserStats(): Promise<UserPersonalStats> {
    const response = await apiClient.get<APIResponse<UserPersonalStats>>(
      `${this.baseUrl}/me/stats`
    );
    return response.data.data!;
  }

  // ========== PROGRESS ==========

  async getProgress(): Promise<Progress[]> {
    const response = await apiClient.get<APIResponse<Progress[]>>(`${this.baseUrl}/me/progress`);
    return response.data.data!;
  }

  async getProgressSummary(): Promise<ProgressSummary> {
    const response = await apiClient.get<APIResponse<ProgressSummary>>(
      `${this.baseUrl}/me/progress/summary`
    );
    return response.data.data!;
  }

  async getProgressBySubject(subject: string): Promise<Progress[]> {
    const response = await apiClient.get<APIResponse<Progress[]>>(
      `${this.baseUrl}/me/progress/${encodeURIComponent(subject)}`
    );
    return response.data.data!;
  }

  async createProgress(data: Partial<Progress>): Promise<Progress> {
    const response = await apiClient.post<APIResponse<Progress>>(
      `${this.baseUrl}/me/progress`,
      data
    );
    return response.data.data!;
  }

  // ========== SESSIONS ==========

  async getSessions(): Promise<Session[]> {
    const response = await apiClient.get<APIResponse<Session[]>>(`${this.baseUrl}/me/sessions`);
    return response.data.data!;
  }

  async getActiveSession(): Promise<Session | null> {
    const response = await apiClient.get<APIResponse<Session | null>>(
      `${this.baseUrl}/me/sessions/active`
    );
    return response.data.data!;
  }

  async createSession(data: Partial<Session>): Promise<Session> {
    const response = await apiClient.post<APIResponse<Session>>(
      `${this.baseUrl}/me/sessions`,
      data
    );
    return response.data.data!;
  }

  async getSession(sessionId: string): Promise<Session> {
    const response = await apiClient.get<APIResponse<Session>>(
      `${this.baseUrl}/me/sessions/${sessionId}`
    );
    return response.data.data!;
  }

  async updateSession(sessionId: string, data: Partial<Session>): Promise<Session> {
    const response = await apiClient.patch<APIResponse<Session>>(
      `${this.baseUrl}/me/sessions/${sessionId}`,
      data
    );
    return response.data.data!;
  }

  async deleteSession(sessionId: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/me/sessions/${sessionId}`);
  }

  // ========== SESSION TRACKING ==========

  async updateSessionModes(
    sessionId: string,
    audioModeEnabled: boolean,
    textModeEnabled: boolean
  ): Promise<Session> {
    const response = await apiClient.patch<APIResponse<Session>>(
      `${this.baseUrl}/me/sessions/${sessionId}/modes`,
      { audioModeEnabled, textModeEnabled }
    );
    return response.data.data!;
  }

  async logPhotoUpload(sessionId: string): Promise<Session> {
    const response = await apiClient.post<APIResponse<Session>>(
      `${this.baseUrl}/me/sessions/${sessionId}/photo`
    );
    return response.data.data!;
  }

  async logWhiteboardSubmission(sessionId: string): Promise<Session> {
    const response = await apiClient.post<APIResponse<Session>>(
      `${this.baseUrl}/me/sessions/${sessionId}/whiteboard`
    );
    return response.data.data!;
  }

  async analyzeWhiteboard(
    sessionId: string,
    canvasData?: string,
    textContent?: string
  ): Promise<{ analysis: string }> {
    const response = await apiClient.post<APIResponse<{ analysis: string }>>(
      `${this.baseUrl}/me/sessions/${sessionId}/whiteboard/analyze`,
      {
        canvasData,
        textContent,
      }
    );
    return response.data.data!;
  }

  async streamWhiteboardAnalysis(
    sessionId: string,
    canvasData: string | undefined,
    textContent: string | undefined,
    onChunk: (chunk: string) => void
  ): Promise<void> {
    // Get token from Clerk session (same as chat streaming)
    const token = await (window as any).Clerk?.session?.getToken();
    if (!token) {
      throw new Error('No authentication token available');
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
    const response = await fetch(
      `${apiUrl}/users/me/sessions/${sessionId}/whiteboard/analyze/stream`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          canvasData,
          textContent,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Response body is null');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data: ')) continue;
        if (trimmed === 'data: [DONE]') continue;

        try {
          const data = JSON.parse(trimmed.slice(6));
          if (data.content) {
            onChunk(data.content);
          } else if (data.error) {
            // Check for specific error types
            if (
              data.error.includes('insufficient_quota') ||
              data.error.includes('exceeded your current quota')
            ) {
              throw new Error('QUOTA_EXCEEDED');
            } else if (data.error.includes('Too Many Requests')) {
              throw new Error('RATE_LIMIT');
            }
            throw new Error(data.error);
          }
        } catch (e) {
          console.error('Error parsing SSE chunk:', e);
          // Re-throw if it's a known error we want to handle
          if (
            e instanceof Error &&
            (e.message === 'QUOTA_EXCEEDED' || e.message === 'RATE_LIMIT')
          ) {
            throw e;
          }
        }
      }
    }
  }

  async logAIInteraction(sessionId: string): Promise<Session> {
    const response = await apiClient.post<APIResponse<Session>>(
      `${this.baseUrl}/me/sessions/${sessionId}/ai-interaction`
    );
    return response.data.data!;
  }

  async logSpreadingJoy(sessionId: string): Promise<Session> {
    const response = await apiClient.post<APIResponse<Session>>(
      `${this.baseUrl}/me/sessions/${sessionId}/spreading-joy`
    );
    return response.data.data!;
  }

  // ========== PROGRESS METRICS ==========

  async getProgressMetrics(): Promise<ProgressMetrics> {
    const response = await apiClient.get<APIResponse<ProgressMetrics>>(
      `${this.baseUrl}/me/metrics`
    );
    return response.data.data!;
  }

  async getStarProgress(): Promise<number> {
    const response = await apiClient.get<APIResponse<{ starProgress: number }>>(
      `${this.baseUrl}/me/metrics/star-progress`
    );
    return response.data.data!.starProgress;
  }

  // ========== MEMORY ==========

  async getMemories(type?: MemoryType, limit?: number, offset?: number): Promise<Memory[]> {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (limit !== undefined) params.append('limit', limit.toString());
    if (offset !== undefined) params.append('offset', offset.toString());

    const response = await apiClient.get<Memory[]>(
      `${this.baseUrl}/me/memories${params.toString() ? `?${params.toString()}` : ''}`
    );
    return response.data;
  }

  async getMemoryById(id: string): Promise<Memory> {
    const response = await apiClient.get<Memory>(`${this.baseUrl}/me/memories/${id}`);
    return response.data;
  }

  async createMemory(data: CreateMemoryData): Promise<Memory> {
    const response = await apiClient.post<Memory>(`${this.baseUrl}/me/memories`, data);
    return response.data;
  }

  async updateMemory(id: string, data: Partial<Memory>): Promise<Memory> {
    const response = await apiClient.patch<Memory>(`${this.baseUrl}/me/memories/${id}`, data);
    return response.data;
  }

  async deleteMemory(id: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/me/memories/${id}`);
  }

  async getLearningProfile(): Promise<LearningProfile> {
    const response = await apiClient.get<LearningProfile>(`${this.baseUrl}/me/learning-profile`);
    return response.data;
  }

  async getMemoryCount(type?: MemoryType): Promise<number> {
    const params = type ? `?type=${type}` : '';
    const response = await apiClient.get<{ count: number }>(
      `${this.baseUrl}/me/memories/count${params}`
    );
    return response.data.count;
  }

  // ========== BOOKMARKS ==========

  async getBookmarks(type?: string, limit?: number, offset?: number): Promise<Bookmark[]> {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (limit !== undefined) params.append('limit', limit.toString());
    if (offset !== undefined) params.append('offset', offset.toString());

    const response = await apiClient.get<Bookmark[]>(
      `${this.baseUrl}/me/bookmarks${params.toString() ? `?${params.toString()}` : ''}`
    );
    return response.data;
  }

  async getBookmarkById(id: string): Promise<Bookmark> {
    const response = await apiClient.get<Bookmark>(`${this.baseUrl}/me/bookmarks/${id}`);
    return response.data;
  }

  async createBookmark(data: CreateBookmarkData): Promise<Bookmark> {
    const response = await apiClient.post<Bookmark>(`${this.baseUrl}/me/bookmarks`, data);
    return response.data;
  }

  async deleteBookmark(id: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/me/bookmarks/${id}`);
  }

  async checkIfBookmarked(resourceId: string, sessionId: string): Promise<boolean> {
    const response = await apiClient.get<{ isBookmarked: boolean }>(
      `${this.baseUrl}/me/bookmarks/check/${resourceId}?sessionId=${sessionId}`
    );
    return response.data.isBookmarked;
  }

  async getBookmarkCount(type?: string): Promise<number> {
    const params = type ? `?type=${type}` : '';
    const response = await apiClient.get<{ count: number }>(
      `${this.baseUrl}/me/bookmarks/count${params}`
    );
    return response.data.count;
  }

  // ========== SESSION RESUME ==========
  async getSessionCounts(): Promise<SessionCounts> {
    const response = await apiClient.get<APIResponse<SessionCounts>>(
      `${this.baseUrl}/me/sessions/counts`
    );
    return response.data.data!;
  }

  async getIncompleteSessions(): Promise<Session[]> {
    const response = await apiClient.get<APIResponse<Session[]>>(
      `${this.baseUrl}/me/sessions/incomplete`
    );
    return response.data.data!;
  }

  async getCompleteSessions(): Promise<Session[]> {
    const response = await apiClient.get<APIResponse<Session[]>>(
      `${this.baseUrl}/me/sessions/complete`
    );
    return response.data.data!;
  }

  async resumeSession(sessionId: string): Promise<Session> {
    const response = await apiClient.post<APIResponse<Session>>(
      `${this.baseUrl}/me/sessions/${sessionId}/resume`
    );
    return response.data.data!;
  }

  async renameSession(sessionId: string, title: string): Promise<Session> {
    const response = await apiClient.post<APIResponse<Session>>(
      `${this.baseUrl}/me/sessions/${sessionId}/rename-session`,
      { title }
    );
    return response.data.data!;
  }

  // ========== AI DATA MANAGEMENT ==========

  async clearAIData(): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<APIResponse<{ success: boolean; message: string }>>(
      `${this.baseUrl}/me/ai-data`
    );
    return response.data.data!;
  }
}

// Export singleton instance
export const userApi = new UserApiClient();
