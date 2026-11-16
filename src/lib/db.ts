import fs from 'fs';
import path from 'path';
import { Photo, YouTubeVideo, EventItem, EventMedia } from '@/types';
import { deleteImageFromGoogleDrive, deleteDriveFolder } from './drive';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');
export const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

interface DatabaseSchema {
  videos: YouTubeVideo[];
  photos: Photo[];
  events?: EventItem[];
  eventMedia?: EventMedia[];
  settings: {
    channelId: string;
    channelTitle: string;
    subscribersCount: string;
    viewsCount: string;
    lastSyncedAt: string;
    driveRefreshToken?: string;
    driveAccessToken?: string;
    driveTokenExpiry?: number;
  };
}

const INITIAL_VIDEOS: YouTubeVideo[] = [
  {
    id: 'vid-1',
    youtubeId: 'kJQP7kiw5Fk',
    title: 'Luis Fonsi - Despacito ft. Daddy Yankee',
    description: 'One of the most watched music videos in YouTube history, capturing vibrant Puerto Rican culture and high production visuals.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2024-08-15T12:00:00Z',
    duration: '4:42',
    viewCount: '8.4B',
    channelTitle: 'Creator Studio',
    privacyStatus: 'public',
    tags: ['Music', 'Visuals', 'Summer', 'Creative'],
    isLocalSeed: true,
  },
  {
    id: 'vid-2',
    youtubeId: 'EngW7tLk6R8',
    title: '4K Cinematic Drone Exploration: Icelandic Wonders',
    description: 'An aerial journey across Iceland glaciers, volcanic plains, and waterfalls captured using Hasselblad cinema cameras.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2024-09-02T10:30:00Z',
    duration: '11:24',
    viewCount: '240K',
    channelTitle: 'Creator Studio',
    privacyStatus: 'public',
    tags: ['Travel', 'Cinematic', '4K', 'Iceland', 'Nature'],
    isLocalSeed: true,
  },
  {
    id: 'vid-3',
    youtubeId: 'aqz-KE-bpKQ',
    title: 'Modern Web Development with Next.js & TypeScript',
    description: 'Deep dive into full-stack web engineering, building high performance responsive applications with modern tooling and design systems.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2024-10-10T14:15:00Z',
    duration: '28:50',
    viewCount: '95K',
    channelTitle: 'Creator Studio',
    privacyStatus: 'public',
    tags: ['Coding', 'Next.js', 'React', 'TypeScript', 'Design'],
    isLocalSeed: true,
  },
  {
    id: 'vid-4',
    youtubeId: 'L_LUpnjgPso',
    title: 'My Minimalist Creative Desk Setup 2025',
    description: 'A walk-through of the hardware, color calibrated displays, audio gear, and lighting that powers daily video production and coding workflows.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2024-10-18T18:00:00Z',
    duration: '14:05',
    viewCount: '135K',
    channelTitle: 'Creator Studio',
    privacyStatus: 'public',
    tags: ['DeskSetup', 'Productivity', 'Gear', 'Minimalism'],
    isLocalSeed: true,
  },
  {
    id: 'vid-5',
    youtubeId: '9bZkp7q19f0',
    title: 'PSY - GANGNAM STYLE (Official Music Video)',
    description: 'The viral phenomenon that broke YouTube view counters and set new paradigms for global digital video streaming.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2024-07-20T08:00:00Z',
    duration: '4:13',
    viewCount: '5.1B',
    channelTitle: 'Creator Studio',
    privacyStatus: 'public',
    tags: ['Culture', 'Global', 'Entertainment'],
    isLocalSeed: true,
  },
  {
    id: 'vid-6',
    youtubeId: 'fJ9rUzIMcZQ',
    title: 'Queen - Bohemian Rhapsody (Official Video Remastered)',
    description: 'Classic rock masterpiece remastered in high definition audio and visual fidelity.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    publishedAt: '2024-06-11T16:45:00Z',
    duration: '5:59',
    viewCount: '1.6B',
    channelTitle: 'Creator Studio',
    privacyStatus: 'public',
    tags: ['Classics', 'Rock', 'Remastered'],
    isLocalSeed: true,
  }
];

