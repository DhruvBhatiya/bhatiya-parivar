import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  MemberProfile,
  Designation,
  ContributionSetting,
  MonthlyContribution,
  PaymentTransaction,
  Expense,
  NotificationItem,
  ReminderLog,
  AuditLog,
} from '@/types/yuva';
import { createAdminClient } from './supabase/admin';

const DATA_DIR = path.join(process.cwd(), 'data');
const YUVA_DB_FILE = path.join(DATA_DIR, 'yuva-data.json');

interface YuvaDatabaseSchema {
  designations: Designation[];
  profiles: MemberProfile[];
  settings: ContributionSetting;
  contributions: MonthlyContribution[];
  transactions: PaymentTransaction[];
  expenses: Expense[];
  notifications: NotificationItem[];
  reminders: ReminderLog[];
  auditLogs: AuditLog[];
}

const DEFAULT_DESIGNATIONS: Designation[] = [
  { id: 'desig-1', name: 'President', description: 'Leads Yuva Committee vision & community representation', display_order: 1, created_at: '2025-01-01T00:00:00Z' },
  { id: 'desig-2', name: 'Vice President', description: 'Assists President in committee operations & youth projects', display_order: 2, created_at: '2025-01-01T00:00:00Z' },
  { id: 'desig-3', name: 'Secretary', description: 'Coordinates official communications, meetings & records', display_order: 3, created_at: '2025-01-01T00:00:00Z' },
  { id: 'desig-4', name: 'Joint Secretary', description: 'Supports youth outreach, registrations & sports events', display_order: 4, created_at: '2025-01-01T00:00:00Z' },
  { id: 'desig-5', name: 'Treasurer', description: 'Oversees ₹50 monthly contributions, ledger & accounting', display_order: 5, created_at: '2025-01-01T00:00:00Z' },
  { id: 'desig-6', name: 'Joint Treasurer', description: 'Supports contribution audits, receipts & expense verification', display_order: 6, created_at: '2025-01-01T00:00:00Z' },
  { id: 'desig-7', name: 'Executive Member', description: 'Active youth member contributing to Parivar welfare', display_order: 7, created_at: '2025-01-01T00:00:00Z' },
];

const INITIAL_PROFILES: MemberProfile[] = [
  {
    id: 'user-001',
    member_code: 'BP-YC-001',
    full_name: 'Bhavesh Bhatiya',
    email: 'bhavesh.bhatiya@gmail.com',
    mobile: '+91 98250 12345',
    profile_image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    address: 'Bhatiya Chowk, Rajkot, Gujarat',
    bio: 'Dedicated to uniting our youth, preserving our traditions, and organizing sports and cultural camps.',
    designation_id: 'desig-1',
    membership_status: 'ACTIVE',
    joining_date: '2024-01-01',
    is_public: true,
    show_contact_public: false,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'user-002',
    member_code: 'BP-YC-002',
    full_name: 'Ketan Bhatiya',
    email: 'ketan.bhatiya@gmail.com',
    mobile: '+91 98251 67890',
    profile_image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    address: 'Near Swaminarayan Temple, Ahmedabad, Gujarat',
    bio: 'Managing community youth events, educational guidance programs and cultural drives.',
    designation_id: 'desig-2',
    membership_status: 'ACTIVE',
    joining_date: '2024-01-01',
    is_public: true,
    show_contact_public: false,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'user-003',
    member_code: 'BP-YC-003',
    full_name: 'Jignesh Bhatiya',
    email: 'jignesh.bhatiya@gmail.com',
    mobile: '+91 98252 54321',
    profile_image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
    address: 'Jamnagar Highway, Jamnagar, Gujarat',
    bio: 'General secretary facilitating meeting records, announcements and Parivar communications.',
    designation_id: 'desig-3',
    membership_status: 'ACTIVE',
    joining_date: '2024-01-01',
    is_public: true,
    show_contact_public: false,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'user-004',
    member_code: 'BP-YC-004',
    full_name: 'Hardik Bhatiya',
    email: 'hardik.bhatiya@gmail.com',
    mobile: '+91 98253 11223',
    profile_image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
    address: 'Station Road, Surat, Gujarat',
    bio: 'Treasurer ensuring transparent financial records, timely ₹50 collection and monthly accounts audit.',
    designation_id: 'desig-5',
    membership_status: 'ACTIVE',
    joining_date: '2024-01-01',
    is_public: true,
    show_contact_public: false,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'user-005',
    member_code: 'BP-YC-005',
    full_name: 'Pooja Bhatiya',
    email: 'pooja.bhatiya@gmail.com',
    mobile: '+91 98254 99887',
    profile_image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    address: 'Navrangpura, Ahmedabad, Gujarat',
    bio: 'Youth welfare and women empowerment coordinator.',
    designation_id: 'desig-7',
    membership_status: 'ACTIVE',
    joining_date: '2024-02-15',
    is_public: true,
    show_contact_public: false,
    created_at: '2024-02-15T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'user-006',
    member_code: 'BP-YC-006',
    full_name: 'Vipul Bhatiya',
    email: 'vipul.bhatiya@gmail.com',
    mobile: '+91 98255 33445',
    profile_image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    address: 'Ring Road, Bhavnagar, Gujarat',
    bio: 'Active social media & photography volunteer for Bhatiya Parivar events.',
    designation_id: 'desig-7',
    membership_status: 'ACTIVE',
    joining_date: '2024-03-01',
    is_public: true,
    show_contact_public: false,
    created_at: '2024-03-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'user-007',
    member_code: 'BP-YC-007',
    full_name: 'Ronak Bhatiya',
    email: 'ronak.bhatiya@gmail.com',
    mobile: '+91 98256 77665',
    profile_image: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80',
    address: 'Kalawad Road, Rajkot, Gujarat',
    bio: 'Applied for Yuva Committee membership. Awaiting admin verification.',
    designation_id: 'desig-7',
    membership_status: 'PENDING',
    joining_date: '2025-02-01',
    is_public: true,
    show_contact_public: false,
    created_at: '2025-02-01T00:00:00Z',
    updated_at: '2025-02-01T00:00:00Z',
  },
];

