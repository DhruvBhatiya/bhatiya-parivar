import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  Family,
  FamilyMember,
  FamilyDirectorySettings,
  PublicFamilySummary,
  FamilyStatus,
} from '@/types/family';
import { createAdminClient } from './supabase/admin';
import { isSupabaseConfigured } from './family-auth';

const DATA_DIR = path.join(process.cwd(), 'data');
const FAMILY_DB_FILE = path.join(DATA_DIR, 'family-data.json');
const LOCAL_PHOTO_DIR = path.join(DATA_DIR, 'family-profiles');

interface FamilyDatabaseSchema {
  families: Family[];
  family_members: FamilyMember[];
  directory_settings: FamilyDirectorySettings;
  audit_logs: Array<{
    id: string;
    user_id: string;
    action: string;
    entity_type: string;
    entity_id: string;
    old_values?: Record<string, unknown> | null;
    new_values?: Record<string, unknown> | null;
    created_at: string;
  }>;
}

const SEED_FAMILIES: Family[] = [
  {
    id: 'fam-0001',
    family_code: 'BP-0001',
    family_name: 'Rameshbhai Bhatiya Family',
    family_head_member_id: 'fm-0001-01',
    family_head_name: 'Rameshbhai Bhatiya',
    primary_contact: '+91 98250 11223',
    alternate_contact: '+91 98250 11224',
    email: 'ramesh.bhatiya@example.com',
    address: '14, Patel Colony, Street No. 3',
    city: 'Rajkot',
    state: 'Gujarat',
    postal_code: '360001',
    family_photo: null,
    description: 'Founding Parivar household in Rajkot.',
    registration_date: '2025-01-15',
    status: 'ACTIVE',
    is_public: true,
    created_by: 'ADMIN_STUDIO',
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-01-15T10:00:00Z',
  },
  {
    id: 'fam-0002',
    family_code: 'BP-0002',
    family_name: 'Maheshbhai Bhatiya Family',
    family_head_member_id: 'fm-0002-01',
    family_head_name: 'Maheshbhai Bhatiya',
    primary_contact: '+91 98790 44556',
    alternate_contact: null,
    email: 'mahesh.bhatiya@example.com',
    address: '202, Shantinagar Society, Navrangpura',
    city: 'Ahmedabad',
    state: 'Gujarat',
    postal_code: '380009',
    family_photo: null,
    description: 'Ahmedabad chapter family.',
    registration_date: '2025-02-01',
    status: 'ACTIVE',
    is_public: true,
    created_by: 'ADMIN_STUDIO',
    created_at: '2025-02-01T10:00:00Z',
    updated_at: '2025-02-01T10:00:00Z',
  },
];