const INITIAL_PHOTOS: Photo[] = [
  {
    id: 'photo-1',
    title: 'Misty Alpine Sunrise',
    description: 'First golden light breaking over the jagged ridges of the Swiss Alps at 2,800 meters elevation.',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85',
    category: 'Landscape',
    createdAt: '2024-10-15T07:22:00Z',
    width: 1400,
    height: 933,
    fileSize: '2.4 MB',
    tags: ['Mountains', 'Sunrise', 'Alps', 'Nature']
  },
  {
    id: 'photo-2',
    title: 'Neon Nights in Shinjuku',
    description: 'Reflections after a light rain in the bustling alleys of Tokyo, illuminated by neon signboards.',
    url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1400&q=85',
    category: 'Street',
    createdAt: '2024-10-12T20:45:00Z',
    width: 1400,
    height: 933,
    fileSize: '3.1 MB',
    tags: ['Tokyo', 'Street', 'Rain', 'Night']
  },
  {
    id: 'photo-3',
    title: 'Monolithic Architecture',
    description: 'Clean geometric lines, concrete textures, and natural shadows at the Contemporary Arts Pavilion.',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85',
    category: 'Architecture',
    createdAt: '2024-09-28T14:10:00Z',
    width: 1400,
    height: 933,
    fileSize: '1.9 MB',
    tags: ['Modernism', 'Architecture', 'Urban', 'Minimal']
  },
  {
    id: 'photo-4',
    title: 'Studio Portrait: Golden Hour',
    description: 'Natural light portrait session utilizing 85mm prime lens with wide aperture depth of field.',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1400&q=85',
    category: 'Portraits',
    createdAt: '2024-09-18T16:30:00Z',
    width: 1400,
    height: 933,
    fileSize: '2.8 MB',
    tags: ['Portrait', 'Studio', 'GoldenHour', 'Moody']
  },
  {
    id: 'photo-5',
    title: 'Coastline of the Atlantic',
    description: 'Dramatic ocean surf meeting jagged volcanic sea cliffs along the wild Atlantic way.',
    url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1400&q=85',
    category: 'Landscape',
    createdAt: '2024-08-30T11:15:00Z',
    width: 1400,
    height: 933,
    fileSize: '3.5 MB',
    tags: ['Ocean', 'Coast', 'Cliffs', 'Travel']
  },
  {
    id: 'photo-6',
    title: 'Minimalist Studio Still Life',
    description: 'Fine art composition focusing on tactile ceramics, organic shadows, and balanced negative space.',
    url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1400&q=85',
    category: 'Studio',
    createdAt: '2024-08-14T09:40:00Z',
    width: 1400,
    height: 933,
    fileSize: '1.7 MB',
    tags: ['StillLife', 'Interior', 'Art', 'Studio']
  }
];

const INITIAL_EVENTS: EventItem[] = [
  {
    id: 'event-sneh-milan-2026',
    title: 'Bhatiya Parivar Annual Sneh Milan & Sammelan 2026',
    slug: 'bhatiya-parivar-annual-sneh-milan-2026',
    description: 'A grand celebration of community solidarity, cultural heritage, and family togetherness. Gathering generations of Bhatiya families with felicitation of achievers, traditional cultural dance performances, and an auspicious grand dinner.',
    eventDate: '2026-01-18',
    location: 'Bhatiya Community Hall, Rajkot, Gujarat',
    coverImage: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
    googleDriveFolderId: '',
    status: 'published',
    category: 'Sammelan',
    createdAt: '2026-01-19T10:00:00Z',
    updatedAt: '2026-01-19T10:00:00Z',
  },
  {
    id: 'event-navratri-2025',
    title: 'Navratri Ras-Garba Mahotsav & Vandana 2025',
    slug: 'navratri-ras-garba-mahotsav-2025',
    description: 'Divine evenings of devotion, traditional Raas-Garba, rhythmic beats of dhol, and vibrant traditional chaniya cholis. The Bhatiya Parivar celebrated Maa Jagadamba worship with immense zeal and collective prayers.',
    eventDate: '2025-10-04',
    location: 'Heritage Cultural Grounds, Jamnagar, Gujarat',
    coverImage: 'https://images.unsplash.com/photo-1545232979-fbf68fe9b1af?auto=format&fit=crop&w=1200&q=80',
    googleDriveFolderId: '',
    status: 'published',
    category: 'Festival',
    createdAt: '2025-10-05T09:00:00Z',
    updatedAt: '2025-10-05T09:00:00Z',
  },
  {
    id: 'event-yuva-sangam-2025',
    title: 'Yuva Sangam & Heritage Sports Festival 2025',
    slug: 'yuva-sangam-sports-festival-2025',
    description: 'Fostering bonding across youth and next-generation entrepreneurs within Bhatiya Parivar. Included friendly cricket matches, traditional sports, interactive career forums, and cultural leadership workshops.',
    eventDate: '2025-11-23',
    location: 'Gymkhana Sports Arena, Ahmedabad, Gujarat',
    coverImage: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80',
    googleDriveFolderId: '',
    status: 'published',
    category: 'Youth & Sports',
    createdAt: '2025-11-24T12:00:00Z',
    updatedAt: '2025-11-24T12:00:00Z',
  }
];

