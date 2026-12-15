export interface YuvaCommitteeMember {
  id: string;
  full_name: string;
  designation: string;
  mobile?: string | null;
  email?: string | null;
  joining_date: string;
  monthly_contribution: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface YuvaCommitteeMemberInput {
  full_name: string;
  designation?: string;
  mobile?: string | null;
  email?: string | null;
  joining_date?: string;
  monthly_contribution?: number;
  is_active?: boolean;
}
