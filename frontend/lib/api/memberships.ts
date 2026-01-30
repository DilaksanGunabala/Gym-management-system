/**
 * Membership API functions
 */
import apiClient from './client'

export interface MembershipPlan {
  id: number
  name: string
  price: number
  duration_months: number
}

export interface Membership {
  id: number
  user_id: number
  plan_id: number
  branch_id: number
  start_date: string
  end_date: string
  status: 'ACTIVE' | 'EXPIRED' | 'FROZEN' | 'CANCELLED'
  is_frozen: boolean
  frozen_date?: string
  frozen_days: number
  created_at: string
  updated_at?: string
  membership_plan?: MembershipPlan
}

export interface MembershipCreate {
  user_id: number
  plan_id: number
  branch_id: number
  start_date: string
  end_date: string
}

export interface MembershipUpdate {
  plan_id?: number
  branch_id?: number
  start_date?: string
  end_date?: string
  status?: 'ACTIVE' | 'EXPIRED' | 'FROZEN' | 'CANCELLED'
  is_frozen?: boolean
  frozen_date?: string
  frozen_days?: number
}

export interface MembershipRenew {
  plan_id: number
  start_date?: string
}

export const membershipApi = {
  getAll: async (params?: {
    skip?: number
    limit?: number
    user_id?: number
    branch_id?: number
    status?: string
    is_frozen?: boolean
  }) => {
    const response = await apiClient.get('/memberships', { params })
    return response.data as Membership[]
  },

  getById: async (id: number) => {
    const response = await apiClient.get(`/memberships/${id}`)
    return response.data as Membership
  },

  getUserActive: async (userId: number) => {
    const response = await apiClient.get(`/memberships/user/${userId}/active`)
    return response.data as Membership
  },

  create: async (data: MembershipCreate) => {
    const response = await apiClient.post('/memberships', data)
    return response.data as Membership
  },

  update: async (id: number, data: MembershipUpdate) => {
    const response = await apiClient.put(`/memberships/${id}`, data)
    return response.data as Membership
  },

  renew: async (id: number, data: MembershipRenew) => {
    const response = await apiClient.post(`/memberships/${id}/renew`, data)
    return response.data as Membership
  },

  freeze: async (id: number) => {
    const response = await apiClient.post(`/memberships/${id}/freeze`)
    return response.data as Membership
  },

  unfreeze: async (id: number) => {
    const response = await apiClient.post(`/memberships/${id}/unfreeze`)
    return response.data as Membership
  },

  cancel: async (id: number) => {
    const response = await apiClient.post(`/memberships/${id}/cancel`)
    return response.data as Membership
  },

  delete: async (id: number) => {
    await apiClient.delete(`/memberships/${id}`)
  },

  getUserMemberships: async (userId: number, params?: { skip?: number; limit?: number }) => {
    const response = await apiClient.get('/memberships', {
      params: { ...params, user_id: userId }
    })
    return response.data as Membership[]
  },
}