const INITIAL_EVENT_MEDIA: EventMedia[] = [
  // Sneh Milan 2026 Media
  {
    id: 'media-sm-1',
    eventId: 'event-sneh-milan-2026',
    mediaType: 'IMAGE',
    fileName: 'sneh-milan-stage-opening.jpg',
    mediaUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
    title: 'Stage Opening Ceremony & Lamp Lighting',
    createdAt: '2026-01-19T10:05:00Z'
  },
  {
    id: 'media-sm-2',
    eventId: 'event-sneh-milan-2026',
    mediaType: 'IMAGE',
    fileName: 'family-gathering-portrait.jpg',
    mediaUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',
    title: 'Community Members & Elders Blessing',
    createdAt: '2026-01-19T10:10:00Z'
  },
  {
    id: 'media-sm-3',
    eventId: 'event-sneh-milan-2026',
    mediaType: 'IMAGE',
    fileName: 'student-achievers-felicitation.jpg',
    mediaUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
    title: 'Academic Felicitation of Bright Scholars',
    createdAt: '2026-01-19T10:15:00Z'
  },
  {
    id: 'media-sm-4',
    eventId: 'event-sneh-milan-2026',
    mediaType: 'VIDEO',
    fileName: 'cultural-dance-highlights.mp4',
    mediaUrl: 'https://www.youtube.com/watch?v=w0pI_ynJqE4',
    title: 'Cultural Garba & Folk Dance Highlights',
    thumbnailUrl: 'https://i.ytimg.com/vi/w0pI_ynJqE4/hqdefault.jpg',
    createdAt: '2026-01-19T10:20:00Z'
  },

  // Navratri 2025 Media
  {
    id: 'media-nav-1',
    eventId: 'event-navratri-2025',
    mediaType: 'IMAGE',
    fileName: 'navratri-garba-circle.jpg',
    mediaUrl: 'https://images.unsplash.com/photo-1545232979-fbf68fe9b1af?auto=format&fit=crop&w=1200&q=80',
    title: 'Maha Aarti & Festive Garba Whirl',
    createdAt: '2025-10-05T09:05:00Z'
  },
  {
    id: 'media-nav-2',
    eventId: 'event-navratri-2025',
    mediaType: 'IMAGE',
    fileName: 'traditional-ethnic-attire.jpg',
    mediaUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    title: 'Families in Traditional Gujarati Attire',
    createdAt: '2025-10-05T09:10:00Z'
  },
  {
    id: 'media-nav-3',
    eventId: 'event-navratri-2025',
    mediaType: 'VIDEO',
    fileName: 'navratri-celebration-video.mp4',
    mediaUrl: 'https://www.youtube.com/watch?v=w0pI_ynJqE4',
    title: 'Navratri Dandiya Raas Highlights',
    thumbnailUrl: 'https://i.ytimg.com/vi/w0pI_ynJqE4/hqdefault.jpg',
    createdAt: '2025-10-05T09:15:00Z'
  },

  // Yuva Sangam 2025 Media
  {
    id: 'media-yuva-1',
    eventId: 'event-yuva-sangam-2025',
    mediaType: 'IMAGE',
    fileName: 'cricket-tournament-final.jpg',
    mediaUrl: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80',
    title: 'Community Youth Cricket Championship',
    createdAt: '2025-11-24T12:05:00Z'
  },
  {
    id: 'media-yuva-2',
    eventId: 'event-yuva-sangam-2025',
    mediaType: 'IMAGE',
    fileName: 'sports-trophy-ceremony.jpg',
    mediaUrl: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=1200&q=80',
    title: 'Winners Trophy Celebration',
    createdAt: '2025-11-24T12:10:00Z'
  }
];

