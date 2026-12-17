'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Lock,
  LogOut,
  Video,
  Image as ImageIcon,
  Upload,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Play,
  Key,
  ExternalLink,
  RefreshCw,
  Eye,
  FileVideo,
  X,
  Cloud,
  HardDrive,
  Calendar,
  Plus,
  Users,
  Wallet,
  Clock,
  TrendingUp,
  Award,
  ShieldCheck,
  Cake
} from 'lucide-react';
import { Youtube } from '@/components/BrandIcons';
import { useToast } from '@/components/Toast';
import VideoModal from '@/components/VideoModal';
import PhotoLightbox from '@/components/PhotoLightbox';
import BhatiyaLogo from '@/components/BhatiyaLogo';
import CreateEventForm from '@/components/admin/CreateEventForm';
import ManageEventsTab from '@/components/admin/ManageEventsTab';
import EditEventModal from '@/components/admin/EditEventModal';
import ManageMembersTab from '@/components/admin/yuva/ManageMembersTab';
import ContributionDashboardTab from '@/components/admin/yuva/ContributionDashboardTab';
import PendingPaymentsTab from '@/components/admin/yuva/PendingPaymentsTab';
import ExpensesManagementTab from '@/components/admin/yuva/ExpensesManagementTab';
import DesignationManagementTab from '@/components/admin/yuva/DesignationManagementTab';
import FinancialLedgerAuditTab from '@/components/admin/yuva/FinancialLedgerAuditTab';
import FamilyManagementClient from '@/components/admin/family/FamilyManagementClient';
import BirthdayAdminTab from '@/components/admin/family/BirthdayAdminTab';
import YuvaCommitteeMembersClient from '@/components/admin/yuva/YuvaCommitteeMembersClient';
import { YouTubeVideo, Photo, EventItem } from '@/types';
import { compressImage } from '@/lib/image-compression';
import { DotPattern } from '@/components/magicui/dot-pattern';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { ShimmerButton } from '@/components/magicui/shimmer-button';
import { NumberTicker } from '@/components/magicui/number-ticker';

type TabType =
  | 'manage-events'
  | 'create-event'
  | 'families'
  | 'birthdays'
  | 'yuva-committee-db'
  | 'yuva-members'
  | 'yuva-contributions'
  | 'yuva-pending'
  | 'yuva-expenses'
  | 'yuva-designations'
  | 'yuva-audit'
  | 'upload-video'
  | 'upload-photo'
  | 'manage-videos'
  | 'manage-photos'
  | 'settings';

