import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { getDirectorySettings, updateDirectorySettings } from '@/lib/family-db';

export async function GET() {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  const settings = await getDirectorySettings();
  return NextResponse.json({ success: true, settings });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const settings = await updateDirectorySettings(
      {
        public_directory_enabled:
          typeof body.public_directory_enabled === 'boolean'
            ? body.public_directory_enabled
            : undefined,
        show_city_filter:
          typeof body.show_city_filter === 'boolean' ? body.show_city_filter : undefined,
        show_member_count:
          typeof body.show_member_count === 'boolean' ? body.show_member_count : undefined,
      },
      auth.adminIdentifier
    );
    return NextResponse.json({ success: true, settings });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update settings';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
