export type FamilyStatus = 'ACTIVE' | 'INACTIVE';
export type FamilyMemberRole = 'Family Head' | 'Member';
export type FamilyGender = 'Male' | 'Female' | 'Other';
export type MaritalStatus = 'Single' | 'Married' | 'Widowed' | 'Divorced' | 'Other';
export type CommunityMembershipStatus = 'Active' | 'Inactive' | 'Youth' | 'Senior';

export interface FamilyMember {
  id: string;
  family_id: string;
  member_code: string;
  full_name: string;
  relationship_to_head: string;
  date_of_birth?: string | null;
  gender?: FamilyGender | string | null;
  mobile?: string | null;
  email?: string | null;
  marital_status?: MaritalStatus | string | null;
  occupation?: string | null;
  education?: string | null;
  address?: string | null;
  profile_photo?: string | null;
  member_role: FamilyMemberRole;
  community_status?: CommunityMembershipStatus | string;
  linked_profile_id?: string | null;
  is_public: boolean;
  status: FamilyStatus;
  created_at: string;
  updated_at: string;
}

export interface Family {
  id: string;
  family_code: string;
  family_name: string;
  family_head_member_id?: string | null;
  family_head_name: string;
  primary_contact: string;
  alternate_contact?: string | null;
  email?: string | null;
  address: string;
  city: string;
  state: string;
  postal_code?: string | null;
  family_photo?: string | null;
  description?: string | null;
  registration_date: string;
  status: FamilyStatus;
  is_public: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  member_count?: number;
  members?: FamilyMember[];
}

export interface FamilyDirectorySettings {
  id: string;
  public_directory_enabled: boolean;
  show_city_filter: boolean;
  show_member_count: boolean;
  updated_by: string;
  updated_at: string;
}

export interface PublicFamilySummary {
  id: string;
  family_code: string;
  family_name: string;
  family_head_name: string;
  family_photo?: string | null;
  city: string;
  state: string;
  member_count: number;
}

export interface ImportRowInput {
  rowNumber: number;
  family_code: string;
  family_name: string;
  family_head_name: string;
  primary_contact: string;
  alternate_contact: string;
  family_email: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  member_full_name: string;
  relationship_to_head: string;
  date_of_birth: string;
  gender: string;
  mobile: string;
  member_email: string;
  marital_status: string;
  occupation: string;
  education: string;
  member_role: string;
}

export interface ImportValidatedRow extends ImportRowInput {
  status: 'VALID' | 'INVALID' | 'DUPLICATE';
  errors: string[];
  warnings: string[];
  resolved_family_key: string;
  is_existing_family: boolean;
  is_duplicate_member: boolean;
}

export interface ImportPreviewSummary {
  totalRows: number;
  totalFamilies: number;
  totalMembers: number;
  validRecords: number;
  invalidRecords: number;
  duplicateRecords: number;
  newFamilies: number;
  existingFamilies: number;
  newMembers: number;
  rows: ImportValidatedRow[];
}

export interface ImportExecutionResult {
  success: boolean;
  familiesCreated: number;
  familiesUpdated: number;
  familiesSkipped: number;
  membersCreated: number;
  membersSkipped: number;
  errorsCount: number;
  createdFamilyCodes: string[];
}

export function calculateAge(dob?: string | null): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age >= 0 && age <= 130 ? age : null;
}
