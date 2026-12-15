import * as XLSX from 'xlsx';
import {
  Family,
  ImportPreviewSummary,
  ImportRowInput,
  ImportValidatedRow,
} from '@/types/family';

export const TEMPLATE_HEADERS = [
  'Family ID',
  'Family Name',
  'Family Head Name',
  'Family Contact Number',
  'Alternate Contact Number',
  'Email',
  'Address',
  'City',
  'State',
  'Postal Code',
  'Member Full Name',
  'Relationship to Family Head',
  'Date of Birth',
  'Gender',
  'Mobile Number',
  'Member Email',
  'Marital Status',
  'Occupation',
  'Education',
  'Member Role',
];

function normalizeDate(val: unknown): string {
  if (val === null || val === undefined || val === '') return '';
  if (typeof val === 'number') {
    // Excel serial date
    const parsed = XLSX.SSF.parse_date_code(val);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      return `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`;
    }
  }
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/.exec(s);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  const dt = new Date(s);
  if (!isNaN(dt.getTime())) {
    return dt.toISOString().split('T')[0];
  }
  return s;
}

function getField(row: Record<string, unknown>, ...keys: string[]): string {
  const lowerMap = new Map<string, unknown>();
  for (const [k, v] of Object.entries(row)) {
    lowerMap.set(k.trim().toLowerCase().replace(/\s+/g, ' '), v);
  }
  for (const key of keys) {
    const found = lowerMap.get(key.toLowerCase());
    if (found !== undefined && found !== null && String(found).trim() !== '') {
      return String(found).trim();
    }
  }
  return '';
}

export function parseImportBuffer(buffer: Buffer): ImportRowInput[] {
  const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: false });
  const sheetNames = workbook.SheetNames;

  // Support re-importing our own 2-sheet export ('Families' + 'Family Members')
  const familiesSheetName = sheetNames.find((n) => n.toLowerCase() === 'families');
  const membersSheetName = sheetNames.find((n) => n.toLowerCase() === 'family members');

  if (familiesSheetName && membersSheetName) {
    const famRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
      workbook.Sheets[familiesSheetName],
      { defval: '' }
    );
    const memRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
      workbook.Sheets[membersSheetName],
      { defval: '' }
    );

    const famByCode = new Map<string, Record<string, unknown>>();
    for (const fr of famRows) {
      const code = getField(fr, 'family id', 'family_code', 'family code').toUpperCase();
      if (code) famByCode.set(code, fr);
    }

    return memRows.map((mr, idx) => {
      const fCode = getField(mr, 'family id', 'family_code', 'family code').toUpperCase();
      const fr = famByCode.get(fCode) || {};
      return {
        rowNumber: idx + 2,
        family_code: fCode,
        family_name: getField(mr, 'family name', 'family_name') || getField(fr, 'family name', 'family_name'),
        family_head_name: getField(fr, 'family head', 'family head name', 'family_head_name'),
        primary_contact: getField(fr, 'contact number', 'family contact number', 'primary_contact', 'mobile'),
        alternate_contact: getField(fr, 'alternate contact number', 'alternate_contact'),
        family_email: getField(fr, 'email', 'family email'),
        address: getField(fr, 'address'),
        city: getField(fr, 'city'),
        state: getField(fr, 'state') || 'Gujarat',
        postal_code: getField(fr, 'postal code', 'postal_code', 'pincode'),
        member_full_name: getField(mr, 'full name', 'member full name', 'member name', 'full_name'),
        relationship_to_head: getField(mr, 'relationship', 'relationship to family head', 'relationship_to_head'),
        date_of_birth: normalizeDate(getField(mr, 'date of birth', 'dob', 'date_of_birth')),
        gender: getField(mr, 'gender'),
        mobile: getField(mr, 'mobile number', 'mobile'),
        member_email: getField(mr, 'member email', 'email'),
        marital_status: getField(mr, 'marital status', 'marital_status'),
        occupation: getField(mr, 'occupation'),
        education: getField(mr, 'education'),
        member_role: getField(mr, 'member role', 'role', 'member_role'),
      };
    });
  }

  // Standard single-sheet Excel or CSV
  const firstSheet = workbook.Sheets[sheetNames[0]];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, { defval: '' });

  return rawRows.map((row, idx) => ({
    rowNumber: idx + 2,
    family_code: getField(row, 'family id', 'family_code', 'family code').toUpperCase(),
    family_name: getField(row, 'family name', 'family_name'),
    family_head_name: getField(row, 'family head name', 'family head', 'family_head_name'),
    primary_contact: getField(row, 'family contact number', 'contact number', 'primary contact', 'primary_contact'),
    alternate_contact: getField(row, 'alternate contact number', 'alternate contact', 'alternate_contact'),
    family_email: getField(row, 'email', 'family email'),
    address: getField(row, 'address'),
    city: getField(row, 'city'),
    state: getField(row, 'state') || 'Gujarat',
    postal_code: getField(row, 'postal code', 'postal_code', 'pincode'),
    member_full_name: getField(row, 'member full name', 'member name', 'full name', 'full_name'),
    relationship_to_head: getField(row, 'relationship to family head', 'relationship', 'relationship_to_head'),
    date_of_birth: normalizeDate(getField(row, 'date of birth', 'dob', 'date_of_birth')),
    gender: getField(row, 'gender'),
    mobile: getField(row, 'mobile number', 'mobile'),
    member_email: getField(row, 'member email', 'email'),
    marital_status: getField(row, 'marital status', 'marital_status'),
    occupation: getField(row, 'occupation'),
    education: getField(row, 'education'),
    member_role: getField(row, 'member role', 'role', 'member_role'),
  }));
}

