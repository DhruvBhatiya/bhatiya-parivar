import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/family-auth';
import {
  CreateJobInput,
  JobCategory,
  JobDashboardStats,
  JobEmploymentType,
  JobListing,
  JobStatus,
  JobSyncLog,
  JobSyncSettings,
  JobWorkMode,
  UpdateJobInput,
} from '@/types/jobs';

const VALID_CATEGORIES: JobCategory[] = ['government', 'private'];
const VALID_WORK_MODES: JobWorkMode[] = ['Office', 'Remote', 'Hybrid'];
const VALID_EMPLOYMENT_TYPES: JobEmploymentType[] = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Temporary',
  'Regular',
];
const VALID_STATUSES: JobStatus[] = ['draft', 'published', 'closed', 'expired'];

export function slugifyJobTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72);
  return base || 'job-opportunity';
}

export async function generateUniqueJobSlug(title: string): Promise<string> {
  const base = slugifyJobTitle(title);
  if (!isSupabaseConfigured()) {
    return `${base}-${Date.now().toString(36)}`;
  }
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('jobs')
    .select('slug')
    .ilike('slug', `${base}%`);

  const existing = new Set((data || []).map((row: { slug: string }) => row.slug));
  if (!existing.has(base)) return base;

  let counter = 2;
  while (existing.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export function sanitizeOptionalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeOptionalDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

export function validateAndNormalizeJobInput(
  raw: Record<string, unknown>,
  isCreate: boolean
): { valid: true; data: CreateJobInput | UpdateJobInput } | { valid: false; error: string } {
  const title = typeof raw.title === 'string' ? raw.title.trim() : undefined;
  const description = typeof raw.description === 'string' ? raw.description.trim() : undefined;

  if (isCreate) {
    if (!title || title.length < 3) {
      return { valid: false, error: 'Job title must be at least 3 characters.' };
    }
    if (!description || description.length < 10) {
      return { valid: false, error: 'Job description must be at least 10 characters.' };
    }
  } else {
    if (title !== undefined && title.length < 3) {
      return { valid: false, error: 'Job title must be at least 3 characters.' };
    }
    if (description !== undefined && description.length < 10) {
      return { valid: false, error: 'Job description must be at least 10 characters.' };
    }
  }

  const category =
    typeof raw.category === 'string' && VALID_CATEGORIES.includes(raw.category as JobCategory)
      ? (raw.category as JobCategory)
      : isCreate
        ? 'private'
        : undefined;

  const workMode =
    raw.work_mode === null || raw.work_mode === ''
      ? null
      : typeof raw.work_mode === 'string' && VALID_WORK_MODES.includes(raw.work_mode as JobWorkMode)
        ? (raw.work_mode as JobWorkMode)
        : undefined;

  const employmentType =
    typeof raw.employment_type === 'string' &&
    VALID_EMPLOYMENT_TYPES.includes(raw.employment_type as JobEmploymentType)
      ? (raw.employment_type as JobEmploymentType)
      : isCreate
        ? 'Full-time'
        : undefined;

  const status =
    typeof raw.status === 'string' && VALID_STATUSES.includes(raw.status as JobStatus)
      ? (raw.status as JobStatus)
      : isCreate
        ? 'draft'
        : undefined;

  const parseNum = (v: unknown): number | null | undefined => {
    if (v === undefined) return undefined;
    if (v === null || v === '') return null;
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0) return null;
    return n;
  };

  const salaryMin = parseNum(raw.salary_min);
  const salaryMax = parseNum(raw.salary_max);
  if (
    salaryMin !== undefined &&
    salaryMax !== undefined &&
    salaryMin !== null &&
    salaryMax !== null &&
    salaryMin > salaryMax
  ) {
    return { valid: false, error: 'Minimum salary cannot exceed maximum salary.' };
  }

  const vacanciesRaw = parseNum(raw.vacancies);
  const vacancies =
    vacanciesRaw === undefined ? undefined : vacanciesRaw === null ? null : Math.floor(vacanciesRaw);

  let requiredSkills: string[] | undefined;
  if (Array.isArray(raw.required_skills)) {
    requiredSkills = raw.required_skills
      .map((s) => String(s).trim())
      .filter(Boolean)
      .slice(0, 30);
  } else if (typeof raw.required_skills === 'string') {
    requiredSkills = raw.required_skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 30);
  }

  const applicationEmail =
    raw.application_email === undefined
      ? undefined
      : typeof raw.application_email === 'string' && raw.application_email.trim()
        ? raw.application_email.trim()
        : null;

  if (applicationEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicationEmail)) {
    return { valid: false, error: 'Please provide a valid application email address.' };
  }

  const payload: UpdateJobInput = {};
  if (title !== undefined) payload.title = title;
  if (description !== undefined) payload.description = description;
  if (category !== undefined) payload.category = category;
  if (raw.department_name !== undefined)
    payload.department_name = typeof raw.department_name === 'string' ? raw.department_name.trim() || null : null;
  if (raw.company_name !== undefined)
    payload.company_name = typeof raw.company_name === 'string' ? raw.company_name.trim() || null : null;
  if (raw.company_logo !== undefined)
    payload.company_logo = sanitizeOptionalUrl(raw.company_logo as string | null);
  if (raw.qualification !== undefined)
    payload.qualification = typeof raw.qualification === 'string' ? raw.qualification.trim() || null : null;
  if (raw.experience !== undefined)
    payload.experience = typeof raw.experience === 'string' ? raw.experience.trim() || null : null;
  if (requiredSkills !== undefined) payload.required_skills = requiredSkills;
  if (salaryMin !== undefined) payload.salary_min = salaryMin;
  if (salaryMax !== undefined) payload.salary_max = salaryMax;
  if (raw.location !== undefined)
    payload.location =
      typeof raw.location === 'string' && raw.location.trim() ? raw.location.trim() : 'Gujarat';
  if (workMode !== undefined) payload.work_mode = workMode;
  if (employmentType !== undefined) payload.employment_type = employmentType;
  if (vacancies !== undefined) payload.vacancies = vacancies;
  if (applicationEmail !== undefined) payload.application_email = applicationEmail;
  if (raw.application_url !== undefined)
    payload.application_url = sanitizeOptionalUrl(raw.application_url as string | null);
  if (raw.notification_url !== undefined)
    payload.notification_url = sanitizeOptionalUrl(raw.notification_url as string | null);
  if (raw.contact_info !== undefined)
    payload.contact_info = typeof raw.contact_info === 'string' ? raw.contact_info.trim() || null : null;
  if (raw.application_instructions !== undefined)
    payload.application_instructions =
      typeof raw.application_instructions === 'string'
        ? raw.application_instructions.trim() || null
        : null;
  if (raw.application_start_date !== undefined)
    payload.application_start_date = sanitizeOptionalDate(raw.application_start_date as string | null);
  if (raw.application_deadline !== undefined)
    payload.application_deadline = sanitizeOptionalDate(raw.application_deadline as string | null);
  if (raw.source_name !== undefined)
    payload.source_name = typeof raw.source_name === 'string' ? raw.source_name.trim() || null : null;
  if (raw.source_url !== undefined)
    payload.source_url = sanitizeOptionalUrl(raw.source_url as string | null);
  if (raw.source_job_id !== undefined)
    payload.source_job_id = typeof raw.source_job_id === 'string' ? raw.source_job_id.trim() || null : null;
  if (status !== undefined) payload.status = status;

  return { valid: true, data: payload };
}

