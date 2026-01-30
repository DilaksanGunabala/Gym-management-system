'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { reportsApi, ExpiringMembership } from '@/lib/api/reports'

export default function ExpiringMembershipsPage() {
  const [memberships, setMemberships] = useState<ExpiringMembership[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [daysAhead, setDaysAhead] = useState(30)

  useEffect(() => {
    fetchExpiringMemberships()
  }, [daysAhead])

  const fetchExpiringMemberships = async () => {
    try {
      setLoading(true)
      const data = await reportsApi.getExpiringMemberships({ days_ahead: daysAhead })
      setMemberships(data.memberships)
    } catch (err: any) {
      console.error('Error fetching expiring memberships:', err)
      setError('Failed to load expiring memberships')
    } finally {
      setLoading(false)
    }
  }

  const getExpiryColor = (days: number) => {
    if (days <= 7) return 'bg-red-100 text-red-800'
    if (days <= 14) return 'bg-orange-100 text-orange-800'
    return 'bg-yellow-100 text-yellow-800'
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Expiring Memberships</h1>
          <p className="text-gray-600 mt-1">Members whose memberships are expiring soon</p>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={daysAhead}
            onChange={(e) => setDaysAhead(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={7}>Next 7 days</option>
            <option value={14}>Next 14 days</option>
            <option value={30}>Next 30 days</option>
            <option value={60}>Next 60 days</option>
            <option value={90}>Next 90 days</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading expiring memberships...</p>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-sm font-medium text-gray-500">Total Expiring</h3>
              <p className="text-3xl font-bold text-gray-900 mt-2">{memberships.length}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-sm font-medium text-gray-500">Critical (≤7 days)</h3>
              <p className="text-3xl font-bold text-red-600 mt-2">
                {memberships.filter(m => m.days_until_expiry <= 7).length}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-sm font-medium text-gray-500">Warning (≤14 days)</h3>
              <p className="text-3xl font-bold text-orange-600 mt-2">
                {memberships.filter(m => m.days_until_expiry > 7 && m.days_until_expiry <= 14).length}
              </p>
            </div>
          </div>

          {/* Memberships Table */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {memberships.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <p className="text-xl mb-2">No memberships expiring</p>
                <p>All memberships are valid for the selected period</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Member
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Contact
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Plan
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        End Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Days Left
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Branch
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {memberships.map((membership) => (
                      <tr key={membership.membership_id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <p className="text-sm font-medium text-gray-900">{membership.user_name}</p>
                            <p className="text-sm text-gray-500">ID: {membership.user_id}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <p className="text-sm text-gray-900">{membership.user_email}</p>
                            <p className="text-sm text-gray-500">{membership.user_phone}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <p className="text-sm font-medium text-gray-900">{membership.plan_name}</p>
                            <p className="text-sm text-gray-500">${membership.plan_price.toFixed(2)}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(membership.end_date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getExpiryColor(membership.days_until_expiry)}`}>
                            {membership.days_until_expiry} days
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {membership.branch_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <Link
                            href={`/admin/members/${membership.user_id}`}
                            className="text-blue-600 hover:text-blue-800 mr-4"
                          >
                            View
                          </Link>
                          <Link
                            href={`/admin/memberships/${membership.membership_id}`}
                            className="text-green-600 hover:text-green-800"
                          >
                            Renew
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
