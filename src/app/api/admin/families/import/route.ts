import { NextRequest, NextResponse } from 'next/server';
import { requireFamilyAdmin } from '@/lib/family-auth';
import {
  addFamilyMember,
  createFamily,
  listFamilies,
  logFamilyAudit,
  updateFamily,
} from '@/lib/family-db';
import { parseImportBuffer, validateImportRows } from '@/lib/family-excel';
import { ImportExecutionResult, ImportRowInput } from '@/types/family';

const MAX_IMPORT_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: NextRequest) {
  const auth = await requireFamilyAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const contentType = request.headers.get('content-type') || '';

    // STEP 1: File upload -> Parse & Validate Preview
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file');
      if (!file || !(file instanceof File)) {
        return NextResponse.json({ success: false, error: 'Please upload an Excel (.xlsx) or CSV (.csv) file.' }, { status: 400 });
      }

      const lowerName = file.name.toLowerCase();
      if (!lowerName.endsWith('.xlsx') && !lowerName.endsWith('.xls') && !lowerName.endsWith('.csv')) {
        return NextResponse.json(
          { success: false, error: 'Unsupported file format. Only .xlsx and .csv files are accepted.' },
          { status: 400 }
        );
      }

      if (file.size > MAX_IMPORT_BYTES) {
        return NextResponse.json({ success: false, error: 'File size exceeds 10 MB limit.' }, { status: 400 });
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const parsedRows = parseImportBuffer(buffer);
      if (parsedRows.length === 0) {
        return NextResponse.json(
          { success: false, error: 'The uploaded file contains no data rows.' },
          { status: 400 }
        );
      }

      const existingFamilies = await listFamilies({ includeMembers: true });
      const preview = validateImportRows(parsedRows, existingFamilies);

      return NextResponse.json({ success: true, preview });
    }

    // STEP 2: Confirm Import
    const body = await request.json();
    if (body.action !== 'CONFIRM' || !Array.isArray(body.rows)) {
      return NextResponse.json({ success: false, error: 'Invalid import confirmation payload.' }, { status: 400 });
    }

    const existingFamilyMode: 'skip' | 'update' =
      body.existingFamilyMode === 'update' ? 'update' : 'skip';

    const rawRows: ImportRowInput[] = body.rows;
    const existingFamilies = await listFamilies({ includeMembers: true });
    const revalidated = validateImportRows(rawRows, existingFamilies);

    const existingByCode = new Map(
      existingFamilies.map((f) => [f.family_code.toUpperCase(), f])
    );

    // Group valid rows by resolved_family_key
    const groups = new Map<string, typeof revalidated.rows>();
    for (const row of revalidated.rows) {
      if (row.status !== 'VALID') continue;
      const list = groups.get(row.resolved_family_key) || [];
      list.push(row);
      groups.set(row.resolved_family_key, list);
    }

    let familiesCreated = 0;
    let familiesUpdated = 0;
    let familiesSkipped = 0;
    let membersCreated = 0;
    let membersSkipped = revalidated.duplicateRecords;
    const errorsCount = revalidated.invalidRecords;
    const createdFamilyCodes: string[] = [];

    for (const [, groupRows] of groups) {
      const first = groupRows[0];
      const existingFam = first.family_code
        ? existingByCode.get(first.family_code.toUpperCase())
        : undefined;

      let targetFamilyId: string;

      if (existingFam) {
        targetFamilyId = existingFam.id;
        if (existingFamilyMode === 'update') {
          await updateFamily(
            existingFam.id,
            {
              family_name: first.family_name || existingFam.family_name,
              family_head_name: first.family_head_name || existingFam.family_head_name,
              primary_contact: first.primary_contact || existingFam.primary_contact,
              alternate_contact: first.alternate_contact || existingFam.alternate_contact,
              email: first.family_email || existingFam.email,
              address: first.address || existingFam.address,
              city: first.city || existingFam.city,
              state: first.state || existingFam.state,
              postal_code: first.postal_code || existingFam.postal_code,
            },
            auth.adminIdentifier
          );
          familiesUpdated++;
        } else {
          familiesSkipped++;
        }
      } else {
        const headRow =
          groupRows.find((r) => r.member_role === 'Family Head') || groupRows[0];

        const created = await createFamily(
          {
            family_code: first.family_code || undefined,
            family_name: first.family_name,
            family_head_name: first.family_head_name,
            primary_contact: first.primary_contact,
            alternate_contact: first.alternate_contact || null,
            email: first.family_email || null,
            address: first.address,
            city: first.city,
            state: first.state || 'Gujarat',
            postal_code: first.postal_code || null,
            skipAutoHeadMember: true,
          },
          auth.adminIdentifier
        );

        targetFamilyId = created.id;
        familiesCreated++;
        createdFamilyCodes.push(created.family_code);

        // If headRow is valid, it will be added in the loop below; if head isn't in rows, we still keep family_head_name
        void headRow;
      }

      for (const r of groupRows) {
        try {
          await addFamilyMember(
            targetFamilyId,
            {
              full_name: r.member_full_name,
              relationship_to_head: r.relationship_to_head,
              date_of_birth: r.date_of_birth || null,
              gender: r.gender || null,
              mobile: r.mobile || null,
              email: r.member_email || null,
              marital_status: r.marital_status || null,
              occupation: r.occupation || null,
              education: r.education || null,
              address: r.address || null,
              member_role: r.member_role === 'Family Head' ? 'Family Head' : 'Member',
            },
            auth.adminIdentifier
          );
          membersCreated++;
        } catch {
          membersSkipped++;
        }
      }
    }

    const result: ImportExecutionResult = {
      success: true,
      familiesCreated,
      familiesUpdated,
      familiesSkipped,
      membersCreated,
      membersSkipped,
      errorsCount,
      createdFamilyCodes,
    };

    await logFamilyAudit({
      user_id: auth.adminIdentifier,
      action: 'BULK_IMPORT_FAMILIES',
      entity_type: 'FAMILY_IMPORT',
      entity_id: `import-${Date.now()}`,
      new_values: result as unknown as Record<string, unknown>,
    });

    return NextResponse.json({ success: true, result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Import failed';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
