import { NextRequest, NextResponse } from 'next/server';
import { getEvents, createEvent, addEventMedia } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/auth';
import { createDriveFolder, uploadImageToGoogleDrive, isGoogleDriveConnected } from '@/lib/drive';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const includeAll = searchParams.get('all') === 'true';

    let status: 'all' | 'published' = 'published';
    if (includeAll) {
      const isAuth = await isAdminAuthenticated();
      if (isAuth) {
        status = 'all';
      }
    }

    const events = await getEvents({ status });
    const driveConnected = await isGoogleDriveConnected();

    return NextResponse.json({
      success: true,
      events,
      isDriveConnected: driveConnected,
    });
  } catch (error: any) {
    console.error('Error fetching events:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch events' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin credentials required.' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const title = (formData.get('title') as string) || '';
    const slug = (formData.get('slug') as string) || '';
    const description = (formData.get('description') as string) || '';
    const eventDate = (formData.get('eventDate') as string) || '';
    const location = (formData.get('location') as string) || '';
    const status = (formData.get('status') as 'draft' | 'published') || 'published';
    const category = (formData.get('category') as string) || 'Cultural';
    const rawVideos = (formData.get('videos') as string) || '';

    if (!title.trim()) {
      return NextResponse.json(
        { success: false, error: 'Event title is required.' },
        { status: 400 }
      );
    }

    // 1. Automatic Google Drive Folder Creation
    let driveFolderId = '';
    const driveConnected = await isGoogleDriveConnected();

    if (driveConnected) {
      try {
        const folderName = `Bhatiya Parivar - ${title.trim()}`;
        driveFolderId = await createDriveFolder(folderName);
        console.log(`Created dedicated Drive folder for event "${title}": ${driveFolderId}`);
      } catch (driveErr: any) {
        console.warn('Could not create Google Drive folder for event:', driveErr.message);
      }
    }

    // 2. Handle Cover Image
    let coverImageUrl = '';
    const coverImageFile = formData.get('coverImage') as File | null;
    const coverImageFileUrl = formData.get('coverImageUrl') as string | null;

    if (coverImageFile && coverImageFile.size > 0) {
      if (ALLOWED_IMAGE_TYPES.includes(coverImageFile.type) && coverImageFile.size <= MAX_FILE_SIZE) {
        try {
          const bytes = await coverImageFile.arrayBuffer();
          const buffer = Buffer.from(bytes);
          const uploadResult = await uploadImageToGoogleDrive({
            buffer,
            fileName: `cover-${Date.now()}-${coverImageFile.name}`,
            mimeType: coverImageFile.type,
            folderId: driveFolderId || undefined,
            description: `Cover image for event: ${title}`,
          });
          coverImageUrl = uploadResult.url;
        } catch (uploadErr) {
          console.warn('Drive cover upload failed, falling back to data URL or empty:', uploadErr);
        }
      }
    } else if (coverImageFileUrl) {
      coverImageUrl = coverImageFileUrl.trim();
    }

    // 3. Create the event record
    const event = await createEvent({
      title,
      slug,
      description,
      eventDate,
      location,
      coverImage: coverImageUrl,
      googleDriveFolderId: driveFolderId,
      status,
      category,
    });

    // 4. Handle Multiple Image Uploads directly into event's Drive folder
    const imageFiles = formData.getAll('images') as File[];
    const mediaItemsToAdd: Array<{
      mediaType: 'IMAGE' | 'VIDEO';
      fileName: string;
      mediaUrl: string;
      googleDriveFileId?: string;
      mimeType?: string;
      title?: string;
      thumbnailUrl?: string;
    }> = [];

    for (let i = 0; i < imageFiles.length; i++) {
      const imgFile = imageFiles[i];
      if (!imgFile || imgFile.size === 0 || !ALLOWED_IMAGE_TYPES.includes(imgFile.type)) {
        continue;
      }

      try {
        const bytes = await imgFile.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const uploadResult = await uploadImageToGoogleDrive({
          buffer,
          fileName: imgFile.name,
          mimeType: imgFile.type,
          folderId: driveFolderId || undefined,
          description: `Event image: ${title}`,
        });

        mediaItemsToAdd.push({
          mediaType: 'IMAGE',
          fileName: imgFile.name,
          mediaUrl: uploadResult.url,
          googleDriveFileId: uploadResult.fileId,
          mimeType: imgFile.type,
          title: imgFile.name.replace(/\.[^/.]+$/, ''),
        });

        // If no cover image was set yet, use the first uploaded image as cover
        if (!coverImageUrl) {
          coverImageUrl = uploadResult.url;
        }
      } catch (uploadErr: any) {
        console.error(`Failed to upload event image ${imgFile.name}:`, uploadErr);
      }
    }

    // 5. Handle Videos
    if (rawVideos) {
      try {
        const parsedVideos = JSON.parse(rawVideos);
        if (Array.isArray(parsedVideos)) {
          for (const vid of parsedVideos) {
            if (vid.url) {
              let ytId = '';
              const match = vid.url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
              if (match && match[1]) ytId = match[1];

              mediaItemsToAdd.push({
                mediaType: 'VIDEO' as any,
                fileName: vid.title || 'Event Video',
                mediaUrl: vid.url,
                title: vid.title || title,
                thumbnailUrl: ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '',
                mimeType: 'video/mp4',
              });
            }
          }
        }
      } catch (jsonErr) {
        console.warn('Could not parse event videos JSON:', jsonErr);
      }
    }

    if (mediaItemsToAdd.length > 0) {
      await addEventMedia(event.id, mediaItemsToAdd);
    }

    return NextResponse.json({
      success: true,
      message: `Event "${event.title}" created successfully with dedicated Google Drive folder!`,
      event,
    });
  } catch (error: any) {
    console.error('Error creating event:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create event' },
      { status: 500 }
    );
  }
}
