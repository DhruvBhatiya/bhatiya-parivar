import { YouTubeVideo } from '@/types';
import { getVideos, addVideo } from './db';

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';
const YOUTUBE_UPLOAD_URL = 'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status';

export interface OAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
  tokenType?: string;
}

/**
 * Generates the Google OAuth 2.0 Consent URL for YouTube management
 */
export function getGoogleOAuthURL(state?: string): string {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3005/api/youtube/callback';
  
  const scopes = [
    'https://www.googleapis.com/auth/youtube.upload',
    'https://www.googleapis.com/auth/youtube.readonly',
    'https://www.googleapis.com/auth/userinfo.profile'
  ].join(' ');

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes,
    access_type: 'offline',
    prompt: 'consent',
    state: state || 'youtube_admin_link',
  });

  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

/**
 * Exchanges authorization code for OAuth tokens
 */
export async function exchangeCodeForTokens(code: string): Promise<OAuthTokens> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3005/api/youtube/callback';

  if (!clientId || !clientSecret) {
    throw new Error('Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET in environment variables');
  }

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error_description || data.error || 'Failed to exchange authorization code for tokens');
  }

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in,
    tokenType: data.token_type,
  };
}

/**
 * Refreshes an expired access token using the stored refresh token
 */
export async function refreshAccessToken(refreshToken: string): Promise<string> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Google OAuth credentials not configured');
  }

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error_description || 'Failed to refresh YouTube access token');
  }

  return data.access_token;
}

/**
 * Resolves active access token from env or refresh token
 */
export async function getValidAccessToken(): Promise<string | null> {
  if (process.env.YOUTUBE_ACCESS_TOKEN) {
    return process.env.YOUTUBE_ACCESS_TOKEN;
  }
  if (process.env.YOUTUBE_REFRESH_TOKEN) {
    try {
      return await refreshAccessToken(process.env.YOUTUBE_REFRESH_TOKEN);
    } catch (err) {
      console.warn('Could not refresh YouTube access token from env:', err);
    }
  }
  try {
    const { cookies } = await import('next/headers');
    const cookieStore = await cookies();

    // 1. Check for valid access token in cookie
    const cookieAccessToken = cookieStore.get('yt_access_token')?.value;
    if (cookieAccessToken) {
      return cookieAccessToken;
    }

    // 2. Check for refresh token in cookie
    const cookieRefreshToken = cookieStore.get('yt_refresh_token')?.value;
    if (cookieRefreshToken) {
      return await refreshAccessToken(cookieRefreshToken);
    }
  } catch (_) {
    // cookies() may fail if called outside request context, safely ignored
  }
  return null;
}

/**
 * Fetches YouTube videos from the configured channel via YouTube Data API v3
 * Falls back to local database seed videos if credentials are unconfigured or quota is exceeded
 */
export async function fetchYouTubeChannelVideos(): Promise<{ videos: YouTubeVideo[]; source: 'youtube-api' | 'database'; error?: string }> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  let channelId = (process.env.YOUTUBE_CHANNEL_ID || '').trim();

  // Normalize channel ID if missing 'UC' prefix
  if (channelId && !channelId.startsWith('UC') && channelId.length === 22) {
    channelId = `UC${channelId}`;
  }

  // If no API Key or Channel ID configured, load persistent stored/seed videos
  if (!apiKey || !channelId) {
    const localVideos = await getVideos();
    return {
      videos: localVideos,
      source: 'database',
      error: 'YOUTUBE_API_KEY or YOUTUBE_CHANNEL_ID not set. Displaying cached & curated channel videos.',
    };
  }

  try {
    // 1. Fetch channel uploads playlist or search channel videos
    const searchUrl = `${YOUTUBE_API_BASE}/search?key=${apiKey}&channelId=${channelId}&part=snippet,id&order=date&maxResults=25&type=video`;
    const res = await fetch(searchUrl, { next: { revalidate: 60 } });

    if (!res.ok) {
      const errorJson = await res.json().catch(() => ({}));
      console.warn('YouTube Data API Search Error:', errorJson);
      const localVideos = await getVideos();
      return {
        videos: localVideos,
        source: 'database',
        error: errorJson.error?.message || 'YouTube API quota or authorization limit reached.',
      };
    }

    const searchData = await res.json();
    const videoItems = searchData.items || [];
    const videoIds = videoItems.map((item: any) => item.id?.videoId).filter(Boolean).join(',');

    if (!videoIds) {
      const localVideos = await getVideos();
      return { videos: localVideos, source: 'database' };
    }

    // 2. Fetch full video statistics & duration
    const statsUrl = `${YOUTUBE_API_BASE}/videos?key=${apiKey}&id=${videoIds}&part=snippet,contentDetails,statistics,status`;
    const statsRes = await fetch(statsUrl, { next: { revalidate: 60 } });
    const statsData = statsRes.ok ? await statsRes.json() : { items: [] };

    const parsedVideos: YouTubeVideo[] = (statsData.items || []).map((item: any) => {
      const durationIso = item.contentDetails?.duration || 'PT0M0S';
      const cleanDuration = formatIsoDuration(durationIso);
      const views = formatViewCount(item.statistics?.viewCount || '0');

      return {
        id: `yt-${item.id}`,
        youtubeId: item.id,
        title: item.snippet?.title || 'Untitled Video',
        description: item.snippet?.description || '',
        thumbnailUrl: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.medium?.url || '',
        publishedAt: item.snippet?.publishedAt || new Date().toISOString(),
        duration: cleanDuration,
        viewCount: views,
        channelTitle: item.snippet?.channelTitle || 'Personal Channel',
        privacyStatus: item.status?.privacyStatus || 'public',
        tags: item.snippet?.tags || [],
      };
    });

    // Merge with any newly uploaded videos from local DB that YouTube search hasn't indexed yet
    const localVideos = await getVideos();
    const liveYtIds = new Set(parsedVideos.map((v) => v.youtubeId));
    const recentUploads = localVideos.filter((v) => !liveYtIds.has(v.youtubeId));

    return { videos: [...recentUploads, ...parsedVideos], source: 'youtube-api' };
  } catch (error: any) {
    console.error('Failed to fetch from YouTube API:', error);
    const localVideos = await getVideos();
    return {
      videos: localVideos,
      source: 'database',
      error: error.message || 'Network error connecting to YouTube Data API',
    };
  }
}