const SEED_MEMBERS: FamilyMember[] = [
  {
    id: 'fm-0001-01',
    family_id: 'fam-0001',
    member_code: 'BP-0001-01',
    full_name: 'Rameshbhai Bhatiya',
    relationship_to_head: 'Self',
    date_of_birth: '1970-04-12',
    gender: 'Male',
    mobile: '+91 98250 11223',
    email: 'ramesh.bhatiya@example.com',
    marital_status: 'Married',
    occupation: 'Business',
    education: 'B.Com',
    address: '14, Patel Colony, Street No. 3, Rajkot',
    profile_photo: null,
    member_role: 'Family Head',
    community_status: 'Active',
    linked_profile_id: null,
    is_public: false,
    status: 'ACTIVE',
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-01-15T10:00:00Z',
  },
  {
    id: 'fm-0001-02',
    family_id: 'fam-0001',
    member_code: 'BP-0001-02',
    full_name: 'Meenaben Bhatiya',
    relationship_to_head: 'Wife',
    date_of_birth: '1974-08-22',
    gender: 'Female',
    mobile: '+91 98250 11224',
    email: null,
    marital_status: 'Married',
    occupation: 'Homemaker',
    education: 'B.A.',
    address: '14, Patel Colony, Street No. 3, Rajkot',
    profile_photo: null,
    member_role: 'Member',
    community_status: 'Active',
    linked_profile_id: null,
    is_public: false,
    status: 'ACTIVE',
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-01-15T10:00:00Z',
  },
  {
    id: 'fm-0001-03',
    family_id: 'fam-0001',
    member_code: 'BP-0001-03',
    full_name: 'Karan Bhatiya',
    relationship_to_head: 'Son',
    date_of_birth: '1997-06-15',
    gender: 'Male',
    mobile: '+91 98250 11225',
    email: 'karan.bhatiya@example.com',
    marital_status: 'Married',
    occupation: 'Software Engineer',
    education: 'B.Tech Computer',
    address: '14, Patel Colony, Street No. 3, Rajkot',
    profile_photo: null,
    member_role: 'Member',
    community_status: 'Youth',
    linked_profile_id: null,
    is_public: false,
    status: 'ACTIVE',
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-01-15T10:00:00Z',
  },
  {
    id: 'fm-0001-04',
    family_id: 'fam-0001',
    member_code: 'BP-0001-04',
    full_name: 'Drashti Bhatiya',
    relationship_to_head: 'Daughter-in-law',
    date_of_birth: '1998-11-03',
    gender: 'Female',
    mobile: '+91 98250 11226',
    email: null,
    marital_status: 'Married',
    occupation: 'Architect',
    education: 'B.Arch',
    address: '14, Patel Colony, Street No. 3, Rajkot',
    profile_photo: null,
    member_role: 'Member',
    community_status: 'Youth',
    linked_profile_id: null,
    is_public: false,
    status: 'ACTIVE',
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-01-15T10:00:00Z',
  },
  {
    id: 'fm-0001-05',
    family_id: 'fam-0001',
    member_code: 'BP-0001-05',
    full_name: 'Priya Bhatiya',
    relationship_to_head: 'Daughter',
    date_of_birth: '2001-02-18',
    gender: 'Female',
    mobile: '+91 98250 11227',
    email: null,
    marital_status: 'Single',
    occupation: 'Doctor',
    education: 'MBBS',
    address: '14, Patel Colony, Street No. 3, Rajkot',
    profile_photo: null,
    member_role: 'Member',
    community_status: 'Youth',
    linked_profile_id: null,
    is_public: false,
    status: 'ACTIVE',
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-01-15T10:00:00Z',
  },
  {
    id: 'fm-0001-06',
    family_id: 'fam-0001',
    member_code: 'BP-0001-06',
    full_name: 'Aarav Bhatiya',
    relationship_to_head: 'Grandchild',
    date_of_birth: '2024-03-10',
    gender: 'Male',
    mobile: null,
    email: null,
    marital_status: 'Single',
    occupation: 'Child',
    education: null,
    address: '14, Patel Colony, Street No. 3, Rajkot',
    profile_photo: null,
    member_role: 'Member',
    community_status: 'Active',
    linked_profile_id: null,
    is_public: false,
    status: 'ACTIVE',
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-01-15T10:00:00Z',
  },
  {
    id: 'fm-0002-01',
    family_id: 'fam-0002',
    member_code: 'BP-0002-01',
    full_name: 'Maheshbhai Bhatiya',
    relationship_to_head: 'Self',
    date_of_birth: '1966-09-05',
    gender: 'Male',
    mobile: '+91 98790 44556',
    email: 'mahesh.bhatiya@example.com',
    marital_status: 'Married',
    occupation: 'Textile Merchant',
    education: 'B.Com',
    address: '202, Shantinagar Society, Navrangpura, Ahmedabad',
    profile_photo: null,
    member_role: 'Family Head',
    community_status: 'Senior',
    linked_profile_id: null,
    is_public: false,
    status: 'ACTIVE',
    created_at: '2025-02-01T10:00:00Z',
    updated_at: '2025-02-01T10:00:00Z',
  },
  {
    id: 'fm-0002-02',
    family_id: 'fam-0002',
    member_code: 'BP-0002-02',
    full_name: 'Kavitaben Bhatiya',
    relationship_to_head: 'Wife',
    date_of_birth: '1970-12-19',
    gender: 'Female',
    mobile: '+91 98790 44557',
    email: null,
    marital_status: 'Married',
    occupation: 'Homemaker',
    education: 'B.A.',
    address: '202, Shantinagar Society, Navrangpura, Ahmedabad',
    profile_photo: null,
    member_role: 'Member',
    community_status: 'Active',
    linked_profile_id: null,
    is_public: false,
    status: 'ACTIVE',
    created_at: '2025-02-01T10:00:00Z',
    updated_at: '2025-02-01T10:00:00Z',
  },
];

