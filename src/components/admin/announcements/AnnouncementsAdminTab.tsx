'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Megaphone,
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  CheckCircle2,
  Archive,
  FileUp,
  Image as ImageIcon,
  X,
  Paperclip,
  AlertTriangle,
  Pin,
  Globe,
  RefreshCw,
} from 'lucide-react';
import { useToast } from '@/components/Toast';
import {
  ANNOUNCEMENT_CATEGORIES,
  AnnouncementPriority,
  AnnouncementStatus,
  CommunityAnnouncement,
} from '@/types/announcements';
import AnnouncementContentRenderer from '@/components/announcements/AnnouncementContentRenderer';

interface DraftAttachment {
  file_name: string;
  file_url: string;
  file_type: string;
  file_size: number;
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function toLocalDateTimeInput(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDate(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

export default function AnnouncementsAdminTab() {
  const { showToast } = useToast();
  const [announcements, setAnnouncements] = useState<CommunityAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AnnouncementStatus>('all');
  const [dateFilter, setDateFilter] = useState('');

  // Modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  // Form fields
  const [title, setTitle] = useState('');
  const [titleGu, setTitleGu] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [category, setCategory] = useState<string>(ANNOUNCEMENT_CATEGORIES[0]);
  const [shortDescription, setShortDescription] = useState('');
  const [shortDescriptionGu, setShortDescriptionGu] = useState('');
  const [content, setContent] = useState('');
  const [contentGu, setContentGu] = useState('');
  const [editorLangTab, setEditorLangTab] = useState<'en' | 'gu'>('en');
  const [featuredImage, setFeaturedImage] = useState<string>('');
  const [attachments, setAttachments] = useState<DraftAttachment[]>([]);
  const [priority, setPriority] = useState<AnnouncementPriority>('normal');
  const [status, setStatus] = useState<AnnouncementStatus>('draft');
  const [showOnHomepage, setShowOnHomepage] = useState(true);
  const [displayOrder, setDisplayOrder] = useState<number>(0);
  const [publishedAt, setPublishedAt] = useState<string>('');
  const [expiresAt, setExpiresAt] = useState<string>('');
  const [authorName, setAuthorName] = useState<string>('Bhatiya Parivar Admin');

  // Preview & Delete confirmation
  const [previewItem, setPreviewItem] = useState<Partial<CommunityAnnouncement> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CommunityAnnouncement | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (dateFilter) params.set('publishedDate', dateFilter);

      const res = await fetch(`/api/admin/announcements?${params.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load announcements');
      }
      setAnnouncements(data.announcements || []);
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load announcements',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter, dateFilter, showToast]);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  const openCreateModal = () => {
    setEditingId(null);
    setTitle('');
    setTitleGu('');
    setSlug('');
    setSlugEdited(false);
    setCategory(ANNOUNCEMENT_CATEGORIES[0]);
    setShortDescription('');
    setShortDescriptionGu('');
    setContent('');
    setContentGu('');
    setEditorLangTab('en');
    setFeaturedImage('');
    setAttachments([]);
    setPriority('normal');
    setStatus('draft');
    setShowOnHomepage(true);
    setDisplayOrder(0);
    setPublishedAt(toLocalDateTimeInput(new Date().toISOString()));
    setExpiresAt('');
    setAuthorName('Bhatiya Parivar Admin');
    setEditorOpen(true);
  };

  const openEditModal = (item: CommunityAnnouncement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setTitleGu(item.title_gu || '');
    setSlug(item.slug);
    setSlugEdited(true);
    setCategory(item.category);
    setShortDescription(item.short_description);
    setShortDescriptionGu(item.short_description_gu || '');
    setContent(item.content);
    setContentGu(item.content_gu || '');
    setEditorLangTab('en');
    setFeaturedImage(item.featured_image || '');
    setAttachments(
      (item.attachments || []).map((a) => ({
        file_name: a.file_name,
        file_url: a.file_url,
        file_type: a.file_type,
        file_size: a.file_size,
      }))
    );
    setPriority(item.priority);
    setStatus(item.status);
    setShowOnHomepage(item.show_on_homepage);
    setDisplayOrder(item.display_order || 0);
    setPublishedAt(toLocalDateTimeInput(item.published_at));
    setExpiresAt(toLocalDateTimeInput(item.expires_at));
    setAuthorName(item.author_name || 'Bhatiya Parivar Admin');
    setEditorOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugEdited) {
      setSlug(toSlug(val));
    }
  };

  const handleUpload = async (file: File, kind: 'image' | 'attachment') => {
    if (kind === 'image') setUploadingImage(true);
    else setUploadingAttachment(true);

    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', kind);

      const res = await fetch('/api/admin/announcements/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Upload failed');
      }

      if (kind === 'image') {
        setFeaturedImage(data.file_url);
        showToast('Featured image uploaded.', 'success');
      } else {
        setAttachments((prev) => [
          ...prev,
          {
            file_name: data.file_name,
            file_url: data.file_url,
            file_type: data.file_type,
            file_size: data.file_size,
          },
        ]);
        showToast('Attachment uploaded.', 'success');
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      if (kind === 'image') setUploadingImage(false);
      else setUploadingAttachment(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !shortDescription.trim() || !content.trim()) {
      showToast('Title, short description, and content are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        title_gu: titleGu.trim() || null,
        slug: slug.trim() || toSlug(title),
        category,
        short_description: shortDescription.trim(),
        short_description_gu: shortDescriptionGu.trim() || null,
        content: content.trim(),
        content_gu: contentGu.trim() || null,
        featured_image: featuredImage.trim() || null,
        priority,
        status,
        show_on_homepage: showOnHomepage,
        display_order: Number(displayOrder) || 0,
        published_at: publishedAt
          ? new Date(publishedAt).toISOString()
          : new Date().toISOString(),
        expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
        author_name: authorName.trim() || 'Bhatiya Parivar Admin',
        attachments,
      };

      const url = editingId
        ? `/api/admin/announcements/${editingId}`
        : '/api/admin/announcements';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save announcement');
      }

      showToast(
        editingId ? 'Announcement updated.' : 'Announcement created.',
        'success'
      );
      setEditorOpen(false);
      loadAnnouncements();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (
    id: string,
    patch: Record<string, unknown>,
    successMsg: string
  ) => {
    try {
      const res = await fetch(`/api/admin/announcements/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Update failed');
      }
      showToast(successMsg, 'success');
      loadAnnouncements();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/announcements/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Delete failed');
      }
      showToast('Announcement deleted.', 'success');
      setDeleteTarget(null);
      loadAnnouncements();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 sm:p-6 rounded-2xl border border-[#E2E8F0] bg-white dark:bg-[#112238] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FAF8F2] border border-[#D4A84F]/40 flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5 text-[#D4A84F]" />
          </div>
          <div>
            <h2 className="text-lg font-black text-[#142B4A] dark:text-white">
              Announcements &amp; Notice Board
            </h2>
            <p className="text-xs text-[#64748B]">
              Create, schedule, publish, and manage homepage notice board announcements.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadAnnouncements}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-[#E2E8F0] bg-white text-[#142B4A] hover:bg-[#FAF8F2] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#D4A84F]" />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#142B4A] text-white hover:bg-[#1D3B61] cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#D4A84F]" />
            New Announcement
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl border border-[#E2E8F0] bg-white dark:bg-[#112238] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-xs text-[#263238] focus:outline-none focus:border-[#142B4A]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-xs text-[#263238] focus:outline-none focus:border-[#142B4A]"
        >
          <option value="all">All Categories</option>
          {ANNOUNCEMENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | AnnouncementStatus)
          }
          className="px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-xs text-[#263238] focus:outline-none focus:border-[#142B4A]"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by publishing date"
          className="px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-xs text-[#263238] focus:outline-none focus:border-[#142B4A]"
        />
      </div>

      {/* Announcements List */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white dark:bg-[#112238] overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-[#64748B]">
            Loading announcements...
          </div>
        ) : announcements.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Megaphone className="w-6 h-6 text-[#D4A84F] mx-auto" />
            <p className="text-sm font-semibold text-[#142B4A]">
              No announcements found
            </p>
            <p className="text-xs text-[#64748B]">
              Create your first announcement to display it on the homepage notice board.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EAEAEA]">
            {announcements.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF8F2]/40 transition-colors"
              >
                <div className="min-w-0 space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#FAF8F2] text-[#142B4A] border border-[#EAEAEA]">
                      {item.category}
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${
                        item.status === 'published'
                          ? 'bg-[#ECFDF5] text-[#2E7D5B]'
                          : item.status === 'archived'
                          ? 'bg-[#F1F5F9] text-[#64748B]'
                          : 'bg-[#FFFBEB] text-[#C58A24]'
                      }`}
                    >
                      {item.status}
                    </span>

                    {item.priority === 'urgent' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FEF2F2] text-[#C44545]">
                        <AlertTriangle className="w-2.5 h-2.5" />
                        Urgent
                      </span>
                    )}
                    {item.priority === 'important' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FAF8F2] text-[#142B4A] border border-[#D4A84F]">
                        <Pin className="w-2.5 h-2.5 text-[#D4A84F]" />
                        Important
                      </span>
                    )}

                    {item.show_on_homepage && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#E8EDF3] text-[#142B4A]">
                        <Globe className="w-2.5 h-2.5 text-[#D4A84F]" />
                        Homepage (#{item.display_order})
                      </span>
                    )}

                    {(() => {
                      const hasAllGu =
                        Boolean(item.title_gu?.trim()) &&
                        Boolean(item.short_description_gu?.trim()) &&
                        Boolean(item.content_gu?.trim());
                      const hasAnyGu =
                        Boolean(item.title_gu?.trim()) ||
                        Boolean(item.short_description_gu?.trim()) ||
                        Boolean(item.content_gu?.trim());
                      return (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            hasAllGu
                              ? 'bg-[#ECFDF5] text-[#2E7D5B]'
                              : hasAnyGu
                              ? 'bg-[#FFFBEB] text-[#C58A24]'
                              : 'bg-[#F1F5F9] text-[#64748B]'
                          }`}
                        >
                          ગુજરાતી: {hasAllGu ? 'Complete' : hasAnyGu ? 'Translation Pending' : 'Not Available'}
                        </span>
                      );
                    })()}
                  </div>

                  <h3 className="text-sm font-bold text-[#142B4A] truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#64748B] line-clamp-1">
                    {item.short_description}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#64748B]">
                    <span>Publish: {formatDate(item.published_at)}</span>
                    {item.expires_at && (
                      <span>Expires: {formatDate(item.expires_at)}</span>
                    )}
                    {(item.attachments?.length || 0) > 0 && (
                      <span>{item.attachments?.length} attachment(s)</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E2E8F0] bg-white text-[#142B4A] hover:bg-[#FAF8F2] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#D4A84F]" />
                    Preview
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E2E8F0] bg-white text-[#142B4A] hover:bg-[#FAF8F2] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#D4A84F]" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleQuickPatch(
                        item.id,
                        {
                          status:
                            item.status === 'published' ? 'draft' : 'published',
                        },
                        item.status === 'published'
                          ? 'Announcement unpublished.'
                          : 'Announcement published.'
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E2E8F0] bg-white text-[#142B4A] hover:bg-[#FAF8F2] cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D5B]" />
                    {item.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>

                  {item.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickPatch(
                          item.id,
                          { status: 'archived' },
                          'Announcement archived.'
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#FAF8F2] cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      Archive
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#FECACA] bg-[#FEF2F2] text-[#C44545] hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142B4A]/40 backdrop-blur-xs">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#EAEAEA] bg-white shadow-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h3 className="text-base font-bold text-[#142B4A]">
                {editingId ? 'Edit Announcement' : 'Create Announcement'}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#FAF8F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Language Content Tabs */}
              <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-2">
                <button
                  type="button"
                  onClick={() => setEditorLangTab('en')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    editorLangTab === 'en'
                      ? 'bg-[#142B4A] text-white'
                      : 'bg-[#FAF8F2] text-[#142B4A] hover:bg-[#E8EDF3]'
                  }`}
                >
                  English Content
                </button>
                <button
                  type="button"
                  onClick={() => setEditorLangTab('gu')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    editorLangTab === 'gu'
                      ? 'bg-[#142B4A] text-white'
                      : 'bg-[#FAF8F2] text-[#142B4A] hover:bg-[#E8EDF3]'
                  }`}
                >
                  Gujarati Content (ગુજરાતી)
                </button>
              </div>

              {editorLangTab === 'en' ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                        Announcement Title (English) *
                      </label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => handleTitleChange(e.target.value)}
                        placeholder="e.g., Annual General Meeting & Diwali Milan 2026"
                        className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238] focus:outline-none focus:border-[#142B4A]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                        URL Slug *
                      </label>
                      <input
                        type="text"
                        required
                        value={slug}
                        onChange={(e) => {
                          setSlugEdited(true);
                          setSlug(toSlug(e.target.value));
                        }}
                        placeholder="annual-general-meeting-2026"
                        className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238] focus:outline-none focus:border-[#142B4A]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                        Category *
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238] bg-white focus:outline-none focus:border-[#142B4A]"
                      >
                        {ANNOUNCEMENT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                      Short Description (English) *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={shortDescription}
                      onChange={(e) => setShortDescription(e.target.value)}
                      placeholder="Brief 1–2 line summary displayed in the scrolling notice board..."
                      className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238] focus:outline-none focus:border-[#142B4A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                      Full Announcement Content (English) *
                    </label>
                    <textarea
                      required
                      rows={6}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Full announcement details. Supports paragraphs, ## headings, **bold**, and - bullet points."
                      className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238] focus:outline-none focus:border-[#142B4A]"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                      Announcement Title (ગુજરાતી)
                    </label>
                    <input
                      type="text"
                      value={titleGu}
                      onChange={(e) => setTitleGu(e.target.value)}
                      placeholder="ગુજરાતી શીર્ષક દાખલ કરો..."
                      className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238] focus:outline-none focus:border-[#142B4A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                      Short Description (ગુજરાતી)
                    </label>
                    <textarea
                      rows={2}
                      value={shortDescriptionGu}
                      onChange={(e) => setShortDescriptionGu(e.target.value)}
                      placeholder="નોટિસ બોર્ડ માટે ટૂંકો સારાંશ..."
                      className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238] focus:outline-none focus:border-[#142B4A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                      Full Announcement Content (ગુજરાતી)
                    </label>
                    <textarea
                      rows={6}
                      value={contentGu}
                      onChange={(e) => setContentGu(e.target.value)}
                      placeholder="સંપૂર્ણ જાહેરાતની વિગતો..."
                      className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238] focus:outline-none focus:border-[#142B4A]"
                    />
                  </div>
                </>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as AnnouncementPriority)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238] bg-white"
                  >
                    <option value="normal">Normal</option>
                    <option value="important">Important</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as AnnouncementStatus)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238] bg-white"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={displayOrder}
                    onChange={(e) =>
                      setDisplayOrder(parseInt(e.target.value, 10) || 0)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Publishing Date
                  </label>
                  <input
                    type="datetime-local"
                    value={publishedAt}
                    onChange={(e) => setPublishedAt(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Author / Department
                  </label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Bhatiya Parivar Committee"
                    className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs text-[#263238]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#142B4A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOnHomepage}
                  onChange={(e) => setShowOnHomepage(e.target.checked)}
                  className="rounded border-[#CBD5E1]"
                />
                Show in Homepage Notice Board Marquee
              </label>

              {/* Featured Image & Attachments */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EAEAEA]">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#142B4A]">
                    Featured Image (Optional)
                  </label>
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-[#CBD5E1] hover:border-[#D4A84F] text-xs font-medium text-[#142B4A] cursor-pointer">
                    <ImageIcon className="w-4 h-4 text-[#D4A84F]" />
                    <span>
                      {uploadingImage ? 'Uploading...' : 'Upload Image'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      disabled={uploadingImage}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUpload(f, 'image');
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {featuredImage && (
                    <div className="flex items-center gap-2 text-xs text-[#64748B]">
                      <span className="truncate flex-1">{featuredImage}</span>
                      <button
                        type="button"
                        onClick={() => setFeaturedImage('')}
                        className="text-[#C44545] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#142B4A]">
                    Attachments (PDF, DOC, DOCX, JPG, PNG)
                  </label>
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-[#CBD5E1] hover:border-[#D4A84F] text-xs font-medium text-[#142B4A] cursor-pointer">
                    <FileUp className="w-4 h-4 text-[#D4A84F]" />
                    <span>
                      {uploadingAttachment ? 'Uploading...' : 'Add Attachment'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.txt"
                      className="hidden"
                      disabled={uploadingAttachment}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUpload(f, 'attachment');
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {attachments.length > 0 && (
                    <ul className="space-y-1">
                      {attachments.map((att, idx) => (
                        <li
                          key={`${att.file_url}-${idx}`}
                          className="flex items-center justify-between gap-2 text-xs text-[#263238] bg-[#FAF8F2] px-2.5 py-1 rounded-lg border border-[#EAEAEA]"
                        >
                          <span className="flex items-center gap-1.5 truncate">
                            <Paperclip className="w-3 h-3 text-[#D4A84F] shrink-0" />
                            <span className="truncate">{att.file_name}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setAttachments((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="text-[#C44545] hover:underline shrink-0 cursor-pointer"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#EAEAEA]">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewItem({
                      title: title || 'Untitled Announcement',
                      category,
                      short_description: shortDescription,
                      content,
                      featured_image: featuredImage || null,
                      priority,
                      published_at: publishedAt || new Date().toISOString(),
                      author_name: authorName,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#E2E8F0] text-[#142B4A] hover:bg-[#FAF8F2] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#D4A84F]" />
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#142B4A] text-white hover:bg-[#1D3B61] disabled:opacity-60 cursor-pointer"
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                    ? 'Save Changes'
                    : 'Create Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142B4A]/40 backdrop-blur-xs"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-[#EAEAEA] bg-white shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Announcement Preview
              </span>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1 rounded-lg text-[#64748B] hover:bg-[#FAF8F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <span className="inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#FAF8F2] text-[#142B4A] border border-[#EAEAEA]">
                {previewItem.category}
              </span>
              <h3 className="text-xl font-bold text-[#142B4A]">
                {previewItem.title}
              </h3>
              <p className="text-xs text-[#64748B]">
                {previewItem.short_description}
              </p>
            </div>

            {previewItem.featured_image && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={previewItem.featured_image}
                alt={previewItem.title || 'Preview'}
                className="w-full max-h-64 object-cover rounded-xl border border-[#EAEAEA]"
              />
            )}

            <AnnouncementContentRenderer content={previewItem.content || ''} />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142B4A]/40 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-[#EAEAEA] bg-white shadow-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#142B4A]">
              Delete Announcement?
            </h3>
            <p className="text-xs text-[#64748B]">
              Are you sure you want to permanently delete{' '}
              <strong className="text-[#142B4A]">{deleteTarget.title}</strong>?
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-[#E2E8F0] text-[#64748B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-[#C44545] text-white hover:bg-[#B03838] disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
