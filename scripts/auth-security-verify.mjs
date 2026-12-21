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

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const results = [];
function record(name, passed, detail = '') {
  results.push({ name, passed, detail });
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${name}${detail ? ` — ${detail}` : ''}`);
}

function extractCookies(res) {
  const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  const jar = {};
  for (const item of raw) {
    const [pair] = item.split(';');
    const eq = pair.indexOf('=');
    if (eq > 0) {
      jar[pair.slice(0, eq).trim()] = pair.slice(eq + 1).trim();
    }
  }
  return jar;
}

function mergeCookies(jar, res) {
  const next = { ...jar, ...extractCookies(res) };
  for (const k of Object.keys(next)) {
    if (next[k] === '' || next[k] === 'deleted') delete next[k];
  }
  return next;
}

function cookieHeader(jar) {
  return Object.entries(jar)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

async function main() {
  // 1. Public visitor blocked from protected pages
  const protectedPages = [
    '/admin',
    '/admin/dashboard',
    '/admin/contributions',
    '/admin/expenses',
    '/admin/families',
    '/family/dashboard',
    '/yuva-committee/dashboard',
    '/member/dashboard',
  ];
  for (const p of protectedPages) {
    const res = await fetch(`${BASE_URL}${p}`, { redirect: 'manual' });
    const loc = res.headers.get('location') || '';
    record(`Unauth redirect ${p}`, res.status === 307 && loc.includes('login'), `HTTP ${res.status} -> ${loc}`);
  }

  // 2. Unauthenticated session API
  const sessRes = await fetch(`${BASE_URL}/api/auth/session`);
  const sessJson = await sessRes.json();
  record('GET /api/auth/session unauth', sessRes.status === 200 && sessJson.authenticated === false);

  // 3. Password-only admin login blocked
  const oldAdminAuth = await fetch(`${BASE_URL}/api/admin/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: process.env.ADMIN_PASSWORD || 'admin' }),
  });
  record('Password-only /api/admin/auth POST blocked', oldAdminAuth.status === 403, `HTTP ${oldAdminAuth.status}`);

  const unifiedAdminAuth = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'admin', password: process.env.ADMIN_PASSWORD || 'admin', role: 'ADMIN' }),
  });
  record('Password-only /api/auth/login ADMIN blocked', unifiedAdminAuth.status === 403, `HTTP ${unifiedAdminAuth.status}`);

  // 4. Email OTP-only admin login blocked (no challenge cookie)
  const otpOnlyAdmin = await fetch(`${BASE_URL}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'VERIFY_OTP', otp: '123456' }),
  });
  record('OTP-only /api/admin/login blocked', otpOnlyAdmin.status === 401, `HTTP ${otpOnlyAdmin.status}`);

  // 5. Admin wrong password rejected + rate limiting
  let got429 = false;
  for (let i = 0; i < 6; i++) {
    const badRes = await fetch(`${BASE_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.99.99.1' },
      body: JSON.stringify({ action: 'INITIATE', username: 'ratelimit_test_user', password: 'wrong' }),
    });
    if (badRes.status === 429) got429 = true;
  }
  record('Admin brute-force rate limit (429)', got429);

  // 6. Admin Step 1 valid credentials NEVER grants session without OTP
  const adminInitRes = await fetch(`${BASE_URL}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.99.99.2' },
    body: JSON.stringify({
      action: 'INITIATE',
      username: process.env.ADMIN_USERNAME || 'admin',
      password: process.env.ADMIN_PASSWORD || 'admin',
    }),
  });
  const adminCookies = extractCookies(adminInitRes);
  record(
    'Admin Step 1 holds session until OTP',
    !adminCookies.creator_admin_session && (adminInitRes.status === 200 || adminInitRes.status === 500),
    `HTTP ${adminInitRes.status}, hasSession=${Boolean(adminCookies.creator_admin_session)}`
  );

  // 7. Family Member lifecycle: unverified blocked -> verified login -> RBAC -> logout
  const famEmail = `qa.family.${Date.now()}@bhatiyaparivar.test`;
  const famPass = 'TestPass#2026';
  let famUserId = null;

  try {
    const { data: famAuth, error: famAuthErr } = await supabaseAdmin.auth.admin.createUser({
      email: famEmail,
      password: famPass,
      email_confirm: false,
      user_metadata: { full_name: 'QA Family User', portal_role: 'FAMILY_MEMBER' },
    });
    if (famAuthErr || !famAuth.user) throw new Error(famAuthErr?.message || 'Failed creating test family user');
    famUserId = famAuth.user.id;

    await supabaseAdmin.from('user_roles').insert({ user_id: famUserId, role: 'FAMILY_MEMBER' });
    const { data: famRow } = await supabaseAdmin.from('families').select('id').eq('family_code', 'BP-TEST-001').single();
    await supabaseAdmin.from('family_members').insert({
      family_id: famRow.id,
      member_code: `BP-QA-${Date.now().toString().slice(-4)}`,
      full_name: 'QA Family User',
      relationship_to_head: 'Member',
      mobile: '9000099999',
      email: famEmail,
      auth_user_id: famUserId,
      registration_status: 'PENDING',
      status: 'ACTIVE',
    });

    // Unverified login must fail
    const unverifiedFamLogin = await fetch(`${BASE_URL}/api/family/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: famEmail, password: famPass }),
    });
    record('Unverified Family login blocked', unverifiedFamLogin.status === 403, `HTTP ${unverifiedFamLogin.status}`);

    // Confirm email & approve registration (simulating OTP verification)
    await supabaseAdmin.auth.admin.updateUserById(famUserId, { email_confirm: true });
    await supabaseAdmin.from('family_members').update({ registration_status: 'APPROVED' }).eq('auth_user_id', famUserId);

    const famLogin = await fetch(`${BASE_URL}/api/family/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: famEmail, password: famPass }),
    });
    let famJar = mergeCookies({}, famLogin);
    record('Verified Family login succeeds', famLogin.status === 200, `HTTP ${famLogin.status}`);

    const famSessionRes = await fetch(`${BASE_URL}/api/auth/session`, { headers: { Cookie: cookieHeader(famJar) } });
    const famSessionJson = await famSessionRes.json();
    record(
      'Session API returns family_member',
      famSessionJson.authenticated === true && famSessionJson.role === 'family_member',
      `role=${famSessionJson.role}`
    );

    // Authenticated Family user redirected away from login/register
    const famReopenLogin = await fetch(`${BASE_URL}/family/login`, {
      redirect: 'manual',
      headers: { Cookie: cookieHeader(famJar) },
    });
    record(
      'Authenticated Family redirected from /family/login',
      famReopenLogin.status === 307 && (famReopenLogin.headers.get('location') || '').includes('/family/dashboard'),
      `HTTP ${famReopenLogin.status}`
    );

    // Family user blocked from Admin & Yuva Committee APIs
    const famToAdminApi = await fetch(`${BASE_URL}/api/admin/overview`, { headers: { Cookie: cookieHeader(famJar) } });
    record('Family blocked from /api/admin/overview', famToAdminApi.status === 401, `HTTP ${famToAdminApi.status}`);

    const famToYuvaApi = await fetch(`${BASE_URL}/api/yuva-committee/dashboard`, { headers: { Cookie: cookieHeader(famJar) } });
    record('Family blocked from /api/yuva-committee/dashboard', famToYuvaApi.status === 403, `HTTP ${famToYuvaApi.status}`);

    const famDashApi = await fetch(`${BASE_URL}/api/family/dashboard`, { headers: { Cookie: cookieHeader(famJar) } });
    record('Family allowed /api/family/dashboard', famDashApi.status === 200, `HTTP ${famDashApi.status}`);

    // Logout clears session & blocks subsequent dashboard access
    const famLogout = await fetch(`${BASE_URL}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookieHeader(famJar) },
    });
    famJar = mergeCookies(famJar, famLogout);
    const afterLogoutSess = await (await fetch(`${BASE_URL}/api/auth/session`, { headers: { Cookie: cookieHeader(famJar) } })).json();
    const afterLogoutDash = await fetch(`${BASE_URL}/family/dashboard`, {
      redirect: 'manual',
      headers: { Cookie: cookieHeader(famJar) },
    });
    record(
      'Logout revokes session & blocks dashboard',
      afterLogoutSess.authenticated === false && afterLogoutDash.status === 307,
      `auth=${afterLogoutSess.authenticated}, dash=${afterLogoutDash.status}`
    );
  } finally {
    if (famUserId) {
      await supabaseAdmin.from('family_members').delete().eq('auth_user_id', famUserId);
      await supabaseAdmin.from('user_roles').delete().eq('user_id', famUserId);
      await supabaseAdmin.auth.admin.deleteUser(famUserId);
    }
  }

  // 8. Yuva Committee lifecycle: unverified blocked -> verified PENDING keeps approval gate -> RBAC
  const yuvaEmail = `qa.yuva.${Date.now()}@bhatiyaparivar.test`;
  const yuvaPass = 'TestPass#2026';
  let yuvaUserId = null;

  try {
    const { data: yuvaAuth, error: yuvaAuthErr } = await supabaseAdmin.auth.admin.createUser({
      email: yuvaEmail,
      password: yuvaPass,
      email_confirm: false,
      user_metadata: { full_name: 'QA Yuva User', portal_role: 'YUVA_COMMITTEE_MEMBER' },
    });
    if (yuvaAuthErr || !yuvaAuth.user) throw new Error(yuvaAuthErr?.message || 'Failed creating test yuva user');
    yuvaUserId = yuvaAuth.user.id;

    await supabaseAdmin.from('user_roles').insert({ user_id: yuvaUserId, role: 'YUVA_COMMITTEE_MEMBER' });
    await supabaseAdmin.from('yuva_committee_members').insert({
      full_name: 'QA Yuva User',
      designation: 'Executive Committee Member',
      mobile: '9000088888',
      email: yuvaEmail,
      is_active: false,
      auth_user_id: yuvaUserId,
      registration_status: 'PENDING',
    });

    const unverifiedYuvaLogin = await fetch(`${BASE_URL}/api/yuva-committee/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: yuvaEmail, password: yuvaPass }),
    });
    record('Unverified Yuva login blocked', unverifiedYuvaLogin.status === 403, `HTTP ${unverifiedYuvaLogin.status}`);

    await supabaseAdmin.auth.admin.updateUserById(yuvaUserId, { email_confirm: true });
    const yuvaLogin = await fetch(`${BASE_URL}/api/yuva-committee/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: yuvaEmail, password: yuvaPass }),
    });
    const yuvaJar = mergeCookies({}, yuvaLogin);
    const yuvaDashRes = await fetch(`${BASE_URL}/api/yuva-committee/dashboard`, { headers: { Cookie: cookieHeader(yuvaJar) } });
    const yuvaDashJson = await yuvaDashRes.json();
    record(
      'Verified PENDING Yuva keeps approval restriction',
      yuvaDashRes.status === 200 && yuvaDashJson.accessGranted === false && yuvaDashJson.registrationStatus === 'PENDING',
      `http=${yuvaDashRes.status}, body=${JSON.stringify(yuvaDashJson)}`
    );

    const yuvaToFamilyApi = await fetch(`${BASE_URL}/api/family/dashboard`, { headers: { Cookie: cookieHeader(yuvaJar) } });
    record('Yuva blocked from /api/family/dashboard', yuvaToFamilyApi.status === 403, `HTTP ${yuvaToFamilyApi.status}`);
  } finally {
    if (yuvaUserId) {
      await supabaseAdmin.from('yuva_committee_members').delete().eq('auth_user_id', yuvaUserId);
      await supabaseAdmin.from('user_roles').delete().eq('user_id', yuvaUserId);
      await supabaseAdmin.auth.admin.deleteUser(yuvaUserId);
    }
  }

  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed);
  console.log(`\nAuth & Security Summary: ${passed}/${results.length} passed, ${failed.length} failed.`);
  if (failed.length > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