const DEFAULT_DIRECTORY_SETTINGS: FamilyDirectorySettings = {
  id: 'dir-settings-1',
  public_directory_enabled: false,
  show_city_filter: true,
  show_member_count: true,
  updated_by: 'SYSTEM',
  updated_at: new Date().toISOString(),
};

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(LOCAL_PHOTO_DIR)) fs.mkdirSync(LOCAL_PHOTO_DIR, { recursive: true });
}

function readLocalFamilyDb(): FamilyDatabaseSchema {
  ensureDirs();
  if (!fs.existsSync(FAMILY_DB_FILE)) {
    const initial: FamilyDatabaseSchema = {
      families: SEED_FAMILIES,
      family_members: SEED_MEMBERS,
      directory_settings: DEFAULT_DIRECTORY_SETTINGS,
      audit_logs: [],
    };
    fs.writeFileSync(FAMILY_DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(FAMILY_DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      families: parsed.families || [],
      family_members: parsed.family_members || [],
      directory_settings: parsed.directory_settings || DEFAULT_DIRECTORY_SETTINGS,
      audit_logs: parsed.audit_logs || [],
    };
  } catch {
    return {
      families: [],
      family_members: [],
      directory_settings: DEFAULT_DIRECTORY_SETTINGS,
      audit_logs: [],
    };
  }
}

function writeLocalFamilyDb(db: FamilyDatabaseSchema) {
  ensureDirs();
  fs.writeFileSync(FAMILY_DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

export async function logFamilyAudit(params: {
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  old_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
}): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      await supabase.from('audit_logs').insert({
        user_id: params.user_id,
        action: params.action,
        entity_type: params.entity_type,
        entity_id: params.entity_id,
        old_values: params.old_values ?? null,
        new_values: params.new_values ?? null,
      });
      return;
    } catch {
      // Do not fail primary operation on audit log error
    }
  }
  const db = readLocalFamilyDb();
  db.audit_logs.unshift({
    id: crypto.randomUUID(),
    user_id: params.user_id,
    action: params.action,
    entity_type: params.entity_type,
    entity_id: params.entity_id,
    old_values: params.old_values ?? null,
    new_values: params.new_values ?? null,
    created_at: new Date().toISOString(),
  });
  if (db.audit_logs.length > 500) {
    db.audit_logs = db.audit_logs.slice(0, 500);
  }
  writeLocalFamilyDb(db);
}

export function formatNextFamilyCode(existingCodes: string[]): string {
  let maxNum = 0;
  for (const code of existingCodes) {
    const match = /^BP-(\d+)$/i.exec(code.trim());
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `BP-${String(maxNum + 1).padStart(4, '0')}`;
}

export function formatNextMemberCode(familyCode: string, existingMemberCodes: string[]): string {
  let maxNum = 0;
  const escaped = familyCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`^${escaped}-(\\d+)$`, 'i');
  for (const code of existingMemberCodes) {
    const match = regex.exec(code.trim());
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `${familyCode}-${String(maxNum + 1).padStart(2, '0')}`;
}

export async function listFamilies(options?: {
  includeMembers?: boolean;
}): Promise<Family[]> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();

    if (options?.includeMembers) {
      const { data: families, error } = await supabase
        .from('families')
        .select('*, family_members!family_members_family_id_fkey(*)')
        .order('family_code', { ascending: true });

      if (error) throw new Error(error.message);

      return ((families || []) as Array<Family & { family_members?: FamilyMember[] }>).map(
        ({ family_members, ...fam }) => {
          const sortedMembers = (family_members || [])
            .slice()
            .sort((a, b) => a.member_code.localeCompare(b.member_code));
          return {
            ...fam,
            member_count: sortedMembers.length,
            members: sortedMembers,
          };
        }
      );
    }

    const { data: families, error } = await supabase
      .from('families')
      .select('*, family_members!family_members_family_id_fkey(count)')
      .order('family_code', { ascending: true });

    if (error) throw new Error(error.message);

    return ((families || []) as Array<Family & { family_members?: Array<{ count: number }> }>).map(
      ({ family_members, ...fam }) => ({
        ...fam,
        member_count: family_members?.[0]?.count ?? 0,
      })
    );
  }

  const db = readLocalFamilyDb();
  return db.families
    .slice()
    .sort((a, b) => a.family_code.localeCompare(b.family_code))
    .map((f) => {
      const famMembers = db.family_members
        .filter((m) => m.family_id === f.id)
        .sort((a, b) => a.member_code.localeCompare(b.member_code));
      return {
        ...f,
        member_count: famMembers.length,
        ...(options?.includeMembers ? { members: famMembers } : {}),
      };
    });
}

