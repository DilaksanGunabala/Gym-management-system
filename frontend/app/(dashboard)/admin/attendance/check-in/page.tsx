'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { attendanceApi } from '@/lib/api/attendance'

export default function CheckInPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    user_id: '',
    branch_id: '',
    check_in_method: 'manual',
    notes: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    if (!formData.user_id || !formData.branch_id) {
      setError('User ID and Branch ID are required')
      return
    }

    try {
      setLoading(true)
      await attendanceApi.checkIn({
        user_id: parseInt(formData.user_id),
        branch_id: parseInt(formData.branch_id),
        check_in_method: formData.check_in_method,
        notes: formData.notes || undefined,
      })

      setSuccess(true)
      setTimeout(() => {
        router.push('/admin/attendance')
      }, 1500)
    } catch (err: any) {
      console.error('Error checking in:', err)
      setError(err.response?.data?.detail || 'Failed to check in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Link href="/admin/attendance" className="text-gray-600 hover:text-gray-900">
            Attendance
          </Link>
          <span className="text-gray-400">/</span>
          <span className="text-gray-900 font-medium">Check-In</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Member Check-In</h1>
        <p className="text-gray-600 mt-2">Check in a member to the gym</p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-green-700 mb-6">
          Check-in successful! Redirecting...
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-6">
          {error}
        </div>
      )}

      {/* Check-In Form */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            {/* User ID */}
            <div>
              <label htmlFor="user_id" className="block text-sm font-medium text-gray-700 mb-1">
                User ID <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="user_id"
                name="user_id"
                value={formData.user_id}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter member user ID"
              />
            </div>

            {/* Branch ID */}
            <div>
              <label htmlFor="branch_id" className="block text-sm font-medium text-gray-700 mb-1">
                Branch ID <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="branch_id"
                name="branch_id"
                value={formData.branch_id}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter branch ID"
              />
            </div>

            {/* Check-In Method */}
            <div>
              <label htmlFor="check_in_method" className="block text-sm font-medium text-gray-700 mb-1">
                Check-In Method
              </label>
              <select
                id="check_in_method"
                name="check_in_method"
                value={formData.check_in_method}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="manual">Manual</option>
                <option value="qr_code">QR Code</option>
              </select>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                placeholder="Add any additional notes"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Checking In...' : 'Check In'}
            </button>
            <Link
              href="/admin/attendance"
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>

      {/* Quick Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
        <h3 className="text-sm font-medium text-blue-900 mb-2">Quick Tips:</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• User must have an active membership to check in</li>
          <li>• User cannot check in if they already have an active check-in</li>
          <li>• QR code method can be used with member QR codes</li>
          <li>• Check-out can be done from the attendance list</li>
        </ul>
      </div>
    </div>
  )
}
