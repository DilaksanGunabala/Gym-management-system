/**
 * Branch Service
 */
import api from '@/lib/api';
import type { Branch, BranchCreate } from '@/types';

export const branchService = {
  /**
   * Get all branches
   */
  getBranches: async (params?: {
    skip?: number;
    limit?: number;
    is_active?: boolean;
  }): Promise<Branch[]> => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', params.skip.toString());
    if (params?.limit !== undefined) queryParams.append('limit', params.limit.toString());
    if (params?.is_active !== undefined) queryParams.append('is_active', params.is_active.toString());

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/branches?${queryString}` : '/branches';

    return api.get<Branch[]>(endpoint);
  },

  /**
   * Get branch by ID
   */
  getBranchById: async (branchId: number): Promise<Branch> => {
    return api.get<Branch>(`/branches/${branchId}`);
  },

  /**
   * Create new branch
   */
  createBranch: async (branchData: BranchCreate): Promise<Branch> => {
    return api.post<Branch>('/branches', branchData);
  },

  /**
   * Update branch
   */
  updateBranch: async (branchId: number, branchData: Partial<Branch>): Promise<Branch> => {
    return api.put<Branch>(`/branches/${branchId}`, branchData);
  },

  /**
   * Delete branch
   */
  deleteBranch: async (branchId: number, hardDelete: boolean = false): Promise<void> => {
    const params = hardDelete ? '?hard_delete=true' : '';
    return api.delete(`/branches/${branchId}${params}`);
  },
};