/**
 * Automatically marks published jobs past their application_deadline as 'expired'.
 */
export async function markExpiredJobs(): Promise<number> {
  if (!isSupabaseConfigured()) return 0;
  const supabase = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('jobs')
    .update({ status: 'expired' })
    .eq('status', 'published')
    .lt('application_deadline', today)
    .select('id');

  if (error) return 0;
  return data?.length || 0;
}

export async function getLastSuccessfulSyncAt(): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('job_sync_settings')
    .select('last_successful_sync_at')
    .limit(1)
    .maybeSingle();
  return data?.last_successful_sync_at || null;
}

export async function listPublicJobs(options?: {
  category?: JobCategory | 'all';
  includeExpired?: boolean;
}): Promise<JobListing[]> {
  if (!isSupabaseConfigured()) return [];
  await markExpiredJobs();

  const supabase = createAdminClient();
  let query = supabase
    .from('jobs')
    .select('*')
    .order('posted_at', { ascending: false });

  if (options?.includeExpired) {
    query = query.in('status', ['published', 'expired', 'closed']);
  } else {
    query = query.eq('status', 'published');
  }

  if (options?.category && options.category !== 'all') {
    query = query.eq('category', options.category);
  }

  const { data, error } = await query;
  if (error || !data) return [];
  return data as JobListing[];
}

export async function getPublicJobBySlug(
  slug: string,
  options?: { includeDraft?: boolean }
): Promise<JobListing | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createAdminClient();
  let query = supabase.from('jobs').select('*').eq('slug', slug);

  if (!options?.includeDraft) {
    query = query.in('status', ['published', 'expired', 'closed']);
  }

  const { data, error } = await query.maybeSingle();
  if (error || !data) return null;
  return data as JobListing;
}

