import { NextResponse } from 'next/server';
import { fetchYouTubeChannelVideos } from '@/lib/youtube';

export async function GET() {
  try {
    const result = await fetchYouTubeChannelVideos();
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch YouTube videos', videos: [] },
      { status: 500 }
    );
  }
}