const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp-1',
    title: 'Yuva Cricket Tournament Trophy & Refreshments',
    description: 'Trophies, certificates, water, and lunch for participating parivar youth teams.',
    category: 'Event Expenses',
    amount: 1200,
    expense_date: '2025-01-15',
    payment_method: 'UPI',
    paid_to: 'Shiv Sports & Caterers',
    approval_status: 'APPROVED',
    recorded_by: 'Hardik Bhatiya (Treasurer)',
    approved_by: 'Bhavesh Bhatiya (President)',
    created_at: '2025-01-15T12:00:00Z',
  },
  {
    id: 'exp-2',
    title: 'Monthly Committee Meeting High-Tea',
    description: 'Snacks and tea for monthly review meeting.',
    category: 'Food & Refreshments',
    amount: 350,
    expense_date: '2025-02-02',
    payment_method: 'CASH',
    paid_to: 'Jay Somnath Refreshments',
    approval_status: 'APPROVED',
    recorded_by: 'Hardik Bhatiya (Treasurer)',
    approved_by: 'Bhavesh Bhatiya (President)',
    created_at: '2025-02-02T10:00:00Z',
  },
];

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readYuvaDb(): YuvaDatabaseSchema {
  ensureDataDir();

  if (!fs.existsSync(YUVA_DB_FILE)) {
    const currentYear: number = 2025;
    const currentMonth: number = 2;

    // Generate initial contributions for active members for current and previous month
    const initialContributions: MonthlyContribution[] = [];
    const initialTransactions: PaymentTransaction[] = [];

    INITIAL_PROFILES.filter(p => p.membership_status === 'ACTIVE').forEach((member, idx) => {
      // Previous Month - marked PAID
      const prevMonth = 1;
      const prevYear = 2025;
      const prevId = `contrib-${member.id}-${prevYear}-${prevMonth}`;
      initialContributions.push({
        id: prevId,
        member_id: member.id,
        contribution_month: prevMonth,
        contribution_year: prevYear,
        expected_amount: 50,
        paid_amount: 50,
        remaining_amount: 0,
        status: 'PAID',
        due_date: `${prevYear}-${String(prevMonth).padStart(2, '0')}-10`,
        created_at: `${prevYear}-${String(prevMonth).padStart(2, '0')}-01T00:00:00Z`,
        updated_at: `${prevYear}-${String(prevMonth).padStart(2, '0')}-05T14:00:00Z`,
      });

      initialTransactions.push({
        id: `txn-${prevId}`,
        member_id: member.id,
        contribution_id: prevId,
        transaction_number: `TXN-${prevYear}${String(prevMonth).padStart(2, '0')}-${String(idx + 1).padStart(3, '0')}`,
        payment_mode: idx % 2 === 0 ? 'ONLINE_UPI' : 'OFFLINE_CASH',
        amount: 50,
        payment_status: 'VERIFIED',
        payment_date: `${prevYear}-${String(prevMonth).padStart(2, '0')}-05T14:00:00Z`,
        payment_reference: `UPI/2025/${1000 + idx}`,
        recorded_by: 'Hardik Bhatiya (Treasurer)',
        verified_by: 'Hardik Bhatiya (Treasurer)',
        receipt_number: `BP-REC-${prevYear}-${String(idx + 1).padStart(4, '0')}`,
        created_at: `${prevYear}-${String(prevMonth).padStart(2, '0')}-05T14:00:00Z`,
      });

      // Current Month: First 3 paid, rest pending
      const curId = `contrib-${member.id}-${currentYear}-${currentMonth}`;
      const isPaid = idx < 3;
      initialContributions.push({
        id: curId,
        member_id: member.id,
        contribution_month: currentMonth,
        contribution_year: currentYear,
        expected_amount: 50,
        paid_amount: isPaid ? 50 : 0,
        remaining_amount: isPaid ? 0 : 50,
        status: isPaid ? 'PAID' : 'PENDING',
        due_date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-10`,
        created_at: `${currentYear}-${String(currentMonth).padStart(2, '0')}-01T00:00:00Z`,
        updated_at: `${currentYear}-${String(currentMonth).padStart(2, '0')}-01T00:00:00Z`,
      });

      if (isPaid) {
        initialTransactions.push({
          id: `txn-${curId}`,
          member_id: member.id,
          contribution_id: curId,
          transaction_number: `TXN-${currentYear}${String(currentMonth).padStart(2, '0')}-${String(idx + 10).padStart(3, '0')}`,
          payment_mode: 'ONLINE_UPI',
          amount: 50,
          payment_status: 'VERIFIED',
          payment_date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-02T11:30:00Z`,
          payment_reference: `UPI/PARIVAR/${2000 + idx}`,
          recorded_by: 'MEMBER',
          verified_by: 'Hardik Bhatiya (Treasurer)',
          receipt_number: `BP-REC-${currentYear}-${String(idx + 10).padStart(4, '0')}`,
          created_at: `${currentYear}-${String(currentMonth).padStart(2, '0')}-02T11:30:00Z`,
        });
      }
    });

    const initialDb: YuvaDatabaseSchema = {
      designations: DEFAULT_DESIGNATIONS,
      profiles: INITIAL_PROFILES,
      settings: {
        id: 'setting-1',
        amount: 50,
        start_date: '2024-01-01',
        due_day: 10,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
      },
      contributions: initialContributions,
      transactions: initialTransactions,
      expenses: INITIAL_EXPENSES,
      notifications: [
        {
          id: 'notif-1',
          user_id: 'user-001',
          title: 'Welcome to Yuva Committee Portal',
          message: 'Your Yuva Committee profile and contribution records are now live and synchronized.',
          notification_type: 'GENERAL',
          is_read: true,
          created_at: '2025-01-01T00:00:00Z',
        },
        {
          id: 'notif-2',
          user_id: 'user-004',
          title: 'Monthly Contribution ₹50 Due',
          message: 'Contribution dues for the current month have been generated.',
          notification_type: 'DUE_GENERATED',
          is_read: false,
          created_at: new Date().toISOString(),
        },
      ],
      reminders: [],
      auditLogs: [
        {
          id: 'audit-1',
          user_id: 'system',
          action: 'SYSTEM_INITIALIZED',
          entity_type: 'SYSTEM',
          entity_id: 'bhatiya-yuva-committee',
          new_values: { message: 'Yuva Committee management system initialized successfully.' },
          created_at: new Date().toISOString(),
        },
      ],
    };

    fs.writeFileSync(YUVA_DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }

  try {
    const raw = fs.readFileSync(YUVA_DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {
      designations: DEFAULT_DESIGNATIONS,
      profiles: INITIAL_PROFILES,
      settings: {
        id: 'setting-1',
        amount: 50,
        start_date: '2024-01-01',
        due_day: 10,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
      },
      contributions: [],
      transactions: [],
      expenses: [],
      notifications: [],
      reminders: [],
      auditLogs: [],
    };
  }
}

export function writeYuvaDb(data: YuvaDatabaseSchema): void {
  ensureDataDir();
  fs.writeFileSync(YUVA_DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// -----------------------------------------------------------------------------
// DESIGNATIONS SERVICE
// -----------------------------------------------------------------------------
export async function getDesignations(): Promise<Designation[]> {
  const db = readYuvaDb();
  return db.designations.sort((a, b) => a.display_order - b.display_order);
}

export async function addDesignation(name: string, description: string, display_order?: number): Promise<Designation> {
  const db = readYuvaDb();
  const newOrder = display_order || (db.designations.length > 0 ? Math.max(...db.designations.map(d => d.display_order)) + 1 : 1);
  const newDesig: Designation = {
    id: `desig-${Date.now()}`,
    name: name.trim(),
    description: description.trim(),
    display_order: newOrder,
    created_at: new Date().toISOString(),
  };
  db.designations.push(newDesig);
  writeYuvaDb(db);
  return newDesig;
}

export async function updateDesignation(id: string, name: string, description: string, display_order: number): Promise<Designation | null> {
  const db = readYuvaDb();
  const index = db.designations.findIndex(d => d.id === id);
  if (index === -1) return null;
  db.designations[index] = {
    ...db.designations[index],
    name: name.trim(),
    description: description.trim(),
    display_order,
  };
  writeYuvaDb(db);
  return db.designations[index];
}

export async function deleteDesignation(id: string): Promise<boolean> {
  const db = readYuvaDb();
  // Check if any profile is using this designation
  const inUse = db.profiles.some(p => p.designation_id === id);
  if (inUse) return false;
  db.designations = db.designations.filter(d => d.id !== id);
  writeYuvaDb(db);
  return true;
}

// -----------------------------------------------------------------------------
// PROFILES & MEMBERS SERVICE
// -----------------------------------------------------------------------------
export async function getMembers(includePrivate = false): Promise<MemberProfile[]> {
  const db = readYuvaDb();
  const designationsMap = new Map(db.designations.map(d => [d.id, d]));

  return db.profiles
    .map(p => ({
      ...p,
      designation: p.designation_id ? designationsMap.get(p.designation_id) : undefined,
    }))
    .filter(p => includePrivate || (p.membership_status === 'ACTIVE' && p.is_public));
}

export async function getAllMembersForAdmin(): Promise<MemberProfile[]> {
  const db = readYuvaDb();
  const designationsMap = new Map(db.designations.map(d => [d.id, d]));
  return db.profiles.map(p => ({
    ...p,
    designation: p.designation_id ? designationsMap.get(p.designation_id) : undefined,
  }));
}

export async function getMemberById(id: string): Promise<MemberProfile | null> {
  const db = readYuvaDb();
  const p = db.profiles.find(m => m.id === id || m.member_code === id);
  if (!p) return null;
  const desig = p.designation_id ? db.designations.find(d => d.id === p.designation_id) : undefined;
  return {
    ...p,
    designation: desig,
  };
}

export async function createMemberProfile(data: {
  full_name: string;
  email: string;
  mobile: string;
  address?: string;
  bio?: string;
  profile_image?: string;
  designation_id?: string;
  membership_status?: 'PENDING' | 'ACTIVE';
}): Promise<MemberProfile> {
  const db = readYuvaDb();
  const nextNum = db.profiles.length + 1;
  const memberCode = `BP-YC-${String(nextNum).padStart(3, '0')}`;
  const newId = `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const newProfile: MemberProfile = {
    id: newId,
    member_code: memberCode,
    full_name: data.full_name.trim(),
    email: data.email.trim().toLowerCase(),
    mobile: data.mobile.trim(),
    address: data.address?.trim() || '',
    bio: data.bio?.trim() || '',
    profile_image: data.profile_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
    designation_id: data.designation_id || 'desig-7',
    membership_status: data.membership_status || 'PENDING',
    joining_date: new Date().toISOString().split('T')[0],
    is_public: true,
    show_contact_public: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  db.profiles.push(newProfile);

  // Add audit log
  db.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    user_id: 'system',
    action: 'MEMBER_REGISTERED',
    entity_type: 'MEMBER',
    entity_id: newId,
    new_values: { member_code: memberCode, full_name: data.full_name },
    created_at: new Date().toISOString(),
  });

  writeYuvaDb(db);
  return newProfile;
}

export async function updateMemberStatus(id: string, status: 'ACTIVE' | 'INACTIVE' | 'REJECTED', adminName = 'Admin'): Promise<MemberProfile | null> {
  const db = readYuvaDb();
  const index = db.profiles.findIndex(p => p.id === id);
  if (index === -1) return null;

  const oldStatus = db.profiles[index].membership_status;
  db.profiles[index].membership_status = status;
  db.profiles[index].updated_at = new Date().toISOString();

  // Add audit log
  db.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    user_id: adminName,
    action: `MEMBER_STATUS_CHANGED_TO_${status}`,
    entity_type: 'MEMBER',
    entity_id: id,
    old_values: { status: oldStatus },
    new_values: { status },
    created_at: new Date().toISOString(),
  });

  // Add notification to member
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    user_id: id,
    title: status === 'ACTIVE' ? 'Membership Approved!' : `Membership Status: ${status}`,
    message: status === 'ACTIVE'
      ? 'Welcome to Bhatiya Parivar Yuva Committee! Your membership has been officially approved.'
      : `Your committee membership status has been updated to ${status}.`,
    notification_type: 'MEMBERSHIP_APPROVAL',
    is_read: false,
    created_at: new Date().toISOString(),
  });

  writeYuvaDb(db);
  return db.profiles[index];
}

export async function updateMemberProfile(
  id: string,
  updates: Partial<Pick<MemberProfile, 'full_name' | 'mobile' | 'address' | 'bio' | 'profile_image' | 'show_contact_public' | 'designation_id'>>
): Promise<MemberProfile | null> {
  const db = readYuvaDb();
  const index = db.profiles.findIndex(p => p.id === id);
  if (index === -1) return null;

  db.profiles[index] = {
    ...db.profiles[index],
    ...updates,
    updated_at: new Date().toISOString(),
  };

  writeYuvaDb(db);
  return db.profiles[index];
}

// -----------------------------------------------------------------------------
// MONTHLY CONTRIBUTIONS SERVICE
// -----------------------------------------------------------------------------
export async function getContributionSettings(): Promise<ContributionSetting> {
  const db = readYuvaDb();
  return db.settings;
}

export async function updateContributionSettings(amount: number, due_day: number, is_active: boolean): Promise<ContributionSetting> {
  const db = readYuvaDb();
  db.settings = {
    ...db.settings,
    amount,
    due_day,
    is_active,
    updated_at: new Date().toISOString(),
  };
  writeYuvaDb(db);
  return db.settings;
}

export async function generateMonthlyDues(month: number, year: number): Promise<{ generated: number; skipped: number }> {
  const db = readYuvaDb();
  const setting = db.settings;
  const activeMembers = db.profiles.filter(p => p.membership_status === 'ACTIVE');

  let generated = 0;
  let skipped = 0;

  activeMembers.forEach(member => {
    // Check if member already has a record for this month & year
    const existing = db.contributions.find(
      c => c.member_id === member.id && c.contribution_month === month && c.contribution_year === year
    );

    if (existing) {
      skipped++;
      return;
    }

    // Check member's joining date
    const memberJoinDate = new Date(member.joining_date);
    const targetPeriodStart = new Date(year, month - 1, 1);
    if (memberJoinDate > new Date(year, month, 0)) {
      // Joined after this month
      skipped++;
      return;
    }

    const dueDate = `${year}-${String(month).padStart(2, '0')}-${String(setting.due_day).padStart(2, '0')}`;
    const newRecord: MonthlyContribution = {
      id: `contrib-${member.id}-${year}-${month}`,
      member_id: member.id,
      contribution_month: month,
      contribution_year: year,
      expected_amount: setting.amount,
      paid_amount: 0,
      remaining_amount: setting.amount,
      status: 'PENDING',
      due_date: dueDate,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    db.contributions.push(newRecord);
    generated++;

    // Add notification to member
    db.notifications.unshift({
      id: `notif-${Date.now()}-${Math.random()}`,
      user_id: member.id,
      title: `₹${setting.amount} Monthly Contribution Due`,
      message: `Yuva Committee contribution for ${new Date(year, month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })} has been generated. Due date is ${dueDate}.`,
      notification_type: 'DUE_GENERATED',
      is_read: false,
      link: '/member/pending-payments',
      created_at: new Date().toISOString(),
    });
  });

  if (generated > 0) {
    db.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      user_id: 'Admin/Treasurer',
      action: 'MONTHLY_DUES_GENERATED',
      entity_type: 'CONTRIBUTION',
      entity_id: `${year}-${month}`,
      new_values: { month, year, generated, skipped },
      created_at: new Date().toISOString(),
    });
  }

  writeYuvaDb(db);
  return { generated, skipped };
}

export async function getMonthlyContributions(filter?: {
  month?: number;
  year?: number;
  status?: string;
  member_id?: string;
}): Promise<MonthlyContribution[]> {
  const db = readYuvaDb();
  const membersMap = new Map(db.profiles.map(m => [m.id, m]));
  const designationsMap = new Map(db.designations.map(d => [d.id, d]));

  return db.contributions
    .filter(c => {
      if (filter?.month && c.contribution_month !== filter.month) return false;
      if (filter?.year && c.contribution_year !== filter.year) return false;
      if (filter?.status && c.status !== filter.status) return false;
      if (filter?.member_id && c.member_id !== filter.member_id) return false;
      return true;
    })
    .map(c => {
      const member = membersMap.get(c.member_id);
      return {
        ...c,
        member: member
          ? {
              ...member,
              designation: member.designation_id ? designationsMap.get(member.designation_id) : undefined,
            }
          : undefined,
      };
    })
    .sort((a, b) => {
      if (b.contribution_year !== a.contribution_year) return b.contribution_year - a.contribution_year;
      return b.contribution_month - a.contribution_month;
    });
}

export async function getPendingContributions(): Promise<MonthlyContribution[]> {
  const db = readYuvaDb();
  const membersMap = new Map(db.profiles.map(m => [m.id, m]));
  const designationsMap = new Map(db.designations.map(d => [d.id, d]));

  return db.contributions
    .filter(c => c.status === 'PENDING' || c.status === 'PARTIALLY_PAID' || c.status === 'OVERDUE')
    .map(c => {
      const member = membersMap.get(c.member_id);
      return {
        ...c,
        member: member
          ? {
              ...member,
              designation: member.designation_id ? designationsMap.get(member.designation_id) : undefined,
            }
          : undefined,
      };
    });
}

// -----------------------------------------------------------------------------
// PAYMENT TRANSACTIONS & RECEIPTS SERVICE
// -----------------------------------------------------------------------------
export async function recordPayment(data: {
  member_id: string;
  contribution_id: string;
  amount: number;
  payment_mode: string;
  payment_reference?: string;
  gateway_order_id?: string;
  gateway_payment_id?: string;
  recorded_by: string;
  verified_by?: string;
  notes?: string;
}): Promise<PaymentTransaction> {
  const db = readYuvaDb();
  const contributionIndex = db.contributions.findIndex(c => c.id === data.contribution_id);

  if (contributionIndex === -1) {
    throw new Error('Contribution record not found');
  }

  const contribution = db.contributions[contributionIndex];
  const member = db.profiles.find(p => p.id === data.member_id);

  // Validate amount
  if (data.amount <= 0) {
    throw new Error('Payment amount must be greater than zero');
  }

  const newPaidAmount = contribution.paid_amount + data.amount;
  const remainingAmount = Math.max(0, contribution.expected_amount - newPaidAmount);
  const newStatus = remainingAmount === 0 ? 'PAID' : 'PARTIALLY_PAID';

  // Update contribution record
  db.contributions[contributionIndex] = {
    ...contribution,
    paid_amount: newPaidAmount,
    remaining_amount: remainingAmount,
    status: newStatus,
    updated_at: new Date().toISOString(),
  };

  // Generate unique receipt number
  const currentYear = new Date().getFullYear();
  const receiptCount = db.transactions.length + 1;
  const receiptNumber = `BP-REC-${currentYear}-${String(receiptCount).padStart(4, '0')}`;
  const txnNumber = `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const transaction: PaymentTransaction = {
    id: `txn-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    member_id: data.member_id,
    contribution_id: data.contribution_id,
    transaction_number: txnNumber,
    payment_mode: data.payment_mode,
    amount: data.amount,
    payment_status: 'VERIFIED',
    payment_date: new Date().toISOString(),
    payment_reference: data.payment_reference || `REF-${Date.now()}`,
    gateway_order_id: data.gateway_order_id,
    gateway_payment_id: data.gateway_payment_id,
    recorded_by: data.recorded_by,
    verified_by: data.verified_by || data.recorded_by,
    receipt_number: receiptNumber,
    notes: data.notes,
    created_at: new Date().toISOString(),
  };

  db.transactions.unshift(transaction);

  // Add notification to member
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    user_id: data.member_id,
    title: 'Payment Received & Verified',
    message: `Payment of ₹${data.amount} for ${contribution.contribution_month}/${contribution.contribution_year} has been received. Receipt #${receiptNumber} generated.`,
    notification_type: 'PAYMENT_CONFIRMED',
    is_read: false,
    link: '/member/receipts',
    created_at: new Date().toISOString(),
  });

  // Audit log
  db.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    user_id: data.recorded_by,
    action: 'PAYMENT_RECORDED_AND_VERIFIED',
    entity_type: 'TRANSACTION',
    entity_id: transaction.id,
    new_values: {
      amount: data.amount,
      receipt_number: receiptNumber,
      member_name: member?.full_name,
      contribution_id: data.contribution_id,
    },
    created_at: new Date().toISOString(),
  });

  writeYuvaDb(db);
  return transaction;
}

