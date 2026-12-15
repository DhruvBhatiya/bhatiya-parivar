import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { listFamilies, logFamilyAudit } from '@/lib/family-db';
import { buildExportCsvString, buildExportWorkbookBuffer } from '@/lib/family-excel';

export async function GET(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const format = (searchParams.get('format') || 'xlsx').toLowerCase();
    const idsParam = searchParams.get('ids');
    const search = (searchParams.get('search') || '').trim().toLowerCase();
    const city = (searchParams.get('city') || '').trim().toLowerCase();
    const status = (searchParams.get('status') || 'ALL').toUpperCase();

    let families = await listFamilies({ includeMembers: true });

    if (idsParam) {
      const idSet = new Set(idsParam.split(',').map((s) => s.trim()).filter(Boolean));
      families = families.filter((f) => idSet.has(f.id) || idSet.has(f.family_code));
    }

    if (search) {
      families = families.filter(
        (f) =>
          f.family_name.toLowerCase().includes(search) ||
          f.family_code.toLowerCase().includes(search) ||
          f.family_head_name.toLowerCase().includes(search) ||
          f.primary_contact.toLowerCase().includes(search) ||
          f.city.toLowerCase().includes(search)
      );
    }

    if (city && city !== 'all') {
      families = families.filter((f) => f.city.toLowerCase() === city);
    }

    if (status === 'ACTIVE' || status === 'INACTIVE') {
      families = families.filter((f) => f.status === status);
    }

    await logFamilyAudit({
      user_id: auth.adminIdentifier,
      action: 'EXPORT_FAMILIES',
      entity_type: 'FAMILY_EXPORT',
      entity_id: `export-${Date.now()}`,
      new_values: { format, familyCount: families.length },
    });

    const dateStamp = new Date().toISOString().split('T')[0];

    if (format === 'csv') {
      const csv = buildExportCsvString(families);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="bhatiya-parivar-families-${dateStamp}.csv"`,
        },
      });
    }

    const buffer = buildExportWorkbookBuffer(families);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="bhatiya-parivar-families-${dateStamp}.xlsx"`,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Export failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
