// Authentication API Service
import { httpClient } from './client';
import type {
  LoginRequest,
  LoginResponse,
  User,
  ProfileUpdateRequest,
} from './types';

export const authApi = {
  // Login with email, password, and role
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await httpClient.post<LoginResponse>('/auth/login', data);
    httpClient.setAccessToken(response.accessToken);
    return response;
  },

  // Register new Guardian account
  register: async (data: { fullName: string; email: string; password: string }): Promise<LoginResponse> => {
    const response = await httpClient.post<LoginResponse>('/auth/register', data);
    httpClient.setAccessToken(response.accessToken);
    return response;
  },

  // Refresh access token
  refreshToken: async (): Promise<{ accessToken: string }> => {
    const token = await httpClient.refreshToken();
    if (!token) {
      throw new Error('Failed to refresh token');
    }
    return { accessToken: token };
  },

  // Logout
  logout: async (): Promise<void> => {
    await httpClient.post('/auth/logout');
    httpClient.setAccessToken(null);
  },

  // Get current user profile
  getMe: async (): Promise<{ user: User }> => {
    return httpClient.get<{ user: User }>('/auth/me');
  },

  // Update profile
  updateProfile: async (data: ProfileUpdateRequest): Promise<{ message: string; user: User }> => {
    return httpClient.put<{ message: string; user: User }>('/auth/profile', data);
  },

  // Change password
  changePassword: async (data: { currentPassword: string; newPassword: string }): Promise<{ message: string }> => {
    return httpClient.put<{ message: string }>('/auth/password', data);
  },
};
