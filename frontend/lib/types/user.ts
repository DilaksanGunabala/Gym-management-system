/**
 * User Type Definitions
 */

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  EXPIRED = 'expired',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

export interface User {
  id: number
  email: string
  phone: string
  first_name: string
  last_name: string
  date_of_birth?: string
  gender?: Gender
  address?: string
  city?: string
  state?: string
  pincode?: string
  role_id: number
  branch_id?: number
  status: UserStatus
  is_active: boolean
  created_at: string
  updated_at?: string
}