export async function getTransactions(member_id?: string): Promise<PaymentTransaction[]> {
  const db = readYuvaDb();
  const membersMap = new Map(db.profiles.map(m => [m.id, m]));
  const contribsMap = new Map(db.contributions.map(c => [c.id, c]));

  return db.transactions
    .filter(t => !member_id || t.member_id === member_id)
    .map(t => ({
      ...t,
      member: membersMap.get(t.member_id),
      contribution: contribsMap.get(t.contribution_id),
    }))
    .sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime());
}

export async function getTransactionByReceiptNumber(receipt_number: string): Promise<PaymentTransaction | null> {
  const db = readYuvaDb();
  const txn = db.transactions.find(t => t.receipt_number === receipt_number);
  if (!txn) return null;

  const member = db.profiles.find(m => m.id === txn.member_id);
  const contribution = db.contributions.find(c => c.id === txn.contribution_id);
  const designation = member?.designation_id ? db.designations.find(d => d.id === member.designation_id) : undefined;

  return {
    ...txn,
    member: member ? { ...member, designation } : undefined,
    contribution,
  };
}

// -----------------------------------------------------------------------------
// EXPENSES SERVICE
// -----------------------------------------------------------------------------
export async function getExpenses(): Promise<Expense[]> {
  const db = readYuvaDb();
  return db.expenses.sort((a, b) => new Date(b.expense_date).getTime() - new Date(a.expense_date).getTime());
}

