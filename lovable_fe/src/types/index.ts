/**
 * TypeScript type definitions matching backend schemas
 */

// Enums
export enum UserStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  SUSPENDED = "suspended"
}

export enum MembershipStatus {
  ACTIVE = "active",
  EXPIRED = "expired",
  CANCELLED = "cancelled",
  PENDING = "pending"
}

export enum PaymentStatus {
  PENDING = "pending",
  COMPLETED = "completed",
  FAILED = "failed",
  REFUNDED = "refunded"
}

export enum PaymentMethod {
  CASH = "cash",
  CARD = "card",
  UPI = "upi",
  BANK_TRANSFER = "bank_transfer"
}

export enum CheckInMethod {
  MANUAL = "manual",
  QR_CODE = "qr_code",
  BIOMETRIC = "biometric"
}

// User/Member types
export interface User {
  id: number;
  user_number?: string;  // e.g., SA0001, B1T0002, B1M0003, B1U0004
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role_id: number;
  branch_id?: number;
  status: UserStatus;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  last_login?: string;
}

export interface UserCreate {
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role_id: number;
  branch_id?: number;
}

export interface UserUpdate {
  email?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role_id?: number;
  branch_id?: number;
  status?: UserStatus;
  is_active?: boolean;
}

// Authentication types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  must_change_password: boolean;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

// Branch types
export interface Branch {
  id: number;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  manager_id?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BranchCreate {
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  manager_id?: number;
}

// Membership Plan types
export interface MembershipPlan {
  id: number;
  name: string;
  description?: string;
  duration_days: number;
  price: number;
  features?: string | string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MembershipPlanCreate {
  name: string;
  description?: string;
  duration_days: number;
  price: number;
  features?: string[];
}

// Membership types
export interface Membership {
  id: number;
  user_id: number;
  plan_id: number;
  branch_id: number;
  start_date: string;
  end_date: string;
  status: MembershipStatus;
  payment_id?: number;
  created_at: string;
  updated_at: string;
  user?: User;
  plan?: MembershipPlan;
  branch?: Branch;
}

export interface MembershipCreate {
  user_id: number;
  plan_id: number;
  branch_id: number;
  start_date: string;
  payment_id?: number;
}

// Attendance types
export interface Attendance {
  id: number;
  user_id: number;
  branch_id: number;
  check_in_time: string;
  check_out_time?: string;
  duration_minutes?: number;
  check_in_method: CheckInMethod;
  notes?: string;
  created_at: string;
  updated_at: string;
  user?: User;
  branch?: Branch;
}

export interface AttendanceCheckIn {
  user_id: number;
  branch_id: number;
  check_in_method?: CheckInMethod;
  notes?: string;
}

export interface AttendanceCheckOut {
  attendance_id: number;
  notes?: string;
}

export interface AttendanceStats {
  total_visits: number;
  total_duration_minutes: number;
  average_duration_minutes: number;
  unique_days: number;
}

// Payment types
export interface Payment {
  id: number;
  user_id: number;
  amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  transaction_id?: string;
  payment_date: string;
  description?: string;
  created_at: string;
  updated_at: string;
  user?: User;
}

export interface PaymentCreate {
  user_id: number;
  amount: number;
  payment_method: PaymentMethod;
  payment_date: string;
  transaction_id?: string;
  description?: string;
}

// Dashboard types
export interface DashboardStats {
  total_members: number;
  active_members: number;
  today_checkins: number;
  monthly_revenue: number;
  members_growth?: number;
  checkins_growth?: number;
  revenue_growth?: number;
}

export interface MembershipGrowth {
  date: string;
  members: number;
}

export interface ExpiringMembership {
  user_id: number;
  user_name: string;
  plan_name: string;
  end_date: string;
  days_remaining: number;
}

export interface RecentActivity {
  id: number;
  type: 'check_in' | 'check_out' | 'payment' | 'new_member' | 'membership_renewal';
  user_name: string;
  description: string;
  timestamp: string;
}

// Report types
export interface Report {
  id: string;
  name: string;
  description: string;
  type: 'membership' | 'revenue' | 'attendance' | 'user';
  icon?: string;
}

// Pagination types
export interface PaginationParams {
  skip?: number;
  limit?: number;
}

// Filter types
export interface UserFilters extends PaginationParams {
  role_id?: number;
  branch_id?: number;
  status?: UserStatus;
}

export interface AttendanceFilters extends PaginationParams {
  user_id?: number;
  branch_id?: number;
  start_date?: string;
  end_date?: string;
}

export interface PaymentFilters extends PaginationParams {
  user_id?: number;
  payment_status?: PaymentStatus;
  start_date?: string;
  end_date?: string;
}
