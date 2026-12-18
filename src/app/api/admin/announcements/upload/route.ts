import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { requireFamilyAdmin, isSupabaseConfigured } from '@/lib/family-auth';
import { createAdminClient } from '@/lib/supabase/admin';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_ATTACHMENT_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
  'image/webp',
  'text/plain',
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_ATTACHMENT_BYTES = 15 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: 'Supabase Storage is not configured.' },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const kind = (formData.get('kind') as string | null) || 'attachment';

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided.' },
        { status: 400 }
      );
    }

    const isImage = kind === 'image';
    const allowed = isImage ? ALLOWED_IMAGE_TYPES : ALLOWED_ATTACHMENT_TYPES;
    const maxBytes = isImage ? MAX_IMAGE_BYTES : MAX_ATTACHMENT_BYTES;

    if (!allowed.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: isImage
            ? 'Unsupported image type. Allowed: JPG, PNG, WEBP, GIF.'
            : 'Unsupported file type. Allowed: PDF, DOC, DOCX, JPG, PNG, WEBP, TXT.',
        },
        { status: 400 }
      );
    }

    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          success: false,
          error: `File exceeds maximum allowed size (${isImage ? '5MB' : '15MB'}).`,
        },
        { status: 400 }
      );
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const folder = isImage ? 'featured' : 'attachments';
    const objectPath = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeName}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const supabase = createAdminClient();
    const { error: uploadError } = await supabase.storage
      .from('announcement-media')
      .upload(objectPath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data: urlData } = supabase.storage
      .from('announcement-media')
      .getPublicUrl(objectPath);

    return NextResponse.json({
      success: true,
      file_name: file.name,
      file_url: urlData.publicUrl,
      file_type: file.type,
      file_size: file.size,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to upload file';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
