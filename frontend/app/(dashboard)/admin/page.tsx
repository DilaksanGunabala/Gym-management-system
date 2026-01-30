'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { reportsApi, DashboardStats } from '@/lib/api/reports'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    activeMemberships: 0,
    totalBranches: 0,
    monthlyRevenue: 0,
    attendanceToday: 0,
    expiringSoon: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      setLoading(true)
      const data: DashboardStats = await reportsApi.getDashboardStats()

      setStats({
        totalMembers: data.stats.total_members || 0,
        activeMembers: data.stats.active_members || 0,
        activeMemberships: data.stats.active_memberships || 0,
        totalBranches: data.stats.total_branches || 0,
        monthlyRevenue: data.stats.revenue_this_month || 0,
        attendanceToday: data.stats.attendance_today || 0,
        expiringSoon: data.stats.expiring_soon || 0,
      })
    } catch (err: any) {
      console.error('Error fetching dashboard stats:', err)
      setError('Failed to load dashboard statistics')
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      title: 'Total Members',
      value: stats.totalMembers,
      subtitle: `${stats.activeMembers} active`,
      icon: '👥',
      color: 'bg-blue-500',
      href: '/admin/members',
    },
    {
      title: 'Active Memberships',
      value: stats.activeMemberships,
      subtitle: `${stats.expiringSoon} expiring soon`,
      icon: '📋',
      color: 'bg-green-500',
      href: '/admin/memberships',
    },
    {
      title: 'Total Branches',
      value: stats.totalBranches,
      subtitle: 'Locations',
      icon: '🏢',
      color: 'bg-purple-500',
      href: '/admin/branches',
    },
    {
      title: 'Monthly Revenue',
      value: `$${stats.monthlyRevenue.toFixed(2)}`,
      subtitle: 'This month',
      icon: '💰',
      color: 'bg-yellow-500',
      href: '/admin/revenue',
    },
  ]

  const secondaryStats = [
    {
      title: 'Attendance Today',
      value: stats.attendanceToday,
      icon: '✅',
      color: 'bg-teal-500',
      href: '/admin/attendance',
    },
    {
      title: 'Expiring Soon',
      value: stats.expiringSoon,
      icon: '⚠️',
      color: 'bg-orange-500',
      href: '/admin/reports/expiring',
    },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center mb-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading dashboard statistics...</p>
        </div>
      ) : (
        <>
          {/* Primary Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {statCards.map((stat) => (
              <Link
                key={stat.title}
                href={stat.href}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
                  <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center text-2xl`}>
                    {stat.icon}
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-gray-500 text-sm mt-1">{stat.subtitle}</p>
              </Link>
            ))}
          </div>

          {/* Secondary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {secondaryStats.map((stat) => (
              <Link
                key={stat.title}
                href={stat.href}
                className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow flex items-center gap-4"
              >
                <div className={`w-16 h-16 ${stat.color} rounded-lg flex items-center justify-center text-3xl`}>
                  {stat.icon}
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-4">
                <Link
                  href="/admin/members/new"
                  className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <span className="text-3xl mb-2">➕</span>
                  <span className="text-sm font-medium text-gray-700">Add Member</span>
                </Link>
                <Link
                  href="/admin/branches/new"
                  className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <span className="text-3xl mb-2">🏢</span>
                  <span className="text-sm font-medium text-gray-700">Add Branch</span>
                </Link>
                <Link
                  href="/admin/payments/new"
                  className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <span className="text-3xl mb-2">💳</span>
                  <span className="text-sm font-medium text-gray-700">Record Payment</span>
                </Link>
                <Link
                  href="/admin/reports/expiring"
                  className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <span className="text-3xl mb-2">📊</span>
                  <span className="text-sm font-medium text-gray-700">View Reports</span>
                </Link>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Today's Highlights</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center text-xl">
                      👥
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Active Members</p>
                      <p className="text-xs text-gray-500">Currently enrolled</p>
                    </div>
                  </div>
                  <p className="text-xl font-bold text-gray-900">{stats.activeMembers}</p>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center text-xl">
                      ✅
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Check-ins Today</p>
                      <p className="text-xs text-gray-500">Members present</p>
                    </div>
                  </div>
                  <p className="text-xl font-bold text-gray-900">{stats.attendanceToday}</p>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center text-xl">
                      ⏰
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Expiring Soon</p>
                      <p className="text-xs text-gray-500">Need attention</p>
                    </div>
                  </div>
                  <p className="text-xl font-bold text-gray-900">{stats.expiringSoon}</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
