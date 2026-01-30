'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { memberApi, User } from '@/lib/api/members'

export default function MemberProfilePage() {
  const params = useParams()
  const router = useRouter()
  const [member, setMember] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [loadingQr, setLoadingQr] = useState(false)

  useEffect(() => {
    fetchMember()
  }, [params.id])

  const fetchMember = async () => {
    try {
      setLoading(true)
      const data = await memberApi.getById(Number(params.id))
      setMember(data)
    } catch (err: any) {
      console.error('Error fetching member:', err)
      setError('Failed to load member details')
    } finally {
      setLoading(false)
    }
  }

  const fetchQrCode = async () => {
    try {
      setLoadingQr(true)
      const response = await memberApi.getQrCode(Number(params.id))
      setQrCode(response.qr_code)
    } catch (err: any) {
      console.error('Error fetching QR code:', err)
    } finally {
      setLoadingQr(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800'
      case 'INACTIVE':
        return 'bg-gray-100 text-gray-800'
      case 'SUSPENDED':
        return 'bg-red-100 text-red-800'
      case 'EXPIRED':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading member details...</p>
      </div>
    )
  }

  if (error || !member) {
    return (
      <div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-4">
          {error || 'Member not found'}
        </div>
        <Link
          href="/admin/members"
          className="text-blue-600 hover:text-blue-900"
        >
          ← Back to Members
        </Link>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Link href="/admin/members" className="text-gray-600 hover:text-gray-900">
            Members
          </Link>
          <span className="text-gray-400">/</span>
          <span className="text-gray-900 font-medium">{member.first_name} {member.last_name}</span>
        </div>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Member Profile</h1>
          <div className="flex gap-3">
            <Link
              href={`/admin/members/${member.id}/edit`}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Edit Profile
            </Link>
            <Link
              href={`/admin/memberships?user_id=${member.id}`}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              View Memberships
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-center">
            <div className="mx-auto h-24 w-24 rounded-full bg-blue-600 flex items-center justify-center text-white text-3xl font-bold mb-4">
              {member.first_name[0]}{member.last_name[0]}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">
              {member.first_name} {member.last_name}
            </h2>
            <p className="text-gray-600 mb-4">Member ID: {member.id}</p>
            <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getStatusColor(member.status)}`}>
              {member.status}
            </span>
          </div>

          <div className="mt-6 border-t border-gray-200 pt-6 space-y-3">
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="text-sm font-medium text-gray-900">{member.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Phone</p>
              <p className="text-sm font-medium text-gray-900">{member.phone}</p>
            </div>
            {member.date_of_birth && (
              <div>
                <p className="text-sm text-gray-600">Date of Birth</p>
                <p className="text-sm font-medium text-gray-900">
                  {new Date(member.date_of_birth).toLocaleDateString()}
                </p>
              </div>
            )}
            {member.gender && (
              <div>
                <p className="text-sm text-gray-600">Gender</p>
                <p className="text-sm font-medium text-gray-900 capitalize">{member.gender.toLowerCase()}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-600">Member Since</p>
              <p className="text-sm font-medium text-gray-900">
                {new Date(member.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Address</p>
                <p className="text-sm font-medium text-gray-900">{member.address || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">City</p>
                <p className="text-sm font-medium text-gray-900">{member.city || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">State</p>
                <p className="text-sm font-medium text-gray-900">{member.state || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Pincode</p>
                <p className="text-sm font-medium text-gray-900">{member.pincode || 'Not provided'}</p>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          {(member.emergency_contact_name || member.emergency_contact_phone) && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Emergency Contact</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="text-sm font-medium text-gray-900">{member.emergency_contact_name || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="text-sm font-medium text-gray-900">{member.emergency_contact_phone || 'Not provided'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Account Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Account Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Account Status</p>
                <p className="text-sm font-medium text-gray-900">
                  {member.is_active ? 'Active' : 'Inactive'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Last Login</p>
                <p className="text-sm font-medium text-gray-900">
                  {member.last_login ? new Date(member.last_login).toLocaleString() : 'Never'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Created At</p>
                <p className="text-sm font-medium text-gray-900">
                  {new Date(member.created_at).toLocaleString()}
                </p>
              </div>
              {member.updated_at && (
                <div>
                  <p className="text-sm text-gray-600">Last Updated</p>
                  <p className="text-sm font-medium text-gray-900">
                    {new Date(member.updated_at).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link
                href={`/admin/memberships/new?user_id=${member.id}`}
                className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-center"
              >
                <div className="text-2xl mb-2">📋</div>
                <div className="text-sm font-medium text-gray-700">Add Membership</div>
              </Link>
              <Link
                href={`/admin/payments/new?user_id=${member.id}`}
                className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-center"
              >
                <div className="text-2xl mb-2">💳</div>
                <div className="text-sm font-medium text-gray-700">Record Payment</div>
              </Link>
              <Link
                href={`/admin/members/${member.id}/attendance`}
                className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-center"
              >
                <div className="text-2xl mb-2">📅</div>
                <div className="text-sm font-medium text-gray-700">View Attendance</div>
              </Link>
              <button
                onClick={fetchQrCode}
                className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="text-2xl mb-2">📱</div>
                <div className="text-sm font-medium text-gray-700">Show QR Code</div>
              </button>
            </div>
          </div>

          {/* QR Code Display */}
          {qrCode && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Member QR Code</h3>
                <button
                  onClick={() => setQrCode(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-white p-4 rounded-lg border-2 border-gray-200">
                  <img
                    src={`data:image/png;base64,${qrCode}`}
                    alt="Member QR Code"
                    className="w-64 h-64"
                  />
                </div>
                <p className="text-sm text-gray-600 mt-4 text-center">
                  Scan this QR code for quick check-in
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Member ID: {member.id}
                </p>
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => {
                      const link = document.createElement('a')
                      link.href = `data:image/png;base64,${qrCode}`
                      link.download = `member-${member.id}-qr-code.png`
                      link.click()
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Download QR Code
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Print QR Code
                  </button>
                </div>
              </div>
            </div>
          )}

          {loadingQr && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="ml-3 text-gray-600">Generating QR code...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
