import { NextResponse } from 'next/server';
import { getPublicFamilies } from '@/lib/family-db';

export async function GET() {
  try {
    const data = await getPublicFamilies();
    return NextResponse.json({
      success: true,
      enabled: data.enabled,
      settings: {
        show_city_filter: data.settings.show_city_filter,
        show_member_count: data.settings.show_member_count,
      },
      families: data.families,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load public directory';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
