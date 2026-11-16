export interface YouTubeVideo {
  id: string;
  youtubeId: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
  duration?: string;
  viewCount?: string;
  channelTitle?: string;
  privacyStatus?: 'public' | 'unlisted' | 'private';
  tags?: string[];
  isLocalSeed?: boolean;
}

export interface Photo {
  id: string;
  title: string;
  description: string;
  url: string;
  category: string;
  createdAt: string;
  width?: number;
  height?: number;
  fileSize?: string;
  tags?: string[];
  driveFileId?: string;
  driveWebViewLink?: string;
  storageProvider?: 'google-drive' | 'local';
}

export interface EventMedia {
  id: string;
  eventId: string;
  mediaType: 'IMAGE' | 'VIDEO';
  fileName: string;
  googleDriveFileId?: string;
  mediaUrl: string;
  mimeType?: string;
  createdAt: string;
  title?: string;
  thumbnailUrl?: string;
  // Compatibility aliases
  event_id?: string;
  media_type?: 'IMAGE' | 'VIDEO';
  file_name?: string;
  google_drive_file_id?: string;
  media_url?: string;
  mime_type?: string;
  created_at?: string;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  eventDate: string;
  location?: string;
  coverImage: string;
  googleDriveFolderId?: string;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
  media?: EventMedia[];
  photoCount?: number;
  videoCount?: number;
  category?: string;
  // Compatibility aliases
  event_date?: string;
  cover_image?: string;
  google_drive_folder_id?: string;
  created_at?: string;
  updated_at?: string;
}

export type ThemeMode = 'light' | 'dark';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

export interface YouTubeUploadResponse {
  success: boolean;
  videoId?: string;
  message: string;
  videoUrl?: string;
}

export interface PhotoUploadResponse {
  success: boolean;
  photo?: Photo;
  message: string;
}

export interface EventUploadResponse {
  success: boolean;
  event?: EventItem;
  message: string;
}

export * from './yuva';