export async function getFamilyById(id: string): Promise<Family | null> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data: family, error } = await supabase
      .from('families')
      .select('*, family_members!family_members_family_id_fkey(*)')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!family) return null;

    const { family_members, ...fam } = family as Family & { family_members?: FamilyMember[] };
    const sortedMembers = (family_members || [])
      .slice()
      .sort((a, b) => a.member_code.localeCompare(b.member_code));

    return {
      ...fam,
      member_count: sortedMembers.length,
      members: sortedMembers,
    };
  }

  const db = readLocalFamilyDb();
  const family = db.families.find((f) => f.id === id || f.family_code === id);
  if (!family) return null;
  const members = db.family_members
    .filter((m) => m.family_id === family.id)
    .sort((a, b) => a.member_code.localeCompare(b.member_code));
  return {
    ...family,
    member_count: members.length,
    members,
  };
}

export async function createFamily(
  input: {
    family_code?: string;
    family_name: string;
    family_head_name: string;
    primary_contact: string;
    alternate_contact?: string | null;
    email?: string | null;
    address: string;
    city: string;
    state?: string;
    postal_code?: string | null;
    family_photo?: string | null;
    description?: string | null;
    registration_date?: string;
    status?: FamilyStatus;
    is_public?: boolean;
    head_dob?: string | null;
    head_gender?: string | null;
    head_occupation?: string | null;
    head_education?: string | null;
    head_marital_status?: string | null;
    skipAutoHeadMember?: boolean;
  },
  adminIdentifier: string
): Promise<Family> {
  const existing = await listFamilies();
  const familyCode =
    input.family_code && input.family_code.trim()
      ? input.family_code.trim().toUpperCase()
      : formatNextFamilyCode(existing.map((f) => f.family_code));

  if (existing.some((f) => f.family_code.toUpperCase() === familyCode)) {
    throw new Error(`Family ID ${familyCode} already exists.`);
  }

  const now = new Date().toISOString();
  const regDate = input.registration_date || now.split('T')[0];

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data: created, error } = await supabase
      .from('families')
      .insert({
        family_code: familyCode,
        family_name: input.family_name.trim(),
        family_head_name: input.family_head_name.trim(),
        primary_contact: input.primary_contact.trim(),
        alternate_contact: input.alternate_contact?.trim() || null,
        email: input.email?.trim() || null,
        address: input.address.trim(),
        city: input.city.trim(),
        state: (input.state || 'Gujarat').trim(),
        postal_code: input.postal_code?.trim() || null,
        family_photo: input.family_photo || null,
        description: input.description?.trim() || null,
        registration_date: regDate,
        status: input.status || 'ACTIVE',
        is_public: input.is_public ?? true,
        created_by: adminIdentifier,
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    if (!input.skipAutoHeadMember) {
      const headMember = await addFamilyMember(
        created.id,
        {
          full_name: input.family_head_name.trim(),
          relationship_to_head: 'Self',
          date_of_birth: input.head_dob || null,
          gender: input.head_gender || null,
          mobile: input.primary_contact.trim(),
          email: input.email?.trim() || null,
          marital_status: input.head_marital_status || null,
          occupation: input.head_occupation || null,
          education: input.head_education || null,
          address: `${input.address.trim()}, ${input.city.trim()}`,
          member_role: 'Family Head',
          community_status: 'Active',
        },
        adminIdentifier
      );

      await supabase
        .from('families')
        .update({ family_head_member_id: headMember.id })
        .eq('id', created.id);
    }

    await logFamilyAudit({
      user_id: adminIdentifier,
      action: 'CREATE_FAMILY',
      entity_type: 'FAMILY',
      entity_id: created.id,
      new_values: { family_code: familyCode, family_name: input.family_name },
    });

    return (await getFamilyById(created.id)) as Family;
  }

  const db = readLocalFamilyDb();
  const familyId = `fam-${crypto.randomUUID().slice(0, 8)}`;
  const newFamily: Family = {
    id: familyId,
    family_code: familyCode,
    family_name: input.family_name.trim(),
    family_head_member_id: null,
    family_head_name: input.family_head_name.trim(),
    primary_contact: input.primary_contact.trim(),
    alternate_contact: input.alternate_contact?.trim() || null,
    email: input.email?.trim() || null,
    address: input.address.trim(),
    city: input.city.trim(),
    state: (input.state || 'Gujarat').trim(),
    postal_code: input.postal_code?.trim() || null,
    family_photo: input.family_photo || null,
    description: input.description?.trim() || null,
    registration_date: regDate,
    status: input.status || 'ACTIVE',
    is_public: input.is_public ?? true,
    created_by: adminIdentifier,
    created_at: now,
    updated_at: now,
  };

  db.families.push(newFamily);
  writeLocalFamilyDb(db);

  if (!input.skipAutoHeadMember) {
    const headMember = await addFamilyMember(
      familyId,
      {
        full_name: input.family_head_name.trim(),
        relationship_to_head: 'Self',
        date_of_birth: input.head_dob || null,
        gender: input.head_gender || null,
        mobile: input.primary_contact.trim(),
        email: input.email?.trim() || null,
        marital_status: input.head_marital_status || null,
        occupation: input.head_occupation || null,
        education: input.head_education || null,
        address: `${input.address.trim()}, ${input.city.trim()}`,
        member_role: 'Family Head',
        community_status: 'Active',
      },
      adminIdentifier
    );

    const db2 = readLocalFamilyDb();
    const famIdx = db2.families.findIndex((f) => f.id === familyId);
    if (famIdx !== -1) {
      db2.families[famIdx].family_head_member_id = headMember.id;
      writeLocalFamilyDb(db2);
    }
  }

  await logFamilyAudit({
    user_id: adminIdentifier,
    action: 'CREATE_FAMILY',
    entity_type: 'FAMILY',
    entity_id: familyId,
    new_values: { family_code: familyCode, family_name: input.family_name },
  });

  return (await getFamilyById(familyId)) as Family;
}

