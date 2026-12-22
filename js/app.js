/* Diocesan Registry — ตัวช่วยที่ใช้ร่วมกันทุกหน้า (โหลดหลัง i18n.js, supabase-js และ config.js) */
const sb = SUPABASE_URL && SUPABASE_ANON_KEY ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;   // กติกาเดียวกับ Roblox และ check ใน schema.sql
const CONTINENTS  = ['Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America'];
const PAGE_SIZE   = 1000;                     // Supabase คืนสูงสุดครั้งละ 1000 แถว

const $ = id => document.getElementById(id);

/** Escape ข้อความก่อนใส่ลง innerHTML (กัน XSS) */
function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function emptyRow(cols, text) {
  return `<tr><td colspan="${cols}" class="empty">${esc(text)}</td></tr>`;
}

function setNotice(el, text, type = 'error') {
  if (typeof el === 'string') el = $(el);
  el.className = 'notice' + (text ? ' notice--' + type : '');
  el.textContent = text || '';
}

/** ข้อความ error ที่บอกเจ้าของเว็บได้ว่าต้องแก้ตรงไหน */
function errorText(e) {
  const code = e && e.code;
  if (code === 'NO_CONFIG') return e.message;
  if (code === 'PGRST205' || code === 'PGRST202' || code === '42P01')
    return t('The database is not set up yet. The site owner must run supabase/schema.sql in the Supabase SQL Editor.');
  if (code === '42501') return t('You do not have permission to do this.');
  if (code === '23505') return t('That name is already on the list.');
  return (e && e.message) || t('The server could not be reached. Check your connection and try again.');
}

function requireConfig() {
  if (sb) return;
  const e = new Error(t('This site is not connected to a database yet. The site owner must fill in js/config.js.'));
  e.code = 'NO_CONFIG';
  throw e;
}

/** รันคำสั่ง Supabase: คืน data หรือ throw */
async function run(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

/** อ่านทุกแถว แม้เกิน 1000 — makeQuery ต้องมี order ที่ไม่ซ้ำ */
async function fetchAll(makeQuery) {
  const rows = [];
  for (;;) {
    const page = await run(makeQuery().range(rows.length, rows.length + PAGE_SIZE - 1));
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

/** เพิ่มหลายแถวโดยข้ามชื่อที่มีอยู่แล้ว คืนจำนวนที่เพิ่มจริง */
async function insertNew(table, rows, onConflict) {
  let added = 0;
  for (let i = 0; i < rows.length; i += 500) {
    const data = await run(sb.from(table)
      .upsert(rows.slice(i, i + 500), { onConflict, ignoreDuplicates: true }).select('id'));
    added += data.length;
  }
  return added;
}

/** แยกข้อความที่วางมา: คั่นด้วย tab (จาก Google Sheets / Excel) หรือ comma */
function parseLines(text) {
  return text.split(/\r?\n/)
    .map((raw, i) => ({ line: i + 1, raw }))
    .filter(l => l.raw.trim())
    .map(l => ({ line: l.line, cells: l.raw.split(l.raw.includes('\t') ? '\t' : ',').map(c => c.trim()) }));
}

/** สามเณราลัยใช้ช่อง parish เก็บสังฆมณฑลต้นสังกัดของสามเณร */
const parishLabel = d => d.kind === 'seminary' ? 'Home diocese' : 'Parish';

/** ข้อความสรุปบรรทัดที่ผิดตอนวางหลายบรรทัด */
function throwLineProblems(problems) {
  if (!problems.length) return;
  const lines = problems.slice(0, 10).map(p => t('Line {n}: {reason}', { n: p.line, reason: p.reason }));
  if (problems.length > 10) lines.push(t('More lines with problems: {n}', { n: problems.length - 10 }));
  throw new Error([t('Nothing was added. Fix these lines first:'), ...lines].join('\n'));
}

function bulkResult(added, total) {
  const skipped = total - added;
  return t('Added: {n}.', { n: added })
    + (skipped ? ' ' + t('Skipped (already on the list or repeated): {n}.', { n: skipped }) : '');
}

const byName = (a, b) => a.name.localeCompare(b.name);
const fetchDioceses = async () => (await fetchAll(() => sb.from('dioceses_public').select('*').order('id'))).sort(byName);

/* ลำดับสมณศักดิ์สำหรับเรียงรายชื่อ */
const RANKS = ['pope', 'cardinal', 'patriarch', 'archbishop', 'bishop', 'monsignor', 'vicar', 'priest', 'deacon', 'seminarian'];
function rankOf(p) {
  if (p.category !== 'clergy') return RANKS.length + 1;
  const words = p.position.toLowerCase().split(/[^a-z]+/);
  const i = RANKS.findIndex(r => words.includes(r));
  return i < 0 ? RANKS.length : i;
}
const byRank = (a, b) => rankOf(a) - rankOf(b) || a.roblox_username.localeCompare(b.roblox_username);

/* ─── บัญชี ─── */
const usernameToEmail = u => u.trim().toLowerCase() + '@' + AUTH_EMAIL_DOMAIN;

async function getCurrentProfile() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return null;
  return run(sb.from('profiles').select('*').eq('id', session.user.id).single());
}

const homeFor = profile => profile.role === 'admin' ? 'admin.html' : 'manage.html';

/** ต้นหน้าที่ต้องล็อกอิน — เป็นแค่ UX; สิทธิ์จริงคุมด้วย RLS */
async function requireAuth({ admin = false } = {}) {
  requireConfig();
  const profile = await getCurrentProfile();
  if (!profile || profile.status !== 'approved') {
    await sb.auth.signOut();
    window.location.href = 'login.html';
    return null;
  }
  if (admin && profile.role !== 'admin') {
    window.location.href = 'manage.html';
    return null;
  }
  $('me-name').textContent = profile.username;
  document.querySelectorAll('[data-admin-only]').forEach(el => { el.hidden = profile.role !== 'admin'; });
  $('btn-logout').addEventListener('click', async () => {
    await sb.auth.signOut();
    window.location.href = 'index.html';
  });
  return profile;
}

function toggleLoader(show) {
  const el = $('loader');
  if (el) el.classList.toggle('hidden', !show);
}

function togglePw(id, btn) {
  const show = $(id).type === 'password';
  $(id).type = show ? 'text' : 'password';
  btn.textContent = t(show ? 'Hide' : 'Show');
}

function checkStrength(pwd) {
  let level = 0;
  if (pwd.length >= 6)  level = 1;
  if (pwd.length >= 10) level = 2;
  if (pwd.length >= 6 && /[A-Z]/.test(pwd) && /[0-9]/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) level = 3;
  const labels = ['At least 6 characters.', 'Weak. A longer password is harder to guess.', 'Good.', 'Strong.'];
  $('strength-fill').dataset.level = level;
  $('strength-text').textContent = t(labels[level]);
}
