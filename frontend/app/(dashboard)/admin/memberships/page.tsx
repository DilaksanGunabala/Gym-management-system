'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { membershipApi, Membership } from '@/lib/api/memberships'
import { memberApi, User } from '@/lib/api/members'

export default function MembershipsPage() {
  const searchParams = useSearchParams()
  const userId = searchParams.get('user_id')

  const [memberships, setMemberships] = useState<Membership[]>([])
  const [member, setMember] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    status: 'all',
    is_frozen: 'all',
  })

  useEffect(() => {
    fetchData()
  }, [userId, filters.status, filters.is_frozen])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      // Fetch member info if user_id is provided
      if (userId) {
        const memberData = await memberApi.getById(Number(userId))
        setMember(memberData)
      }

      // Fetch memberships
      const params: any = {}
      if (userId) {
        params.user_id = Number(userId)
      }
      if (filters.status !== 'all') {
        params.status = filters.status.toUpperCase()
      }
      if (filters.is_frozen !== 'all') {
        params.is_frozen = filters.is_frozen === 'frozen'
      }

      const data = await membershipApi.getAll(params)
      setMemberships(Array.isArray(data) ? data : [])
    } catch (err: any) {
      console.error('Error fetching memberships:', err)
      setError('Failed to load memberships')
      setMemberships([])
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800'
      case 'EXPIRED':
        return 'bg-yellow-100 text-yellow-800'
      case 'FROZEN':
        return 'bg-blue-100 text-blue-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const handleAction = async (action: string, membershipId: number) => {
    try {
      switch (action) {
        case 'freeze':
          await membershipApi.freeze(membershipId)
          break
        case 'unfreeze':
          await membershipApi.unfreeze(membershipId)
          break
        case 'cancel':
          await membershipApi.cancel(membershipId)
          break
      }
      fetchData() // Refresh the list
    } catch (err: any) {
      console.error(`Error ${action}ing membership:`, err)
      setError(`Failed to ${action} membership`)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          {member ? (
            <div className="mb-2">
              <Link href="/admin/memberships" className="text-gray-600 hover:text-gray-900">
                All Memberships
              </Link>
              <span className="text-gray-400 mx-2">/</span>
              <Link href={`/admin/members/${member.id}`} className="text-gray-600 hover:text-gray-900">
                {member.first_name} {member.last_name}
              </Link>
            </div>
          ) : null}
          <h1 className="text-3xl font-bold text-gray-900">
            {member ? `${member.first_name}'s Memberships` : 'All Memberships'}
          </h1>
          <p className="text-gray-600 mt-1">
            {member ? `Manage memberships for ${member.first_name} ${member.last_name}` : 'Manage all gym memberships'}
          </p>
        </div>
        <Link
          href={userId ? `/admin/memberships/new?user_id=${userId}` : '/admin/memberships/new'}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <span>➕</span>
          <span>Add Membership</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <div className="flex flex-wrap gap-2">
              {['all', 'active', 'expired', 'frozen', 'cancelled'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilters({ ...filters, status })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                    filters.status === status
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Frozen Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Frozen Status</label>
            <div className="flex gap-2">
              {['all', 'frozen', 'not frozen'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilters({ ...filters, is_frozen: status })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                    filters.is_frozen === status
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading memberships...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      ) : memberships.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600 mb-4">No memberships found</p>
          <Link
            href={userId ? `/admin/memberships/new?user_id=${userId}` : '/admin/memberships/new'}
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Add First Membership
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                {!userId && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Member
                  </th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Plan
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Start Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  End Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {memberships.map((membership) => (
                <tr key={membership.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    #{membership.id}
                  </td>
                  {!userId && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      User #{membership.user_id}
                    </td>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    Plan #{membership.plan_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(membership.start_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(membership.end_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(membership.status)}`}>
                        {membership.status}
                      </span>
                      {membership.is_frozen && (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                          🧊 Frozen
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                    <Link
                      href={`/admin/memberships/${membership.id}`}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      View
                    </Link>
                    <Link
                      href={`/admin/memberships/${membership.id}/edit`}
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      Edit
                    </Link>
                    {membership.status === 'ACTIVE' && !membership.is_frozen && (
                      <button
                        onClick={() => handleAction('freeze', membership.id)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Freeze
                      </button>
                    )}
                    {membership.is_frozen && (
                      <button
                        onClick={() => handleAction('unfreeze', membership.id)}
                        className="text-green-600 hover:text-green-900"
                      >
                        Unfreeze
                      </button>
                    )}
                    {membership.status !== 'CANCELLED' && (
                      <button
                        onClick={() => handleAction('cancel', membership.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Stats */}
      {memberships.length > 0 && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-md p-4">
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-2xl font-bold text-gray-900">{memberships.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <p className="text-sm text-gray-600">Active</p>
            <p className="text-2xl font-bold text-green-600">
              {memberships.filter(m => m.status === 'ACTIVE').length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <p className="text-sm text-gray-600">Frozen</p>
            <p className="text-2xl font-bold text-blue-600">
              {memberships.filter(m => m.is_frozen).length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <p className="text-sm text-gray-600">Expired</p>
            <p className="text-2xl font-bold text-yellow-600">
              {memberships.filter(m => m.status === 'EXPIRED').length}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
