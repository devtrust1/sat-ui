import apiClient, { APIResponse } from '@/config/api.config';
import { User, UpdateProfileDTO, UserProfile, UserStats } from '../types/auth.types';

export const authAPI = {
  // NOTE: User registration happens via Clerk webhooks, not direct API calls
  // The backend webhook at /api/users/webhook handles user creation automatically

  // Get current user
  getCurrentUser: async (): Promise<APIResponse<UserProfile>> => {
    const response = await apiClient.get('/users/me');
    return response.data;
  },

  // Get user stats (Admin only)
  getUserStats: async (): Promise<APIResponse<UserStats>> => {
    const response = await apiClient.get('/users/stats');
    return response.data;
  },

  // Update user role (Admin only)
  updateUserRole: async (userId: string, role: string): Promise<APIResponse<User>> => {
    const response = await apiClient.patch(`/users/${userId}/role`, { role });
    return response.data;
  },
};

export const userAPI = {
  // Get profile
  getProfile: async (): Promise<APIResponse<UserProfile>> => {
    const response = await apiClient.get('/users/me');
    return response.data;
  },

  // Update profile
  updateProfile: async (data: UpdateProfileDTO): Promise<APIResponse<User>> => {
    const response = await apiClient.put('/users/me', data);
    return response.data;
  },

  // Delete account
  deleteAccount: async (): Promise<APIResponse<void>> => {
    const response = await apiClient.delete('/users/me');
    return response.data;
  },

  // Get dashboard data
  getDashboard: async (): Promise<APIResponse<any>> => {
    const response = await apiClient.get('/users/me');
    return response.data;
  },

  // Get activity
  getActivity: async (): Promise<APIResponse<any>> => {
    const response = await apiClient.get('/users/me/activity');
    return response.data;
  },

  // Get all users (Admin only)
  getAllUsers: async (page: number = 1, limit: number = 20): Promise<APIResponse<any>> => {
    const response = await apiClient.get(`/users?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Search users (Admin only)
  searchUsers: async (
    query: string,
    page: number = 1,
    limit: number = 20
  ): Promise<APIResponse<any>> => {
    const response = await apiClient.get(`/users/search?q=${query}&page=${page}&limit=${limit}`);
    return response.data;
  },

  // Get user by ID (Admin only)
  getUserById: async (userId: string): Promise<APIResponse<User>> => {
    const response = await apiClient.get(`/users/${userId}`);
    return response.data;
  },
};
