'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { paymentApi, PaymentCreate, invoiceApi } from '@/lib/api/payments'
import { memberApi, User } from '@/lib/api/members'
import { membershipApi, Membership } from '@/lib/api/memberships'

export default function NewPaymentPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [members, setMembers] = useState<User[]>([])
  const [memberships, setMemberships] = useState<Membership[]>([])
  const [selectedMember, setSelectedMember] = useState<User | null>(null)

  const [formData, setFormData] = useState<PaymentCreate>({
    user_id: 0,
    membership_id: undefined,
    amount: 0,
    payment_method: 'cash',
    payment_status: 'completed',
    transaction_id: '',
    payment_date: new Date().toISOString().slice(0, 16), // Format for datetime-local
    notes: '',
    received_by: undefined,
  })

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    try {
      const data = await memberApi.getAll({ role_id: 3 }) // Members only
      setMembers(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Error fetching members:', err)
    }
  }

  const fetchMemberMemberships = async (userId: number) => {
    try {
      const data = await membershipApi.getUserMemberships(userId)
      setMemberships(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Error fetching memberships:', err)
      setMemberships([])
    }
  }

  const handleMemberChange = (userId: number) => {
    const member = members.find(m => m.id === userId)
    setSelectedMember(member || null)
    setFormData({ ...formData, user_id: userId, membership_id: undefined })
    if (userId) {
      fetchMemberMemberships(userId)
    } else {
      setMemberships([])
    }
  }

  const handleMembershipChange = (membershipId: number) => {
    const membership = memberships.find(m => m.id === membershipId)
    if (membership) {
      // Auto-fill amount from membership plan price
      const planPrice = membership.membership_plan?.price || 0
      setFormData({
        ...formData,
        membership_id: membershipId,
        amount: planPrice
      })
    } else {
      setFormData({ ...formData, membership_id: membershipId })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.user_id) {
      setError('Please select a member')
      return
    }

    if (formData.amount <= 0) {
      setError('Amount must be greater than 0')
      return
    }

    try {
      setLoading(true)
      setError('')

      // Create payment
      const payment = await paymentApi.create({
        ...formData,
        transaction_id: formData.transaction_id || undefined,
        notes: formData.notes || undefined,
      })

      // Auto-generate invoice if payment is completed
      if (payment.payment_status === 'completed') {
        try {
          await invoiceApi.generateFromPayment(payment.id)
        } catch (invoiceErr) {
          console.error('Error generating invoice:', invoiceErr)
          // Don't fail the whole operation if invoice generation fails
        }
      }

      setSuccess(true)

      // Redirect after 2 seconds
      setTimeout(() => {
        router.push('/admin/payments')
      }, 2000)

    } catch (err: any) {
      console.error('Error creating payment:', err)
      setError(err.response?.data?.detail || 'Failed to record payment')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Record New Payment</h1>
        <p className="text-gray-600 mt-1">Record a payment from a member</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
          Payment recorded successfully! Redirecting...
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-6">
        {/* Member Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Member <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.user_id || ''}
            onChange={(e) => handleMemberChange(Number(e.target.value))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="">Select a member</option>
            {members.map(member => (
              <option key={member.id} value={member.id}>
                {member.first_name} {member.last_name} - {member.email}
              </option>
            ))}
          </select>
        </div>

        {/* Membership Selection (Optional) */}
        {selectedMember && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Membership (Optional)
            </label>
            <select
              value={formData.membership_id || ''}
              onChange={(e) => handleMembershipChange(Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">No membership</option>
              {memberships.map(membership => (
                <option key={membership.id} value={membership.id}>
                  {membership.membership_plan?.name} - ${membership.membership_plan?.price}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Amount ($) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.payment_method}
            onChange={(e) => setFormData({ ...formData, payment_method: e.target.value as any })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="upi">UPI</option>
            <option value="net_banking">Net Banking</option>
          </select>
        </div>

        {/* Payment Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Status <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.payment_status}
            onChange={(e) => setFormData({ ...formData, payment_status: e.target.value as any })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        {/* Transaction ID */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Transaction ID (Optional)
          </label>
          <input
            type="text"
            value={formData.transaction_id}
            onChange={(e) => setFormData({ ...formData, transaction_id: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter transaction ID"
          />
        </div>

        {/* Payment Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Date <span className="text-red-500">*</span>
          </label>
          <input
            type="datetime-local"
            value={formData.payment_date}
            onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes (Optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Add any additional notes"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {loading ? 'Recording Payment...' : 'Record Payment'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
