'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { branchApi, Branch } from '@/lib/api/branches'

export default function BranchViewPage() {
  const params = useParams()
  const router = useRouter()
  const [branch, setBranch] = useState<Branch | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchBranch()
  }, [params.id])

  const fetchBranch = async () => {
    try {
      setLoading(true)
      const data = await branchApi.getById(Number(params.id))
      setBranch(data)
    } catch (err: any) {
      console.error('Error fetching branch:', err)
      setError('Failed to load branch details')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!branch) return

    if (!confirm('Are you sure you want to delete this branch? This action cannot be undone.')) {
      return
    }

    try {
      await branchApi.delete(branch.id)
      router.push('/admin/branches')
    } catch (err: any) {
      console.error('Error deleting branch:', err)
      alert('Failed to delete branch')
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading branch details...</p>
      </div>
    )
  }

  if (error || !branch) {
    return (
      <div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-4">
          {error || 'Branch not found'}
        </div>
        <Link
          href="/admin/branches"
          className="text-blue-600 hover:text-blue-900"
        >
          ← Back to Branches
        </Link>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Link href="/admin/branches" className="text-gray-600 hover:text-gray-900">
            Branches
          </Link>
          <span className="text-gray-400">/</span>
          <span className="text-gray-900 font-medium">{branch.name}</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{branch.name}</h1>
            <p className="text-gray-600 mt-1">{branch.city}, {branch.state}</p>
          </div>
          <div className="flex gap-3">
            <Link
              href={`/admin/branches/${branch.id}/edit`}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Edit Branch
            </Link>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Delete Branch
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-center">
            <div className="mx-auto h-20 w-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold mb-4">
              {branch.name.substring(0, 2).toUpperCase()}
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">{branch.name}</h2>
            <p className="text-gray-600 mb-4">Branch ID: #{branch.id}</p>
            <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${
              branch.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
            }`}>
              {branch.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>

          <div className="mt-6 border-t border-gray-200 pt-6 space-y-3">
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <a href={`mailto:${branch.email}`} className="text-sm font-medium text-blue-600 hover:text-blue-800">
                {branch.email}
              </a>
            </div>
            <div>
              <p className="text-sm text-gray-600">Phone</p>
              <a href={`tel:${branch.phone}`} className="text-sm font-medium text-blue-600 hover:text-blue-800">
                {branch.phone}
              </a>
            </div>
            <div>
              <p className="text-sm text-gray-600">Created</p>
              <p className="text-sm font-medium text-gray-900">
                {new Date(branch.created_at).toLocaleDateString()}
              </p>
            </div>
            {branch.updated_at && (
              <div>
                <p className="text-sm text-gray-600">Last Updated</p>
                <p className="text-sm font-medium text-gray-900">
                  {new Date(branch.updated_at).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <a href={`mailto:${branch.email}`} className="text-sm font-medium text-blue-600 hover:text-blue-800">
                  {branch.email}
                </a>
              </div>
              <div>
                <p className="text-sm text-gray-600">Phone</p>
                <a href={`tel:${branch.phone}`} className="text-sm font-medium text-blue-600 hover:text-blue-800">
                  {branch.phone}
                </a>
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Address</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <p className="text-sm text-gray-600">Street Address</p>
                <p className="text-sm font-medium text-gray-900">{branch.address}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">City</p>
                <p className="text-sm font-medium text-gray-900">{branch.city}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">State</p>
                <p className="text-sm font-medium text-gray-900">{branch.state}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Pincode</p>
                <p className="text-sm font-medium text-gray-900">{branch.pincode}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Country</p>
                <p className="text-sm font-medium text-gray-900">{branch.country}</p>
              </div>
            </div>
          </div>

          {/* Manager Information */}
          {(branch.manager_name || branch.manager_phone) && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Manager Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {branch.manager_name && (
                  <div>
                    <p className="text-sm text-gray-600">Manager Name</p>
                    <p className="text-sm font-medium text-gray-900">{branch.manager_name}</p>
                  </div>
                )}
                {branch.manager_phone && (
                  <div>
                    <p className="text-sm text-gray-600">Manager Phone</p>
                    <a href={`tel:${branch.manager_phone}`} className="text-sm font-medium text-blue-600 hover:text-blue-800">
                      {branch.manager_phone}
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Stats</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Members</p>
                <p className="text-2xl font-bold text-blue-600">-</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600">Trainers</p>
                <p className="text-2xl font-bold text-green-600">-</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <p className="text-sm text-gray-600">Active Plans</p>
                <p className="text-2xl font-bold text-purple-600">-</p>
              </div>
              <div className="p-4 bg-orange-50 rounded-lg">
                <p className="text-sm text-gray-600">Revenue</p>
                <p className="text-2xl font-bold text-orange-600">-</p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link
                href={`/admin/members?branch_id=${branch.id}`}
                className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-center"
              >
                <div className="text-2xl mb-2">👥</div>
                <div className="text-sm font-medium text-gray-700">View Members</div>
              </Link>
              <Link
                href={`/admin/trainers?branch_id=${branch.id}`}
                className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-center"
              >
                <div className="text-2xl mb-2">💪</div>
                <div className="text-sm font-medium text-gray-700">View Trainers</div>
              </Link>
              <Link
                href={`/admin/memberships?branch_id=${branch.id}`}
                className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-center"
              >
                <div className="text-2xl mb-2">📋</div>
                <div className="text-sm font-medium text-gray-700">View Memberships</div>
              </Link>
              <Link
                href={`/admin/attendance?branch_id=${branch.id}`}
                className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-center"
              >
                <div className="text-2xl mb-2">📅</div>
                <div className="text-sm font-medium text-gray-700">View Attendance</div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