function ensureStorage(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  let db: DatabaseSchema;

  if (!fs.existsSync(DB_FILE)) {
    db = {
      videos: INITIAL_VIDEOS,
      photos: INITIAL_PHOTOS,
      events: INITIAL_EVENTS,
      eventMedia: INITIAL_EVENT_MEDIA,
      settings: {
        channelId: 'UC_x5XG1OV2P6uZZ5FSM9Ttw',
        channelTitle: 'Bhatiya Parivar',
        subscribersCount: '142K',
        viewsCount: '12.4M',
        lastSyncedAt: new Date().toISOString()
      }
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
    return db;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    db = JSON.parse(raw);
  } catch {
    db = {
      videos: INITIAL_VIDEOS,
      photos: INITIAL_PHOTOS,
      events: INITIAL_EVENTS,
      eventMedia: INITIAL_EVENT_MEDIA,
      settings: {
        channelId: '',
        channelTitle: 'Bhatiya Parivar',
        subscribersCount: '142K',
        viewsCount: '12.4M',
        lastSyncedAt: new Date().toISOString()
      }
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
    return db;
  }

  // Ensure default structures exist without overwriting user data
  let updated = false;
  if (!Array.isArray(db.videos)) {
    db.videos = INITIAL_VIDEOS;
    updated = true;
  }
  if (!Array.isArray(db.photos)) {
    db.photos = INITIAL_PHOTOS;
    updated = true;
  }
  if (!Array.isArray(db.events) || db.events.length === 0) {
    db.events = INITIAL_EVENTS;
    updated = true;
  }
  if (!Array.isArray(db.eventMedia) || db.eventMedia.length === 0) {
    db.eventMedia = INITIAL_EVENT_MEDIA;
    updated = true;
  }
  if (!db.settings) {
    db.settings = {
      channelId: '',
      channelTitle: 'Bhatiya Parivar',
      subscribersCount: '142K',
      viewsCount: '12.4M',
      lastSyncedAt: new Date().toISOString()
    };
    updated = true;
  }

  if (updated) {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  }

  return db;
}

function writeDatabase(db: DatabaseSchema) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

// -------------------------------------------------------------
// Photo Operations
// -------------------------------------------------------------
export async function getPhotos(): Promise<Photo[]> {
  const db = ensureStorage();
  return (db.photos || []).map((p) => {
    if (p.driveFileId && (!p.url || p.url.includes('lh3.googleusercontent.com') || p.url.includes('drive.google.com/uc'))) {
      return { ...p, url: `/api/drive/file/${p.driveFileId}` };
    }
    return p;
  });
}

export async function getPhotoById(id: string): Promise<Photo | null> {
  const db = ensureStorage();
  const photo = db.photos.find((p) => p.id === id);
  if (!photo) return null;
  if (photo.driveFileId && (!photo.url || photo.url.includes('lh3.googleusercontent.com') || photo.url.includes('drive.google.com/uc'))) {
    return { ...photo, url: `/api/drive/file/${photo.driveFileId}` };
  }
  return photo;
}

export async function addPhoto(data: Omit<Photo, 'id' | 'createdAt'>): Promise<Photo> {
  const db = ensureStorage();
  const newPhoto: Photo = {
    ...data,
    id: `photo-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString()
  };
  db.photos.unshift(newPhoto);
  writeDatabase(db);
  return newPhoto;
}

export async function updatePhoto(id: string, updates: Partial<Photo>): Promise<Photo | null> {
  const db = ensureStorage();
  const index = db.photos.findIndex((p) => p.id === id);
  if (index === -1) return null;

  db.photos[index] = {
    ...db.photos[index],
    ...updates,
    id: db.photos[index].id,
  };
  writeDatabase(db);
  return db.photos[index];
}

export async function deletePhoto(id: string): Promise<boolean> {
  const db = ensureStorage();
  const index = db.photos.findIndex((p) => p.id === id);
  if (index === -1) return false;

  const photo = db.photos[index];
  
  if (photo.driveFileId) {
    try {
      await deleteImageFromGoogleDrive(photo.driveFileId);
    } catch (err) {
      console.warn('Failed to delete image from Google Drive:', err);
    }
  }

  if (photo.url.startsWith('/uploads/')) {
    const filename = photo.url.replace('/uploads/', '');
    const filepath = path.join(UPLOADS_DIR, filename);
    if (fs.existsSync(filepath)) {
      try {
        fs.unlinkSync(filepath);
      } catch (err) {
        console.error('Failed to remove image file from disk:', err);
      }
    }
  }

  db.photos.splice(index, 1);
  writeDatabase(db);
  return true;
}

// -------------------------------------------------------------
// Video Operations
// -------------------------------------------------------------
export async function getVideos(): Promise<YouTubeVideo[]> {
  const db = ensureStorage();
  return db.videos || [];
}

export async function addVideo(video: Omit<YouTubeVideo, 'id'>): Promise<YouTubeVideo> {
  const db = ensureStorage();
  const newVideo: YouTubeVideo = {
    ...video,
    id: `vid-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
  };
  db.videos = db.videos.filter((v) => v.youtubeId !== newVideo.youtubeId);
  db.videos.unshift(newVideo);
  writeDatabase(db);
  return newVideo;
}

export async function deleteVideo(id: string): Promise<boolean> {
  const db = ensureStorage();
  const beforeCount = db.videos.length;
  db.videos = db.videos.filter((v) => v.id !== id && v.youtubeId !== id);
  if (db.videos.length !== beforeCount) {
    writeDatabase(db);
    return true;
  }
  return false;
}

// -------------------------------------------------------------
// Event & Media Operations
// -------------------------------------------------------------
function enrichEventMedia(media: EventMedia): EventMedia {
  let mediaUrl = media.mediaUrl;
  if (media.googleDriveFileId && (!mediaUrl || mediaUrl.includes('drive.google.com') || mediaUrl.includes('lh3.googleusercontent.com'))) {
    mediaUrl = `/api/drive/file/${media.googleDriveFileId}`;
  }

  return {
    ...media,
    mediaUrl,
    // Provide snake_case fields
    event_id: media.eventId,
    media_type: media.mediaType,
    file_name: media.fileName,
    google_drive_file_id: media.googleDriveFileId,
    media_url: mediaUrl,
    mime_type: media.mimeType,
    created_at: media.createdAt,
  };
}

function enrichEvent(event: EventItem, allMedia: EventMedia[]): EventItem {
  const eventMediaList = (allMedia || [])
    .filter((m) => m.eventId === event.id)
    .map(enrichEventMedia);

  let coverImage = event.coverImage || '';
  if (coverImage.startsWith('drive:') || (event.googleDriveFolderId && coverImage.length > 20 && !coverImage.startsWith('http') && !coverImage.startsWith('/'))) {
    const fileId = coverImage.replace('drive:', '');
    coverImage = `/api/drive/file/${fileId}`;
  }

  const photoCount = eventMediaList.filter((m) => m.mediaType === 'IMAGE').length;
  const videoCount = eventMediaList.filter((m) => m.mediaType === 'VIDEO').length;

  return {
    ...event,
    coverImage: coverImage || (eventMediaList.find((m) => m.mediaType === 'IMAGE')?.mediaUrl) || '',
    media: eventMediaList,
    photoCount,
    videoCount,
    // snake_case aliases
    event_date: event.eventDate,
    cover_image: coverImage,
    google_drive_folder_id: event.googleDriveFolderId,
    created_at: event.createdAt,
    updated_at: event.updatedAt,
  };
}

export async function getEvents(options?: { status?: 'all' | 'published' }): Promise<EventItem[]> {
  const db = ensureStorage();
  const statusFilter = options?.status || 'published';
  const allEvents = db.events || [];
  const allMedia = db.eventMedia || [];

  const filtered = allEvents.filter((ev) => {
    if (statusFilter === 'all') return true;
    return ev.status === 'published';
  });

  // Sort by eventDate descending (newest first)
  filtered.sort((a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime());

  return filtered.map((ev) => enrichEvent(ev, allMedia));
}

export async function getEventBySlug(slug: string, options?: { includeDraft?: boolean }): Promise<EventItem | null> {
  const db = ensureStorage();
  const normalizedSlug = (slug || '').toLowerCase().trim();
  const event = (db.events || []).find((ev) => ev.slug.toLowerCase().trim() === normalizedSlug);
  if (!event) return null;

  if (event.status !== 'published' && !options?.includeDraft) {
    return null;
  }

  return enrichEvent(event, db.eventMedia || []);
}

export async function getEventById(id: string): Promise<EventItem | null> {
  const db = ensureStorage();
  const event = (db.events || []).find((ev) => ev.id === id);
  if (!event) return null;
  return enrichEvent(event, db.eventMedia || []);
}

export async function createEvent(data: {
  title: string;
  slug?: string;
  description: string;
  eventDate: string;
  location?: string;
  coverImage?: string;
  googleDriveFolderId?: string;
  status?: 'draft' | 'published';
  category?: string;
  media?: Array<{
    mediaType: 'IMAGE' | 'VIDEO';
    fileName: string;
    mediaUrl: string;
    googleDriveFileId?: string;
    mimeType?: string;
    title?: string;
    thumbnailUrl?: string;
  }>;
}): Promise<EventItem> {
  const db = ensureStorage();

  // Slug generation
  let baseSlug = (data.slug || data.title)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!baseSlug) {
    baseSlug = `event-${Date.now()}`;
  }

  // Ensure unique slug
  let uniqueSlug = baseSlug;
  let counter = 1;
  while ((db.events || []).some((e) => e.slug.toLowerCase() === uniqueSlug.toLowerCase())) {
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  const now = new Date().toISOString();
  const eventId = `event-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  const newEvent: EventItem = {
    id: eventId,
    title: data.title.trim(),
    slug: uniqueSlug,
    description: (data.description || '').trim(),
    eventDate: data.eventDate || now.split('T')[0],
    location: (data.location || '').trim(),
    coverImage: data.coverImage || '',
    googleDriveFolderId: data.googleDriveFolderId || '',
    status: data.status || 'published',
    category: data.category || 'Cultural',
    createdAt: now,
    updatedAt: now,
  };

  if (!db.events) db.events = [];
  if (!db.eventMedia) db.eventMedia = [];

  db.events.unshift(newEvent);

  // Add initial media items if provided
  if (data.media && data.media.length > 0) {
    for (const item of data.media) {
      db.eventMedia.push({
        id: `media-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        eventId,
        mediaType: item.mediaType,
        fileName: item.fileName,
        googleDriveFileId: item.googleDriveFileId,
        mediaUrl: item.mediaUrl,
        mimeType: item.mimeType,
        title: item.title,
        thumbnailUrl: item.thumbnailUrl,
        createdAt: now,
      });
    }
  }

  writeDatabase(db);
  return enrichEvent(newEvent, db.eventMedia);
}

