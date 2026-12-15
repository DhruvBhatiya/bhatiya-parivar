'use client';

import React, { useState } from 'react';
import { X, Save, UserPlus, Upload, Image as ImageIcon } from 'lucide-react';
import { FamilyMember, calculateAge } from '@/types/family';
import { useToast } from '@/components/Toast';

interface MemberFormModalProps {
  familyId: string;
  familyCode: string;
  defaultAddress?: string;
  member?: FamilyMember | null;
  onClose: () => void;
  onSaved: (member: FamilyMember) => void;
}

const RELATIONSHIP_OPTIONS = [
  'Self',
  'Wife',
  'Husband',
  'Son',
  'Daughter',
  'Father',
  'Mother',
  'Brother',
  'Sister',
  'Daughter-in-law',
  'Son-in-law',
  'Grandchild',
  'Other',
];

export default function MemberFormModal({
  familyId,
  familyCode,
  defaultAddress,
  member,
  onClose,
  onSaved,
}: MemberFormModalProps) {
  const { showToast } = useToast();
  const isEdit = Boolean(member);

  const [fullName, setFullName] = useState(member?.full_name || '');
  const [relationship, setRelationship] = useState(member?.relationship_to_head || 'Son');
  const [dob, setDob] = useState(member?.date_of_birth || '');
  const [gender, setGender] = useState<string>(member?.gender || '');
  const [mobile, setMobile] = useState(member?.mobile || '');
  const [email, setEmail] = useState(member?.email || '');
  const [maritalStatus, setMaritalStatus] = useState<string>(member?.marital_status || '');
  const [occupation, setOccupation] = useState(member?.occupation || '');
  const [education, setEducation] = useState(member?.education || '');
  const [address, setAddress] = useState(member?.address || defaultAddress || '');
  const [memberRole, setMemberRole] = useState<'Family Head' | 'Member'>(
    member?.member_role || 'Member'
  );
  const [communityStatus, setCommunityStatus] = useState<string>(
    member?.community_status || 'Active'
  );
  const [profilePhoto, setProfilePhoto] = useState<string>(member?.profile_photo || '');

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const calculatedAge = calculateAge(dob);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'members');
      fd.append('entityCode', member?.member_code || `${familyCode}-MEM`);
      const res = await fetch('/api/admin/families/photo', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.success) {
        setProfilePhoto(data.url);
        showToast('Member photograph uploaded', 'success');
      } else {
        showToast(data.error || 'Photo upload failed', 'error');
      }
    } catch {
      showToast('Failed to upload photograph', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        relationship_to_head: relationship.trim(),
        date_of_birth: dob || null,
        gender: gender || null,
        mobile: mobile.trim() || null,
        email: email.trim() || null,
        marital_status: maritalStatus || null,
        occupation: occupation.trim() || null,
        education: education.trim() || null,
        address: address.trim() || null,
        profile_photo: profilePhoto || null,
        member_role: memberRole,
        community_status: communityStatus,
      };

      const url = isEdit
        ? `/api/admin/families/${familyId}/members/${member!.id}`
        : `/api/admin/families/${familyId}/members`;
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message || 'Member saved successfully', 'success');
        onSaved(data.member);
      } else {
        showToast(data.error || 'Failed to save member', 'error');
      }
    } catch {
      showToast('Network error saving member', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-modal-title"
    >
      <div className="w-full max-w-xl my-8 rounded-3xl border border-border bg-surface shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface-subtle">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 id="member-modal-title" className="text-base font-bold text-text-primary">
                {isEdit ? `Edit Member (${member?.member_code})` : `Add Member to ${familyCode}`}
              </h2>
              <p className="text-xs text-text-secondary">
                Age is calculated dynamically from Date of Birth.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-xl text-text-muted hover:text-text-primary hover:bg-surface cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
          {/* Photo */}
          <div className="flex items-center gap-3.5 p-3 rounded-2xl border border-border bg-surface-subtle">
            <div className="w-12 h-12 rounded-xl border border-border bg-surface flex items-center justify-center overflow-hidden shrink-0">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Member" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="w-5 h-5 text-text-muted" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-text-primary">Profile Photo (Optional)</p>
              <p className="text-[11px] text-text-secondary">JPG, PNG, or WebP (max 5MB)</p>
            </div>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-surface hover:bg-surface-hover text-xs font-semibold text-text-primary cursor-pointer shrink-0">
              <Upload className="w-3.5 h-3.5 text-primary" />
              <span>{uploadingPhoto ? 'Uploading...' : 'Upload'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Member full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">
                Relationship to Family Head <span className="text-rose-500">*</span>
              </label>
              <select
                value={RELATIONSHIP_OPTIONS.includes(relationship) ? relationship : 'Other'}
                onChange={(e) => {
                  const val = e.target.value;
                  setRelationship(val);
                  if (val === 'Self') setMemberRole('Family Head');
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              >
                {RELATIONSHIP_OPTIONS.map((rel) => (
                  <option key={rel} value={rel}>
                    {rel}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">
                Date of Birth{' '}
                {calculatedAge !== null && (
                  <span className="ml-1 text-primary font-bold">({calculatedAge} yrs)</span>
                )}
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Mobile Number</label>
              <input
                type="tel"
                placeholder="+91 98250 00000"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Email Address</label>
              <input
                type="email"
                placeholder="member@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Marital Status</label>
              <select
                value={maritalStatus}
                onChange={(e) => setMaritalStatus(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              >
                <option value="">Select status</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Widowed">Widowed</option>
                <option value="Divorced">Divorced</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Occupation</label>
              <input
                type="text"
                placeholder="e.g., Engineer, Doctor, Homemaker"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Education</label>
              <input
                type="text"
                placeholder="e.g., B.E., MBBS, B.Com"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Family Role</label>
              <select
                value={memberRole}
                onChange={(e) => setMemberRole(e.target.value as 'Family Head' | 'Member')}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              >
                <option value="Member">Member</option>
                <option value="Family Head">Family Head</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Address</label>
              <input
                type="text"
                placeholder="Inherits family address if left blank"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Community Status</label>
              <select
                value={communityStatus}
                onChange={(e) => setCommunityStatus(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
              >
                <option value="Active">Active</option>
                <option value="Youth">Youth</option>
                <option value="Senior">Senior</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-hover text-xs font-semibold text-text-secondary cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{submitting ? 'Saving...' : isEdit ? 'Update Member' : 'Add Member'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
