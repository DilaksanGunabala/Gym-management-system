'use client'

import { useEffect, useState } from 'react'
import { paymentApi, RevenueData, MonthlyRevenue } from '@/lib/api/payments'

export default function RevenuePage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [revenueSummary, setRevenueSummary] = useState<RevenueData | null>(null)
  const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenue[]>([])
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  useEffect(() => {
    fetchRevenueData()
  }, [selectedYear])

  const fetchRevenueData = async () => {
    try {
      setLoading(true)
      setError('')

      // Fetch revenue summary
      const summary = await paymentApi.getRevenueSummary()
      setRevenueSummary(summary)

      // Fetch monthly revenue
      const monthly = await paymentApi.getMonthlyRevenue(selectedYear)
      setMonthlyRevenue(monthly)
    } catch (err: any) {
      console.error('Error fetching revenue data:', err)
      setError('Failed to load revenue data')
    } finally {
      setLoading(false)
    }
  }

  const getMonthName = (month: number) => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ]
    return months[month - 1]
  }

  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`
  }

  const getMethodIcon = (method: string) => {
    const icons: Record<string, string> = {
      cash: '💵',
      card: '💳',
      upi: '📱',
      net_banking: '🏦',
    }
    return icons[method] || '💰'
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Revenue Dashboard</h1>
        <p className="text-gray-600 mt-1">Track revenue and financial metrics</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading revenue data...</p>
        </div>
      ) : (
        <>
          {/* Revenue Summary Cards */}
          {revenueSummary && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm font-medium">Total Revenue</p>
                    <p className="text-3xl font-bold mt-2">
                      {formatCurrency(revenueSummary.total_revenue)}
                    </p>
                  </div>
                  <div className="text-4xl">💰</div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm font-medium">Total Payments</p>
                    <p className="text-3xl font-bold mt-2">
                      {revenueSummary.total_payments}
                    </p>
                  </div>
                  <div className="text-4xl">💳</div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm font-medium">Average Payment</p>
                    <p className="text-3xl font-bold mt-2">
                      {formatCurrency(revenueSummary.average_payment)}
                    </p>
                  </div>
                  <div className="text-4xl">📊</div>
                </div>
              </div>
            </div>
          )}

          {/* Revenue by Payment Method */}
          {revenueSummary && revenueSummary.by_payment_method.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Revenue by Payment Method</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {revenueSummary.by_payment_method.map((method) => (
                  <div key={method.method} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{getMethodIcon(method.method)}</span>
                      <h3 className="font-semibold text-gray-900 capitalize">
                        {method.method.replace('_', ' ')}
                      </h3>
                    </div>
                    <p className="text-2xl font-bold text-green-600 mb-1">
                      {formatCurrency(method.revenue)}
                    </p>
                    <p className="text-sm text-gray-600">{method.count} transactions</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Monthly Revenue Chart */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Monthly Revenue</h2>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {[2024, 2025, 2026].map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            {monthlyRevenue.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <p>No revenue data available for {selectedYear}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {monthlyRevenue.map((data) => {
                  const maxRevenue = Math.max(...monthlyRevenue.map(m => m.revenue))
                  const barWidth = maxRevenue > 0 ? (data.revenue / maxRevenue) * 100 : 0

                  return (
                    <div key={data.month} className="flex items-center gap-4">
                      <div className="w-12 text-sm font-medium text-gray-700">
                        {getMonthName(data.month)}
                      </div>
                      <div className="flex-1">
                        <div className="relative h-10 bg-gray-100 rounded-lg overflow-hidden">
                          <div
                            className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg transition-all duration-500"
                            style={{ width: `${barWidth}%` }}
                          ></div>
                          <div className="absolute inset-0 flex items-center justify-between px-4">
                            <span className="text-sm font-semibold text-gray-900">
                              {formatCurrency(data.revenue)}
                            </span>
                            <span className="text-sm text-gray-600">
                              {data.count} payments
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Monthly Total */}
            {monthlyRevenue.length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">
                    Total for {selectedYear}
                  </span>
                  <span className="text-2xl font-bold text-green-600">
                    {formatCurrency(monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0))}
                  </span>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