export async function updateEvent(id: string, updates: Partial<EventItem>): Promise<EventItem | null> {
  const db = ensureStorage();
  const index = (db.events || []).findIndex((e) => e.id === id);
  if (index === -1) return null;

  const current = db.events![index];
  
  // If slug is changing, ensure uniqueness
  let newSlug = current.slug;
  if (updates.slug && updates.slug.toLowerCase().trim() !== current.slug.toLowerCase()) {
    let cleanSlug = updates.slug
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    let candidate = cleanSlug;
    let count = 1;
    while (db.events!.some((e) => e.id !== id && e.slug.toLowerCase() === candidate)) {
      candidate = `${cleanSlug}-${count++}`;
    }
    newSlug = candidate;
  }

  const updatedEvent: EventItem = {
    ...current,
    ...updates,
    id: current.id, // prevent ID change
    slug: newSlug,
    // Keep existing googleDriveFolderId if not explicitly provided
    googleDriveFolderId: updates.googleDriveFolderId !== undefined ? updates.googleDriveFolderId : current.googleDriveFolderId,
    updatedAt: new Date().toISOString(),
  };

  db.events![index] = updatedEvent;
  writeDatabase(db);

  return enrichEvent(updatedEvent, db.eventMedia || []);
}

export async function deleteEvent(id: string): Promise<boolean> {
  const db = ensureStorage();
  const index = (db.events || []).findIndex((e) => e.id === id);
  if (index === -1) return false;

  const eventToDelete = db.events![index];

  // Associated media
  const associatedMedia = (db.eventMedia || []).filter((m) => m.eventId === id);

  // Carefully clean up individual Drive files belonging to this event
  for (const m of associatedMedia) {
    if (m.googleDriveFileId) {
      try {
        await deleteImageFromGoogleDrive(m.googleDriveFileId);
      } catch (err) {
        console.warn(`Could not delete Drive file ${m.googleDriveFileId}:`, err);
      }
    }
  }

  // Delete event's separate Drive folder if it exists
  if (eventToDelete.googleDriveFolderId) {
    try {
      await deleteDriveFolder(eventToDelete.googleDriveFolderId);
    } catch (err) {
      console.warn(`Could not delete Drive folder ${eventToDelete.googleDriveFolderId}:`, err);
    }
  }

  // Remove media records
  db.eventMedia = (db.eventMedia || []).filter((m) => m.eventId !== id);

  // Remove event record
  db.events!.splice(index, 1);
  writeDatabase(db);

  return true;
}

