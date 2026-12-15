import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { readFamilyProfilePhoto, uploadFamilyProfilePhoto } from '@/lib/family-db';

export async function GET(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const objectPath = searchParams.get('path');
  if (!objectPath) {
    return NextResponse.json({ success: false, error: 'Missing path' }, { status: 400 });
  }

  const result = await readFamilyProfilePhoto(objectPath);
  if (!result) {
    return NextResponse.json({ success: false, error: 'Photo not found' }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(result.buffer), {
    status: 200,
    headers: {
      'Content-Type': result.contentType,
      'Cache-Control': 'private, max-age=3600',
    },
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folder = formData.get('folder') === 'members' ? 'members' : 'families';
    const entityCode = String(formData.get('entityCode') || 'BP');

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ success: false, error: 'Image file is required.' }, { status: 400 });
    }

    const url = await uploadFamilyProfilePhoto(file, folder, entityCode);
    return NextResponse.json({ success: true, url });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Photo upload failed';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