/**
 * Uploads a video to YouTube using Resumable Upload protocol or records to local studio
 */
export async function uploadVideoToYouTube({
  title,
  description,
  privacyStatus = 'public',
  tags = [],
  fileBuffer,
  mimeType,
}: {
  title: string;
  description: string;
  privacyStatus: 'public' | 'unlisted' | 'private';
  tags?: string[];
  fileBuffer: Buffer;
  mimeType: string;
}): Promise<{ success: boolean; videoId: string; videoUrl: string; message: string }> {
  let activeToken = await getValidAccessToken();

  if (!activeToken) {
    throw new Error(
      'YouTube is not authorized. Please go to Admin Settings and click "Authorize YouTube Channel (OAuth 2.0)" or provide YOUTUBE_REFRESH_TOKEN in .env.local.'
    );
  }

  // Step 1: Initiate Resumable Upload Session with YouTube
  const metadata = {
    snippet: {
      title,
      description,
      tags,
      categoryId: '22', // People & Blogs
    },
    status: {
      privacyStatus,
      selfDeclaredMadeForKids: false,
    },
  };

  const startUploadSession = async (bearerToken: string) => {
    return await fetch(YOUTUBE_UPLOAD_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${bearerToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Type': mimeType || 'video/mp4',
        'X-Upload-Content-Length': fileBuffer.length.toString(),
      },
      body: JSON.stringify(metadata),
    });
  };

  let initResponse = await startUploadSession(activeToken);

  // If unauthorized (401), attempt to refresh token and retry
  if (initResponse.status === 401) {
    console.warn('YouTube upload returned 401. Attempting token refresh...');
    let refreshedToken: string | null = null;
    if (process.env.YOUTUBE_REFRESH_TOKEN) {
      try {
        refreshedToken = await refreshAccessToken(process.env.YOUTUBE_REFRESH_TOKEN);
      } catch (e) {
        console.warn('Env refresh failed:', e);
      }
    }
    if (!refreshedToken) {
      try {
        const { cookies } = await import('next/headers');
        const cookieStore = await cookies();
        const rt = cookieStore.get('yt_refresh_token')?.value;
        if (rt) {
          refreshedToken = await refreshAccessToken(rt);
        }
      } catch (_) {}
    }

    if (refreshedToken) {
      activeToken = refreshedToken;
      initResponse = await startUploadSession(activeToken);
    }
  }

  if (!initResponse.ok) {
    const errorText = await initResponse.text().catch(() => '');
    console.error(`YouTube Upload Init Error (${initResponse.status}):`, errorText);
    let errorMsg = `YouTube upload rejected (Status ${initResponse.status})`;
    try {
      const parsed = JSON.parse(errorText);
      errorMsg = parsed.error?.message || parsed.message || errorMsg;
    } catch (_) {
      if (errorText) errorMsg = errorText;
    }
    throw new Error(errorMsg);
  }

  const uploadLocation = initResponse.headers.get('location');
  if (!uploadLocation) {
    throw new Error('YouTube did not return an upload location URL');
  }

  // Step 2: Upload the actual video binary
  const uploadRes = await fetch(uploadLocation, {
    method: 'PUT',
    headers: {
      'Content-Type': mimeType || 'video/mp4',
      'Content-Length': fileBuffer.length.toString(),
    },
    body: fileBuffer as any,
  });

  if (!uploadRes.ok) {
    const uploadError = await uploadRes.json().catch(() => ({}));
    throw new Error(uploadError.error?.message || `YouTube binary video upload failed (Status ${uploadRes.status})`);
  }

  const uploadedData = await uploadRes.json();
  const videoId = uploadedData.id;

  // Add to local database cache so it shows immediately on website
  await addVideo({
    youtubeId: videoId,
    title,
    description,
    thumbnailUrl: uploadedData.snippet?.thumbnails?.high?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    publishedAt: new Date().toISOString(),
    duration: 'HD Video',
    viewCount: '0',
    channelTitle: uploadedData.snippet?.channelTitle || 'Personal Channel',
    privacyStatus,
    tags,
  });

  return {
    success: true,
    videoId,
    videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
    message: 'Video successfully uploaded and published to your YouTube channel!',
  };
}

// Helpers
function formatIsoDuration(iso: string): string {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '3:45';
  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);

  const formattedSeconds = seconds < 10 ? `0${seconds}` : `${seconds}`;
  if (hours > 0) {
    const formattedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
    return `${hours}:${formattedMinutes}:${formattedSeconds}`;
  }
  return `${minutes}:${formattedSeconds}`;
}

function formatViewCount(views: string | number): string {
  const num = typeof views === 'string' ? parseInt(views, 10) : views;
  if (isNaN(num)) return '0';
  if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}
