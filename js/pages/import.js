/* import.html — นำเข้ารายชื่อจากไฟล์ .xlsx / .csv
   ไฟล์ถูกอ่านในเครื่องผู้ใช้; ส่งขึ้นฐานข้อมูลเฉพาะแถวที่ผ่านการตรวจ ตอนกดปุ่มนำเข้า */
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_ROWS  = 20000;
const PREVIEW_ROWS = 200;

/* หัวตารางที่รู้จัก: คำใน STRINGS (ทุกภาษา) + คำที่คนมักใช้ */
const COLUMNS = {
  username: [['Roblox username', 'Username'], ['roblox', 'roblox name', 'roblox user', 'user', 'ชื่อ roblox']],
  position: [['Position'], ['rank', 'role', 'title', 'ยศ']],
  parish:   [['Parish', 'Home diocese'], ['church', 'โบสถ์']],
  name:     [['Name'], ['display name', 'full name', 'ชื่อจริง']],
  group:    [['Group'], ['category', 'ประเภท']],
  diocese:  [['Diocese', 'Diocese or seminary'], ['archdiocese', 'seminary', 'อัครสังฆมณฑล', 'สามเณราลัย']]
};
const GROUP_WORDS = { clergy: [['Clergy'], []], laity: [['Member', 'Members'], ['laity', 'lay']] };
const GROUP_LABEL = { clergy: 'Clergy', laity: 'Member' };

let places = [];
let parsed = null;   // { sheets: [{ name, columns, rows: [{ row, cells }] }] }
let checked = [];    // แถวที่ตรวจแล้ว: { where, person?, place?, state, reason? }
let checkToken = 0;  // กันผลตรวจเก่ามาทับ เมื่อเปลี่ยนไฟล์/ตัวเลือกเร็วๆ

const norm = v => String(v ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

/** ข้อความในเซลล์ → กุญแจใน table (COLUMNS หรือ GROUP_WORDS) หรือ null */
function lookUp(table, text) {
  const key = norm(text);
  if (!key) return null;
  return Object.keys(table).find(k => {
    const [english, extra] = table[k];
    return extra.includes(key) || STRINGS.some(r => english.includes(r[0]) && r.some(v => v.toLowerCase() === key));
  }) || null;
}

/** ชื่อเต็ม หรือคำท้ายที่ไม่กำกวม ("Bangkok" → Archdiocese of Bangkok) */
function findPlace(text) {
  const key = norm(text);
  if (!key) return null;
  const exact = places.find(p => norm(p.name) === key);
  if (exact) return exact;
  const ends = places.filter(p => norm(p.name).endsWith(' ' + key));
  return ends.length === 1 ? ends[0] : null;
}

/* ─── อ่านไฟล์ ─── */
async function readFile(file) {
  if (!/\.(xlsx|csv)$/i.test(file.name)) throw new Error(t('Choose an .xlsx or .csv file. Save older .xls files as .xlsx first.'));
  if (file.size > MAX_BYTES) throw new Error(t('That file is larger than 5 MB. Split it into smaller files.'));
  let book;
  try {
    const options = { sheetRows: MAX_ROWS + 1, cellFormula: false, cellHTML: false };
    book = /\.csv$/i.test(file.name)
      ? XLSX.read((await file.text()).replace(/^\ufeff/, ''), { ...options, type: 'string', raw: true })
      : XLSX.read(await file.arrayBuffer(), options);
  } catch (e) {
    console.error(e);
    throw new Error(t('That file could not be read. Open it in Excel, save it as .xlsx and try again.'));
  }

  const sheets = [];
  for (const name of book.SheetNames) {
    const sheet = book.Sheets[name];
    if (!sheet || !sheet['!ref']) continue;
    const first = XLSX.utils.decode_range(sheet['!ref']).s.r + 1;   // ตารางอาจไม่ได้เริ่มที่แถว 1
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '', blankrows: true })
      .map((cells, i) => ({ row: first + i, cells: cells.map(c => String(c).trim()) }))
      .filter(r => r.cells.some(Boolean));
    if (rows.length > MAX_ROWS) throw new Error(t('That file has too many rows. The limit is {n}.', { n: MAX_ROWS }));

    // หัวตาราง = แถวแรกใน 10 แถวบนที่มีคอลัมน์ชื่อผู้ใช้
    const head = rows.slice(0, 10).findIndex(r => r.cells.some(c => lookUp(COLUMNS, c) === 'username'));
    if (head < 0) continue;
    const columns = {};
    rows[head].cells.forEach((c, i) => { const k = lookUp(COLUMNS, c); if (k && !(k in columns)) columns[k] = i; });
    sheets.push({ name, columns, rows: rows.slice(head + 1) });
  }
  if (!sheets.length) throw new Error(t('No column called “Roblox username” was found. Add a heading row, or start from the template.'));
  if (!sheets.some(s => s.rows.length)) throw new Error(t('The file has headings but no people.'));
  return { sheets };
}

