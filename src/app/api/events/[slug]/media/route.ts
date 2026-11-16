import { NextRequest, NextResponse } from 'next/server';
import { getEventBySlug, addEventMedia, updateEvent } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/auth';
import { createDriveFolder, uploadImageToGoogleDrive, isGoogleDriveConnected } from '@/lib/drive';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin credentials required.' },
        { status: 401 }
      );
    }

    const { slug } = await params;
    const event = await getEventBySlug(slug, { includeDraft: true });
    if (!event) {
      return NextResponse.json(
        { success: false, error: 'Event not found' },
        { status: 404 }
      );
    }

    const formData = await request.formData();
    const mediaType = (formData.get('mediaType') as string) || 'IMAGE';

    // If adding a video
    if (mediaType === 'VIDEO') {
      const videoUrl = (formData.get('videoUrl') as string) || '';
      const videoTitle = (formData.get('title') as string) || 'Event Video';

      if (!videoUrl) {
        return NextResponse.json(
          { success: false, error: 'Video URL is required' },
          { status: 400 }
        );
      }

      let ytId = '';
      const match = videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
      if (match && match[1]) ytId = match[1];

      const added = await addEventMedia(event.id, [
        {
          mediaType: 'VIDEO',
          fileName: videoTitle,
          mediaUrl: videoUrl,
          title: videoTitle,
          thumbnailUrl: ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '',
          mimeType: 'video/mp4',
        },
      ]);

      return NextResponse.json({
        success: true,
        message: 'Video added to event',
        media: added,
      });
    }

    // Otherwise, multiple image uploads:
    const files = formData.getAll('images') as File[];
    if (!files || files.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No image files provided' },
        { status: 400 }
      );
    }

    // Reuse existing Google Drive folder or create if missing
    let targetFolderId = event.googleDriveFolderId || '';
    const driveConnected = await isGoogleDriveConnected();

    if (!targetFolderId && driveConnected) {
      try {
        targetFolderId = await createDriveFolder(`Bhatiya Parivar - ${event.title}`);
        await updateEvent(event.id, { googleDriveFolderId: targetFolderId });
      } catch (err: any) {
        console.warn('Could not ensure Drive folder for event:', err);
      }
    }

    const addedMedia: Array<{
      mediaType: 'IMAGE';
      fileName: string;
      mediaUrl: string;
      googleDriveFileId?: string;
      mimeType: string;
      title: string;
    }> = [];

    const errors: string[] = [];

    for (const file of files) {
      if (!file || file.size === 0) continue;

      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        errors.push(`${file.name}: Unsupported file format`);
        continue;
      }

      try {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const uploadResult = await uploadImageToGoogleDrive({
          buffer,
          fileName: file.name,
          mimeType: file.type,
          folderId: targetFolderId || undefined,
          description: `Event image for ${event.title}`,
        });

        addedMedia.push({
          mediaType: 'IMAGE',
          fileName: file.name,
          mediaUrl: uploadResult.url,
          googleDriveFileId: uploadResult.fileId,
          mimeType: file.type,
          title: file.name.replace(/\.[^/.]+$/, ''),
        });
      } catch (err: any) {
        console.error(`Upload error for ${file.name}:`, err);
        errors.push(`${file.name}: ${err.message || 'Upload failed'}`);
      }
    }

    let savedRecords: any[] = [];
    if (addedMedia.length > 0) {
      savedRecords = await addEventMedia(event.id, addedMedia);
    }

    return NextResponse.json({
      success: savedRecords.length > 0,
      uploadedCount: savedRecords.length,
      media: savedRecords,
      errors: errors.length > 0 ? errors : undefined,
      message: `Successfully uploaded ${savedRecords.length} image(s) to event folder!`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Media upload failed' },
      { status: 500 }
    );
  }
}

