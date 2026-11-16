const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,webContentLink,thumbnailLink';
const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';

export interface DriveTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
  tokenType?: string;
}

export interface DriveUploadOptions {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  description?: string;
  folderId?: string;
}

export interface DriveUploadResult {
  fileId: string;
  url: string;
  webViewLink?: string;
  fileName: string;
}

/**
 * Returns Google Drive OAuth 2.0 authorization URL
 * Dedicated to Google Drive scopes only to avoid Google's "cannot be requested together" error
 */
export function getGoogleDriveOAuthURL(state?: string): string {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const redirectUri = process.env.GOOGLE_DRIVE_REDIRECT_URI || 'http://localhost:3005/api/drive/callback';

  const scopes = [
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/userinfo.profile'
  ].join(' ');

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes,
    access_type: 'offline',
    prompt: 'consent',
    state: state || 'drive_admin_link',
  });

  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

/**
 * Exchanges authorization code for Drive tokens
 */
export async function exchangeDriveCodeForTokens(code: string): Promise<DriveTokens> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_DRIVE_REDIRECT_URI || 'http://localhost:3005/api/drive/callback';

  if (!clientId || !clientSecret) {
    throw new Error('Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET');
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
    throw new Error(data.error_description || data.error || 'Failed to exchange code for Drive tokens');
  }

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in,
    tokenType: data.token_type,
  };
}

/**
 * Refreshes expired Drive access token
 */
export async function refreshDriveAccessToken(refreshToken: string): Promise<string> {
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
    throw new Error(data.error_description || 'Failed to refresh Drive access token');
  }

  return data.access_token;
}

// In-memory cache for Drive access tokens to avoid redundant token exchanges
let memoryDriveAccessToken: string | null = null;
let memoryDriveTokenExpiry = 0;

/**
 * Resolves active Drive access token from DB, env, or cookies with automatic refresh
 */
export async function getValidDriveAccessToken(forceRefresh = false): Promise<string | null> {
  // If not forcing refresh, check in-memory cache first
  if (!forceRefresh && memoryDriveAccessToken && memoryDriveTokenExpiry > Date.now() + 60000) {
    return memoryDriveAccessToken;
  }

  // 1. Try to read from persistent database.json settings
  let dbRefreshToken: string | null = null;
  try {
    const { getDBSettings } = await import('./db');
    const settings = await getDBSettings();
    dbRefreshToken = settings?.driveRefreshToken || null;

    if (!forceRefresh && settings?.driveAccessToken && settings?.driveTokenExpiry && settings.driveTokenExpiry > Date.now() + 120000) {
      memoryDriveAccessToken = settings.driveAccessToken;
      memoryDriveTokenExpiry = settings.driveTokenExpiry;
      return settings.driveAccessToken;
    }
  } catch (dbErr) {
    console.warn('Could not read Drive tokens from database settings:', dbErr);
  }

  // 2. Resolve refresh token from DB, env, or cookies
  let refreshTokenToUse = dbRefreshToken || process.env.GOOGLE_DRIVE_REFRESH_TOKEN || null;

  if (!refreshTokenToUse) {
    try {
      const { cookies } = await import('next/headers');
      const cookieStore = await cookies();
      const cookieRefreshToken = cookieStore.get('drive_refresh_token')?.value;
      if (cookieRefreshToken) {
        refreshTokenToUse = cookieRefreshToken;
      }
    } catch (_) {
      // outside request context
    }
  }

  // 3. If we have a refresh token, obtain a fresh access token
  if (refreshTokenToUse) {
    try {
      const freshToken = await refreshDriveAccessToken(refreshTokenToUse);
      const expiry = Date.now() + (3500 * 1000);
      memoryDriveAccessToken = freshToken;
      memoryDriveTokenExpiry = expiry;

      // Update database asynchronously
      try {
        const { updateDBSettings } = await import('./db');
        await updateDBSettings({
          driveAccessToken: freshToken,
          driveRefreshToken: refreshTokenToUse,
          driveTokenExpiry: expiry,
        });
      } catch (err) {
        // non-blocking
      }

      return freshToken;
    } catch (refreshErr) {
      console.warn('Failed to refresh Drive token using refresh token:', refreshErr);
    }
  }

  // 4. Fallback to process.env.GOOGLE_DRIVE_ACCESS_TOKEN only if no refresh token was available
  if (!forceRefresh && process.env.GOOGLE_DRIVE_ACCESS_TOKEN) {
    return process.env.GOOGLE_DRIVE_ACCESS_TOKEN;
  }

  return null;
}

/**
 * Checks if a valid Google Drive access token is available
 */
export async function isGoogleDriveConnected(): Promise<boolean> {
  try {
    const token = await getValidDriveAccessToken();
    return !!token;
  } catch {
    return false;
  }
}

/**
 * Uploads an image file to Google Drive and makes it viewable by anyone with the link
 */
