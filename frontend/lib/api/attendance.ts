/**
 * Attendance API functions
 */
import apiClient from './client'

export interface Attendance {
  id: number
  user_id: number
  branch_id: number
  check_in_time: string
  check_out_time?: string
  check_in_method: string
  notes?: string
  created_at: string
  updated_at?: string
}

export interface AttendanceCheckIn {
  user_id: number
  branch_id: number
  check_in_method?: string
  notes?: string
}

export interface AttendanceCheckOut {
  attendance_id: number
  notes?: string
}

export interface AttendanceUpdate {
  check_out_time?: string
  check_in_method?: string
  notes?: string
}

export interface AttendanceStats {
  user_id: number
  start_date: string
  end_date: string
  total_visits: number
}

export const attendanceApi = {
  checkIn: async (data: AttendanceCheckIn) => {
    const response = await apiClient.post('/attendance/check-in', data)
    return response.data as Attendance
  },

  checkOut: async (data: AttendanceCheckOut) => {
    const response = await apiClient.post('/attendance/check-out', data)
    return response.data as Attendance
  },

  getAll: async (params?: {
    skip?: number
    limit?: number
    user_id?: number
    branch_id?: number
    start_date?: string
    end_date?: string
  }) => {
    const response = await apiClient.get('/attendance', { params })
    return response.data as Attendance[]
  },

  getById: async (id: number) => {
    const response = await apiClient.get(`/attendance/${id}`)
    return response.data as Attendance
  },

  getUserAttendance: async (userId: number, params?: {
    skip?: number
    limit?: number
    start_date?: string
    end_date?: string
  }) => {
    const response = await apiClient.get(`/attendance/user/${userId}`, { params })
    return response.data as Attendance[]
  },

  getUserActiveCheckIn: async (userId: number) => {
    const response = await apiClient.get(`/attendance/user/${userId}/active`)
    return response.data as Attendance
  },

  getUserStats: async (userId: number, startDate: string, endDate: string) => {
    const response = await apiClient.get(`/attendance/user/${userId}/stats`, {
      params: { start_date: startDate, end_date: endDate }
    })
    return response.data as AttendanceStats
  },

  getBranchAttendance: async (branchId: number, params?: {
    skip?: number
    limit?: number
    start_date?: string
    end_date?: string
  }) => {
    const response = await apiClient.get(`/attendance/branch/${branchId}`, { params })
    return response.data as Attendance[]
  },

  update: async (id: number, data: AttendanceUpdate) => {
    const response = await apiClient.put(`/attendance/${id}`, data)
    return response.data as Attendance
  },

  delete: async (id: number) => {
    await apiClient.delete(`/attendance/${id}`)
  },
}
