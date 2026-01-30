'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { membershipApi, Membership } from '@/lib/api/memberships'

export default function MembershipViewPage() {
  const params = useParams()
  const router = useRouter()
  const [membership, setMembership] = useState<Membership | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMembership()
  }, [params.id])

  const fetchMembership = async () => {
    try {
      setLoading(true)
      const data = await membershipApi.getById(Number(params.id))
      setMembership(data)
    } catch (err: any) {
      console.error('Error fetching membership:', err)
      setError('Failed to load membership details')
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

  const handleAction = async (action: string) => {
    if (!membership) return

    try {
      switch (action) {
        case 'freeze':
          await membershipApi.freeze(membership.id)
          break
        case 'unfreeze':
          await membershipApi.unfreeze(membership.id)
          break
        case 'cancel':
          if (confirm('Are you sure you want to cancel this membership?')) {
            await membershipApi.cancel(membership.id)
          } else {
            return
          }
          break
      }
      fetchMembership() // Refresh
    } catch (err: any) {
      console.error(`Error ${action}ing membership:`, err)
      alert(`Failed to ${action} membership`)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading membership details...</p>
      </div>
    )
  }

  if (error || !membership) {
    return (
      <div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-4">
          {error || 'Membership not found'}
        </div>
        <Link
          href="/admin/memberships"
          className="text-blue-600 hover:text-blue-900"
        >
          ← Back to Memberships
        </Link>
      </div>
    )
  }

  const daysRemaining = Math.ceil((new Date(membership.end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
  const isExpired = daysRemaining < 0
  const isExpiringSoon = daysRemaining <= 7 && daysRemaining > 0

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Link href="/admin/memberships" className="text-gray-600 hover:text-gray-900">
            Memberships
          </Link>
          <span className="text-gray-400">/</span>
          <span className="text-gray-900 font-medium">Membership #{membership.id}</span>
        </div>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Membership Details</h1>
          <div className="flex gap-3">
            <Link
              href={`/admin/memberships/${membership.id}/edit`}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Edit Membership
            </Link>
            <Link
              href={`/admin/members/${membership.user_id}`}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              View Member
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-center">
            <div className="mx-auto h-20 w-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold mb-4">
              #{membership.id}
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Membership #{membership.id}</h2>
            <div className="space-y-2">
              <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getStatusColor(membership.status)}`}>
                {membership.status}
              </span>
              {membership.is_frozen && (
                <div>
                  <span className="px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                    🧊 Frozen
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Days Remaining Alert */}
          {!isExpired && !membership.is_frozen && (
            <div className={`mt-6 p-4 rounded-lg ${isExpiringSoon ? 'bg-yellow-50 border border-yellow-200' : 'bg-green-50 border border-green-200'}`}>
              <p className={`text-sm font-medium ${isExpiringSoon ? 'text-yellow-800' : 'text-green-800'}`}>
                {daysRemaining} days remaining
              </p>
              {isExpiringSoon && (
                <p className="text-xs text-yellow-700 mt-1">Expires soon! Consider renewal.</p>
              )}
            </div>
          )}

          {isExpired && (
            <div className="mt-6 p-4 rounded-lg bg-red-50 border border-red-200">
              <p className="text-sm font-medium text-red-800">Membership has expired</p>
              <p className="text-xs text-red-700 mt-1">Expired {Math.abs(daysRemaining)} days ago</p>
            </div>
          )}

          {membership.is_frozen && membership.frozen_date && (
            <div className="mt-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
              <p className="text-sm font-medium text-blue-800">Frozen since</p>
              <p className="text-xs text-blue-700 mt-1">
                {new Date(membership.frozen_date).toLocaleDateString()}
              </p>
              <p className="text-xs text-blue-700 mt-1">
                Total frozen days: {membership.frozen_days}
              </p>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Membership Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Membership Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Member ID</p>
                <Link href={`/admin/members/${membership.user_id}`} className="text-sm font-medium text-blue-600 hover:text-blue-800">
                  #{membership.user_id}
                </Link>
              </div>
              <div>
                <p className="text-sm text-gray-600">Plan ID</p>
                <p className="text-sm font-medium text-gray-900">#{membership.plan_id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Branch ID</p>
                <Link href={`/admin/branches/${membership.branch_id}`} className="text-sm font-medium text-blue-600 hover:text-blue-800">
                  #{membership.branch_id}
                </Link>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className="text-sm font-medium text-gray-900">{membership.status}</p>
              </div>
            </div>
          </div>

          {/* Duration */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Duration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Start Date</p>
                <p className="text-sm font-medium text-gray-900">
                  {new Date(membership.start_date).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">End Date</p>
                <p className="text-sm font-medium text-gray-900">
                  {new Date(membership.end_date).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Days</p>
                <p className="text-sm font-medium text-gray-900">
                  {Math.ceil((new Date(membership.end_date).getTime() - new Date(membership.start_date).getTime()) / (1000 * 60 * 60 * 24))} days
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Days Remaining</p>
                <p className={`text-sm font-medium ${isExpired ? 'text-red-600' : isExpiringSoon ? 'text-yellow-600' : 'text-green-600'}`}>
                  {isExpired ? `Expired (${Math.abs(daysRemaining)} days ago)` : `${daysRemaining} days`}
                </p>
              </div>
            </div>
          </div>

          {/* Timestamps */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Record Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Created At</p>
                <p className="text-sm font-medium text-gray-900">
                  {new Date(membership.created_at).toLocaleString()}
                </p>
              </div>
              {membership.updated_at && (
                <div>
                  <p className="text-sm text-gray-600">Last Updated</p>
                  <p className="text-sm font-medium text-gray-900">
                    {new Date(membership.updated_at).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {membership.status === 'ACTIVE' && !membership.is_frozen && (
                <button
                  onClick={() => handleAction('freeze')}
                  className="p-4 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  <div className="text-2xl mb-2">🧊</div>
                  <div className="text-sm font-medium text-blue-700">Freeze</div>
                </button>
              )}
              {membership.is_frozen && (
                <button
                  onClick={() => handleAction('unfreeze')}
                  className="p-4 border border-green-300 rounded-lg hover:bg-green-50 transition-colors"
                >
                  <div className="text-2xl mb-2">🔥</div>
                  <div className="text-sm font-medium text-green-700">Unfreeze</div>
                </button>
              )}
              {membership.status !== 'CANCELLED' && (
                <>
                  <Link
                    href={`/admin/memberships/${membership.id}/renew`}
                    className="p-4 border border-purple-300 rounded-lg hover:bg-purple-50 transition-colors"
                  >
                    <div className="text-2xl mb-2">🔄</div>
                    <div className="text-sm font-medium text-purple-700">Renew</div>
                  </Link>
                  <button
                    onClick={() => handleAction('cancel')}
                    className="p-4 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <div className="text-2xl mb-2">❌</div>
                    <div className="text-sm font-medium text-red-700">Cancel</div>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
