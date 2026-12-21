import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const ROOT = process.cwd();
const ENV_PATH = path.join(ROOT, '.env.local');
const DB_JSON_PATH = path.join(ROOT, 'data', 'database.json');
const YUVA_JSON_PATH = path.join(ROOT, 'data', 'yuva-data.json');

function loadEnv() {
  if (!fs.existsSync(ENV_PATH)) {
    throw new Error('.env.local not found');
  }
  const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnv();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const isCleanup = process.argv.includes('--cleanup');

function getTomorrowDob(year) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

async function cleanupSupabase() {
  console.log('Cleaning up TEST_DATA records from Supabase...');

  // 1. Family members & families (cascade handles family_members, but delete members first for safety)
  await supabase.from('family_members').delete().like('member_code', 'BP-TEST-%');
  await supabase.from('families').delete().like('family_code', 'BP-TEST-%');

  // 2. Yuva committee members
  await supabase.from('yuva_committee_members').delete().like('email', 'test.yuva%@bhatiyaparivar.test');

  // 3. Jobs
  await supabase.from('jobs').delete().like('slug', 'test-data-%');

  // 4. Announcements
  await supabase.from('community_announcements').delete().like('slug', 'test-data-%');

  console.log('Supabase TEST_DATA cleanup complete.');
}

function cleanupJsonFiles() {
  console.log('Cleaning up TEST_DATA records from local JSON files...');

  if (fs.existsSync(DB_JSON_PATH)) {
    const db = JSON.parse(fs.readFileSync(DB_JSON_PATH, 'utf8'));
    db.events = (db.events || []).filter((e) => !String(e.id).startsWith('evt-test-'));
    db.eventMedia = (db.eventMedia || []).filter((m) => !String(m.id).startsWith('media-test-'));
    db.photos = (db.photos || []).filter((p) => !String(p.id).startsWith('photo-test-'));
    fs.writeFileSync(DB_JSON_PATH, JSON.stringify(db, null, 2), 'utf8');
  }

  if (fs.existsSync(YUVA_JSON_PATH)) {
    const yuva = JSON.parse(fs.readFileSync(YUVA_JSON_PATH, 'utf8'));
    yuva.profiles = (yuva.profiles || []).filter((p) => !String(p.id).startsWith('test-yuva-'));
    yuva.contributions = (yuva.contributions || []).filter((c) => !String(c.id).startsWith('test-contrib-'));
    yuva.transactions = (yuva.transactions || []).filter((t) => !String(t.id).startsWith('test-txn-'));
    yuva.expenses = (yuva.expenses || []).filter((e) => !String(e.id).startsWith('test-exp-'));
    fs.writeFileSync(YUVA_JSON_PATH, JSON.stringify(yuva, null, 2), 'utf8');
  }

  console.log('Local JSON TEST_DATA cleanup complete.');
}

async function seedFamiliesAndMembers() {
  const familySpecs = [
    { code: 'BP-TEST-001', name: 'Test Aarav Bhatiya Family', head: 'Aarav Testbhai Bhatiya', city: 'Rajkot', status: 'ACTIVE', contact: '+91 90000 10001' },
    { code: 'BP-TEST-002', name: 'Test Vihaan Bhatiya Family', head: 'Vihaan Testbhai Bhatiya', city: 'Ahmedabad', status: 'ACTIVE', contact: '+91 90000 10002' },
    { code: 'BP-TEST-003', name: 'Test Kabir Bhatiya Family', head: 'Kabir Testbhai Bhatiya', city: 'Surat', status: 'ACTIVE', contact: '+91 90000 10003' },
    { code: 'BP-TEST-004', name: 'Test Reyansh Bhatiya Family', head: 'Reyansh Testbhai Bhatiya', city: 'Vadodara', status: 'ACTIVE', contact: '+91 90000 10004' },
    { code: 'BP-TEST-005', name: 'Test Aditya Bhatiya Family', head: 'Aditya Testbhai Bhatiya', city: 'Jamnagar', status: 'INACTIVE', contact: '+91 90000 10005' },
  ];

  const relationships = [
    { suffix: '01', rel: 'Self', role: 'Family Head', gender: 'Male', marital: 'Married', commStatus: 'Active', occ: 'Business (TEST_DATA)', edu: 'B.Com', dob: getTomorrowDob(1982) },
    { suffix: '02', rel: 'Spouse', role: 'Member', gender: 'Female', marital: 'Married', commStatus: 'Active', occ: 'Homemaker (TEST_DATA)', edu: 'B.A.', dob: '1985-06-15' },
    { suffix: '03', rel: 'Son', role: 'Member', gender: 'Male', marital: 'Single', commStatus: 'Youth', occ: 'Student (TEST_DATA)', edu: 'B.Tech', dob: '2004-09-20' },
    { suffix: '04', rel: 'Daughter', role: 'Member', gender: 'Female', marital: 'Single', commStatus: 'Youth', occ: 'Designer (TEST_DATA)', edu: 'B.Des', dob: '2002-03-11' },
    { suffix: '05', rel: 'Father', role: 'Member', gender: 'Male', marital: 'Married', commStatus: 'Senior', occ: 'Retired (TEST_DATA)', edu: 'HSC', dob: '1954-11-05' },
  ];

  let familyCount = 0;
  let memberCount = 0;

  for (let i = 0; i < familySpecs.length; i++) {
    const f = familySpecs[i];
    const { data: upsertedFam, error: famErr } = await supabase
      .from('families')
      .upsert(
        {
          family_code: f.code,
          family_name: f.name,
          family_head_name: f.head,
          primary_contact: f.contact,
          email: `family.${i + 1}@bhatiyaparivar.test`,
          address: `Plot ${i + 10}, Test Society (TEST_DATA)`,
          city: f.city,
          state: 'Gujarat',
          postal_code: `36000${i + 1}`,
          description: `[TEST_DATA] Fictional test family record #${i + 1} for QA verification.`,
          status: f.status,
          is_public: f.status === 'ACTIVE',
          created_by: 'TEST_SEED',
        },
        { onConflict: 'family_code' }
      )
      .select('id, family_code')
      .single();

    if (famErr || !upsertedFam) {
      throw new Error(`Failed to upsert family ${f.code}: ${famErr?.message}`);
    }
    familyCount += 1;

    let headMemberId = null;
    for (let r = 0; r < relationships.length; r++) {
      const rel = relationships[r];
      const memberCode = `${f.code}-${rel.suffix}`;
      const fullName = r === 0 ? f.head : `${rel.rel} of ${f.head.split(' ')[0]} (Test)`;
      const regStatus = i === 4 && r === 4 ? 'PENDING' : 'APPROVED';

      const { data: upsertedMem, error: memErr } = await supabase
        .from('family_members')
        .upsert(
          {
            family_id: upsertedFam.id,
            member_code: memberCode,
            full_name: fullName,
            relationship_to_head: rel.rel,
            date_of_birth: rel.dob,
            gender: rel.gender,
            mobile: `+91 9000${i} 2000${r}`,
            email: `member.${i + 1}.${r + 1}@bhatiyaparivar.test`,
            marital_status: rel.marital,
            occupation: rel.occ,
            education: rel.edu,
            address: `Plot ${i + 10}, ${f.city} (TEST_DATA)`,
            member_role: rel.role,
            community_status: rel.commStatus,
            is_public: false,
            status: f.status,
            registration_status: regStatus,
          },
          { onConflict: 'member_code' }
        )
        .select('id')
        .single();

      if (memErr || !upsertedMem) {
        throw new Error(`Failed to upsert family member ${memberCode}: ${memErr?.message}`);
      }
      memberCount += 1;
      if (r === 0) headMemberId = upsertedMem.id;
    }

    if (headMemberId) {
      await supabase
        .from('families')
        .update({ family_head_member_id: headMemberId })
        .eq('id', upsertedFam.id);
    }
  }

  console.log(`Seeded ${familyCount} families and ${memberCount} family_members.`);
}

async function seedYuvaCommitteeMembers() {
  const members = [
    { full_name: 'Test Aarav Committee', designation: 'Executive Member', mobile: '+91 90111 00001', email: 'test.yuva1@bhatiyaparivar.test', is_active: true, reg: 'APPROVED' },
    { full_name: 'Test Meera Committee', designation: 'Joint Secretary', mobile: '+91 90111 00002', email: 'test.yuva2@bhatiyaparivar.test', is_active: true, reg: 'APPROVED' },
    { full_name: 'Test Rohan Committee', designation: 'Committee Member', mobile: '+91 90111 00003', email: 'test.yuva3@bhatiyaparivar.test', is_active: true, reg: 'APPROVED' },
    { full_name: 'Test Kavya Committee', designation: 'Committee Member', mobile: '+91 90111 00004', email: 'test.yuva4@bhatiyaparivar.test', is_active: true, reg: 'APPROVED' },
    { full_name: 'Test Dev Committee', designation: 'Member', mobile: '+91 90111 00005', email: 'test.yuva5@bhatiyaparivar.test', is_active: false, reg: 'PENDING' },
  ];

  for (let i = 0; i < members.length; i++) {
    const m = members[i];
    const { data: existing } = await supabase
      .from('yuva_committee_members')
      .select('id')
      .ilike('email', m.email)
      .maybeSingle();

    const payload = {
      full_name: m.full_name,
      designation: m.designation,
      mobile: m.mobile,
      email: m.email,
      joining_date: `2025-0${i + 1}-01`,
      monthly_contribution: 50,
      is_active: m.is_active,
      address: `[TEST_DATA] Test Nagar ${i + 1}, Gujarat`,
      registration_status: m.reg,
    };

    if (existing) {
      const { error } = await supabase.from('yuva_committee_members').update(payload).eq('id', existing.id);
      if (error) throw new Error(`Failed updating yuva member ${m.email}: ${error.message}`);
    } else {
      const { error } = await supabase.from('yuva_committee_members').insert(payload);
      if (error) throw new Error(`Failed inserting yuva member ${m.email}: ${error.message}`);
    }
  }

  console.log('Seeded 5 yuva_committee_members.');
}

async function seedJobs() {
  const govJobs = [
    { slug: 'test-data-gov-job-1', title: 'Test Junior Clerk Recruitment (TEST_DATA)', dept: 'Test State Revenue Dept', loc: 'Gandhinagar', status: 'published', emp: 'Regular' },
    { slug: 'test-data-gov-job-2', title: 'Test Assistant Engineer Civil (TEST_DATA)', dept: 'Test Public Works Dept', loc: 'Rajkot', status: 'published', emp: 'Full-time' },
    { slug: 'test-data-gov-job-3', title: 'Test Staff Nurse Vacancy (TEST_DATA)', dept: 'Test Health & Family Welfare', loc: 'Ahmedabad', status: 'published', emp: 'Contract' },
    { slug: 'test-data-gov-job-4', title: 'Test Accounts Officer Draft (TEST_DATA)', dept: 'Test Finance Board', loc: 'Surat', status: 'draft', emp: 'Regular' },
    { slug: 'test-data-gov-job-5', title: 'Test Forest Guard Closed (TEST_DATA)', dept: 'Test Forest Dept', loc: 'Junagadh', status: 'closed', emp: 'Full-time' },
  ];

  const pvtJobs = [
    { slug: 'test-data-pvt-job-1', title: 'Test Full-Stack Developer (TEST_DATA)', company: 'Test Tech Solutions Pvt Ltd', loc: 'Ahmedabad', mode: 'Hybrid', status: 'published', emp: 'Full-time' },
    { slug: 'test-data-pvt-job-2', title: 'Test Chartered Accountant (TEST_DATA)', company: 'Test FinServe Associates', loc: 'Rajkot', mode: 'Office', status: 'published', emp: 'Full-time' },
    { slug: 'test-data-pvt-job-3', title: 'Test UI/UX Intern (TEST_DATA)', company: 'Test Creative Studio', loc: 'Remote', mode: 'Remote', status: 'published', emp: 'Internship' },
    { slug: 'test-data-pvt-job-4', title: 'Test Operations Manager Draft (TEST_DATA)', company: 'Test Logistics India', loc: 'Surat', mode: 'Office', status: 'draft', emp: 'Full-time' },
    { slug: 'test-data-pvt-job-5', title: 'Test Sales Executive Expired (TEST_DATA)', company: 'Test Retail Corp', loc: 'Vadodara', mode: 'Office', status: 'expired', emp: 'Part-time' },
  ];

  for (let i = 0; i < govJobs.length; i++) {
    const j = govJobs[i];
    const { error } = await supabase.from('jobs').upsert(
      {
        title: j.title,
        slug: j.slug,
        category: 'government',
        department_name: j.dept,
        description: `[TEST_DATA] Fictional government job listing #${i + 1} for QA testing. Not a real OJAS or Maru Gujarat notification.`,
        qualification: 'Graduate in relevant discipline',
        experience: '0-3 years',
        required_skills: ['Administration', 'Gujarati', 'Computer'],
        salary_min: 25000 + i * 5000,
        salary_max: 45000 + i * 5000,
        location: j.loc,
        employment_type: j.emp,
        vacancies: 10 + i * 5,
        application_url: 'https://example.com/test-gov-apply',
        application_deadline: '2027-03-31',
        source_name: 'ADMIN',
        status: j.status,
        created_by: 'TEST_SEED',
      },
      { onConflict: 'slug' }
    );
    if (error) throw new Error(`Failed upserting gov job ${j.slug}: ${error.message}`);
  }

  for (let i = 0; i < pvtJobs.length; i++) {
    const j = pvtJobs[i];
    const { error } = await supabase.from('jobs').upsert(
      {
        title: j.title,
        slug: j.slug,
        category: 'private',
        company_name: j.company,
        description: `[TEST_DATA] Fictional private job listing #${i + 1} for QA testing.`,
        qualification: 'Bachelor degree',
        experience: '1-4 years',
        required_skills: ['Communication', 'Teamwork', 'MS Office'],
        salary_min: 20000 + i * 6000,
        salary_max: 40000 + i * 8000,
        location: j.loc,
        work_mode: j.mode,
        employment_type: j.emp,
        vacancies: 2 + i,
        application_email: `careers.test${i + 1}@bhatiyaparivar.test`,
        application_deadline: '2027-04-30',
        source_name: 'ADMIN',
        status: j.status,
        created_by: 'TEST_SEED',
      },
      { onConflict: 'slug' }
    );
    if (error) throw new Error(`Failed upserting pvt job ${j.slug}: ${error.message}`);
  }

  console.log('Seeded 5 government jobs and 5 private jobs.');
}

async function seedAnnouncements() {
  const items = [
    { slug: 'test-data-announcement-1', title: 'Test Urgent Sammelan Notice (TEST_DATA)', priority: 'urgent', status: 'published', homepage: true, cat: 'Events', exp: '2027-12-31T23:59:59Z' },
    { slug: 'test-data-announcement-2', title: 'Test Important Scholarship Update (TEST_DATA)', priority: 'important', status: 'published', homepage: true, cat: 'Education', exp: '2027-12-31T23:59:59Z' },
    { slug: 'test-data-announcement-3', title: 'Test Normal Directory Drive (TEST_DATA)', priority: 'normal', status: 'published', homepage: true, cat: 'General Community News', exp: null },
    { slug: 'test-data-announcement-4', title: 'Test Draft Announcement (TEST_DATA)', priority: 'normal', status: 'draft', homepage: false, cat: 'General Community News', exp: null },
    { slug: 'test-data-announcement-5', title: 'Test Archived Announcement (TEST_DATA)', priority: 'normal', status: 'archived', homepage: false, cat: 'General Community News', exp: '2025-01-01T00:00:00Z' },
  ];

  for (let i = 0; i < items.length; i++) {
    const a = items[i];
    const { error } = await supabase.from('community_announcements').upsert(
      {
        title: a.title,
        slug: a.slug,
        short_description: `[TEST_DATA] Fictional announcement summary #${i + 1} for QA verification.`,
        content: `[TEST_DATA] Detailed fictional notice content #${i + 1}. This record is safe to delete with the cleanup script.`,
        category: a.cat,
        priority: a.priority,
        status: a.status,
        show_on_homepage: a.homepage,
        display_order: i + 1,
        published_at: new Date(Date.now() - i * 3600000).toISOString(),
        expires_at: a.exp,
        author_name: 'QA Test Admin',
      },
      { onConflict: 'slug' }
    );
    if (error) throw new Error(`Failed upserting announcement ${a.slug}: ${error.message}`);
  }

  console.log('Seeded 5 community_announcements.');
}

function upsertById(arr, item) {
  const idx = arr.findIndex((x) => x.id === item.id);
  if (idx >= 0) {
    arr[idx] = item;
  } else {
    arr.push(item);
  }
}

function seedJsonFiles() {
  // 1. Events & Gallery in data/database.json
  if (fs.existsSync(DB_JSON_PATH)) {
    const db = JSON.parse(fs.readFileSync(DB_JSON_PATH, 'utf8'));
    db.events = db.events || [];
    db.eventMedia = db.eventMedia || [];
    db.photos = db.photos || [];

    const eventStatuses = ['published', 'published', 'published', 'published', 'draft'];
    const eventCats = ['Cultural', 'Festival', 'Social', 'Youth', 'Religious'];

    for (let i = 1; i <= 5; i++) {
      const evtId = `evt-test-00${i}`;
      upsertById(db.events, {
        id: evtId,
        slug: `test-data-event-${i}`,
        title: `Test Parivar Gathering ${i} (TEST_DATA)`,
        description: `[TEST_DATA] Fictional community event #${i} created for end-to-end QA testing.`,
        eventDate: `2026-0${i}-15`,
        location: `Test Community Hall ${i}, Gujarat`,
        coverImage: '/icon.svg',
        status: eventStatuses[i - 1],
        category: eventCats[i - 1],
        createdAt: `2026-0${i}-01T10:00:00Z`,
        updatedAt: `2026-0${i}-01T10:00:00Z`,
      });

      upsertById(db.eventMedia, {
        id: `media-test-00${i}`,
        eventId: evtId,
        type: 'image',
        url: '/icon.svg',
        caption: `[TEST_DATA] Event ${i} test media caption`,
        createdAt: `2026-0${i}-01T10:05:00Z`,
      });

      upsertById(db.photos, {
        id: `photo-test-00${i}`,
        title: `Test Gallery Photo ${i} (TEST_DATA)`,
        description: `[TEST_DATA] Fictional gallery photo #${i} for QA testing.`,
        url: '/icon.svg',
        category: eventCats[i - 1],
        tags: ['TEST_DATA', eventCats[i - 1]],
        uploadedAt: `2026-0${i}-01T10:10:00Z`,
      });
    }

    fs.writeFileSync(DB_JSON_PATH, JSON.stringify(db, null, 2), 'utf8');
    console.log('Seeded 5 events, 5 eventMedia, and 5 gallery photos in data/database.json.');
  }

  // 2. Yuva Contributions, Payments, Expenses in data/yuva-data.json
  if (fs.existsSync(YUVA_JSON_PATH)) {
    const yuva = JSON.parse(fs.readFileSync(YUVA_JSON_PATH, 'utf8'));
    yuva.profiles = yuva.profiles || [];
    yuva.contributions = yuva.contributions || [];
    yuva.transactions = yuva.transactions || [];
    yuva.expenses = yuva.expenses || [];

    const contribStatuses = ['PAID', 'PENDING', 'PARTIALLY_PAID', 'OVERDUE', 'WAIVED'];
    const txnModes = ['ONLINE_UPI', 'OFFLINE_CASH', 'ONLINE_CARD', 'OFFLINE_UPI', 'OFFLINE_BANK_TRANSFER'];
    const txnStatuses = ['VERIFIED', 'PENDING', 'VERIFIED', 'FAILED', 'VERIFIED'];

    for (let i = 1; i <= 5; i++) {
      const profId = `test-yuva-00${i}`;
      const contribId = `test-contrib-00${i}`;
      const status = contribStatuses[i - 1];
      const paidAmt = status === 'PAID' ? 50 : status === 'PARTIALLY_PAID' ? 25 : 0;
      const remAmt = status === 'WAIVED' ? 0 : 50 - paidAmt;

      upsertById(yuva.profiles, {
        id: profId,
        member_code: `BP-YC-TEST-00${i}`,
        full_name: `Test Yuva Member ${i}`,
        email: `test.member${i}@bhatiyaparivar.test`,
        mobile: `+91 90222 0000${i}`,
        profile_image: '/icon.svg',
        address: `[TEST_DATA] Test Address ${i}, Rajkot`,
        bio: `[TEST_DATA] Fictional Yuva profile #${i} for QA testing.`,
        designation_id: 'desig-7',
        membership_status: i === 5 ? 'PENDING' : 'ACTIVE',
        joining_date: `2025-0${i}-01`,
        is_public: false,
        show_contact_public: false,
        created_at: `2025-0${i}-01T00:00:00Z`,
        updated_at: `2025-0${i}-01T00:00:00Z`,
      });

      upsertById(yuva.contributions, {
        id: contribId,
        member_id: profId,
        contribution_month: 12,
        contribution_year: 2026,
        expected_amount: 50,
        paid_amount: paidAmt,
        remaining_amount: remAmt,
        status,
        due_date: '2026-12-10',
        created_at: '2026-12-01T00:00:00Z',
        updated_at: '2026-12-10T00:00:00Z',
      });

      upsertById(yuva.transactions, {
        id: `test-txn-00${i}`,
        member_id: profId,
        contribution_id: contribId,
        transaction_number: `TXN-TEST-202612-00${i}`,
        payment_mode: txnModes[i - 1],
        amount: paidAmt > 0 ? paidAmt : 50,
        payment_status: txnStatuses[i - 1],
        payment_date: '2026-12-08T10:00:00Z',
        payment_reference: `TEST-REF-${i}`,
        receipt_number: `BP-TEST-RCPT-00${i}`,
        notes: `[TEST_DATA] Fictional payment record #${i}`,
        recorded_by: 'TEST_SEED',
        verified_by: 'TEST_SEED',
        created_at: '2026-12-08T10:00:00Z',
      });

      upsertById(yuva.expenses, {
        id: `test-exp-00${i}`,
        title: `Test Committee Expense ${i} (TEST_DATA)`,
        description: `[TEST_DATA] Fictional expense record #${i} for QA testing.`,
        category: i % 2 === 0 ? 'Event Expenses' : 'Food & Refreshments',
        amount: 100 * i,
        expense_date: `2026-12-0${i}`,
        payment_method: i % 2 === 0 ? 'UPI' : 'CASH',
        paid_to: `Test Vendor ${i}`,
        approval_status: i === 5 ? 'PENDING' : 'APPROVED',
        recorded_by: 'TEST_SEED',
        approved_by: i === 5 ? undefined : 'TEST_SEED',
        created_at: `2026-12-0${i}T12:00:00Z`,
      });
    }

    fs.writeFileSync(YUVA_JSON_PATH, JSON.stringify(yuva, null, 2), 'utf8');
    console.log('Seeded 5 profiles, 5 contributions, 5 transactions, and 5 expenses in data/yuva-data.json.');
  }
}

async function main() {
  if (isCleanup) {
    await cleanupSupabase();
    cleanupJsonFiles();
    return;
  }

  await seedFamiliesAndMembers();
  await seedYuvaCommitteeMembers();
  await seedJobs();
  await seedAnnouncements();
  seedJsonFiles();
  console.log('All TEST_DATA seeded idempotently.');
}

main().catch((err) => {
  console.error('Seed script failed:', err);
  process.exit(1);
});
