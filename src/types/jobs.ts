export type JobCategory = 'government' | 'private';

export type JobWorkMode = 'Office' | 'Remote' | 'Hybrid';

export type JobEmploymentType =
  | 'Full-time'
  | 'Part-time'
  | 'Contract'
  | 'Internship'
  | 'Temporary'
  | 'Regular';

export type JobStatus = 'draft' | 'published' | 'closed' | 'expired';

export interface JobListing {
  id: string;
  title: string;
  slug: string;
  category: JobCategory;
  department_name: string | null;
  company_name: string | null;
  company_logo: string | null;
  description: string;
  qualification: string | null;
  experience: string | null;
  required_skills: string[];
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  location: string;
  work_mode: JobWorkMode | null;
  employment_type: JobEmploymentType;
  vacancies: number | null;
  application_email: string | null;
  application_url: string | null;
  notification_url: string | null;
  contact_info: string | null;
  application_instructions: string | null;
  application_start_date: string | null;
  application_deadline: string | null;
  source_name: string | null;
  source_url: string | null;
  source_job_id: string | null;
  status: JobStatus;
  admin_edited: boolean;
  posted_at: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface JobSyncLog {
  id: string;
  source_name: string;
  sync_status: 'SUCCESS' | 'PARTIAL' | 'FAILED' | 'SKIPPED';
  total_fetched: number;
  total_imported: number;
  total_updated: number;
  total_duplicates: number;
  error_message: string | null;
  triggered_by: string;
  synced_at: string;
}

export interface JobSyncSettings {
  id: string;
  ojas_enabled: boolean;
  ojas_url: string;
  maru_gujarat_enabled: boolean;
  maru_gujarat_feed_url: string;
  auto_publish_imported: boolean;
  sync_frequency: 'DAILY' | 'TWICE_DAILY' | 'MANUAL';
  last_successful_sync_at: string | null;
  updated_by: string;
  updated_at: string;
}

export interface JobDashboardStats {
  totalJobs: number;
  governmentJobs: number;
  privateJobs: number;
  publishedJobs: number;
  draftJobs: number;
  expiredJobs: number;
  closedJobs: number;
  closingSoonJobs: number;
}

export interface CreateJobInput {
  title: string;
  category: JobCategory;
  department_name?: string | null;
  company_name?: string | null;
  company_logo?: string | null;
  description: string;
  qualification?: string | null;
  experience?: string | null;
  required_skills?: string[];
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string;
  location?: string;
  work_mode?: JobWorkMode | null;
  employment_type?: JobEmploymentType;
  vacancies?: number | null;
  application_email?: string | null;
  application_url?: string | null;
  notification_url?: string | null;
  contact_info?: string | null;
  application_instructions?: string | null;
  application_start_date?: string | null;
  application_deadline?: string | null;
  source_name?: string | null;
  source_url?: string | null;
  source_job_id?: string | null;
  status?: JobStatus;
  posted_at?: string;
}

export type UpdateJobInput = Partial<CreateJobInput> & {
  admin_edited?: boolean;
};