export function validateImportRows(
  rows: ImportRowInput[],
  existingFamilies: Family[]
): ImportPreviewSummary {
  const existingByCode = new Map<string, Family>();
  for (const f of existingFamilies) {
    existingByCode.set(f.family_code.toUpperCase(), f);
  }

  const seenFamilyKeys = new Set<string>();
  const newFamilyKeys = new Set<string>();
  const existingFamilyKeys = new Set<string>();
  const seenMembersInFile = new Set<string>();
  const validatedRows: ImportValidatedRow[] = [];

  for (const row of rows) {
    const errors: string[] = [];
    const warnings: string[] = [];

    const hasFamilyCode = Boolean(row.family_code);
    const existingFamily = hasFamilyCode ? existingByCode.get(row.family_code) : undefined;
    const isExistingFamily = Boolean(existingFamily);

    // Grouping key: use Family ID when provided; otherwise composite of Family Name + Primary Contact + Family Head Name
    // (never rely on Family Name alone so families sharing a surname don't collide)
    const resolvedFamilyKey = hasFamilyCode
      ? `CODE:${row.family_code}`
      : `NEW:${row.family_name.toLowerCase()}|${row.primary_contact.replace(/\D/g, '')}|${row.family_head_name.toLowerCase()}`;

    if (!row.member_full_name) {
      errors.push('Member Full Name is required.');
    }
    if (!row.relationship_to_head) {
      errors.push('Relationship to Family Head is required.');
    }

    if (!isExistingFamily) {
      if (!row.family_name) errors.push('Family Name is required for a new family.');
      if (!row.family_head_name) errors.push('Family Head Name is required for a new family.');
      if (!row.primary_contact) errors.push('Family Contact Number is required for a new family.');
      if (!row.address) errors.push('Address is required for a new family.');
      if (!row.city) errors.push('City is required for a new family.');
    } else if (existingFamily) {
      if (!row.family_name) row.family_name = existingFamily.family_name;
      if (!row.family_head_name) row.family_head_name = existingFamily.family_head_name;
      if (!row.primary_contact) row.primary_contact = existingFamily.primary_contact;
      if (!row.address) row.address = existingFamily.address;
      if (!row.city) row.city = existingFamily.city;
      if (!row.state) row.state = existingFamily.state;
    }

    if (row.date_of_birth) {
      const dobValid = /^\d{4}-\d{2}-\d{2}$/.test(row.date_of_birth) && !isNaN(new Date(row.date_of_birth).getTime());
      if (!dobValid) {
        errors.push(`Invalid Date of Birth "${row.date_of_birth}". Use YYYY-MM-DD.`);
      }
    }

    if (row.gender && !['male', 'female', 'other'].includes(row.gender.toLowerCase())) {
      errors.push(`Invalid Gender "${row.gender}". Expected Male, Female, or Other.`);
    }

    // Normalize role
    if (!row.member_role) {
      row.member_role =
        row.relationship_to_head.toLowerCase() === 'self' ? 'Family Head' : 'Member';
    } else if (!['family head', 'member'].includes(row.member_role.toLowerCase())) {
      errors.push(`Invalid Member Role "${row.member_role}". Expected Family Head or Member.`);
    } else {
      row.member_role =
        row.member_role.toLowerCase() === 'family head' ? 'Family Head' : 'Member';
    }

    // Duplicate check within file
    const memberSig = `${resolvedFamilyKey}::${row.member_full_name.toLowerCase()}::${row.date_of_birth || row.relationship_to_head.toLowerCase()}`;
    let isDuplicate = false;
    if (seenMembersInFile.has(memberSig)) {
      isDuplicate = true;
      errors.push('Duplicate member row within uploaded file.');
    } else {
      seenMembersInFile.add(memberSig);
    }

    // Duplicate check against existing family members in DB
    if (existingFamily && existingFamily.members && row.member_full_name) {
      const dupInDb = existingFamily.members.find((m) => {
        const sameName = m.full_name.trim().toLowerCase() === row.member_full_name.toLowerCase();
        if (!sameName) return false;
        if (row.date_of_birth && m.date_of_birth) return m.date_of_birth === row.date_of_birth;
        return m.relationship_to_head.trim().toLowerCase() === row.relationship_to_head.toLowerCase();
      });
      if (dupInDb) {
        isDuplicate = true;
        warnings.push(`Member already exists in ${existingFamily.family_code} (${dupInDb.member_code}).`);
      }
    }

    seenFamilyKeys.add(resolvedFamilyKey);
    if (isExistingFamily) {
      existingFamilyKeys.add(resolvedFamilyKey);
    } else if (row.family_name) {
      newFamilyKeys.add(resolvedFamilyKey);
    }

    const status: ImportValidatedRow['status'] =
      isDuplicate ? 'DUPLICATE' : errors.length > 0 ? 'INVALID' : 'VALID';

    validatedRows.push({
      ...row,
      status,
      errors,
      warnings,
      resolved_family_key: resolvedFamilyKey,
      is_existing_family: isExistingFamily,
      is_duplicate_member: isDuplicate,
    });
  }

  return {
    totalRows: validatedRows.length,
    totalFamilies: seenFamilyKeys.size,
    totalMembers: validatedRows.length,
    validRecords: validatedRows.filter((r) => r.status === 'VALID').length,
    invalidRecords: validatedRows.filter((r) => r.status === 'INVALID').length,
    duplicateRecords: validatedRows.filter((r) => r.status === 'DUPLICATE').length,
    newFamilies: newFamilyKeys.size,
    existingFamilies: existingFamilyKeys.size,
    newMembers: validatedRows.filter((r) => r.status === 'VALID').length,
    rows: validatedRows,
  };
}

