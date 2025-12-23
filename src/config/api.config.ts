import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

declare global {
  interface Window {
    Clerk?: {
      session: {
        getToken(): Promise<string>;
      };
    };
  }
}

// API Configuration
// Default to /api (not /api/v1) to match backend route structure
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:5000';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined' && window.Clerk?.session) {
      try {
        const token = await window.Clerk.session.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        console.log('Error getting auth token:', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<APIError>) => {
    const status = error.response?.status;

    // Handle different error statuses
    switch (status) {
      case 401:
        // Unauthorized - redirect to login
        if (typeof window !== 'undefined') {
          window.location.href = '/en/sign-in';
        }
        break;
      case 403:
        // Forbidden
        console.error('Access forbidden:', error.response?.data?.message);
        break;
      case 404:
        // Not found
        console.error('Resource not found:', error.response?.data?.message);
        break;
      case 429:
        // Too many requests
        console.error('Rate limit exceeded');
        break;
      case 500:
        // Server error
        console.error('Server error:', error.response?.data?.message);
        break;
    }

    return Promise.reject(error);
  }
);

// API Response types
export interface APIResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: APIValidationError[];
}

export interface APIError {
  success: false;
  message: string;
  errors?: APIValidationError[];
}

export interface APIValidationError {
  field: string;
  message: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export default apiClient;