export async function updateFamily(
  id: string,
  updates: Partial<
    Pick<
      Family,
      | 'family_name'
      | 'family_head_name'
      | 'family_head_member_id'
      | 'primary_contact'
      | 'alternate_contact'
      | 'email'
      | 'address'
      | 'city'
      | 'state'
      | 'postal_code'
      | 'family_photo'
      | 'description'
      | 'registration_date'
      | 'status'
      | 'is_public'
    >
  >,
  adminIdentifier: string
): Promise<Family> {
  const existing = await getFamilyById(id);
  if (!existing) throw new Error('Family not found.');

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from('families')
      .update(updates)
      .eq('id', existing.id);
    if (error) throw new Error(error.message);

    await logFamilyAudit({
      user_id: adminIdentifier,
      action: 'UPDATE_FAMILY',
      entity_type: 'FAMILY',
      entity_id: existing.id,
      old_values: { family_name: existing.family_name, status: existing.status },
      new_values: updates as Record<string, unknown>,
    });

    return (await getFamilyById(existing.id)) as Family;
  }

  const db = readLocalFamilyDb();
  const idx = db.families.findIndex((f) => f.id === existing.id);
  if (idx === -1) throw new Error('Family not found.');
  db.families[idx] = {
    ...db.families[idx],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  writeLocalFamilyDb(db);

  await logFamilyAudit({
    user_id: adminIdentifier,
    action: 'UPDATE_FAMILY',
    entity_type: 'FAMILY',
    entity_id: existing.id,
    old_values: { family_name: existing.family_name, status: existing.status },
    new_values: updates as Record<string, unknown>,
  });

  return (await getFamilyById(existing.id)) as Family;
}

export async function deleteFamily(id: string, adminIdentifier: string): Promise<void> {
  const existing = await getFamilyById(id);
  if (!existing) throw new Error('Family not found.');

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { error } = await supabase.from('families').delete().eq('id', existing.id);
    if (error) throw new Error(error.message);
  } else {
    const db = readLocalFamilyDb();
    db.families = db.families.filter((f) => f.id !== existing.id);
    db.family_members = db.family_members.filter((m) => m.family_id !== existing.id);
    writeLocalFamilyDb(db);
  }

  await logFamilyAudit({
    user_id: adminIdentifier,
    action: 'DELETE_FAMILY',
    entity_type: 'FAMILY',
    entity_id: existing.id,
    old_values: { family_code: existing.family_code, family_name: existing.family_name },
  });
}

