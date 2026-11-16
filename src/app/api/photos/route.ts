import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getPhotos, addPhoto, UPLOADS_DIR } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/auth';
import { uploadImageToGoogleDrive, isGoogleDriveConnected } from '@/lib/drive';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');
    const checkDrive = searchParams.get('checkDrive');

    if (checkDrive === 'true') {
      const driveConnected = await isGoogleDriveConnected();
      return NextResponse.json({ success: true, isDriveConnected: driveConnected });
    }

    let photos = await getPhotos();
    if (category && category !== 'All') {
      photos = photos.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    const isDriveConnected = await isGoogleDriveConnected();

    return NextResponse.json({ success: true, photos, isDriveConnected });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to retrieve photos' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ success: false, error: 'Unauthorized. Admin login required.' }, { status: 401 });
    }

    const formData = await request.formData();
    const title = (formData.get('title') as string) || '';
    const description = (formData.get('description') as string) || '';
    const category = (formData.get('category') as string) || 'General';
    const tagsString = (formData.get('tags') as string) || '';
    const storagePreference = (formData.get('storage') as string) || 'auto'; // 'drive' | 'local' | 'auto'
    const file = formData.get('photo') as File | null;

    if (!title.trim()) {
      return NextResponse.json({ success: false, error: 'Photo title is required' }, { status: 400 });
    }

    if (!file) {
      return NextResponse.json({ success: false, error: 'Photo image file is required' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: `Unsupported file type: ${file.type}. Please upload JPG, PNG, WEBP, or GIF.` },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: 'File size exceeds 15MB limit. Please upload a smaller image.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const ext = path.extname(file.name) || '.jpg';
    const safeBase = file.name.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30);
    const uniqueFileName = `${Date.now()}_${safeBase}${ext}`;

    const tags = tagsString
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const sizeFormatted = (file.size / (1024 * 1024)).toFixed(1) + ' MB';

    let photoUrl = '';
    let storageProvider: 'google-drive' | 'local' = 'local';
    let driveFileId: string | undefined;
    let driveWebViewLink: string | undefined;
    let uploadMessage = '';

    // Check Google Drive connection
    const driveConnected = await isGoogleDriveConnected();

    if (storagePreference === 'drive' && !driveConnected) {
      return NextResponse.json(
        {
          success: false,
          error: 'Google Drive is not connected yet. Please click "Connect Google Drive" to link your account.',
        },
        { status: 400 }
      );
    }

    if (storagePreference === 'drive' || (storagePreference === 'auto' && driveConnected)) {
      try {
        const driveResult = await uploadImageToGoogleDrive({
          buffer,
          fileName: uniqueFileName,
          mimeType: file.type,
          description: description.trim(),
        });

        photoUrl = driveResult.url;
        storageProvider = 'google-drive';
        driveFileId = driveResult.fileId;
        driveWebViewLink = driveResult.webViewLink;
        uploadMessage = 'Photo successfully uploaded to Google Drive and published to gallery!';
      } catch (driveErr: any) {
        console.error('Google Drive upload failed:', driveErr);
        return NextResponse.json(
          {
            success: false,
            error: `Google Drive upload failed: ${driveErr.message || 'Unknown error'}. Make sure the Google Drive API is enabled in your Google Cloud Console.`,
          },
          { status: 502 }
        );
      }
    }

    // Local storage fallback if storage was explicitly local or drive wasn't connected in auto mode
    if (!photoUrl) {
      if (!fs.existsSync(UPLOADS_DIR)) {
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      }

      const targetPath = path.join(UPLOADS_DIR, uniqueFileName);
      fs.writeFileSync(targetPath, buffer);

      photoUrl = `/uploads/${uniqueFileName}`;
      storageProvider = 'local';
      uploadMessage = 'Photo saved to local server storage (/public/uploads). Connect Google Drive to host images in the cloud.';
    }

    // Store in persistent database
    const newPhoto = await addPhoto({
      title: title.trim(),
      description: description.trim(),
      url: photoUrl,
      category: category.trim(),
      fileSize: sizeFormatted,
      tags,
      driveFileId,
      driveWebViewLink,
      storageProvider,
    });

    return NextResponse.json({
      success: true,
      photo: newPhoto,
      message: uploadMessage,
    });
  } catch (error: any) {
    console.error('Photo upload error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to upload photo.' },
      { status: 500 }
    );
  }
}
