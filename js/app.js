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
  if (code === 'PGRST205' || code === 'PGRST202' || code === '42P01' || /bucket not found/i.test((e && e.message) || ''))
    return t('The database is not up to date. The site owner must run supabase/schema.sql in the Supabase SQL Editor.');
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

/** รูปตรา; ไม่มีตรา = โล่เปล่า */
function crestHtml(d, alt = '') {
  return d.crest_url ? `<img class="crest" src="${esc(d.crest_url)}" alt="${esc(alt)}" loading="lazy">` : '<span class="crest crest--none" aria-hidden="true"></span>';
}

const byName = (a, b) => a.name.localeCompare(b.name);
const fetchDioceses = async () => (await fetchAll(() => sb.from('dioceses_public').select('*').order('id'))).sort(byName);

/** สังฆมณฑล/สามเณราลัยที่คนนี้แก้ได้ (แอดมิน = ทุกแห่ง) */
async function fetchMyPlaces(me) {
  const list = await fetchDioceses();
  if (me.role === 'admin') return list;
  const mine = new Set((await run(sb.from('diocese_managers').select('diocese_id').eq('user_id', me.id))).map(m => m.diocese_id));
  return list.filter(d => mine.has(d.id));
}

const noPlacesText = me => t(me.role === 'admin'
  ? 'There are no dioceses yet. Add them in Administration first.'
  : 'You are approved, but no diocese has been assigned to you yet. Ask an administrator.');

const isRome = place => place.name.trim().toLowerCase() === 'diocese of rome';

/** คืนแถวที่พร้อมบันทึก หรือ throw พร้อมเหตุผล */
function toPerson(place, category, username, position, parish, displayName) {
  if (!USERNAME_RE.test(username)) throw new Error(t('"{name}" is not a Roblox username (3–20 letters, numbers or underscore)', { name: username }));
  position = canonicalPosition(position);
  if (!position) throw new Error(t('the position is missing'));
  if (/\bpope\b/i.test(position) && !isRome(place)) throw new Error(t('only the Diocese of Rome can list a Pope'));
  if (position.length > 100 || (parish || '').length > 200 || (displayName || '').length > 100) throw new Error(t('the text is too long'));
  return { diocese_id: place.id, category, roblox_username: username, position,
           parish: parish || null, display_name: displayName || null };
}

/* เรียงตาม POSITIONS; ตำแหน่งที่พิมพ์เองเทียบจากคำที่อยู่ในชื่อ เช่น "Cardinal Secretary of State" → Cardinal */
const BASE_RANKS = ['Pope', 'Cardinal', 'Patriarch', 'Archbishop', 'Bishop', 'Abbot', 'Monsignor', 'Priest', 'Deacon', 'Seminarian'];
function rankOf(p) {
  const laity = p.category === 'laity' ? 1000 : 0;
  const words = p.position.toLowerCase().split(/[^a-z]+/);
  const known = POSITIONS.includes(p.position) ? p.position : BASE_RANKS.find(r => words.includes(r.toLowerCase()));
  return laity + (known ? POSITIONS.indexOf(known) : 999);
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
async function requireAuth({ admin = false, allowTemporaryPassword = false } = {}) {
  requireConfig();
  const profile = await getCurrentProfile();
  if (!profile || profile.status !== 'approved') {
    await sb.auth.signOut();
    window.location.href = 'login.html';
    return null;
  }
  if (profile.must_change_password && !allowTemporaryPassword) {
    window.location.href = 'account.html';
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