export async function addFamilyMember(
  familyId: string,
  input: {
    full_name: string;
    relationship_to_head: string;
    date_of_birth?: string | null;
    gender?: string | null;
    mobile?: string | null;
    email?: string | null;
    marital_status?: string | null;
    occupation?: string | null;
    education?: string | null;
    address?: string | null;
    profile_photo?: string | null;
    member_role?: 'Family Head' | 'Member';
    community_status?: string;
    linked_profile_id?: string | null;
    is_public?: boolean;
  },
  adminIdentifier: string
): Promise<FamilyMember> {
  const family = await getFamilyById(familyId);
  if (!family) throw new Error('Family not found.');

  const existingMembers = family.members || [];
  const normalizedName = input.full_name.trim().toLowerCase();
  const dob = input.date_of_birth?.trim() || null;

  // Duplicate guard within same family
  const dup = existingMembers.find((m) => {
    const sameName = m.full_name.trim().toLowerCase() === normalizedName;
    if (!sameName) return false;
    if (dob && m.date_of_birth) return m.date_of_birth === dob;
    if (input.mobile && m.mobile) {
      return m.mobile.replace(/\D/g, '') === input.mobile.replace(/\D/g, '');
    }
    return m.relationship_to_head.trim().toLowerCase() === input.relationship_to_head.trim().toLowerCase();
  });

  if (dup) {
    throw new Error(`Member "${input.full_name}" already exists in family ${family.family_code}.`);
  }

  const memberCode = formatNextMemberCode(
    family.family_code,
    existingMembers.map((m) => m.member_code)
  );
  const role: 'Family Head' | 'Member' =
    input.member_role === 'Family Head' ? 'Family Head' : 'Member';

  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    if (role === 'Family Head') {
      await supabase
        .from('family_members')
        .update({ member_role: 'Member' })
        .eq('family_id', family.id)
        .eq('member_role', 'Family Head');
    }

    const { data: created, error } = await supabase
      .from('family_members')
      .insert({
        family_id: family.id,
        member_code: memberCode,
        full_name: input.full_name.trim(),
        relationship_to_head: input.relationship_to_head.trim(),
        date_of_birth: dob,
        gender: input.gender || null,
        mobile: input.mobile?.trim() || null,
        email: input.email?.trim() || null,
        marital_status: input.marital_status || null,
        occupation: input.occupation?.trim() || null,
        education: input.education?.trim() || null,
        address: input.address?.trim() || family.address,
        profile_photo: input.profile_photo || null,
        member_role: role,
        community_status: input.community_status || 'Active',
        linked_profile_id: input.linked_profile_id || null,
        is_public: input.is_public ?? false,
        status: 'ACTIVE',
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    if (role === 'Family Head') {
      await supabase
        .from('families')
        .update({
          family_head_member_id: created.id,
          family_head_name: created.full_name,
        })
        .eq('id', family.id);
    }

    await logFamilyAudit({
      user_id: adminIdentifier,
      action: 'ADD_FAMILY_MEMBER',
      entity_type: 'FAMILY_MEMBER',
      entity_id: created.id,
      new_values: { family_code: family.family_code, member_code: memberCode, full_name: created.full_name },
    });

    return created as FamilyMember;
  }

  const db = readLocalFamilyDb();
  if (role === 'Family Head') {
    for (const m of db.family_members) {
      if (m.family_id === family.id && m.member_role === 'Family Head') {
        m.member_role = 'Member';
      }
    }
  }

  const newMember: FamilyMember = {
    id: `fm-${crypto.randomUUID().slice(0, 8)}`,
    family_id: family.id,
    member_code: memberCode,
    full_name: input.full_name.trim(),
    relationship_to_head: input.relationship_to_head.trim(),
    date_of_birth: dob,
    gender: input.gender || null,
    mobile: input.mobile?.trim() || null,
    email: input.email?.trim() || null,
    marital_status: input.marital_status || null,
    occupation: input.occupation?.trim() || null,
    education: input.education?.trim() || null,
    address: input.address?.trim() || family.address,
    profile_photo: input.profile_photo || null,
    member_role: role,
    community_status: input.community_status || 'Active',
    linked_profile_id: input.linked_profile_id || null,
    is_public: input.is_public ?? false,
    status: 'ACTIVE',
    created_at: now,
    updated_at: now,
  };

  db.family_members.push(newMember);

  if (role === 'Family Head') {
    const fIdx = db.families.findIndex((f) => f.id === family.id);
    if (fIdx !== -1) {
      db.families[fIdx].family_head_member_id = newMember.id;
      db.families[fIdx].family_head_name = newMember.full_name;
      db.families[fIdx].updated_at = now;
    }
  }

  writeLocalFamilyDb(db);

  await logFamilyAudit({
    user_id: adminIdentifier,
    action: 'ADD_FAMILY_MEMBER',
    entity_type: 'FAMILY_MEMBER',
    entity_id: newMember.id,
    new_values: { family_code: family.family_code, member_code: memberCode, full_name: newMember.full_name },
  });

  return newMember;
}

export async function updateFamilyMember(
  familyId: string,
  memberId: string,
  updates: Partial<
    Pick<
      FamilyMember,
      | 'full_name'
      | 'relationship_to_head'
      | 'date_of_birth'
      | 'gender'
      | 'mobile'
      | 'email'
      | 'marital_status'
      | 'occupation'
      | 'education'
      | 'address'
      | 'profile_photo'
      | 'member_role'
      | 'community_status'
      | 'linked_profile_id'
      | 'status'
    >
  >,
  adminIdentifier: string
): Promise<FamilyMember> {
  const family = await getFamilyById(familyId);
  if (!family) throw new Error('Family not found.');

  const existing = (family.members || []).find((m) => m.id === memberId);
  if (!existing) throw new Error('Family member not found.');

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    if (updates.member_role === 'Family Head') {
      await supabase
        .from('family_members')
        .update({ member_role: 'Member' })
        .eq('family_id', family.id)
        .neq('id', memberId);
    }

    const { data: updated, error } = await supabase
      .from('family_members')
      .update(updates)
      .eq('id', memberId)
      .eq('family_id', family.id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    if (updates.member_role === 'Family Head' || family.family_head_member_id === memberId) {
      await supabase
        .from('families')
        .update({
          family_head_member_id: updated.id,
          family_head_name: updated.full_name,
        })
        .eq('id', family.id);
    }

    await logFamilyAudit({
      user_id: adminIdentifier,
      action: 'UPDATE_FAMILY_MEMBER',
      entity_type: 'FAMILY_MEMBER',
      entity_id: memberId,
      new_values: updates as Record<string, unknown>,
    });

    return updated as FamilyMember;
  }

  const db = readLocalFamilyDb();
  const idx = db.family_members.findIndex((m) => m.id === memberId && m.family_id === family.id);
  if (idx === -1) throw new Error('Family member not found.');

  if (updates.member_role === 'Family Head') {
    for (const m of db.family_members) {
      if (m.family_id === family.id && m.id !== memberId) {
        m.member_role = 'Member';
      }
    }
  }

  db.family_members[idx] = {
    ...db.family_members[idx],
    ...updates,
    updated_at: new Date().toISOString(),
  };

  if (updates.member_role === 'Family Head' || family.family_head_member_id === memberId) {
    const fIdx = db.families.findIndex((f) => f.id === family.id);
    if (fIdx !== -1) {
      db.families[fIdx].family_head_member_id = db.family_members[idx].id;
      db.families[fIdx].family_head_name = db.family_members[idx].full_name;
      db.families[fIdx].updated_at = new Date().toISOString();
    }
  }

  writeLocalFamilyDb(db);

  await logFamilyAudit({
    user_id: adminIdentifier,
    action: 'UPDATE_FAMILY_MEMBER',
    entity_type: 'FAMILY_MEMBER',
    entity_id: memberId,
    new_values: updates as Record<string, unknown>,
  });

  return db.family_members[idx];
}

export async function removeFamilyMember(
  familyId: string,
  memberId: string,
  adminIdentifier: string
): Promise<void> {
  const family = await getFamilyById(familyId);
  if (!family) throw new Error('Family not found.');

  const existing = (family.members || []).find((m) => m.id === memberId);
  if (!existing) throw new Error('Family member not found.');

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from('family_members')
      .delete()
      .eq('id', memberId)
      .eq('family_id', family.id);
    if (error) throw new Error(error.message);

    if (family.family_head_member_id === memberId) {
      await supabase
        .from('families')
        .update({ family_head_member_id: null })
        .eq('id', family.id);
    }
  } else {
    const db = readLocalFamilyDb();
    db.family_members = db.family_members.filter((m) => m.id !== memberId);
    if (family.family_head_member_id === memberId) {
      const fIdx = db.families.findIndex((f) => f.id === family.id);
      if (fIdx !== -1) db.families[fIdx].family_head_member_id = null;
    }
    writeLocalFamilyDb(db);
  }

  await logFamilyAudit({
    user_id: adminIdentifier,
    action: 'REMOVE_FAMILY_MEMBER',
    entity_type: 'FAMILY_MEMBER',
    entity_id: memberId,
    old_values: { family_code: family.family_code, full_name: existing.full_name },
  });
}

