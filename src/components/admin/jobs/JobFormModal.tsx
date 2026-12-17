'use client';

import React, { useState } from 'react';
import { X, Save, Briefcase } from 'lucide-react';
import {
  JobCategory,
  JobEmploymentType,
  JobListing,
  JobStatus,
  JobWorkMode,
} from '@/types/jobs';

interface JobFormModalProps {
  initialJob?: JobListing | null;
  defaultCategory?: JobCategory;
  onClose: () => void;
  onSaved: () => void;
  onError: (msg: string) => void;
}

export default function JobFormModal({
  initialJob,
  defaultCategory = 'private',
  onClose,
  onSaved,
  onError,
}: JobFormModalProps) {
  const isEdit = Boolean(initialJob);
  const [saving, setSaving] = useState(false);

  const [category, setCategory] = useState<JobCategory>(
    initialJob?.category || defaultCategory
  );
  const [title, setTitle] = useState(initialJob?.title || '');
  const [companyName, setCompanyName] = useState(initialJob?.company_name || '');
  const [companyLogo, setCompanyLogo] = useState(initialJob?.company_logo || '');
  const [departmentName, setDepartmentName] = useState(initialJob?.department_name || '');
  const [description, setDescription] = useState(initialJob?.description || '');
  const [qualification, setQualification] = useState(initialJob?.qualification || '');
  const [experience, setExperience] = useState(initialJob?.experience || '');
  const [requiredSkills, setRequiredSkills] = useState(
    (initialJob?.required_skills || []).join(', ')
  );
  const [salaryMin, setSalaryMin] = useState(
    initialJob?.salary_min !== null && initialJob?.salary_min !== undefined
      ? String(initialJob.salary_min)
      : ''
  );
  const [salaryMax, setSalaryMax] = useState(
    initialJob?.salary_max !== null && initialJob?.salary_max !== undefined
      ? String(initialJob.salary_max)
      : ''
  );
  const [location, setLocation] = useState(initialJob?.location || 'Gujarat');
  const [workMode, setWorkMode] = useState<JobWorkMode | ''>(
    initialJob?.work_mode || (category === 'private' ? 'Office' : '')
  );
  const [employmentType, setEmploymentType] = useState<JobEmploymentType>(
    initialJob?.employment_type || 'Full-time'
  );
  const [vacancies, setVacancies] = useState(
    initialJob?.vacancies !== null && initialJob?.vacancies !== undefined
      ? String(initialJob.vacancies)
      : ''
  );
  const [applicationEmail, setApplicationEmail] = useState(
    initialJob?.application_email || ''
  );
  const [applicationUrl, setApplicationUrl] = useState(initialJob?.application_url || '');
  const [notificationUrl, setNotificationUrl] = useState(
    initialJob?.notification_url || ''
  );
  const [contactInfo, setContactInfo] = useState(initialJob?.contact_info || '');
  const [applicationInstructions, setApplicationInstructions] = useState(
    initialJob?.application_instructions || ''
  );
  const [applicationStartDate, setApplicationStartDate] = useState(
    initialJob?.application_start_date || ''
  );
  const [applicationDeadline, setApplicationDeadline] = useState(
    initialJob?.application_deadline || ''
  );
  const [sourceName, setSourceName] = useState(
    initialJob?.source_name || (defaultCategory === 'government' ? 'OJAS Gujarat' : 'Bhatiya Parivar')
  );
  const [sourceUrl, setSourceUrl] = useState(initialJob?.source_url || '');
  const [status, setStatus] = useState<JobStatus>(initialJob?.status || 'published');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        category,
        title,
        company_name: category === 'private' ? companyName : null,
        company_logo: category === 'private' ? companyLogo : null,
        department_name: category === 'government' ? departmentName : null,
        description,
        qualification,
        experience,
        required_skills: requiredSkills,
        salary_min: salaryMin === '' ? null : Number(salaryMin),
        salary_max: salaryMax === '' ? null : Number(salaryMax),
        location,
        work_mode: workMode === '' ? null : workMode,
        employment_type: employmentType,
        vacancies: vacancies === '' ? null : Number(vacancies),
        application_email: applicationEmail || null,
        application_url: applicationUrl || null,
        notification_url: notificationUrl || null,
        contact_info: contactInfo || null,
        application_instructions: applicationInstructions || null,
        application_start_date: applicationStartDate || null,
        application_deadline: applicationDeadline || null,
        source_name: sourceName || null,
        source_url: sourceUrl || null,
        status,
      };

      const url = isEdit ? `/api/admin/jobs/${initialJob!.id}` : '/api/admin/jobs';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        onError(data.error || 'Failed to save job listing.');
        return;
      }
      onSaved();
    } catch {
      onError('Network error while saving job listing.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-white dark:bg-[#112238] rounded-3xl border border-[#E2E8F0] dark:border-border shadow-2xl overflow-hidden my-6">
        <div className="px-6 py-4 bg-[#142B4A] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Briefcase className="w-5 h-5 text-[#D4A84F]" />
            <h2 className="text-base font-black">
              {isEdit ? 'Edit Job Listing' : 'Add New Job Listing'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Category & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as JobCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              >
                <option value="private">Private Sector</option>
                <option value="government">Government (OJAS / Manual)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as JobStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="closed">Closed</option>
                <option value="expired">Expired</option>
              </select>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
              Job Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Senior React Developer or Junior Clerk Recruitment"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
            />
          </div>

          {/* Company or Department */}
          {category === 'private' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Company name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Company Logo URL
                </label>
                <input
                  type="url"
                  value={companyLogo}
                  onChange={(e) => setCompanyLogo(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Department / Board Name
                </label>
                <input
                  type="text"
                  value={departmentName}
                  onChange={(e) => setDepartmentName(e.target.value)}
                  placeholder="e.g., GSSSB / GPSC / Gujarat Police"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                  Source Name
                </label>
                <input
                  type="text"
                  value={sourceName}
                  onChange={(e) => setSourceName(e.target.value)}
                  placeholder="OJAS Gujarat / Maru Gujarat"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
                />
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
              Job Description *
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Role responsibilities, eligibility, and notification details..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
            />
          </div>

          {/* Qualification, Experience, Skills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Education Qualification
              </label>
              <input
                type="text"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="e.g., B.E. / Graduate / 12th Pass"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Experience Required
              </label>
              <input
                type="text"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="e.g., Fresher / 2-4 Years"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
              Required Skills (comma separated)
            </label>
            <input
              type="text"
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
              placeholder="React, TypeScript, Communication"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
            />
          </div>

          {/* Location, Work Mode, Employment Type, Vacancies */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ahmedabad / Gujarat"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Work Mode
              </label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as JobWorkMode | '')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              >
                <option value="">Not Specified</option>
                <option value="Office">Office</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Employment Type
              </label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value as JobEmploymentType)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
                <option value="Regular">Regular</option>
                <option value="Temporary">Temporary</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Vacancies
              </label>
              <input
                type="number"
                min={0}
                value={vacancies}
                onChange={(e) => setVacancies(e.target.value)}
                placeholder="e.g., 5"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>
          </div>

          {/* Salary & Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Salary Min (INR)
              </label>
              <input
                type="number"
                min={0}
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                placeholder="Optional"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Salary Max (INR)
              </label>
              <input
                type="number"
                min={0}
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
                placeholder="Optional"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={applicationStartDate}
                onChange={(e) => setApplicationStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Application Deadline
              </label>
              <input
                type="date"
                value={applicationDeadline}
                onChange={(e) => setApplicationDeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>
          </div>

          {/* Application Links & Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Application URL (Official OJAS or Company)
              </label>
              <input
                type="url"
                value={applicationUrl}
                onChange={(e) => setApplicationUrl(e.target.value)}
                placeholder="https://ojas.gujarat.gov.in/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Official Notification URL
              </label>
              <input
                type="url"
                value={notificationUrl}
                onChange={(e) => setNotificationUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Application Email
              </label>
              <input
                type="email"
                value={applicationEmail}
                onChange={(e) => setApplicationEmail(e.target.value)}
                placeholder="hr@company.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Contact Information
              </label>
              <input
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="Phone or HR contact name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>
          </div>

          {category === 'government' && (
            <div>
              <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
                Source URL (for deduplication)
              </label>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#142B4A] dark:text-white mb-1">
              Application Instructions
            </label>
            <textarea
              rows={2}
              value={applicationInstructions}
              onChange={(e) => setApplicationInstructions(e.target.value)}
              placeholder="Optional step-by-step instructions for applicants..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-border bg-[#FAF8F2] dark:bg-surface text-sm text-[#142B4A] dark:text-white"
            />
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] dark:border-border flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold border border-[#E2E8F0] text-[#64748B] hover:bg-[#FAF8F2] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black bg-[#D4A84F] hover:bg-[#C2963D] text-[#142B4A] shadow-xs cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Job'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