export async function recordExpense(data: {
  title: string;
  description?: string;
  category: string;
  amount: number;
  expense_date: string;
  payment_method: string;
  paid_to: string;
  receipt_url?: string;
  recorded_by: string;
  approved_by?: string;
}): Promise<Expense> {
  const db = readYuvaDb();

  const newExpense: Expense = {
    id: `exp-${Date.now()}`,
    title: data.title.trim(),
    description: data.description?.trim(),
    category: data.category,
    amount: data.amount,
    expense_date: data.expense_date,
    payment_method: data.payment_method,
    paid_to: data.paid_to.trim(),
    receipt_url: data.receipt_url,
    approval_status: 'APPROVED',
    recorded_by: data.recorded_by,
    approved_by: data.approved_by || 'Bhavesh Bhatiya (President)',
    created_at: new Date().toISOString(),
  };

  db.expenses.unshift(newExpense);

  db.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    user_id: data.recorded_by,
    action: 'EXPENSE_RECORDED',
    entity_type: 'EXPENSE',
    entity_id: newExpense.id,
    new_values: { title: data.title, amount: data.amount, category: data.category },
    created_at: new Date().toISOString(),
  });

  writeYuvaDb(db);
  return newExpense;
}

// -----------------------------------------------------------------------------
// FINANCIAL LEDGER & STATS
// -----------------------------------------------------------------------------
export async function getFinancialSummary(year?: number) {
  const db = readYuvaDb();
  const currentYear =
    year ||
    (db.contributions.length > 0
      ? Math.max(...db.contributions.map((c) => c.contribution_year))
      : 2025);

  const yearContributions = db.contributions.filter(c => c.contribution_year === currentYear);
  const totalExpected = yearContributions.reduce((acc, c) => acc + c.expected_amount, 0);
  const totalCollected = yearContributions.reduce((acc, c) => acc + c.paid_amount, 0);
  const totalPending = yearContributions.reduce((acc, c) => acc + c.remaining_amount, 0);

  const yearExpenses = db.expenses.filter(e => e.approval_status === 'APPROVED');
  const totalExpenses = yearExpenses.reduce((acc, e) => acc + e.amount, 0);

  // Available Balance = Verified Collections - Approved Expenses
  const allVerifiedCollected = db.transactions
    .filter(t => t.payment_status === 'VERIFIED')
    .reduce((acc, t) => acc + t.amount, 0);
  const availableBalance = allVerifiedCollected - totalExpenses;

  return {
    currentYear,
    totalExpected,
    totalCollected,
    totalPending,
    totalExpenses,
    availableBalance,
    totalActiveMembers: db.profiles.filter(p => p.membership_status === 'ACTIVE').length,
    totalPendingMembers: db.profiles.filter(p => p.membership_status === 'PENDING').length,
  };
}