/* ─── ตรวจทีละแถว ─── */
function checkRow(sheet, { row, cells }) {
  const get = k => k in sheet.columns ? cells[sheet.columns[k]] || '' : '';
  const where = parsed.sheets.length > 1 ? `${sheet.name} ${row}` : String(row);
  const shown = { username: get('username'), position: get('position'), placeName: get('diocese') };
  try {
    // ลำดับ: คอลัมน์ในไฟล์ → ชื่อแท็บ → ตัวเลือกบนหน้า
    const place = shown.placeName ? findPlace(shown.placeName)
      : findPlace(sheet.name) || places.find(p => p.id === Number($('i-diocese').value));
    if (!place) throw new Error(t(shown.placeName ? 'this diocese is not on your list' : 'the diocese is missing'));
    const groupText = get('group');
    const group = groupText ? lookUp(GROUP_WORDS, groupText) : $('i-category').value;
    if (!group) throw new Error(t('the group must be Clergy or Member'));
    return { where, ...shown, place, person: toPerson(place, group, get('username'), get('position'), get('parish'), get('name')), state: 'new' };
  } catch (e) {
    return { where, ...shown, state: 'problem', reason: e.message };
  }
}

async function check() {
  if (!parsed) return;
  const token = ++checkToken;
  $('btn-import').disabled = true;
  const rows = parsed.sheets.flatMap(s => s.rows.map(r => checkRow(s, r)));

  const ids = [...new Set(rows.filter(r => r.person).map(r => r.place.id))];
  const existing = new Set();
  for (const id of ids) {
    const people = await fetchAll(() => sb.from('people').select('*').eq('diocese_id', id).order('id'));
    if (token !== checkToken) return;
    people.forEach(p => existing.add(`${id}/${p.roblox_key}`));
  }
  const seen = new Set();
  for (const r of rows) {
    if (!r.person) continue;
    const key = `${r.place.id}/${r.person.roblox_username.toLowerCase()}`;
    if (existing.has(key)) r.state = 'existing';
    else if (seen.has(key)) r.state = 'repeated';
    seen.add(key);
  }
  checked = rows;
  renderPreview();
}

const STATES = {
  problem:  ['Problem', 'rejected'],
  new:      ['New', 'approved'],
  existing: ['Already on the list', 'pending'],
  repeated: ['Repeated in the file', 'pending']
};