export async function getRelatedJobs(job: JobListing, limit = 3): Promise<JobListing[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('status', 'published')
    .eq('category', job.category)
    .neq('id', job.id)
    .order('posted_at', { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  return data as JobListing[];
}

export async function listAllJobsForAdmin(): Promise<JobListing[]> {
  if (!isSupabaseConfigured()) return [];
  await markExpiredJobs();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as JobListing[];
}

export async function getJobDashboardStats(): Promise<JobDashboardStats> {
  const jobs = await listAllJobsForAdmin();
  const now = new Date();
  const sevenDaysOut = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const today = now.toISOString().slice(0, 10);

  return {
    totalJobs: jobs.length,
    governmentJobs: jobs.filter((j) => j.category === 'government').length,
    privateJobs: jobs.filter((j) => j.category === 'private').length,
    publishedJobs: jobs.filter((j) => j.status === 'published').length,
    draftJobs: jobs.filter((j) => j.status === 'draft').length,
    expiredJobs: jobs.filter((j) => j.status === 'expired').length,
    closedJobs: jobs.filter((j) => j.status === 'closed').length,
    closingSoonJobs: jobs.filter(
      (j) =>
        j.status === 'published' &&
        j.application_deadline !== null &&
        j.application_deadline >= today &&
        j.application_deadline <= sevenDaysOut
    ).length,
  };
}

export async function createJobRecord(
  input: CreateJobInput,
  createdBy = 'ADMIN'
): Promise<JobListing> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured on the server.');
  }
  const supabase = createAdminClient();
  const slug = await generateUniqueJobSlug(input.title);

  const { data, error } = await supabase
    .from('jobs')
    .insert({
      title: input.title,
      slug,
      category: input.category,
      department_name: input.department_name || null,
      company_name: input.company_name || null,
      company_logo: input.company_logo || null,
      description: input.description,
      qualification: input.qualification || null,
      experience: input.experience || null,
      required_skills: input.required_skills || [],
      salary_min: input.salary_min ?? null,
      salary_max: input.salary_max ?? null,
      salary_currency: input.salary_currency || 'INR',
      location: input.location || 'Gujarat',
      work_mode: input.work_mode || null,
      employment_type: input.employment_type || 'Full-time',
      vacancies: input.vacancies ?? null,
      application_email: input.application_email || null,
      application_url: input.application_url || null,
      notification_url: input.notification_url || null,
      contact_info: input.contact_info || null,
      application_instructions: input.application_instructions || null,
      application_start_date: input.application_start_date || null,
      application_deadline: input.application_deadline || null,
      source_name: input.source_name || (input.category === 'private' ? 'Bhatiya Parivar' : 'Manual / Admin'),
      source_url: input.source_url || null,
      source_job_id: input.source_job_id || null,
      status: input.status || 'draft',
      admin_edited: false,
      posted_at: input.posted_at || new Date().toISOString(),
      created_by: createdBy,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to create job listing.');
  }
  return data as JobListing;
}

export async function updateJobRecord(
  id: string,
  input: UpdateJobInput
): Promise<JobListing> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured on the server.');
  }
  const supabase = createAdminClient();
  const updatePayload: Record<string, unknown> = { ...input };
  if (input.admin_edited === undefined) {
    updatePayload.admin_edited = true;
  }

  const { data, error } = await supabase
    .from('jobs')
    .update(updatePayload)
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to update job listing.');
  }
  return data as JobListing;
}

export async function deleteJobRecord(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured on the server.');
  }
  const supabase = createAdminClient();
  const { error } = await supabase.from('jobs').delete().eq('id', id);
  if (error) {
    throw new Error(error.message || 'Failed to delete job listing.');
  }
}

export async function getJobSyncSettings(): Promise<JobSyncSettings | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('job_sync_settings')
    .select('*')
    .limit(1)
    .maybeSingle();
  return (data as JobSyncSettings) || null;
}

export async function updateJobSyncSettings(
  updates: Partial<
    Pick<
      JobSyncSettings,
      | 'ojas_enabled'
      | 'ojas_url'
      | 'maru_gujarat_enabled'
      | 'maru_gujarat_feed_url'
      | 'auto_publish_imported'
      | 'sync_frequency'
    >
  >,
  updatedBy = 'ADMIN'
): Promise<JobSyncSettings> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured on the server.');
  }
  const supabase = createAdminClient();
  const existing = await getJobSyncSettings();
  if (!existing) {
    const { data, error } = await supabase
      .from('job_sync_settings')
      .insert({ ...updates, updated_by: updatedBy })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to save sync settings.');
    return data as JobSyncSettings;
  }

  const { data, error } = await supabase
    .from('job_sync_settings')
    .update({ ...updates, updated_by: updatedBy })
    .eq('id', existing.id)
    .select('*')
    .single();
  if (error || !data) throw new Error(error?.message || 'Failed to update sync settings.');
  return data as JobSyncSettings;
}

export async function listJobSyncLogs(limit = 20): Promise<JobSyncLog[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('job_sync_logs')
    .select('*')
    .order('synced_at', { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  return data as JobSyncLog[];
}
