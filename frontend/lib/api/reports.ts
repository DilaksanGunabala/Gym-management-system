/**
 * Reports and Analytics API functions
 */
import apiClient from './client'

export interface DashboardStats {
  user_role: number
  stats: {
    // Admin/Staff stats
    total_members?: number
    active_members?: number
    total_branches?: number
    active_memberships?: number
    expiring_soon?: number
    revenue_this_month?: number
    attendance_today?: number
    // Member stats
    membership?: {
      plan_name: string
      start_date: string
      end_date: string
      days_remaining: number
      status: string
    } | null
    total_visits?: number
    visits_this_month?: number
    last_payment?: {
      amount: number
      date: string
      method: string
    } | null
  }
}

export interface AttendanceSummary {
  total_checkins: number
  unique_members: number
  average_per_day: number
  peak_day: {
    date: string
    count: number
  } | null
  by_branch: Array<{
    branch_id: number
    branch_name: string
    count: number
  }>
  daily_stats: Array<{
    date: string
    count: number
  }>
}

export interface RevenueReport {
  total_revenue: number
  total_transactions: number
  average_transaction: number
  by_payment_method: Array<{
    method: string
    revenue: number
    count: number
  }>
  by_membership_plan: Array<{
    plan: string
    revenue: number
    count: number
  }>
  daily_breakdown: Array<{
    date: string
    revenue: number
    count: number
  }>
}

export interface ExpiringMembership {
  membership_id: number
  user_id: number
  user_name: string
  user_email: string
  user_phone: string
  plan_name: string
  plan_price: number
  start_date: string
  end_date: string
  days_until_expiry: number
  branch_name: string
  status: string
}

export interface ExpiringMembershipsReport {
  days_ahead: number
  count: number
  memberships: ExpiringMembership[]
}

export interface MemberAttendanceReport {
  user_id: number
  total_visits: number
  average_duration_hours: number
  by_check_in_method: Record<string, number>
  visits: Array<{
    id: number
    check_in_time: string
    check_out_time: string | null
    duration_hours: number | null
    method: string
    branch_id: number
  }>
}

export interface AvailableReport {
  id: string
  name: string
  description: string
  endpoint: string
  roles: number[]
}

export const reportsApi = {
  // Dashboard Stats
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await apiClient.get('/reports/dashboard/stats')
    return response.data
  },

  // Attendance Reports
  async getAttendanceSummary(params?: {
    start_date?: string
    end_date?: string
    branch_id?: number
  }): Promise<AttendanceSummary> {
    const response = await apiClient.get('/reports/attendance/summary', { params })
    return response.data
  },

  async getMemberAttendanceReport(
    userId: number,
    params?: {
      start_date?: string
      end_date?: string
    }
  ): Promise<MemberAttendanceReport> {
    const response = await apiClient.get(`/reports/attendance/member/${userId}`, { params })
    return response.data
  },

  // Revenue Reports
  async getRevenueSummary(params?: {
    start_date?: string
    end_date?: string
    branch_id?: number
  }): Promise<RevenueReport> {
    const response = await apiClient.get('/reports/revenue/summary', { params })
    return response.data
  },

  // Membership Reports
  async getExpiringMemberships(params?: {
    days_ahead?: number
    branch_id?: number
  }): Promise<ExpiringMembershipsReport> {
    const response = await apiClient.get('/reports/memberships/expiring', { params })
    return response.data
  },

  // Available Reports
  async getAvailableReports(): Promise<{
    user_role: number
    available_reports: AvailableReport[]
  }> {
    const response = await apiClient.get('/reports/available')
    return response.data
  },
}
