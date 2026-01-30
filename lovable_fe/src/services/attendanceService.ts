/**
 * Attendance Service
 */
import api from '@/lib/api';
import type {
  Attendance,
  AttendanceCheckIn,
  AttendanceCheckOut,
  AttendanceStats,
  AttendanceFilters
} from '@/types';

export const attendanceService = {
  /**
   * Check-in user
   */
  checkIn: async (data: AttendanceCheckIn): Promise<Attendance> => {
    return api.post<Attendance>('/attendance/check-in', data);
  },

  /**
   * Check-out user
   */
  checkOut: async (data: AttendanceCheckOut): Promise<Attendance> => {
    return api.post<Attendance>('/attendance/check-out', data);
  },

  /**
   * Get all attendance records with filters
   */
  getAttendance: async (filters?: AttendanceFilters): Promise<Attendance[]> => {
    const params = new URLSearchParams();
    if (filters?.skip !== undefined) params.append('skip', filters.skip.toString());
    if (filters?.limit !== undefined) params.append('limit', filters.limit.toString());
    if (filters?.user_id) params.append('user_id', filters.user_id.toString());
    if (filters?.branch_id) params.append('branch_id', filters.branch_id.toString());
    if (filters?.start_date) params.append('start_date', filters.start_date);
    if (filters?.end_date) params.append('end_date', filters.end_date);

    const queryString = params.toString();
    const endpoint = queryString ? `/attendance?${queryString}` : '/attendance';

    return api.get<Attendance[]>(endpoint);
  },

  /**
   * Get user attendance history
   */
  getUserAttendance: async (
    userId: number,
    filters?: Omit<AttendanceFilters, 'user_id'>
  ): Promise<Attendance[]> => {
    const params = new URLSearchParams();
    if (filters?.skip !== undefined) params.append('skip', filters.skip.toString());
    if (filters?.limit !== undefined) params.append('limit', filters.limit.toString());
    if (filters?.start_date) params.append('start_date', filters.start_date);
    if (filters?.end_date) params.append('end_date', filters.end_date);

    const queryString = params.toString();
    const endpoint = queryString
      ? `/attendance/user/${userId}?${queryString}`
      : `/attendance/user/${userId}`;

    return api.get<Attendance[]>(endpoint);
  },

  /**
   * Get user's active check-in
   */
  getUserActiveCheckIn: async (userId: number): Promise<Attendance | null> => {
    try {
      return await api.get<Attendance>(`/attendance/user/${userId}/active`);
    } catch (error) {
      // Return null if no active check-in (404 error)
      return null;
    }
  },

  /**
   * Get user attendance statistics
   */
  getUserStats: async (
    userId: number,
    startDate: string,
    endDate: string
  ): Promise<AttendanceStats> => {
    return api.get<AttendanceStats>(
      `/attendance/user/${userId}/stats?start_date=${startDate}&end_date=${endDate}`
    );
  },

  /**
   * Get branch attendance records
   */
  getBranchAttendance: async (
    branchId: number,
    filters?: Omit<AttendanceFilters, 'branch_id'>
  ): Promise<Attendance[]> => {
    const params = new URLSearchParams();
    if (filters?.skip !== undefined) params.append('skip', filters.skip.toString());
    if (filters?.limit !== undefined) params.append('limit', filters.limit.toString());
    if (filters?.start_date) params.append('start_date', filters.start_date);
    if (filters?.end_date) params.append('end_date', filters.end_date);

    const queryString = params.toString();
    const endpoint = queryString
      ? `/attendance/branch/${branchId}?${queryString}`
      : `/attendance/branch/${branchId}`;

    return api.get<Attendance[]>(endpoint);
  },

  /**
   * Get attendance by ID
   */
  getAttendanceById: async (attendanceId: number): Promise<Attendance> => {
    return api.get<Attendance>(`/attendance/${attendanceId}`);
  },

  /**
   * Delete attendance record
   */
  deleteAttendance: async (attendanceId: number): Promise<void> => {
    return api.delete(`/attendance/${attendanceId}`);
  },
};
