'use client';

import React, { useState } from 'react';
import { X, Upload, Save, Users, Image as ImageIcon } from 'lucide-react';
import { Family } from '@/types/family';
import { useToast } from '@/components/Toast';

interface FamilyFormModalProps {
  family?: Family | null;
  onClose: () => void;
  onSaved: (family: Family) => void;
}

export default function FamilyFormModal({ family, onClose, onSaved }: FamilyFormModalProps) {
  const { showToast } = useToast();
  const isEdit = Boolean(family);

  const [familyName, setFamilyName] = useState(family?.family_name || '');
  const [familyHeadName, setFamilyHeadName] = useState(family?.family_head_name || '');
  const [primaryContact, setPrimaryContact] = useState(family?.primary_contact || '');
  const [alternateContact, setAlternateContact] = useState(family?.alternate_contact || '');
  const [email, setEmail] = useState(family?.email || '');
  const [address, setAddress] = useState(family?.address || '');
  const [city, setCity] = useState(family?.city || '');
  const [state, setState] = useState(family?.state || 'Gujarat');
  const [postalCode, setPostalCode] = useState(family?.postal_code || '');
  const [description, setDescription] = useState(family?.description || '');
  const [registrationDate, setRegistrationDate] = useState(
    family?.registration_date || new Date().toISOString().split('T')[0]
  );
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>(family?.status || 'ACTIVE');
  const [isPublic, setIsPublic] = useState<boolean>(family?.is_public ?? true);
  const [familyPhoto, setFamilyPhoto] = useState<string>(family?.family_photo || '');

  // Optional initial head details when creating
  const [headDob, setHeadDob] = useState('');
  const [headGender, setHeadGender] = useState('Male');
  const [headOccupation, setHeadOccupation] = useState('');
  const [headEducation, setHeadEducation] = useState('');

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'families');
      fd.append('entityCode', family?.family_code || 'NEW-FAM');
      const res = await fetch('/api/admin/families/photo', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.success) {
        setFamilyPhoto(data.url);
        showToast('Family photograph uploaded', 'success');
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
        family_name: familyName.trim(),
        family_head_name: familyHeadName.trim(),
        primary_contact: primaryContact.trim(),
        alternate_contact: alternateContact.trim() || null,
        email: email.trim() || null,
        address: address.trim(),
        city: city.trim(),
        state: state.trim() || 'Gujarat',
        postal_code: postalCode.trim() || null,
        description: description.trim() || null,
        registration_date: registrationDate,
        status,
        is_public: isPublic,
        family_photo: familyPhoto || null,
        ...(!isEdit
          ? {
              head_dob: headDob || null,
              head_gender: headGender || null,
              head_occupation: headOccupation.trim() || null,
              head_education: headEducation.trim() || null,
            }
          : {}),
      };

      const url = isEdit ? `/api/admin/families/${family!.id}` : '/api/admin/families';
      const method = isEdit ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message || 'Family saved successfully', 'success');
        onSaved(data.family);
      } else {
        showToast(data.error || 'Failed to save family', 'error');
      }
    } catch {
      showToast('Network error saving family', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="family-modal-title"
    >
      <div className="w-full max-w-2xl my-8 rounded-3xl border border-border bg-surface shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface-subtle">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 id="family-modal-title" className="text-base font-bold text-text-primary">
                {isEdit ? `Edit Family (${family?.family_code})` : 'Register New Family'}
              </h2>
              <p className="text-xs text-text-secondary">
                {isEdit
                  ? 'Update household details, address, and directory status.'
                  : 'A unique Family ID (e.g., BP-0003) and Head Member record will be created automatically.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-xl text-text-muted hover:text-text-primary hover:bg-surface transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
          {/* Photo Upload */}
          <div className="flex items-center gap-4 p-3.5 rounded-2xl border border-border bg-surface-subtle">
            <div className="w-16 h-16 rounded-2xl border border-border bg-surface flex items-center justify-center overflow-hidden shrink-0">
              {familyPhoto ? (
                <img src={familyPhoto} alt="Family" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="w-6 h-6 text-text-muted" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-text-primary">Family Photograph (Optional)</p>
              <p className="text-[11px] text-text-secondary">
                Stored securely in Supabase Storage (JPG, PNG, WebP up to 5MB).
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-surface hover:bg-surface-hover text-xs font-semibold text-text-primary cursor-pointer transition-colors shrink-0">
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
                Family Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Rameshbhai Bhatiya Family"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">
                Family Head Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Full name of head"
                value={familyHeadName}
                onChange={(e) => setFamilyHeadName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">
                Primary Contact Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="+91 98250 12345"
                value={primaryContact}
                onChange={(e) => setPrimaryContact(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">
                Alternate Contact Number
              </label>
              <input
                type="tel"
                placeholder="Optional"
                value={alternateContact}
                onChange={(e) => setAlternateContact(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Email Address</label>
              <input
                type="email"
                placeholder="family@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Registration Date</label>
              <input
                type="date"
                value={registrationDate}
                onChange={(e) => setRegistrationDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-secondary">
              Residential Address <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="House / Society / Street"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">
                City <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Rajkot"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">State</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Postal Code</label>
              <input
                type="text"
                placeholder="360001"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
              />
            </div>
          </div>

          {!isEdit && (
            <div className="p-4 rounded-2xl border border-border bg-surface-subtle space-y-3">
              <p className="text-xs font-bold text-text-primary">
                Family Head Profile Details (Optional)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-text-secondary">Date of Birth</label>
                  <input
                    type="date"
                    value={headDob}
                    onChange={(e) => setHeadDob(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-border bg-surface text-xs text-text-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-text-secondary">Gender</label>
                  <select
                    value={headGender}
                    onChange={(e) => setHeadGender(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-border bg-surface text-xs text-text-primary"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-text-secondary">Occupation</label>
                  <input
                    type="text"
                    placeholder="e.g., Business"
                    value={headOccupation}
                    onChange={(e) => setHeadOccupation(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-border bg-surface text-xs text-text-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-text-secondary">Education</label>
                  <input
                    type="text"
                    placeholder="e.g., B.Com"
                    value={headEducation}
                    onChange={(e) => setHeadEducation(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-border bg-surface text-xs text-text-primary"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-secondary">Family Description / Notes</label>
            <textarea
              rows={2}
              placeholder="Optional notes about the family..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary resize-none focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary cursor-pointer">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'INACTIVE')}
                  className="px-2.5 py-1.5 rounded-xl border border-border bg-surface-subtle text-xs font-semibold text-text-primary"
                >
                  <option value="ACTIVE">Active Record</option>
                  <option value="INACTIVE">Inactive Record</option>
                </select>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <span>Show in Public Directory (when enabled)</span>
              </label>
            </div>

            <div className="flex items-center gap-2.5 ml-auto">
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
                <span>{submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Family'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