export async function uploadImageToGoogleDrive(options: DriveUploadOptions): Promise<DriveUploadResult> {
  const { buffer, fileName, mimeType, description, folderId } = options;

  let accessToken = await getValidDriveAccessToken();
  if (!accessToken) {
    throw new Error('Google Drive account not authorized. Please click "Connect Google Drive" in Settings.');
  }

  const boundary = `-------314159265358979323846_${Date.now()}`;
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metadata: Record<string, any> = {
    name: fileName,
    mimeType: mimeType || 'image/jpeg',
  };

  if (description) {
    metadata.description = description;
  }

  const targetFolderId = folderId || process.env.GOOGLE_DRIVE_FOLDER_ID;
  if (targetFolderId && targetFolderId.trim()) {
    metadata.parents = [targetFolderId.trim()];
  }

  // Construct multipart/related payload with Buffer
  const metadataPart = Buffer.from(
    `${delimiter}Content-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`
  );

  const mediaPartHeader = Buffer.from(
    `${delimiter}Content-Type: ${mimeType}\r\n\r\n`
  );

  const endPart = Buffer.from(closeDelimiter);

  const multipartBody = Buffer.concat([
    metadataPart,
    mediaPartHeader,
    buffer,
    endPart
  ]);

  // Step 1: Upload file to Google Drive
  let uploadResponse = await fetch(DRIVE_UPLOAD_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
      'Content-Length': multipartBody.length.toString(),
    },
    body: multipartBody,
  });

  // If token is expired / 401, force refresh and retry immediately
  if (uploadResponse.status === 401) {
    console.warn('Google Drive token returned 401 Unauthorized. Force refreshing access token and retrying...');
    const freshToken = await getValidDriveAccessToken(true);
    if (freshToken) {
      accessToken = freshToken;
      uploadResponse = await fetch(DRIVE_UPLOAD_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${freshToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
          'Content-Length': multipartBody.length.toString(),
        },
        body: multipartBody,
      });
    }
  }

  let uploadData = await uploadResponse.json();

  // If the specified folder ID was not found or inaccessible, retry upload to root My Drive automatically
  if (!uploadResponse.ok && uploadResponse.status === 404 && metadata.parents) {
    console.warn(`Target folder ID "${targetFolderId}" not found or inaccessible under app scopes. Uploading to root My Drive...`);
    delete metadata.parents;
    const fallbackMetadataPart = Buffer.from(
      `${delimiter}Content-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`
    );
    const fallbackBody = Buffer.concat([fallbackMetadataPart, mediaPartHeader, buffer, endPart]);
    uploadResponse = await fetch(DRIVE_UPLOAD_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
        'Content-Length': fallbackBody.length.toString(),
      },
      body: fallbackBody,
    });
    uploadData = await uploadResponse.json();
  }

  if (!uploadResponse.ok) {
    console.error('Google Drive Upload error:', uploadData);
    const msg = uploadData.error?.message || `Google Drive upload failed (${uploadResponse.status})`;
    throw new Error(msg);
  }

  const fileId = uploadData.id;

  // Step 2: Make the uploaded file publicly readable so it can be served in <img> tags
  try {
    const permResponse = await fetch(`${DRIVE_FILES_URL}/${fileId}/permissions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone',
      }),
    });

    if (!permResponse.ok) {
      const permError = await permResponse.json().catch(() => ({}));
      console.warn('Could not set public permission on Google Drive file:', permError);
    }
  } catch (err) {
    console.warn('Error setting Google Drive permission:', err);
  }

  // Reliable internal streaming endpoint avoiding Google Drive rate limits and Referer blocking
  const directImageUrl = `/api/drive/file/${fileId}`;

  return {
    fileId,
    url: directImageUrl,
    webViewLink: uploadData.webViewLink || `https://drive.google.com/file/d/${fileId}/view`,
    fileName: uploadData.name || fileName,
  };
}

/**
 * Deletes a file from Google Drive by its file ID
 */
export async function deleteImageFromGoogleDrive(fileId: string): Promise<boolean> {
  try {
    const accessToken = await getValidDriveAccessToken();
    if (!accessToken) return false;

    const res = await fetch(`${DRIVE_FILES_URL}/${fileId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return res.ok || res.status === 404;
  } catch (err) {
    console.error('Error deleting file from Google Drive:', err);
    return false;
  }
}


/**
 * Creates a dedicated folder in Google Drive for an event
 * @param folderName Name of the folder (e.g. "Bhatiya Parivar - Annual Sammelan 2026")
 * @param parentFolderId Optional parent folder ID (defaults to GOOGLE_DRIVE_FOLDER_ID from env)
 */
export async function createDriveFolder(folderName: string, parentFolderId?: string): Promise<string> {
  const accessToken = await getValidDriveAccessToken();
  if (!accessToken) {
    throw new Error('Google Drive account not authorized. Please connect Google Drive in Settings.');
  }

  const metadata: Record<string, any> = {
    name: folderName,
    mimeType: 'application/vnd.google-apps.folder',
  };

  const targetParent = parentFolderId || process.env.GOOGLE_DRIVE_FOLDER_ID;
  if (targetParent && targetParent.trim()) {
    metadata.parents = [targetParent.trim()];
  }

  let response = await fetch(DRIVE_FILES_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(metadata),
  });

  let data = await response.json();

  // If parent folder ID was not found or inaccessible under app scopes, fallback to root My Drive
  if (!response.ok && response.status === 404 && metadata.parents) {
    console.warn(`Target parent folder ID "${targetParent}" not found or inaccessible. Creating event folder in root My Drive...`);
    delete metadata.parents;
    response = await fetch(DRIVE_FILES_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(metadata),
    });
    data = await response.json();
  }

  if (!response.ok) {
    console.error('Failed to create Google Drive folder:', data);
    throw new Error(data.error?.message || 'Failed to create Google Drive folder');
  }

  const folderId = data.id;

  // Make folder viewable so images inside can be read
  try {
    await fetch(`${DRIVE_FILES_URL}/${folderId}/permissions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone',
      }),
    });
  } catch (permErr) {
    console.warn('Could not set permissions on created Drive folder:', permErr);
  }

  return folderId;
}

/**
 * Deletes a folder from Google Drive safely
 */
export async function deleteDriveFolder(folderId: string): Promise<boolean> {
  return deleteImageFromGoogleDrive(folderId);
}