// -----------------------------------------------------------------------------
// DIRECTORY SETTINGS & PUBLIC DIRECTORY (Privacy-safe)
// -----------------------------------------------------------------------------
export async function getDirectorySettings(): Promise<FamilyDirectorySettings> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('family_directory_settings')
      .select('*')
      .limit(1)
      .maybeSingle();
    if (data) return data as FamilyDirectorySettings;
  }
  const db = readLocalFamilyDb();
  return db.directory_settings;
}

export async function updateDirectorySettings(
  updates: Partial<Pick<FamilyDirectorySettings, 'public_directory_enabled' | 'show_city_filter' | 'show_member_count'>>,
  adminIdentifier: string
): Promise<FamilyDirectorySettings> {
  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const current = await getDirectorySettings();
    const { data, error } = await supabase
      .from('family_directory_settings')
      .update({ ...updates, updated_by: adminIdentifier, updated_at: new Date().toISOString() })
      .eq('id', current.id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as FamilyDirectorySettings;
  }

  const db = readLocalFamilyDb();
  db.directory_settings = {
    ...db.directory_settings,
    ...updates,
    updated_by: adminIdentifier,
    updated_at: new Date().toISOString(),
  };
  writeLocalFamilyDb(db);
  return db.directory_settings;
}

export async function getPublicFamilies(): Promise<{
  enabled: boolean;
  settings: FamilyDirectorySettings;
  families: PublicFamilySummary[];
}> {
  const settings = await getDirectorySettings();
  if (!settings.public_directory_enabled) {
    return { enabled: false, settings, families: [] };
  }

  const all = await listFamilies({ includeMembers: false });
  const publicList: PublicFamilySummary[] = all
    .filter((f) => f.status === 'ACTIVE' && f.is_public)
    .map((f) => ({
      id: f.id,
      family_code: f.family_code,
      family_name: f.family_name,
      family_head_name: f.family_head_name,
      // Only expose photo if it's not a private admin-only proxy, or keep null for privacy
      family_photo: f.family_photo || null,
      city: f.city,
      state: f.state,
      member_count: f.member_count || 0,
    }));

  return { enabled: true, settings, families: publicList };
}

