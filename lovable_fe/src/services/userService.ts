/**
 * User/Member Service
 */
import api from '@/lib/api';
import type { User, UserCreate, UserUpdate, UserFilters, ChangePasswordRequest } from '@/types';

export interface AllowedRole {
  id: number;
  name: string;
}

export const userService = {
  /**
   * Get current logged-in user's profile
   */
  getCurrentUser: async (): Promise<User> => {
    return api.get<User>('/users/me');
  },

  /**
   * Get all users with filters
   */
  getUsers: async (filters?: UserFilters): Promise<User[]> => {
    const params = new URLSearchParams();
    if (filters?.skip !== undefined) params.append('skip', filters.skip.toString());
    if (filters?.limit !== undefined) params.append('limit', filters.limit.toString());
    if (filters?.role_id) params.append('role_id', filters.role_id.toString());
    if (filters?.branch_id) params.append('branch_id', filters.branch_id.toString());
    if (filters?.status) params.append('status', filters.status);

    const queryString = params.toString();
    const endpoint = queryString ? `/users?${queryString}` : '/users';

    return api.get<User[]>(endpoint);
  },

  /**
   * Get user by ID
   */
  getUserById: async (userId: number): Promise<User> => {
    return api.get<User>(`/users/${userId}`);
  },

  /**
   * Create new user
   */
  createUser: async (userData: UserCreate): Promise<User> => {
    return api.post<User>('/users', userData);
  },

  /**
   * Update user
   */
  updateUser: async (userId: number, userData: UserUpdate): Promise<User> => {
    return api.put<User>(`/users/${userId}`, userData);
  },

  /**
   * Delete user (soft delete)
   */
  deleteUser: async (userId: number): Promise<User> => {
    return api.delete<User>(`/users/${userId}`);
  },

  /**
   * Get user QR code
   */
  getUserQRCode: async (userId: number, branchId?: number): Promise<{ qr_code: string }> => {
    const params = branchId ? `?branch_id=${branchId}` : '';
    return api.get<{ qr_code: string }>(`/users/${userId}/qr-code${params}`);
  },

  /**
   * Get allowed roles that current user can create
   */
  getAllowedRoles: async (): Promise<AllowedRole[]> => {
    return api.get<AllowedRole[]>('/users/allowed-roles');
  },

  /**
   * Change current user's password
   */
  changePassword: async (data: ChangePasswordRequest): Promise<{ message: string }> => {
    return api.post<{ message: string }>('/users/change-password', data);
  },
};