function renderPreview() {
  const count = s => checked.filter(r => r.state === s).length;
  const order = Object.keys(STATES);
  const rows = [...checked].sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state));   // แถวที่มีปัญหาขึ้นก่อน
  $('summary').textContent = t('New: {a} · Skipped: {b} · Problems: {c}',
    { a: count('new'), b: count('existing') + count('repeated'), c: count('problem') });
  $('preview-note').textContent = rows.length > PREVIEW_ROWS ? t('Showing the first {n} of {total} rows.', { n: PREVIEW_ROWS, total: rows.length }) : '';
  $('preview-tbody').innerHTML = rows.slice(0, PREVIEW_ROWS).map(r => {
    const [label, cls] = STATES[r.state];
    const p = r.person;
    return `<tr><td>${esc(r.where)}</td>
      <td><span class="status status--${cls}">${esc(t(label))}</span>${r.reason ? `<div class="reason">${esc(r.reason)}</div>` : ''}</td>
      <td>${esc(r.username || '—')}</td><td>${esc(p ? t(p.position) : r.position || '—')}</td>
      <td>${esc(p ? t(GROUP_LABEL[p.category]) : '—')}</td><td>${esc(r.place ? r.place.name : r.placeName || '—')}</td>
      <td>${esc((p && p.display_name) || '—')}</td><td>${esc((p && p.parish) || '—')}</td></tr>`;
  }).join('');
  $('btn-import').textContent = t('Import new people ({n})', { n: count('new') });
  $('btn-import').disabled = !count('new');
  $('preview').hidden = false;
}

async function guarded(fn) {
  setNotice('import-msg', '');
  try { await fn(); }
  catch (e) { console.error(e); setNotice('import-msg', errorText(e)); }
}

function reset() {
  checkToken++;
  parsed = null;
  checked = [];
  $('preview').hidden = true;
}

async function importPeople() {
  const rows = checked.filter(r => r.state === 'new').map(r => r.person);
  const controls = ['btn-import', 'i-file', 'i-diocese', 'i-category'].map($);
  controls.forEach(el => { el.disabled = true; });
  try {
    const added = await insertNew('people', rows, 'diocese_id,roblox_key');
    const problems = checked.filter(r => r.state === 'problem').length;
    reset();
    $('i-file').value = '';
    setNotice('import-msg', bulkResult(added, rows.length)
      + (problems ? ' ' + t('Rows with problems that were not imported: {n}.', { n: problems }) : ''), 'success');
  } catch (e) {
    console.error(e);
    // ชุดก่อนหน้าอาจบันทึกไปแล้ว — ตรวจใหม่เพื่อให้เห็นว่าเหลือใคร
    await check().catch(console.error);
    setNotice('import-msg', errorText(e));
  } finally {
    controls.forEach(el => { el.disabled = false; });
    $('btn-import').disabled = !checked.some(r => r.state === 'new');
  }
}

function downloadTemplate() {
  const headings = ['Roblox username', 'Position', 'Group', 'Diocese', 'Name', 'Parish'].map(h => t(h));
  const sheet = XLSX.utils.aoa_to_sheet([headings]);
  sheet['!cols'] = headings.map(() => ({ wch: 24 }));
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'People');
  // แท็บอ้างอิง — ไม่มีคอลัมน์ชื่อผู้ใช้ จึงถูกข้ามตอนนำเข้า
  const list = XLSX.utils.aoa_to_sheet([[t('Positions')], ...POSITIONS.map(p => [t(p)])]);
  list['!cols'] = [{ wch: 44 }];
  XLSX.utils.book_append_sheet(book, list, 'Positions');
  XLSX.writeFile(book, 'diocesan-registry-template.xlsx');
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const me = await requireAuth();
    if (!me) return;
    places = await fetchMyPlaces(me);
    if (!places.length) return setNotice('page-msg', noPlacesText(me), 'info');

    $('i-diocese').innerHTML = (places.length > 1 ? `<option value="">${esc(t('Choose…'))}</option>` : '')
      + places.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    const wanted = new URLSearchParams(window.location.search).get('id');
    if (places.some(p => String(p.id) === wanted)) $('i-diocese').value = wanted;

    $('i-file').addEventListener('change', () => guarded(async () => {
      reset();
      const file = $('i-file').files[0];
      if (!file) return;
      const token = checkToken;
      const result = await readFile(file);
      if (token !== checkToken) return;
      parsed = result;
      await check();
    }));
    for (const id of ['i-diocese', 'i-category']) $(id).addEventListener('change', () => guarded(check));
    $('btn-import').addEventListener('click', importPeople);
    $('btn-template').addEventListener('click', downloadTemplate);
    $('importer').hidden = false;
  } catch (e) {
    console.error(e);
    setNotice('page-msg', errorText(e));
  }
});
