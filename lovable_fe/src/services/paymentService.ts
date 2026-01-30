/**
 * Payment Service
 */
import api from '@/lib/api';
import type { Payment, PaymentCreate, PaymentFilters } from '@/types';

export const paymentService = {
  /**
   * Create new payment
   */
  createPayment: async (paymentData: PaymentCreate): Promise<Payment> => {
    return api.post<Payment>('/payments', paymentData);
  },

  /**
   * Get all payments with filters
   */
  getPayments: async (filters?: PaymentFilters): Promise<Payment[]> => {
    const params = new URLSearchParams();
    if (filters?.skip !== undefined) params.append('skip', filters.skip.toString());
    if (filters?.limit !== undefined) params.append('limit', filters.limit.toString());
    if (filters?.user_id) params.append('user_id', filters.user_id.toString());
    if (filters?.payment_status) params.append('payment_status', filters.payment_status);
    if (filters?.start_date) params.append('start_date', filters.start_date);
    if (filters?.end_date) params.append('end_date', filters.end_date);

    const queryString = params.toString();
    const endpoint = queryString ? `/payments?${queryString}` : '/payments';

    return api.get<Payment[]>(endpoint);
  },

  /**
   * Get payment by ID
   */
  getPaymentById: async (paymentId: number): Promise<Payment> => {
    return api.get<Payment>(`/payments/${paymentId}`);
  },

  /**
   * Get user payment history
   */
  getUserPaymentHistory: async (
    userId: number,
    skip: number = 0,
    limit: number = 100
  ): Promise<Payment[]> => {
    return api.get<Payment[]>(`/payments/user/${userId}/history?skip=${skip}&limit=${limit}`);
  },

  /**
   * Get revenue summary
   */
  getRevenueSummary: async (params?: {
    start_date?: string;
    end_date?: string;
    branch_id?: number;
  }): Promise<{
    total_revenue: number;
    total_payments: number;
    average_payment: number;
    by_method: Record<string, number>;
  }> => {
    const queryParams = new URLSearchParams();
    if (params?.start_date) queryParams.append('start_date', params.start_date);
    if (params?.end_date) queryParams.append('end_date', params.end_date);
    if (params?.branch_id) queryParams.append('branch_id', params.branch_id.toString());

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/payments/revenue/summary?${queryString}` : '/payments/revenue/summary';

    return api.get(endpoint);
  },

  /**
   * Get monthly revenue
   */
  getMonthlyRevenue: async (year: number, branchId?: number): Promise<Array<{
    month: number;
    revenue: number;
    count: number;
  }>> => {
    const params = branchId ? `?branch_id=${branchId}` : '';
    return api.get(`/payments/revenue/monthly/${year}${params}`);
  },

  /**
   * Update payment status
   */
  updatePaymentStatus: async (paymentId: number, status: string): Promise<Payment> => {
    return api.put<Payment>(`/payments/${paymentId}/status`, { payment_status: status });
  },
};