export async function getEventMedia(eventId: string): Promise<EventMedia[]> {
  const db = ensureStorage();
  return (db.eventMedia || [])
    .filter((m) => m.eventId === eventId)
    .map(enrichEventMedia);
}

export async function addEventMedia(
  eventId: string,
  items: Array<{
    mediaType: 'IMAGE' | 'VIDEO';
    fileName: string;
    mediaUrl: string;
    googleDriveFileId?: string;
    mimeType?: string;
    title?: string;
    thumbnailUrl?: string;
  }>
): Promise<EventMedia[]> {
  const db = ensureStorage();
  if (!db.eventMedia) db.eventMedia = [];

  const now = new Date().toISOString();
  const added: EventMedia[] = [];

  for (const item of items) {
    const newMedia: EventMedia = {
      id: `media-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      eventId,
      mediaType: item.mediaType,
      fileName: item.fileName,
      googleDriveFileId: item.googleDriveFileId,
      mediaUrl: item.mediaUrl,
      mimeType: item.mimeType,
      title: item.title,
      thumbnailUrl: item.thumbnailUrl,
      createdAt: now,
    };
    db.eventMedia.push(newMedia);
    added.push(enrichEventMedia(newMedia));
  }

  writeDatabase(db);
  return added;
}

export async function deleteEventMedia(mediaId: string): Promise<boolean> {
  const db = ensureStorage();
  const index = (db.eventMedia || []).findIndex((m) => m.id === mediaId);
  if (index === -1) return false;

  const media = db.eventMedia![index];
  if (media.googleDriveFileId) {
    try {
      await deleteImageFromGoogleDrive(media.googleDriveFileId);
    } catch (err) {
      console.warn('Failed to delete media from Google Drive:', err);
    }
  }

  db.eventMedia!.splice(index, 1);
  writeDatabase(db);
  return true;
}

// -------------------------------------------------------------
// Settings Operations
// -------------------------------------------------------------
export async function getDBSettings() {
  const db = ensureStorage();
  return db.settings;
}

export async function updateDBSettings(settings: Partial<DatabaseSchema['settings']>) {
  const db = ensureStorage();
  db.settings = { ...db.settings, ...settings };
  writeDatabase(db);
  return db.settings;
}
