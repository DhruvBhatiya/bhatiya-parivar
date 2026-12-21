import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const ROOT = process.cwd();
const ENV_PATH = path.join(ROOT, '.env.local');
const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3006';

function loadEnv() {
  const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const results = [];
function record(name, passed, detail = '') {
  results.push({ name, passed, detail });
  const icon = passed ? 'PASS' : 'FAIL';
  console.log(`[${icon}] ${name}${detail ? ` — ${detail}` : ''}`);
}

async function testPages() {
  const routes = [
    '/',
    '/en',
    '/gu',
    '/about',
    '/events',
    '/events/test-data-event-1',
    '/gallery',
    '/videos',
    '/jobs',
    '/jobs/test-data-gov-job-1',
    '/jobs/test-data-pvt-job-1',
    '/announcements',
    '/announcements/test-data-announcement-1',
    '/families',
    '/yuva-committee',
    '/members',
    '/contributions',
    '/login',
    '/family/login',
    '/family/register',
    '/yuva-committee/login',
    '/yuva-committee/register',
    '/admin/login',
  ];

  for (const route of routes) {
    try {
      const res = await fetch(`${BASE_URL}${route}`, { redirect: 'manual' });
      const ok = res.status >= 200 && res.status < 400;
      record(`Page ${route}`, ok, `HTTP ${res.status}`);
    } catch (err) {
      record(`Page ${route}`, false, err.message);
    }
  }
}

async function testPublicApis() {
  // Announcements
  const annRes = await fetch(`${BASE_URL}/api/announcements?scope=all`);
  const annJson = await annRes.json();
  const annSlugs = (annJson.announcements || []).map((a) => a.slug);
  record(
    'API GET /api/announcements?scope=all',
    annRes.status === 200 &&
      annSlugs.includes('test-data-announcement-1') &&
      !annSlugs.includes('test-data-announcement-4') &&
      !annSlugs.includes('test-data-announcement-5'),
    `count=${annSlugs.length}, draft/archived excluded`
  );

  // Jobs
  const jobsRes = await fetch(`${BASE_URL}/api/jobs`);
  const jobsJson = await jobsRes.json();
  const jobSlugs = (jobsJson.jobs || []).map((j) => j.slug);
  record(
    'API GET /api/jobs',
    jobsRes.status === 200 &&
      jobSlugs.includes('test-data-gov-job-1') &&
      jobSlugs.includes('test-data-pvt-job-1') &&
      !jobSlugs.includes('test-data-gov-job-4') &&
      !jobSlugs.includes('test-data-pvt-job-5'),
    `count=${jobSlugs.length}, draft/expired excluded`
  );

  // Events
  const evtRes = await fetch(`${BASE_URL}/api/events`);
  const evtJson = await evtRes.json();
  const evtSlugs = (evtJson.events || []).map((e) => e.slug);
  record(
    'API GET /api/events',
    evtRes.status === 200 && evtSlugs.includes('test-data-event-1') && !evtSlugs.includes('test-data-event-5'),
    `count=${evtSlugs.length}, draft excluded`
  );

  // Photos
  const photoRes = await fetch(`${BASE_URL}/api/photos`);
  const photoJson = await photoRes.json();
  const photoIds = (photoJson.photos || []).map((p) => p.id);
  record(
    'API GET /api/photos',
    photoRes.status === 200 && photoIds.includes('photo-test-001'),
    `count=${photoIds.length}`
  );

  // Birthdays
  const bdayRes = await fetch(`${BASE_URL}/api/birthdays`);
  const bdayJson = await bdayRes.json();
  const upcomingCount = (bdayJson.upcoming || []).length + (bdayJson.tomorrow || []).length;
  record(
    'API GET /api/birthdays',
    bdayRes.status === 200 && bdayJson.wishes_enabled !== undefined && upcomingCount >= 1,
    `upcoming=${upcomingCount}, today=${(bdayJson.today || []).length}`
  );

  // Locale SSR Check (/gu should contain Gujarati text)
  const guRes = await fetch(`${BASE_URL}/gu`);
  const guHtml = await guRes.text();
  record(
    'Locale /gu Gujarati SSR',
    guRes.status === 200 && /[\u0A80-\u0AFF]/.test(guHtml),
    'Gujarati Unicode rendered'
  );

  // Yuva Stats & Designations
  const statsRes = await fetch(`${BASE_URL}/api/yuva/stats`);
  const statsJson = await statsRes.json();
  record('API GET /api/yuva/stats', statsRes.status === 200 && statsJson.success === true);
}

async function testAuthAndAdmin() {
  // Unauthenticated checks
  const protectedEndpoints = [
    '/api/admin/overview',
    '/api/admin/families',
    '/api/admin/jobs',
    '/api/admin/announcements',
    '/api/admin/yuva-committee/members',
    '/api/family/dashboard',
    '/api/yuva-committee/dashboard',
  ];

  for (const ep of protectedEndpoints) {
    const res = await fetch(`${BASE_URL}${ep}`);
    record(`Unauth blocked ${ep}`, res.status === 401 || res.status === 403, `HTTP ${res.status}`);
  }

  // Check /api/yuva/* admin endpoints unauthenticated
  const yuvaUnauthChecks = [
    ['POST', '/api/yuva/contributions', { month: 12, year: 2026 }],
    ['POST', '/api/yuva/expenses', { title: 'x', category: 'y', amount: 1, expense_date: '2026-12-01', paid_to: 'z' }],
    ['POST', '/api/yuva/payments', { member_id: 'x', contribution_id: 'y', amount: 50, payment_mode: 'OFFLINE_CASH' }],
    ['GET', '/api/yuva/members?admin=true', null],
    ['GET', '/api/yuva/audit-logs', null],
    ['GET', '/api/yuva/reminders', null],
    ['POST', '/api/yuva/designations', { name: 'Test' }],
    ['PATCH', '/api/yuva/members/test-yuva-001', { action: 'UPDATE_STATUS', status: 'ACTIVE' }],
  ];

  for (const [method, ep, body] of yuvaUnauthChecks) {
    const res = await fetch(`${BASE_URL}${ep}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    record(`Unauth blocked ${method} ${ep}`, res.status === 401 || res.status === 403, `HTTP ${res.status}`);
  }

  // Admin bad login
  const badLogin = await fetch(`${BASE_URL}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'admin', password: 'wrong-password-123' }),
  });
  record('Admin bad password rejected', badLogin.status === 401, `HTTP ${badLogin.status}`);

  // Admin valid login
  const goodLogin = await fetch(`${BASE_URL}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: process.env.ADMIN_EMAIL || 'admin',
      password: process.env.ADMIN_PASSWORD || 'admin',
    }),
  });
  const setCookie = goodLogin.headers.get('set-cookie') || '';
  const cookieHeader = setCookie.split(';')[0];
  record('Admin valid login', goodLogin.status === 200 && cookieHeader.includes('creator_admin_session'), `HTTP ${goodLogin.status}`);

  // Authenticated Admin endpoints
  const authHeaders = { Cookie: cookieHeader };
  const adminEndpoints = [
    ['/api/admin/overview', 'stats'],
    ['/api/admin/families', 'families'],
    ['/api/admin/jobs', 'jobs'],
    ['/api/admin/announcements', 'announcements'],
    ['/api/admin/yuva-committee/members', 'members'],
  ];

  for (const [ep, key] of adminEndpoints) {
    const res = await fetch(`${BASE_URL}${ep}`, { headers: authHeaders });
    const json = await res.json();
    record(`Admin auth ${ep}`, res.status === 200 && Boolean(json[key]), `HTTP ${res.status}`);
  }

  // Logout
  const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, {
    method: 'POST',
    headers: authHeaders,
  });
  record('Admin logout', logoutRes.status === 200, `HTTP ${logoutRes.status}`);

  // Validation tests for Family & Yuva Committee registration/login
  const famRegBad = await fetch(`${BASE_URL}/api/family/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ full_name: 'A', mobile: '123', password: '123', confirm_password: '456' }),
  });
  record('Family register validation', famRegBad.status === 400, `HTTP ${famRegBad.status}`);

  const yuvaRegBad = await fetch(`${BASE_URL}/api/yuva-committee/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ full_name: 'Test', mobile: '9999999999', email: 'bad-email', password: '123', confirm_password: '123' }),
  });
  record('Yuva register validation', yuvaRegBad.status === 400, `HTTP ${yuvaRegBad.status}`);
}

async function testSupabaseRls() {
  const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: famData, error: famErr } = await anon.from('families').select('id').limit(5);
  record('RLS anon families blocked', !famErr && (famData || []).length === 0, `rows=${(famData || []).length}`);

  const { data: yuvaData, error: yuvaErr } = await anon.from('yuva_committee_members').select('id').limit(5);
  record('RLS anon yuva_committee_members blocked', !yuvaErr && (yuvaData || []).length === 0, `rows=${(yuvaData || []).length}`);

  const { data: jobsData } = await anon.from('jobs').select('slug, status');
  const onlyPubJobs = (jobsData || []).every((j) => j.status === 'published');
  record('RLS anon jobs only published', onlyPubJobs && (jobsData || []).length > 0, `rows=${(jobsData || []).length}`);

  const { data: annData } = await anon.from('community_announcements').select('slug, status');
  const onlyPubAnn = (annData || []).every((a) => a.status === 'published');
  record('RLS anon announcements only published', onlyPubAnn && (annData || []).length > 0, `rows=${(annData || []).length}`);
}

async function main() {
  await testPages();
  await testPublicApis();
  await testAuthAndAdmin();
  await testSupabaseRls();

  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed);
  console.log(`\nSummary: ${passed}/${results.length} passed, ${failed.length} failed.`);
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
