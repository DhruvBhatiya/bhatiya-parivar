import { NextResponse } from 'next/server';
import { getBirthdayFeed } from '@/lib/birthday-service';

export async function GET() {
  try {
    const feed = await getBirthdayFeed();
    return NextResponse.json({ success: true, ...feed });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load birthdays';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