// -----------------------------------------------------------------------------
// NOTIFICATIONS & REMINDERS SERVICE
// -----------------------------------------------------------------------------
export async function getNotifications(user_id?: string): Promise<NotificationItem[]> {
  const db = readYuvaDb();
  return db.notifications
    .filter(n => !user_id || n.user_id === user_id || n.user_id === 'all')
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function markNotificationAsRead(id: string): Promise<boolean> {
  const db = readYuvaDb();
  const index = db.notifications.findIndex(n => n.id === id);
  if (index === -1) return false;
  db.notifications[index].is_read = true;
  writeYuvaDb(db);
  return true;
}

export async function sendReminder(data: {
  member_id: string;
  contribution_id: string;
  channel: 'WEBSITE' | 'EMAIL' | 'WHATSAPP' | 'SMS';
  message: string;
  sent_by: string;
}): Promise<ReminderLog> {
  const db = readYuvaDb();
  const member = db.profiles.find(p => p.id === data.member_id);
  const contribution = db.contributions.find(c => c.id === data.contribution_id);

  const monthLabel = contribution
    ? `${new Date(contribution.contribution_year, contribution.contribution_month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}`
    : 'Pending Month';

  const log: ReminderLog = {
    id: `rem-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    member_id: data.member_id,
    member_name: member?.full_name,
    contribution_id: data.contribution_id,
    month_label: monthLabel,
    channel: data.channel,
    message: data.message,
    delivery_status: 'SENT',
    sent_at: new Date().toISOString(),
    sent_by: data.sent_by,
  };

  db.reminders.unshift(log);

  // Also add in-app notification
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    user_id: data.member_id,
    title: 'Reminder: Yuva Contribution Due',
    message: data.message,
    notification_type: 'REMINDER',
    is_read: false,
    link: '/member/pending-payments',
    created_at: new Date().toISOString(),
  });

  writeYuvaDb(db);
  return log;
}

export async function getReminderLogs(): Promise<ReminderLog[]> {
  const db = readYuvaDb();
  return db.reminders.sort((a, b) => new Date(b.sent_at).getTime() - new Date(a.sent_at).getTime());
}

export async function getAuditLogs(): Promise<AuditLog[]> {
  const db = readYuvaDb();
  return db.auditLogs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