// -----------------------------------------------------------------------------
// SUPABASE STORAGE (bucket: family-profiles) WITH LOCAL FALLBACK
// -----------------------------------------------------------------------------
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadFamilyProfilePhoto(
  file: File,
  folder: 'families' | 'members',
  entityCode: string
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Invalid image format. Only JPG, PNG, and WebP are allowed.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image size exceeds 5 MB limit.');
  }

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const safeCode = entityCode.replace(/[^a-zA-Z0-9_-]/g, '');
  const objectPath = `${folder}/${safeCode}-${Date.now()}.${ext}`;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { error } = await supabase.storage
      .from('family-profiles')
      .upload(objectPath, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (error) throw new Error(`Storage upload failed: ${error.message}`);

    // Return a private admin-gated proxy URL so private family images are never exposed publicly
    return `/api/admin/families/photo?path=${encodeURIComponent(objectPath)}`;
  }

  ensureDirs();
  const targetDir = path.join(LOCAL_PHOTO_DIR, folder);
  if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
  const fileName = `${safeCode}-${Date.now()}.${ext}`;
  fs.writeFileSync(path.join(targetDir, fileName), buffer);
  return `/api/admin/families/photo?path=${encodeURIComponent(`${folder}/${fileName}`)}`;
}

export async function readFamilyProfilePhoto(
  objectPath: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  // Prevent path traversal
  const normalized = objectPath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (normalized.includes('..') || (!normalized.startsWith('families/') && !normalized.startsWith('members/'))) {
    return null;
  }

  const ext = path.extname(normalized).toLowerCase();
  const contentType =
    ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';

  if (isSupabaseConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase.storage
      .from('family-profiles')
      .download(normalized);
    if (error || !data) return null;
    const ab = await data.arrayBuffer();
    return { buffer: Buffer.from(ab), contentType };
  }

  const fullPath = path.join(LOCAL_PHOTO_DIR, normalized);
  if (!fs.existsSync(fullPath)) return null;
  return { buffer: fs.readFileSync(fullPath), contentType };
}