export function buildTemplateWorkbookBuffer(): Buffer {
  const sampleRows = [
    [
      'BP-0001',
      'Bhatiya Family',
      'Rameshbhai Bhatiya',
      '+91 98250 11223',
      '+91 98250 11224',
      'ramesh@example.com',
      '14 Patel Colony',
      'Rajkot',
      'Gujarat',
      '360001',
      'Rameshbhai Bhatiya',
      'Self',
      '1970-01-01',
      'Male',
      '+91 98250 11223',
      'ramesh@example.com',
      'Married',
      'Business',
      'B.Com',
      'Family Head',
    ],
    [
      'BP-0001',
      'Bhatiya Family',
      'Rameshbhai Bhatiya',
      '+91 98250 11223',
      '',
      '',
      '14 Patel Colony',
      'Rajkot',
      'Gujarat',
      '360001',
      'Meenaben Bhatiya',
      'Wife',
      '1975-05-12',
      'Female',
      '+91 98250 11224',
      '',
      'Married',
      'Homemaker',
      'B.A.',
      'Member',
    ],
    [
      '',
      'Patel-Bhatiya Family',
      'Sureshbhai Bhatiya',
      '+91 98255 33445',
      '',
      'suresh@example.com',
      '22 Shastri Nagar',
      'Jamnagar',
      'Gujarat',
      '361001',
      'Sureshbhai Bhatiya',
      'Self',
      '1968-03-15',
      'Male',
      '+91 98255 33445',
      'suresh@example.com',
      'Married',
      'Engineer',
      'B.E.',
      'Family Head',
    ],
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADERS, ...sampleRows]);
  XLSX.utils.book_append_sheet(wb, ws, 'Family Import Template');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
}