export default function AdminPage() {
  const { showToast } = useToast();

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<TabType>('manage-events');

  // Events State
  const [events, setEvents] = useState<EventItem[]>([]);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

  // Video Upload State
  const [videoTitle, setVideoTitle] = useState('');
  const [videoDescription, setVideoDescription] = useState('');
  const [videoPrivacy, setVideoPrivacy] = useState<'public' | 'unlisted' | 'private'>('public');
  const [videoTags, setVideoTags] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);

  // Photo Upload State
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoDescription, setPhotoDescription] = useState('');
  const [photoCategory, setPhotoCategory] = useState('Landscape');
  const [photoTags, setPhotoTags] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoProgress, setPhotoProgress] = useState(0);
  const [isDriveConnected, setIsDriveConnected] = useState(false);
  const [photoStorage, setPhotoStorage] = useState<'auto' | 'drive' | 'local'>('auto');
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionStats, setCompressionStats] = useState<{
    originalSize: string;
    compressedSize: string;
    savedPercent: number;
    wasCompressed: boolean;
  } | null>(null);

  // Data lists
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Modals
  const [previewVideo, setPreviewVideo] = useState<YouTubeVideo | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<Photo | null>(null);
  const [editingPhoto, setEditingPhoto] = useState<Photo | null>(null);

  // File input refs
  const videoInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Check auth on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/admin/auth');
        const data = await res.json();
        setIsAuthenticated(data.authenticated || false);
      } catch {
        setIsAuthenticated(false);
      }
    }
    checkAuth();
  }, []);

  // Fetch videos, photos, and events once authenticated
  const loadDashboardData = async () => {
    setLoadingData(true);
    try {
      const [vRes, pRes, eRes] = await Promise.all([
        fetch('/api/youtube/videos').then((r) => r.json()),
        fetch('/api/photos').then((r) => r.json()),
        fetch('/api/events?all=true').then((r) => r.json()),
      ]);
      if (vRes.videos) setVideos(vRes.videos);
      if (pRes.photos) setPhotos(pRes.photos);
      if (eRes.events) setEvents(eRes.events);
      if (pRes.isDriveConnected !== undefined) setIsDriveConnected(pRes.isDriveConnected);
    } catch (err: any) {
      showToast('Error loading dashboard data', 'error');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated]);

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      showToast('Please enter the admin password', 'warning');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setIsAuthenticated(true);
        showToast('Welcome back to Admin Studio!', 'success');
      } else {
        showToast(data.error || 'Invalid password. (Default is: admin)', 'error');
      }
    } catch {
      showToast('Network error during authentication', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
      setIsAuthenticated(false);
      setPassword('');
      showToast('Logged out of Admin Studio', 'info');
    } catch {
      setIsAuthenticated(false);
    }
  };

  // Handle Video Upload
  const handleVideoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim()) {
      showToast('Please specify a video title.', 'warning');
      return;
    }
    if (!videoFile) {
      showToast('Please select a video file to upload.', 'warning');
      return;
    }

    setVideoUploading(true);
    setVideoProgress(15);

    try {
      const formData = new FormData();
      formData.append('title', videoTitle);
      formData.append('description', videoDescription);
      formData.append('privacyStatus', videoPrivacy);
      formData.append('tags', videoTags);
      formData.append('video', videoFile);

      // Simulate step progress
      const progressTimer = setInterval(() => {
        setVideoProgress((p) => (p < 85 ? p + 12 : p));
      }, 400);

      const res = await fetch('/api/youtube/upload', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressTimer);
      setVideoProgress(100);

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Video upload failed.');
      }

      showToast(data.message || 'Video uploaded successfully to YouTube!', 'success');
      // Reset form
      setVideoTitle('');
      setVideoDescription('');
      setVideoTags('');
      setVideoFile(null);
      if (videoInputRef.current) videoInputRef.current.value = '';
      loadDashboardData();
      setActiveTab('manage-videos');
    } catch (err: any) {
      showToast(err.message || 'Failed to upload video.', 'error');
    } finally {
      setVideoUploading(false);
      setVideoProgress(0);
    }
  };

  // Handle Photo File Select with Client-Side Compression
  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      showToast('Image file exceeds 25MB. Please choose a smaller image.', 'warning');
      return;
    }

    setIsCompressing(true);
    setCompressionStats(null);

    try {
      const result = await compressImage(file, {
        maxDimension: 2048,
        quality: 0.82,
        skipIfSmallerThanBytes: 300 * 1024,
      });

      setPhotoFile(result.file);
      setPhotoPreview(result.previewUrl);
      setCompressionStats({
        originalSize: result.originalSizeFormatted,
        compressedSize: result.compressedSizeFormatted,
        savedPercent: result.savedPercent,
        wasCompressed: result.wasCompressed,
      });

      if (result.wasCompressed && result.savedPercent > 0) {
        showToast(
          `Image optimized: ${result.originalSizeFormatted} → ${result.compressedSizeFormatted} (${result.savedPercent}% reduction)`,
          'info'
        );
      }
    } catch (err: any) {
      console.warn('Compression fallback to original image:', err);
      showToast(err.message || 'Image compression failed, using original file.', 'warning');
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } finally {
      setIsCompressing(false);
    }
  };

  // Handle Photo Upload
  const handlePhotoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (photoUploading || isCompressing) return;

    if (!photoTitle.trim()) {
      showToast('Please enter a photo title.', 'warning');
      return;
    }
    if (!photoFile) {
      showToast('Please choose an image file to upload.', 'warning');
      return;
    }

    setPhotoUploading(true);
    setPhotoProgress(20);

    try {
      const formData = new FormData();
      formData.append('title', photoTitle);
      formData.append('description', photoDescription);
      formData.append('category', photoCategory);
      formData.append('tags', photoTags);
      formData.append('storage', photoStorage);
      formData.append('photo', photoFile);

      const progressTimer = setInterval(() => {
        setPhotoProgress((p) => (p < 85 ? p + 15 : p));
      }, 250);

      const res = await fetch('/api/photos', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressTimer);
      setPhotoProgress(100);

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Photo upload failed');
      }

      showToast(data.message || 'Photo uploaded and added to your gallery!', 'success');
      setPhotoTitle('');
      setPhotoDescription('');
      setPhotoTags('');
      setPhotoFile(null);
      setPhotoPreview(null);
      setCompressionStats(null);
      if (photoInputRef.current) photoInputRef.current.value = '';
      loadDashboardData();
      setActiveTab('manage-photos');
    } catch (err: any) {
      showToast(err.message || 'Photo upload error.', 'error');
    } finally {
      setPhotoUploading(false);
      setPhotoProgress(0);
    }
  };

  // Delete Video
  const handleDeleteVideo = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to remove "${title}"?`)) return;
    try {
      const res = await fetch(`/api/youtube/videos/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Video removed successfully.', 'success');
        loadDashboardData();
      } else {
        showToast(data.error || 'Failed to remove video', 'error');
      }
    } catch {
      showToast('Network error deleting video', 'error');
    }
  };

  // Delete Photo
  const handleDeletePhoto = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      const res = await fetch(`/api/photos/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Photo deleted successfully.', 'success');
        loadDashboardData();
      } else {
        showToast(data.error || 'Failed to delete photo', 'error');
      }
    } catch {
      showToast('Network error deleting photo', 'error');
    }
  };

  // Edit Photo Save
  const handleSavePhotoEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;

    try {
      const res = await fetch(`/api/photos/${editingPhoto.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editingPhoto.title,
          description: editingPhoto.description,
          category: editingPhoto.category,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Photo metadata updated!', 'success');
        setEditingPhoto(null);
        loadDashboardData();
      } else {
        showToast(data.error || 'Failed to update photo', 'error');
      }
    } catch {
      showToast('Error saving changes', 'error');
    }
  };

  // Loading state while checking auth
  if (isAuthenticated === null) {
    return (
      <div className="py-28 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-xs text-text-muted">Verifying Studio Permissions...</p>
        </div>
      </div>
    );
  }

  // Login Gate
  if (!isAuthenticated) {
    return (
      <div className="relative min-h-[calc(100vh-4.5rem)] py-16 sm:py-24 px-4 flex items-center justify-center overflow-hidden">
        <DotPattern className="opacity-30 [mask-image:radial-gradient(600px_circle_at_center,white,transparent)] -z-10" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />
        <BlurFade inView className="max-w-md w-full">
          <div className="relative overflow-hidden w-full p-8 rounded-3xl border border-border/80 bg-surface/95 backdrop-blur-md shadow-2xl space-y-6">
            <BorderBeam size={140} duration={10} colorFrom="#142B4A" colorTo="#D4A84F" />
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-md">
              <Shield className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-text-primary">
              Creator Studio Login
            </h1>
            <p className="text-xs text-text-secondary">
              Enter your admin passphrase to manage YouTube uploads, channel feed, and photo gallery.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary">
                Admin Passphrase
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="Enter admin password (default: admin)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
                />
              </div>
            </div>

            <ShimmerButton
              type="submit"
              disabled={authLoading}
              className="w-full gap-2 py-3 px-4 font-semibold disabled:opacity-50"
            >
              {authLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Key className="w-4 h-4" />
                  <span>Authenticate Session</span>
                </>
              )}
            </ShimmerButton>
          </form>

          <div className="p-3 rounded-xl bg-surface-subtle border border-border text-[11px] text-text-muted text-center leading-relaxed">
            Tip: Default password is <span className="font-mono text-primary font-bold">admin</span>. You can customize this in your <code className="text-text-primary font-mono">.env</code> file under <code className="text-text-primary font-mono">ADMIN_PASSWORD</code>.
          </div>
          </div>
        </BlurFade>
      </div>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <div className="relative py-8 sm:py-12 overflow-hidden">
      <DotPattern className="opacity-15 [mask-image:radial-gradient(900px_circle_at_top,white,transparent)] -z-10" />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        {/* Top Control Header */}
        <BlurFade inView>
          <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl border border-border/80 bg-surface/95 backdrop-blur-md shadow-xs">
            <BorderBeam size={150} duration={12} colorFrom="#142B4A" colorTo="#D4A84F" />
          <div className="flex items-center gap-3.5">
            <BhatiyaLogo size="lg" variant="mark" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-text-primary">
                  Bhatiya Parivar Admin Studio
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                  Authorized
                </span>
              </div>
              <p className="text-xs text-text-secondary">
                Manage Bhatiya Parivar events, separate Google Drive media folders, videos, and photo archives.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={loadDashboardData}
              disabled={loadingData}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-border bg-surface-subtle hover:bg-surface text-text-secondary transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin text-primary' : ''}`} />
              <span>Sync</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-500/20 text-rose-600 bg-rose-500/5 hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
          </div>
        </BlurFade>

        {/* Studio Quick Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-text-muted uppercase">Events</span>
              <div className="text-2xl font-black text-text-primary mt-0.5"><NumberTicker value={events.length} /></div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-text-muted uppercase">YouTube Videos</span>
              <div className="text-2xl font-black text-rose-600 mt-0.5"><NumberTicker value={videos.length} /></div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center">
              <Video className="w-5 h-5" />
            </div>
          </div>
          <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-text-muted uppercase">Gallery Photos</span>
              <div className="text-2xl font-black text-amber-600 mt-0.5"><NumberTicker value={photos.length} /></div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <ImageIcon className="w-5 h-5" />
            </div>
          </div>
          <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-text-muted uppercase">Cloud Sync</span>
              <div className="text-sm font-bold text-emerald-600 mt-1">{isDriveConnected ? 'Drive Connected' : 'Local / Auto'}</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <Cloud className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-border pb-3 no-scrollbar">
          {[
            { id: 'manage-events', label: `Events & Sammelan (${events.length})`, icon: Calendar },
            { id: 'create-event', label: 'Create Event', icon: Plus },
            { id: 'families', label: 'Family Management', icon: Users },
            { id: 'birthdays', label: 'Birthday Wishes', icon: Cake },
            { id: 'yuva-committee-db', label: 'Committee Registry', icon: Award },
            { id: 'yuva-members', label: 'Yuva Members', icon: Users },
            { id: 'yuva-contributions', label: '₹50 Contributions', icon: Wallet },
            { id: 'yuva-pending', label: 'Pending Dues', icon: Clock },
            { id: 'yuva-expenses', label: 'Expenses', icon: TrendingUp },
            { id: 'yuva-designations', label: 'Designations', icon: Award },
            { id: 'yuva-audit', label: 'Financial Audit', icon: ShieldCheck },
            { id: 'upload-video', label: 'Upload Video to YouTube', icon: Video },
            { id: 'upload-photo', label: 'Upload Photo to Gallery', icon: ImageIcon },
            { id: 'manage-videos', label: `Manage Videos (${videos.length})`, icon: Youtube },
            { id: 'manage-photos', label: `Manage Photos (${photos.length})`, icon: Upload },
            { id: 'settings', label: 'Google OAuth & Settings', icon: Key },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                  isActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-surface border border-border text-text-secondary hover:text-text-primary hover:bg-surface-hover'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB: Manage Events */}
        {activeTab === 'manage-events' && (
          <ManageEventsTab
            events={events}
            onEditEvent={(ev) => setEditingEvent(ev)}
            onRefresh={loadDashboardData}
            onCreateNew={() => setActiveTab('create-event')}
          />
        )}

        {/* TAB: Yuva Committee Members */}
        {activeTab === 'families' && <FamilyManagementClient />}

        {activeTab === 'birthdays' && <BirthdayAdminTab />}

        {activeTab === 'yuva-committee-db' && <YuvaCommitteeMembersClient />}

        {activeTab === 'yuva-members' && <ManageMembersTab />}

        {/* TAB: Yuva ₹50 Contributions Dashboard */}
        {activeTab === 'yuva-contributions' && <ContributionDashboardTab />}

        {/* TAB: Yuva Pending Dues & Reminders */}
        {activeTab === 'yuva-pending' && <PendingPaymentsTab />}

        {/* TAB: Yuva Committee Expenses */}
        {activeTab === 'yuva-expenses' && <ExpensesManagementTab />}

        {/* TAB: Yuva Designations */}
        {activeTab === 'yuva-designations' && <DesignationManagementTab />}

        {/* TAB: Yuva Financial Audit Ledger */}
        {activeTab === 'yuva-audit' && <FinancialLedgerAuditTab />}

        {/* TAB: Create Event */}
        {activeTab === 'create-event' && (
          <CreateEventForm
            isDriveConnected={isDriveConnected}
            onSuccess={() => {
              loadDashboardData();
              setActiveTab('manage-events');
            }}
          />
        )}

        {/* TAB 1: Upload Video to YouTube */}
        {activeTab === 'upload-video' && (
          <div className="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-md space-y-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-rose-500 text-xs font-bold uppercase tracking-wider">
                <Youtube className="w-4 h-4 fill-rose-500" />
                <span>YouTube Data API v3 Direct Uploader</span>
              </div>
              <h2 className="text-xl font-bold text-text-primary">
                Publish a Video to Your YouTube Channel
              </h2>
              <p className="text-xs text-text-secondary">
                Upload your video binary directly to YouTube. It will appear on your channel and sync automatically to your website.
              </p>
            </div>

            <form onSubmit={handleVideoUpload} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary">
                  Video Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 4K Cinematic Travel: Dolomites in Autumn"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary">
                  Description
                </label>
                <textarea
                  rows={4}
                  placeholder="Tell your viewers what the video is about, links, equipment used..."
                  value={videoDescription}
                  onChange={(e) => setVideoDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-secondary">
                    Privacy Status
                  </label>
                  <select
                    value={videoPrivacy}
                    onChange={(e) => setVideoPrivacy(e.target.value as any)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                  >
                    <option value="public">Public (Visible to everyone)</option>
                    <option value="unlisted">Unlisted (Anyone with link)</option>
                    <option value="private">Private (Only you)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-secondary">
                    Tags (Comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="Next.js, Travel, 4K, Filmmaking"
                    value={videoTags}
                    onChange={(e) => setVideoTags(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                  />
                </div>
              </div>

              {/* Video File Picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary">
                  Video File (MP4, MOV, WebM) <span className="text-rose-500">*</span>
                </label>
                <div
                  onClick={() => videoInputRef.current?.click()}
                  className="border-2 border-dashed border-border hover:border-primary/50 bg-surface-subtle hover:bg-surface-hover rounded-2xl p-6 text-center cursor-pointer transition-colors space-y-2"
                >
                  <FileVideo className="w-8 h-8 text-primary mx-auto" />
                  <div className="text-xs font-medium text-text-primary">
                    {videoFile ? (
                      <span className="text-primary font-bold">{videoFile.name} ({(videoFile.size / (1024 * 1024)).toFixed(1)} MB)</span>
                    ) : (
                      'Click or drag video file here to upload'
                    )}
                  </div>
                  <p className="text-[11px] text-text-muted">
                    Supports MP4, WebM, MOV up to 100MB direct upload
                  </p>
                </div>
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </div>

              {/* Progress Bar */}
              {videoUploading && (
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-xs font-semibold text-text-secondary">
                    <span>Uploading to YouTube...</span>
                    <span>{videoProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className="h-full bg-rose-600 transition-all duration-300"
                      style={{ width: `${videoProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={videoUploading}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-semibold text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-600/20 transition-all disabled:opacity-50"
              >
                {videoUploading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Upload & Publish to YouTube</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: Upload Photo to Gallery */}
        {activeTab === 'upload-photo' && (
          <div className="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-md space-y-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider">
                <ImageIcon className="w-4 h-4" />
                <span>Gallery Image Storage</span>
              </div>
              <h2 className="text-xl font-bold text-text-primary">
                Add a Photo to Your Portfolio Gallery
              </h2>
              <p className="text-xs text-text-secondary">
                Upload photography with title, high resolution image, and category tags.
              </p>
            </div>

            {/* Google Drive Status Banner */}
            <div className="p-4 rounded-2xl border border-border bg-surface-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isDriveConnected ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                }`}>
                  <Cloud className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-text-primary">
                      {isDriveConnected ? 'Google Drive Cloud Storage Connected' : 'Local Storage Mode'}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      isDriveConnected
                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                    }`}>
                      {isDriveConnected ? 'Drive Active' : 'Drive Not Linked'}
                    </span>
                  </div>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    {isDriveConnected
                      ? 'Images upload directly to your Google Drive and serve worldwide via high-speed Google CDN.'
                      : 'Images save to local server storage. Connect your Google account in Settings to host photos in Google Drive.'}
                  </p>
                </div>
              </div>

              {!isDriveConnected ? (
                <a
                  href="/api/drive/auth"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all shrink-0 self-start sm:self-auto"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Connect Google Drive</span>
                </a>
              ) : (
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="text-[11px] font-semibold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                    Connected
                  </span>
                  <a
                    href="/api/drive/auth"
                    className="text-[11px] text-text-muted hover:text-text-primary underline"
                    title="Re-authorize Google account"
                  >
                    Reconnect
                  </a>
                </div>
              )}
            </div>

            <form onSubmit={handlePhotoUpload} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary flex items-center gap-1.5">
                  <Cloud className={`w-3.5 h-3.5 ${isDriveConnected ? 'text-emerald-500' : 'text-text-muted'}`} />
                  Storage Destination
                </label>
                <select
                  value={photoStorage}
                  onChange={(e) => setPhotoStorage(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                >
                  <option value="auto">
                    {isDriveConnected
                      ? 'Google Drive (Recommended - Cloud Storage Active)'
                      : 'Auto (Google Drive if linked, else Local Server)'}
                  </option>
                  <option value="drive">
                    Google Drive Only {!isDriveConnected ? '(Requires Linking Account)' : ''}
                  </option>
                  <option value="local">Local Server Storage (/public/uploads)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary">
                  Photo Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Golden Hour in Shinjuku"
                  value={photoTitle}
                  onChange={(e) => setPhotoTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-secondary">
                    Category
                  </label>
                  <select
                    value={photoCategory}
                    onChange={(e) => setPhotoCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                  >
                    <option value="Landscape">Landscape</option>
                    <option value="Street">Street</option>
                    <option value="Architecture">Architecture</option>
                    <option value="Portraits">Portraits</option>
                    <option value="Studio">Studio</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-secondary">
                    Tags (Comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="Moody, Sunset, Prime Lens"
                    value={photoTags}
                    onChange={(e) => setPhotoTags(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary">
                  Description / Story
                </label>
                <textarea
                  rows={3}
                  placeholder="Behind the scenes details, lighting setup, or camera settings..."
                  value={photoDescription}
                  onChange={(e) => setPhotoDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary resize-none"
                />
              </div>

              {/* Photo File Picker & Preview */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary">
                  Image File (JPEG, PNG, WebP) <span className="text-rose-500">*</span>
                </label>
                <div
                  onClick={() => !isCompressing && photoInputRef.current?.click()}
                  className="border-2 border-dashed border-border hover:border-primary/50 bg-surface-subtle hover:bg-surface-hover rounded-2xl p-6 text-center cursor-pointer transition-colors space-y-3"
                >
                  {isCompressing ? (
                    <div className="py-6 space-y-2">
                      <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                      <div className="text-xs font-semibold text-primary">
                        Optimizing & Compressing Image...
                      </div>
                      <p className="text-[11px] text-text-muted">
                        Preserving visual fidelity & aspect ratio for fast upload
                      </p>
                    </div>
                  ) : photoPreview ? (
                    <div className="space-y-3">
                      <div className="relative max-w-xs mx-auto aspect-video rounded-xl overflow-hidden border border-border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                      {compressionStats && (
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            {compressionStats.wasCompressed ? (
                              <>
                                <span>Compressed:</span>
                                <span className="line-through text-text-muted text-[11px]">{compressionStats.originalSize}</span>
                                <span>→</span>
                                <span className="font-bold">{compressionStats.compressedSize}</span>
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-[10px] font-bold">
                                  -{compressionStats.savedPercent}%
                                </span>
                              </>
                            ) : (
                              <span>Optimized size: {compressionStats.compressedSize}</span>
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Upload className="w-8 h-8 text-primary mx-auto" />
                  )}
                  <div className="text-xs font-medium text-text-primary">
                    {photoFile ? photoFile.name : 'Click or drop image file here'}
                  </div>
                  <p className="text-[11px] text-text-muted">
                    Supports high-resolution JPEG, PNG, and WebP (auto-compressed before Google Drive upload)
                  </p>
                </div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/jpg"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
              </div>

              {/* Progress Bar */}
              {photoUploading && (
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-xs font-semibold text-text-secondary">
                    <span>Uploading photo to Google Drive...</span>
                    <span>{photoProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${photoProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={photoUploading || isCompressing || !photoFile}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-semibold text-white bg-primary hover:bg-primary-hover shadow-md transition-all disabled:opacity-50"
              >
                {photoUploading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : isCompressing ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Compressing Image...</span>
                  </div>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Upload & Save Photo</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: Manage Videos */}
        {activeTab === 'manage-videos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-text-primary">
                Uploaded & Synced YouTube Videos ({videos.length})
              </h2>
              <button
                onClick={() => setActiveTab('upload-video')}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 shadow-sm"
              >
                + New YouTube Upload
              </button>
            </div>

            {videos.length === 0 ? (
              <div className="p-10 rounded-2xl border border-border bg-surface text-center text-text-muted">
                No videos found in studio catalog.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {videos.map((vid) => (
                  <div
                    key={vid.id}
                    className="p-4 rounded-2xl border border-border bg-surface space-y-3 shadow-xs flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="relative aspect-video rounded-xl overflow-hidden bg-black">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={vid.thumbnailUrl}
                          alt={vid.title}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => setPreviewVideo(vid)}
                          className="absolute inset-0 bg-black/40 hover:bg-black/20 flex items-center justify-center transition-colors text-white"
                        >
                          <Play className="w-8 h-8 fill-white" />
                        </button>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] text-text-muted mb-1">
                          <span className="capitalize px-2 py-0.5 rounded-md bg-surface-subtle border border-border font-medium">
                            {vid.privacyStatus || 'public'}
                          </span>
                          <span>{vid.duration || 'Video'}</span>
                        </div>
                        <h4 className="text-sm font-bold text-text-primary line-clamp-2">
                          {vid.title}
                        </h4>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                      <a
                        href={`https://www.youtube.com/watch?v=${vid.youtubeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-text-secondary hover:text-rose-600"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>YouTube</span>
                      </a>
                      <button
                        onClick={() => handleDeleteVideo(vid.id, vid.title)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors"
                        title="Delete video"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Manage Photos */}
        {activeTab === 'manage-photos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-text-primary">
                Gallery Photos Catalog ({photos.length})
              </h2>
              <button
                onClick={() => setActiveTab('upload-photo')}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary-hover shadow-sm"
              >
                + Upload New Photo
              </button>
            </div>

            {photos.length === 0 ? (
              <div className="p-10 rounded-2xl border border-border bg-surface text-center text-text-muted">
                No photos in database.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="p-3 rounded-2xl border border-border bg-surface space-y-3 shadow-xs flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-surface-subtle">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.url}
                          alt={photo.title}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            if (photo.driveFileId && e.currentTarget.src !== `/api/drive/file/${photo.driveFileId}`) {
                              e.currentTarget.src = `/api/drive/file/${photo.driveFileId}`;
                            }
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary font-semibold">
                          {photo.category}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {photo.storageProvider === 'google-drive' ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/20">
                              <Cloud className="w-2.5 h-2.5" /> Drive
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] bg-surface-subtle text-text-muted font-medium border border-border">
                              <HardDrive className="w-2.5 h-2.5" /> Local
                            </span>
                          )}
                          <span className="text-text-muted">{photo.fileSize || 'Image'}</span>
                        </div>
                      </div>
                      <h4 className="text-xs font-bold text-text-primary truncate">
                        {photo.title}
                      </h4>
                    </div>

                    <div className="pt-2 border-t border-border flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setPreviewPhoto(photo)}
                          className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-hover"
                          title="Preview Lightbox"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {photo.driveWebViewLink && (
                          <a
                            href={photo.driveWebViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-500/10"
                            title="Open in Google Drive"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                      <button
                        onClick={() => setEditingPhoto(photo)}
                        className="p-1.5 rounded-lg text-primary hover:bg-primary/10"
                        title="Edit Metadata"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePhoto(photo.id, photo.title)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                        title="Delete photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: YouTube & Google Drive API & OAuth Config */}
        {activeTab === 'settings' && (
          <div className="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-md space-y-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider">
                <Key className="w-4 h-4" />
                <span>Google Cloud Platform (YouTube & Google Drive)</span>
              </div>
              <h2 className="text-xl font-bold text-text-primary">
                Google Cloud Platform Credentials & Storage
              </h2>
              <p className="text-xs text-text-secondary">
                Connect your Google Account to enable live YouTube video uploads and store photography in Google Drive:
              </p>
            </div>

            {/* Step-by-step setup cards */}
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border border-border bg-surface-subtle space-y-2">
                <div className="text-xs font-bold text-text-primary flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-[10px]">1</span>
                  Enable YouTube API v3 & Google Drive API
                </div>
                <p className="text-xs text-text-secondary pl-7">
                  Go to <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google Cloud Console</a>, open your project, and enable both <strong>YouTube Data API v3</strong> (for videos) and <strong>Google Drive API</strong> (for cloud image hosting) in the API Library.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-border bg-surface-subtle space-y-2">
                <div className="text-xs font-bold text-text-primary flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-[10px]">2</span>
                  Add Authorized Redirect URIs in Google Cloud Console
                </div>
                <p className="text-xs text-text-secondary pl-7">
                  Under <em>Credentials &rarr; OAuth client ID</em>, add these two Authorized Redirect URIs:
                </p>
                <div className="pl-7 space-y-1.5 pt-1">
                  <div>
                    <span className="text-[11px] font-semibold text-text-secondary">For YouTube Channel:</span>
                    <code className="block mt-0.5 p-2 rounded-lg bg-surface border border-border text-primary font-mono text-[11px] select-all">
                      http://localhost:3005/api/youtube/callback
                    </code>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-text-secondary">For Google Drive Images:</span>
                    <code className="block mt-0.5 p-2 rounded-lg bg-surface border border-border text-primary font-mono text-[11px] select-all">
                      http://localhost:3005/api/drive/callback
                    </code>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-border bg-surface-subtle space-y-2">
                <div className="text-xs font-bold text-text-primary flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-[10px]">3</span>
                  Environment Variables in .env
                </div>
                <pre className="mt-1.5 p-3 rounded-xl bg-surface border border-border text-xs text-text-primary font-mono overflow-x-auto leading-relaxed">
{`# Google Cloud Platform (YouTube & Drive)
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3005/api/youtube/callback
GOOGLE_DRIVE_REDIRECT_URI=http://localhost:3005/api/drive/callback

# Optional: Specific Google Drive folder ID for uploads
GOOGLE_DRIVE_FOLDER_ID=

# YouTube Public API Key & Channel ID
YOUTUBE_API_KEY=your_youtube_api_key
YOUTUBE_CHANNEL_ID=your_channel_id

# Admin Passphrase
ADMIN_PASSWORD=admin`}
                </pre>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href="/api/youtube/auth"
                  className="flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 shadow-md transition-all hover:scale-102"
                >
                  <Youtube className="w-4 h-4 fill-white" />
                  <span>Connect YouTube Channel</span>
                </a>

                <a
                  href="/api/drive/auth"
                  className="flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-md transition-all hover:scale-102"
                >
                  <Cloud className="w-4 h-4 text-white" />
                  <span>Connect Google Drive (for Images)</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Photo Metadata Modal */}
      {editingPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 rounded-3xl border border-border bg-surface shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-text-primary">
                Edit Photo Metadata
              </h3>
              <button
                onClick={() => setEditingPhoto(null)}
                className="p-1 rounded-lg text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePhotoEdit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-secondary">Title</label>
                <input
                  type="text"
                  required
                  value={editingPhoto.title}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-secondary">Category</label>
                <select
                  value={editingPhoto.category}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary"
                >
                  <option value="Landscape">Landscape</option>
                  <option value="Street">Street</option>
                  <option value="Architecture">Architecture</option>
                  <option value="Portraits">Portraits</option>
                  <option value="Studio">Studio</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-secondary">Description</label>
                <textarea
                  rows={3}
                  value={editingPhoto.description}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-subtle text-sm text-text-primary resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPhoto(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-border bg-surface text-text-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary-hover shadow-sm"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Video Preview Modal */}
      <VideoModal
        video={previewVideo}
        onClose={() => setPreviewVideo(null)}
      />

      {/* Photo Preview Lightbox */}
      <PhotoLightbox
        photo={previewPhoto}
        onClose={() => setPreviewPhoto(null)}
      />

      {/* Edit Event Modal */}
      {editingEvent && (
        <EditEventModal
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onUpdated={loadDashboardData}
        />
      )}
    </div>
  );
}
