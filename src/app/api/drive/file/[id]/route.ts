import { NextRequest, NextResponse } from 'next/server';
import { getValidDriveAccessToken } from '@/lib/drive';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id || typeof id !== 'string') {
      return new NextResponse('Invalid file ID', { status: 400 });
    }

    // 1. First priority: Fetch via Google Drive API with authenticated OAuth access token
    try {
      const accessToken = await getValidDriveAccessToken();
      if (accessToken) {
        const driveRes = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (driveRes.ok) {
          const contentType = driveRes.headers.get('content-type') || 'image/jpeg';
          const buffer = await driveRes.arrayBuffer();

          return new NextResponse(buffer, {
            status: 200,
            headers: {
              'Content-Type': contentType,
              'Content-Length': buffer.byteLength.toString(),
              'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
            },
          });
        }
      }
    } catch (apiErr) {
      console.warn(`[Drive File API] API fetch error for file ${id}:`, apiErr);
    }

    // 2. Second priority: Server-side fetch from Google CDN (lh3) without client Referer
    try {
      const lh3Res = await fetch(`https://lh3.googleusercontent.com/d/${id}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        },
      });

      if (lh3Res.ok) {
        const contentType = lh3Res.headers.get('content-type') || 'image/jpeg';
        // Only return if it actually returned an image (not HTML rate limit page)
        if (contentType.startsWith('image/')) {
          const buffer = await lh3Res.arrayBuffer();
          return new NextResponse(buffer, {
            status: 200,
            headers: {
              'Content-Type': contentType,
              'Content-Length': buffer.byteLength.toString(),
              'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
            },
          });
        }
      }
    } catch (lh3Err) {
      console.warn(`[Drive File API] lh3 fetch error for file ${id}:`, lh3Err);
    }

    // 3. Third priority: Google Drive public download
    try {
      const ucRes = await fetch(`https://drive.google.com/uc?id=${id}&export=download`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
      });

      if (ucRes.ok) {
        const contentType = ucRes.headers.get('content-type') || 'image/jpeg';
        if (contentType.startsWith('image/')) {
          const buffer = await ucRes.arrayBuffer();
          return new NextResponse(buffer, {
            status: 200,
            headers: {
              'Content-Type': contentType,
              'Content-Length': buffer.byteLength.toString(),
              'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
            },
          });
        }
      }
    } catch (ucErr) {
      console.warn(`[Drive File API] uc fetch error for file ${id}:`, ucErr);
    }

    return new NextResponse('Drive image not found or inaccessible', { status: 404 });
  } catch (error: any) {
    console.error('[Drive File API] Unexpected handler error:', error);
    return new NextResponse(error.message || 'Server error', { status: 500 });
  }
}
