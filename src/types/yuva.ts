export type MembershipStatus = 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'REJECTED';

export type UserRoleType =
  | 'SUPER_ADMIN'
  | 'COMMITTEE_ADMIN'
  | 'TREASURER'
  | 'SECRETARY'
  | 'MEMBER';

export interface Designation {
  id: string;
  name: string;
  description?: string;
  display_order: number;
  created_at: string;
}

export interface MemberProfile {
  id: string;
  member_code: string;
  full_name: string;
  email: string;
  mobile: string;
  profile_image?: string;
  address?: string;
  bio?: string;
  designation_id?: string;
  designation?: Designation;
  membership_status: MembershipStatus;
  joining_date: string;
  is_public: boolean;
  show_contact_public?: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContributionSetting {
  id: string;
  amount: number;
  start_date: string;
  due_day: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type ContributionStatus =
  | 'PENDING'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'OVERDUE'
  | 'WAIVED';

export interface MonthlyContribution {
  id: string;
  member_id: string;
  member?: MemberProfile;
  contribution_month: number; // 1 to 12
  contribution_year: number;
  expected_amount: number;
  paid_amount: number;
  remaining_amount: number;
  status: ContributionStatus;
  due_date: string;
  created_at: string;
  updated_at: string;
}

export type PaymentMode =
  | 'ONLINE_UPI'
  | 'ONLINE_CARD'
  | 'ONLINE_NETBANKING'
  | 'OFFLINE_CASH'
  | 'OFFLINE_BANK_TRANSFER'
  | 'OFFLINE_UPI';

export type PaymentTransactionStatus = 'PENDING' | 'VERIFIED' | 'FAILED' | 'REVERSED';

export interface PaymentTransaction {
  id: string;
  member_id: string;
  member?: MemberProfile;
  contribution_id: string;
  contribution?: MonthlyContribution;
  transaction_number: string;
  payment_mode: PaymentMode | string;
  amount: number;
  payment_status: PaymentTransactionStatus;
  payment_date: string;
  payment_reference?: string;
  gateway_order_id?: string;
  gateway_payment_id?: string;
  recorded_by: string;
  verified_by?: string;
  receipt_number: string;
  receipt_url?: string;
  notes?: string;
  created_at: string;
}

export type ExpenseCategory =
  | 'Event Expenses'
  | 'Social Activities'
  | 'Food & Refreshments'
  | 'Transportation'
  | 'Decorations'
  | 'Other Expenses';

export interface Expense {
  id: string;
  title: string;
  description?: string;
  category: ExpenseCategory | string;
  amount: number;
  expense_date: string;
  payment_method: string;
  paid_to: string;
  receipt_url?: string;
  approval_status: 'APPROVED' | 'PENDING' | 'REJECTED';
  recorded_by: string;
  approved_by?: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  notification_type:
    | 'DUE_GENERATED'
    | 'PAYMENT_CONFIRMED'
    | 'REMINDER'
    | 'MEMBERSHIP_APPROVAL'
    | 'ANNOUNCEMENT'
    | 'GENERAL';
  is_read: boolean;
  link?: string;
  created_at: string;
}

export interface ReminderLog {
  id: string;
  member_id: string;
  member_name?: string;
  contribution_id: string;
  month_label?: string;
  channel: 'WEBSITE' | 'EMAIL' | 'WHATSAPP' | 'SMS';
  message: string;
  delivery_status: 'SENT' | 'DELIVERED' | 'FAILED';
  sent_at: string;
  sent_by: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  old_values?: any;
  new_values?: any;
  created_at: string;
}

