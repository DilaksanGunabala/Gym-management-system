/**
 * Branch API functions
 */
import apiClient from './client'

export interface Branch {
  id: number
  name: string
  code: string
  address?: string
  city?: string
  state?: string
  pincode?: string
  phone?: string
  email?: string
  manager_id?: number
  is_active: boolean
  created_at: string
  updated_at?: string
}

export interface BranchCreate {
  name: string
  code: string
  address?: string
  city?: string
  state?: string
  pincode?: string
  phone?: string
  email?: string
  manager_id?: number
  is_active?: boolean
}

export interface BranchUpdate {
  name?: string
  code?: string
  address?: string
  city?: string
  state?: string
  pincode?: string
  phone?: string
  email?: string
  manager_id?: number
  is_active?: boolean
}

export const branchApi = {
  getAll: async (params?: {
    skip?: number
    limit?: number
    is_active?: boolean
  }) => {
    const response = await apiClient.get('/branches', { params })
    return response.data as Branch[]
  },

  getById: async (id: number) => {
    const response = await apiClient.get(`/branches/${id}`)
    return response.data as Branch
  },

  create: async (data: BranchCreate) => {
    const response = await apiClient.post('/branches', data)
    return response.data as Branch
  },

  update: async (id: number, data: BranchUpdate) => {
    const response = await apiClient.put(`/branches/${id}`, data)
    return response.data as Branch
  },

  delete: async (id: number, hardDelete: boolean = false) => {
    await apiClient.delete(`/branches/${id}`, {
      params: { hard_delete: hardDelete }
    })
  },
}
