'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { attendanceApi, Attendance } from '@/lib/api/attendance'

export default function AttendanceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [attendance, setAttendance] = useState<Attendance | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [checkingOut, setCheckingOut] = useState(false)

  useEffect(() => {
    fetchAttendance()
  }, [params.id])

  const fetchAttendance = async () => {
    try {
      setLoading(true)
      const data = await attendanceApi.getById(Number(params.id))
      setAttendance(data)
    } catch (err: any) {
      console.error('Error fetching attendance:', err)
      setError('Failed to load attendance details')
    } finally {
      setLoading(false)
    }
  }

  const handleCheckOut = async () => {
    if (!attendance || attendance.check_out_time) return

    if (!confirm('Are you sure you want to check out this member?')) return

    try {
      setCheckingOut(true)
      await attendanceApi.checkOut({ attendance_id: attendance.id })
      fetchAttendance() // Refresh data
    } catch (err: any) {
      console.error('Error checking out:', err)
      alert('Failed to check out. Please try again.')
    } finally {
      setCheckingOut(false)
    }
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const calculateDuration = (checkIn: string, checkOut?: string) => {
    if (!checkOut) {
      const duration = Date.now() - new Date(checkIn).getTime()
      const hours = Math.floor(duration / (1000 * 60 * 60))
      const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
      return `${hours}h ${minutes}m (ongoing)`
    }

    const duration = new Date(checkOut).getTime() - new Date(checkIn).getTime()
    const hours = Math.floor(duration / (1000 * 60 * 60))
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))

    return `${hours}h ${minutes}m`
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading attendance details...</p>
      </div>
    )
  }

  if (error || !attendance) {
    return (
      <div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-4">
          {error || 'Attendance record not found'}
        </div>
        <Link
          href="/admin/attendance"
          className="text-blue-600 hover:text-blue-900"
        >
          ← Back to Attendance
        </Link>
      </div>
    )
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
          <span className="text-gray-900 font-medium">Record #{attendance.id}</span>
        </div>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Attendance Details</h1>
          {!attendance.check_out_time && (
            <button
              onClick={handleCheckOut}
              disabled={checkingOut}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {checkingOut ? 'Checking Out...' : 'Check Out'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-center">
            <div className="mx-auto h-20 w-20 rounded-full bg-gradient-to-r from-green-500 to-blue-600 flex items-center justify-center text-white text-3xl font-bold mb-4">
              #{attendance.id}
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Attendance #{attendance.id}</h2>
            <div className="space-y-2">
              {attendance.check_out_time ? (
                <span className="px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                  Completed
                </span>
              ) : (
                <span className="px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                  Active
                </span>
              )}
            </div>
          </div>

          {/* Duration Info */}
          <div className="mt-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
            <p className="text-sm font-medium text-blue-800">Duration</p>
            <p className="text-lg font-bold text-blue-900 mt-1">
              {calculateDuration(attendance.check_in_time, attendance.check_out_time)}
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">User ID</p>
                <Link href={`/admin/members/${attendance.user_id}`} className="text-sm font-medium text-blue-600 hover:text-blue-800">
                  #{attendance.user_id}
                </Link>
              </div>
              <div>
                <p className="text-sm text-gray-600">Branch ID</p>
                <Link href={`/admin/branches/${attendance.branch_id}`} className="text-sm font-medium text-blue-600 hover:text-blue-800">
                  #{attendance.branch_id}
                </Link>
              </div>
              <div>
                <p className="text-sm text-gray-600">Check-In Method</p>
                <p className="text-sm font-medium text-gray-900">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    attendance.check_in_method === 'qr_code'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {attendance.check_in_method}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className="text-sm font-medium text-gray-900">
                  {attendance.check_out_time ? 'Completed' : 'Active'}
                </p>
              </div>
            </div>
          </div>

          {/* Time Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Time Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Check-In Time</p>
                <p className="text-sm font-medium text-gray-900">
                  {formatDateTime(attendance.check_in_time)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Check-Out Time</p>
                <p className="text-sm font-medium text-gray-900">
                  {attendance.check_out_time ? formatDateTime(attendance.check_out_time) : 'Not checked out yet'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Duration</p>
                <p className="text-sm font-medium text-gray-900">
                  {calculateDuration(attendance.check_in_time, attendance.check_out_time)}
                </p>
              </div>
            </div>
          </div>

          {/* Notes */}
          {attendance.notes && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Notes</h3>
              <p className="text-sm text-gray-700">{attendance.notes}</p>
            </div>
          )}

          {/* Record Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Record Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Created At</p>
                <p className="text-sm font-medium text-gray-900">
                  {formatDateTime(attendance.created_at)}
                </p>
              </div>
              {attendance.updated_at && (
                <div>
                  <p className="text-sm text-gray-600">Last Updated</p>
                  <p className="text-sm font-medium text-gray-900">
                    {formatDateTime(attendance.updated_at)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
