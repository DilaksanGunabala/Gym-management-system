/**
 * Member/User API functions
 */
import apiClient from './client'

export interface User {
  id: number
  email: string
  phone: string
  first_name: string
  last_name: string
  date_of_birth?: string
  gender?: 'male' | 'female' | 'other'
  address?: string
  city?: string
  state?: string
  pincode?: string
  profile_photo?: string
  role_id: number
  branch_id?: number
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'EXPIRED'
  is_active: boolean
  emergency_contact_name?: string
  emergency_contact_phone?: string
  created_at: string
  updated_at?: string
  last_login?: string
}

export interface UserCreate {
  email: string
  password: string
  phone: string
  first_name: string
  last_name: string
  date_of_birth?: string
  gender?: 'male' | 'female' | 'other'
  address?: string
  city?: string
  state?: string
  pincode?: string
  role_id: number
  branch_id?: number
}

export interface UserUpdate {
  email?: string
  phone?: string
  first_name?: string
  last_name?: string
  date_of_birth?: string
  gender?: 'male' | 'female' | 'other'
  address?: string
  city?: string
  state?: string
  pincode?: string
  branch_id?: number
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'EXPIRED'
}

export const memberApi = {
  getAll: async (params?: {
    skip?: number
    limit?: number
    role_id?: number
    branch_id?: number
    status?: string
  }) => {
    const response = await apiClient.get('/users', { params })
    return response.data as User[]
  },

  getById: async (id: number) => {
    const response = await apiClient.get(`/users/${id}`)
    return response.data as User
  },

  create: async (data: UserCreate) => {
    const response = await apiClient.post('/users', data)
    return response.data as User
  },

  update: async (id: number, data: UserUpdate) => {
    const response = await apiClient.put(`/users/${id}`, data)
    return response.data as User
  },

  delete: async (id: number) => {
    await apiClient.delete(`/users/${id}`)
  },

  getQrCode: async (id: number, branchId?: number) => {
    const params = branchId ? { branch_id: branchId } : {}
    const response = await apiClient.get(`/users/${id}/qr-code`, { params })
    return response.data as { user_id: number; branch_id: number | null; qr_code: string; format: string }
  },
}
