import { NextRequest, NextResponse } from 'next/server';
import { uploadVideoToYouTube } from '@/lib/youtube';
import { isAdminAuthenticated } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ success: false, error: 'Unauthorized. Please log in as Admin.' }, { status: 401 });
    }

    const formData = await request.formData();
    const title = formData.get('title') as string;
    const description = (formData.get('description') as string) || '';
    const privacyStatus = (formData.get('privacyStatus') as 'public' | 'unlisted' | 'private') || 'public';
    const tagsString = (formData.get('tags') as string) || '';
    const file = formData.get('video') as File | null;

    if (!title || !title.trim()) {
      return NextResponse.json({ success: false, error: 'Video title is required.' }, { status: 400 });
    }

    if (!file) {
      return NextResponse.json({ success: false, error: 'Video file is required.' }, { status: 400 });
    }

    // Process tags
    const tags = tagsString
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    // Read file buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await uploadVideoToYouTube({
      title: title.trim(),
      description: description.trim(),
      privacyStatus,
      tags,
      fileBuffer: buffer,
      mimeType: file.type || 'video/mp4',
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Video upload route error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error processing video upload.' },
      { status: 500 }
    );
  }
}
