/**
 * Authentication Service
 */
import api, { setAuthToken, removeAuthToken } from '@/lib/api';
import type { LoginRequest, LoginResponse, User, UserCreate } from '@/types';

export const authService = {
  /**
   * Login user
   */
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', credentials);
    setAuthToken(response.access_token);
    return response;
  },

  /**
   * Register new user
   */
  register: async (userData: UserCreate): Promise<User> => {
    return api.post<User>('/auth/register', userData);
  },

  /**
   * Logout user
   */
  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
    removeAuthToken();
  },
};
