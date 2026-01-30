/**
 * Payments and Invoices API functions
 */
import apiClient from './client'

export interface Payment {
  id: number
  user_id: number
  membership_id?: number
  amount: number
  payment_method: 'cash' | 'card' | 'upi' | 'net_banking'
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded'
  transaction_id?: string
  payment_date: string
  notes?: string
  received_by?: number
  created_at: string
  updated_at?: string
}

export interface PaymentCreate {
  user_id: number
  membership_id?: number
  amount: number
  payment_method: 'cash' | 'card' | 'upi' | 'net_banking'
  payment_status?: 'pending' | 'completed' | 'failed' | 'refunded'
  transaction_id?: string
  payment_date: string
  notes?: string
  received_by?: number
}

export interface PaymentUpdate {
  payment_status?: 'pending' | 'completed' | 'failed' | 'refunded'
  transaction_id?: string
  notes?: string
}

export interface Invoice {
  id: number
  invoice_number: string
  user_id: number
  membership_id?: number
  payment_id?: number
  subtotal: number
  tax_amount: number
  discount_amount: number
  total_amount: number
  invoice_date: string
  due_date?: string
  notes?: string
  pdf_path?: string
  created_at: string
  updated_at?: string
}

export interface InvoiceCreate {
  user_id: number
  membership_id?: number
  payment_id?: number
  subtotal: number
  tax_amount?: number
  discount_amount?: number
  invoice_date: string
  due_date?: string
  notes?: string
}

export interface RevenueData {
  total_revenue: number
  total_payments: number
  average_payment: number
  by_payment_method: Array<{
    method: string
    revenue: number
    count: number
  }>
}

export interface MonthlyRevenue {
  month: number
  revenue: number
  count: number
}

export const paymentApi = {
  // Payment endpoints
  async create(data: PaymentCreate): Promise<Payment> {
    const response = await apiClient.post('/payments', data)
    return response.data
  },

  async getAll(params?: {
    skip?: number
    limit?: number
    user_id?: number
    membership_id?: number
    payment_status?: string
    payment_method?: string
    start_date?: string
    end_date?: string
  }): Promise<Payment[]> {
    const response = await apiClient.get('/payments', { params })
    return response.data
  },

  async getById(id: number): Promise<Payment> {
    const response = await apiClient.get(`/payments/${id}`)
    return response.data
  },

  async update(id: number, data: PaymentUpdate): Promise<Payment> {
    const response = await apiClient.put(`/payments/${id}`, data)
    return response.data
  },

  async updateStatus(id: number, status: string): Promise<Payment> {
    const response = await apiClient.put(`/payments/${id}/status`, null, {
      params: { payment_status: status }
    })
    return response.data
  },

  async getUserHistory(userId: number, params?: { skip?: number; limit?: number }): Promise<Payment[]> {
    const response = await apiClient.get(`/payments/user/${userId}/history`, { params })
    return response.data
  },

  async getRevenueSummary(params?: {
    start_date?: string
    end_date?: string
    branch_id?: number
  }): Promise<RevenueData> {
    const response = await apiClient.get('/payments/revenue/summary', { params })
    return response.data
  },

  async getMonthlyRevenue(year: number, branch_id?: number): Promise<MonthlyRevenue[]> {
    const response = await apiClient.get(`/payments/revenue/monthly/${year}`, {
      params: { branch_id }
    })
    return response.data
  },
}

export const invoiceApi = {
  // Invoice endpoints
  async create(data: InvoiceCreate): Promise<Invoice> {
    const response = await apiClient.post('/payments/invoices', data)
    return response.data
  },

  async generateFromPayment(paymentId: number): Promise<Invoice> {
    const response = await apiClient.post(`/payments/invoices/generate/${paymentId}`)
    return response.data
  },

  async getAll(params?: {
    skip?: number
    limit?: number
    user_id?: number
    membership_id?: number
    payment_id?: number
    start_date?: string
    end_date?: string
  }): Promise<Invoice[]> {
    const response = await apiClient.get('/payments/invoices', { params })
    return response.data
  },

  async getById(id: number): Promise<Invoice> {
    const response = await apiClient.get(`/payments/invoices/${id}`)
    return response.data
  },

  async getByNumber(invoiceNumber: string): Promise<Invoice> {
    const response = await apiClient.get(`/payments/invoices/number/${invoiceNumber}`)
    return response.data
  },

  async getUserInvoices(userId: number, params?: { skip?: number; limit?: number }): Promise<Invoice[]> {
    const response = await apiClient.get(`/payments/invoices/user/${userId}/history`, { params })
    return response.data
  },

  async downloadPdf(invoiceId: number): Promise<Blob> {
    const response = await apiClient.get(`/payments/invoices/${invoiceId}/download`, {
      responseType: 'blob'
    })
    return response.data
  },

  // Helper to trigger download
  downloadPdfFile(invoiceId: number, invoiceNumber: string): void {
    this.downloadPdf(invoiceId).then((blob) => {
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `invoice_${invoiceNumber}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    })
  }
}
