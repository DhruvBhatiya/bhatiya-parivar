import { NextResponse } from 'next/server';
import { requireFamilyAdmin, isSupabaseConfigured } from '@/lib/family-auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { listPublicYuvaCommitteeMembers } from '@/lib/yuva-committee-db';
import { getEvents, getPhotos } from '@/lib/db';
import { getBirthdayFeed } from '@/lib/birthday-service';
import { getFinancialSummary, getMonthlyContributions, getTransactions } from '@/lib/yuva-db';

export async function GET() {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [
      committeeMembers,
      events,
      photos,
      birthdayFeed,
      financialSummary,
      contributions,
      transactions,
    ] = await Promise.all([
      listPublicYuvaCommitteeMembers(),
      getEvents({ status: 'all' }),
      getPhotos(),
      getBirthdayFeed(),
      getFinancialSummary(),
      getMonthlyContributions(),
      getTransactions(),
    ]);

    let totalFamilies = 0;
    let totalFamilyMembers = 0;
    let recentFamilies: Array<{
      id: string;
      family_name: string;
      family_head_name: string;
      city: string | null;
      created_at: string;
    }> = [];

    if (isSupabaseConfigured()) {
      const supabase = createAdminClient();
      const [famCountRes, memCountRes, recentFamRes] = await Promise.all([
        supabase.from('families').select('*', { count: 'exact', head: true }),
        supabase.from('family_members').select('*', { count: 'exact', head: true }),
        supabase
          .from('families')
          .select('id, family_name, family_head_name, city, created_at')
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

      totalFamilies = famCountRes.count || 0;
      totalFamilyMembers = memCountRes.count || 0;
      recentFamilies = recentFamRes.data || [];
    }

    const pendingContributionsCount = contributions.filter(
      (c) => c.status === 'PENDING' || c.status === 'PARTIALLY_PAID' || c.status === 'OVERDUE'
    ).length;

    const pendingAmount = contributions
      .filter((c) => c.status === 'PENDING' || c.status === 'PARTIALLY_PAID' || c.status === 'OVERDUE')
      .reduce((sum, c) => sum + (c.remaining_amount || 0), 0);

    // Group events by category for chart
    const categoryCounts: Record<string, number> = {};
    for (const ev of events) {
      const cat = ev.category || 'General';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    }

    return NextResponse.json({
      success: true,
      stats: {
        totalMembers: totalFamilyMembers + committeeMembers.length,
        totalFamilyMembers,
        totalFamilies,
        activeCommitteeMembers: committeeMembers.length,
        totalEvents: events.length,
        totalPhotos: photos.length,
        totalContributionsCollected: financialSummary.totalCollected || 0,
        pendingContributionsCount,
        pendingContributionsAmount: pendingAmount,
        availableBalance: financialSummary.availableBalance || 0,
        upcomingBirthdaysCount:
          (birthdayFeed.today?.length || 0) + (birthdayFeed.upcoming?.length || 0),
      },
      charts: {
        eventsByCategory: Object.entries(categoryCounts).map(([label, value]) => ({
          label,
          value,
        })),
      },
      recent: {
        families: recentFamilies,
        events: events.slice(0, 5).map((e) => ({
          id: e.id,
          title: e.title,
          slug: e.slug,
          eventDate: e.eventDate,
          status: e.status,
        })),
        transactions: transactions.slice(0, 5).map((t) => ({
          id: t.id,
          receipt_number: t.receipt_number,
          amount: t.amount,
          payment_mode: t.payment_mode,
          payment_date: t.payment_date,
        })),
        birthdays: [...(birthdayFeed.today || []), ...(birthdayFeed.upcoming || [])].slice(0, 5),
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load admin overview';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
