import { NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import { buildTemplateWorkbookBuffer } from '@/lib/family-excel';

export async function GET() {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const buffer = buildTemplateWorkbookBuffer();
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="bhatiya-parivar-family-import-template.xlsx"',
    },
  });
}
