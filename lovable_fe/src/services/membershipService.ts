/**
 * Membership and Membership Plan Service
 */
import api from '@/lib/api';
import type { MembershipPlan, MembershipPlanCreate, Membership, MembershipCreate } from '@/types';

export const membershipPlanService = {
  /**
   * Get all membership plans
   */
  getPlans: async (params?: {
    skip?: number;
    limit?: number;
    is_active?: boolean;
    category?: string;
    duration?: string;
  }): Promise<MembershipPlan[]> => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', params.skip.toString());
    if (params?.limit !== undefined) queryParams.append('limit', params.limit.toString());
    if (params?.is_active !== undefined) queryParams.append('is_active', params.is_active.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.duration) queryParams.append('duration', params.duration);

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/membership-plans?${queryString}` : '/membership-plans';

    return api.get<MembershipPlan[]>(endpoint);
  },

  /**
   * Get plan by ID
   */
  getPlanById: async (planId: number): Promise<MembershipPlan> => {
    return api.get<MembershipPlan>(`/membership-plans/${planId}`);
  },

  /**
   * Create new plan
   */
  createPlan: async (planData: MembershipPlanCreate): Promise<MembershipPlan> => {
    return api.post<MembershipPlan>('/membership-plans', planData);
  },

  /**
   * Update plan
   */
  updatePlan: async (planId: number, planData: Partial<MembershipPlan>): Promise<MembershipPlan> => {
    return api.put<MembershipPlan>(`/membership-plans/${planId}`, planData);
  },

  /**
   * Delete plan
   */
  deletePlan: async (planId: number, hardDelete: boolean = false): Promise<void> => {
    const params = hardDelete ? '?hard_delete=true' : '';
    return api.delete(`/membership-plans/${planId}${params}`);
  },
};

export const membershipService = {
  /**
   * Get all memberships
   */
  getMemberships: async (params?: {
    skip?: number;
    limit?: number;
    user_id?: number;
    branch_id?: number;
    status?: string;
  }): Promise<Membership[]> => {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', params.skip.toString());
    if (params?.limit !== undefined) queryParams.append('limit', params.limit.toString());
    if (params?.user_id) queryParams.append('user_id', params.user_id.toString());
    if (params?.branch_id) queryParams.append('branch_id', params.branch_id.toString());
    if (params?.status) queryParams.append('status', params.status);

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/memberships?${queryString}` : '/memberships';

    return api.get<Membership[]>(endpoint);
  },

  /**
   * Get membership by ID
   */
  getMembershipById: async (membershipId: number): Promise<Membership> => {
    return api.get<Membership>(`/memberships/${membershipId}`);
  },

  /**
   * Create new membership
   */
  createMembership: async (membershipData: MembershipCreate): Promise<Membership> => {
    return api.post<Membership>('/memberships', membershipData);
  },

  /**
   * Update membership
   */
  updateMembership: async (membershipId: number, membershipData: Partial<Membership>): Promise<Membership> => {
    return api.put<Membership>(`/memberships/${membershipId}`, membershipData);
  },

  /**
   * Cancel membership
   */
  cancelMembership: async (membershipId: number): Promise<Membership> => {
    return api.put<Membership>(`/memberships/${membershipId}/cancel`, {});
  },
};