export function buildExportWorkbookBuffer(families: Family[]): Buffer {
  const famHeaders = [
    'Family ID',
    'Family Name',
    'Family Head',
    'Contact Number',
    'Address',
    'City',
    'State',
    'Postal Code',
    'Member Count',
    'Status',
  ];

  const famData = families.map((f) => [
    f.family_code,
    f.family_name,
    f.family_head_name,
    f.primary_contact,
    f.address,
    f.city,
    f.state,
    f.postal_code || '',
    f.member_count ?? (f.members?.length || 0),
    f.status,
  ]);

  const memberHeaders = [
    'Member ID',
    'Family ID',
    'Family Name',
    'Full Name',
    'Relationship',
    'Date of Birth',
    'Gender',
    'Mobile Number',
    'Email',
    'Occupation',
    'Education',
    'Member Role',
  ];

  const memberData: Array<Array<string | number>> = [];
  for (const f of families) {
    for (const m of f.members || []) {
      memberData.push([
        m.member_code,
        f.family_code,
        f.family_name,
        m.full_name,
        m.relationship_to_head,
        m.date_of_birth || '',
        m.gender || '',
        m.mobile || '',
        m.email || '',
        m.occupation || '',
        m.education || '',
        m.member_role,
      ]);
    }
  }

  const wb = XLSX.utils.book_new();
  const wsFamilies = XLSX.utils.aoa_to_sheet([famHeaders, ...famData]);
  const wsMembers = XLSX.utils.aoa_to_sheet([memberHeaders, ...memberData]);
  XLSX.utils.book_append_sheet(wb, wsFamilies, 'Families');
  XLSX.utils.book_append_sheet(wb, wsMembers, 'Family Members');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
}

export function buildExportCsvString(families: Family[]): string {
  const rows: Array<Array<string>> = [TEMPLATE_HEADERS];
  for (const f of families) {
    const members = f.members || [];
    if (members.length === 0) {
      rows.push([
        f.family_code,
        f.family_name,
        f.family_head_name,
        f.primary_contact,
        f.alternate_contact || '',
        f.email || '',
        f.address,
        f.city,
        f.state,
        f.postal_code || '',
        f.family_head_name,
        'Self',
        '',
        '',
        f.primary_contact,
        f.email || '',
        '',
        '',
        '',
        'Family Head',
      ]);
      continue;
    }
    for (const m of members) {
      rows.push([
        f.family_code,
        f.family_name,
        f.family_head_name,
        f.primary_contact,
        f.alternate_contact || '',
        f.email || '',
        f.address,
        f.city,
        f.state,
        f.postal_code || '',
        m.full_name,
        m.relationship_to_head,
        m.date_of_birth || '',
        m.gender || '',
        m.mobile || '',
        m.email || '',
        m.marital_status || '',
        m.occupation || '',
        m.education || '',
        m.member_role,
      ]);
    }
  }

  const ws = XLSX.utils.aoa_to_sheet(rows);
  return XLSX.utils.sheet_to_csv(ws);
}
