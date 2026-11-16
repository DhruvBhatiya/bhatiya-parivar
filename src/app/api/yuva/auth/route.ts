import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { readYuvaDb, createMemberProfile } from '@/lib/yuva-db';

const COOKIE_NAME = 'yuva_member_session';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(COOKIE_NAME);
    const db = readYuvaDb();

    if (!sessionCookie || !sessionCookie.value) {
      // Default to first active member for instant preview if no session, or return null
      return NextResponse.json({
        success: true,
        authenticated: false,
        member: null,
      });
    }

    const member = db.profiles.find(p => p.id === sessionCookie.value || p.email === sessionCookie.value);
    if (!member) {
      return NextResponse.json({ success: true, authenticated: false, member: null });
    }

    const designation = member.designation_id ? db.designations.find(d => d.id === member.designation_id) : undefined;

    return NextResponse.json({
      success: true,
      authenticated: true,
      member: { ...member, designation },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, email, password, full_name, mobile, address, bio } = body;
    const cookieStore = await cookies();
    const db = readYuvaDb();

    if (action === 'SIGNUP') {
      if (!full_name || !email || !mobile || !password) {
        return NextResponse.json({ success: false, error: 'Full name, email, mobile, and password are required.' }, { status: 400 });
      }

      // Check if email already registered
      const existing = db.profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        return NextResponse.json({ success: false, error: 'This email is already registered.' }, { status: 400 });
      }

      const newProfile = await createMemberProfile({
        full_name,
        email,
        mobile,
        address,
        bio,
        membership_status: 'PENDING',
      });

      cookieStore.set(COOKIE_NAME, newProfile.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      });

      return NextResponse.json({
        success: true,
        message: 'Account created! Your membership is under committee review.',
        member: newProfile,
      });
    }

    if (action === 'LOGIN') {
      if (!email) {
        return NextResponse.json({ success: false, error: 'Email address is required.' }, { status: 400 });
      }

      const member = db.profiles.find(p => p.email.toLowerCase() === email.toLowerCase().trim());
      if (!member) {
        return NextResponse.json({ success: false, error: 'No member account found with this email.' }, { status: 404 });
      }

      cookieStore.set(COOKIE_NAME, member.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      });

      const designation = member.designation_id ? db.designations.find(d => d.id === member.designation_id) : undefined;

      return NextResponse.json({
        success: true,
        message: 'Welcome back!',
        member: { ...member, designation },
      });
    }

    if (action === 'SWITCH_DEMO_USER') {
      const { member_id } = body;
      const target = db.profiles.find(p => p.id === member_id);
      if (!target) {
        return NextResponse.json({ success: false, error: 'Member not found' }, { status: 404 });
      }

      cookieStore.set(COOKIE_NAME, target.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      });

      return NextResponse.json({ success: true, member: target });
    }

    if (action === 'LOGOUT') {
      cookieStore.delete(COOKIE_NAME);
      return NextResponse.json({ success: true, message: 'Logged out successfully.' });
    }

    return NextResponse.json({ success: false, error: 'Invalid auth action.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

