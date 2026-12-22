/* manage.html — ผู้ดูแลกรอกรายชื่อของสังฆมณฑลตัวเอง (แอดมินเลือกได้ทุกแห่ง) */
let places = [];     // สังฆมณฑล/สามเณราลัยที่ผู้ใช้นี้ดูแล
let people = [];
let editingId = null;
let loadToken = 0;   // กันผลของที่เก่ามาทับ เมื่อสลับสังฆมณฑลเร็วๆ

const GROUP_LABEL = { clergy: 'Clergy', laity: 'Member' };
const currentDiocese = () => Number($('diocese').value);

const currentPlace = () => places.find(d => d.id === currentDiocese());
const defaultPosition = () => t($('p-category').value === 'laity' ? 'Member'
  : currentPlace().kind === 'seminary' ? 'Seminarian' : 'Priest');

function showPlace() {
  const label = t(parishLabel(currentPlace()));
  $('parish-label').textContent = $('parish-head').textContent = label;
  $('bulk-format').textContent = t('username, position, {parish}, name', { parish: label.toLowerCase() });
  $('p-position').value = defaultPosition();
}

/** คืนแถวที่พร้อมบันทึก หรือ throw พร้อมเหตุผล */
function toPerson(category, username, position, parish, displayName) {
  if (!USERNAME_RE.test(username)) throw new Error(t('"{name}" is not a Roblox username (3–20 letters, numbers or underscore)', { name: username }));
  if (!position) throw new Error(t('the position is missing'));
  if (position.length > 100 || (parish || '').length > 200 || (displayName || '').length > 100) throw new Error(t('the text is too long'));
  return { diocese_id: currentDiocese(), category, roblox_username: username, position: canonicalPosition(position),
           parish: parish || null, display_name: displayName || null };
}

function visiblePeople() {
  const q = $('q').value.trim().toLowerCase();
  return people.filter(p => [p.roblox_username, p.display_name, p.position, t(p.position), p.parish].join(' ').toLowerCase().includes(q));
}

function render() {
  const rows = visiblePeople();
  const clergy = people.filter(p => p.category === 'clergy').length;
  $('count').textContent = t('Clergy: {c} · Members: {m}', { c: clergy, m: people.length - clergy });
  $('people-tbody').innerHTML = rows.map(p => `
    <tr><td><span class="tag">${esc(t(GROUP_LABEL[p.category]))}</span></td><td>${esc(t(p.position))}</td><td>${esc(p.display_name || '—')}</td>
        <td>${esc(p.roblox_username)}</td><td>${esc(p.parish || '—')}</td>
        <td><div class="actions">
          <button class="btn btn--ghost btn--sm" type="button" data-action="edit" data-id="${p.id}" aria-label="${esc(t('Edit {name}', { name: p.roblox_username }))}">${esc(t('Edit'))}</button>
          <button class="btn btn--danger btn--sm" type="button" data-action="delete" data-id="${p.id}" aria-label="${esc(t('Remove {name}', { name: p.roblox_username }))}">${esc(t('Remove'))}</button>
        </div></td></tr>`).join('') || emptyRow(6, t(people.length ? 'No one matches your search.' : 'This list is empty. Add the first person with the form.'));
}

async function loadPeople() {
  const token = ++loadToken;
  const rows = await fetchAll(() => sb.from('people').select('*').eq('diocese_id', currentDiocese()).order('id'));
  if (token !== loadToken) return;
  people = rows.sort(byRank);
  render();
}

function setEditing(p) {
  const wasEditing = editingId !== null;
  editingId = p ? p.id : null;
  $('p-category').value = p ? p.category : $('p-category').value;
  $('p-username').value = p ? p.roblox_username : '';
  if (p) $('p-position').value = t(p.position);
  else if (wasEditing) $('p-position').value = defaultPosition();   // ไม่ให้ตำแหน่งของคนก่อนค้างไปถึงคนถัดไป
  $('p-display').value = p ? p.display_name || '' : '';
  $('p-parish').value = p ? p.parish || '' : '';
  $('form-title').textContent = t(p ? 'Edit person' : 'Add a person');
  $('btn-save').textContent = t(p ? 'Save changes' : 'Add person');
  $('btn-cancel').hidden = !p;
  setNotice('form-msg', '');
  if (p) $('p-username').focus();
}

/** ล็อกปุ่มระหว่างส่ง (กันกดซ้ำ/สลับสังฆมณฑลกลางทาง) และแสดง error ใน msgId */
async function submitting(e, msgId, fn) {
  e.preventDefault();
  const btn = e.target.querySelector('[type="submit"]');
  btn.disabled = $('diocese').disabled = true;
  setNotice(msgId, '');
  try { await fn(); }
  catch (err) { console.error(err); setNotice(msgId, errorText(err)); }
  finally { btn.disabled = $('diocese').disabled = false; }
}

const savePerson = e => submitting(e, 'form-msg', async () => {
  const v = id => $(id).value.trim();
  const row = toPerson(v('p-category'), v('p-username'), v('p-position'), v('p-parish'), v('p-display'));
  if (editingId) {
    const saved = await run(sb.from('people').update(row).eq('id', editingId).select('id'));
    if (!saved.length) throw new Error(t('This person is no longer on the list. Refresh the page.'));
  } else {
    await run(sb.from('people').insert(row));
  }
  const text = t(editingId ? 'Saved: {name}' : 'Added: {name}', { name: row.roblox_username });
  setEditing(null);
  await loadPeople();
  setNotice('form-msg', text, 'success');
});

const saveBulk = e => submitting(e, 'bulk-msg', async () => {
  const rows = new Map(), problems = [];
  const lines = parseLines($('b-text').value);
  for (const { line, cells: [username, position, parish, ...name] } of lines) {
    try { rows.set(username.toLowerCase(), toPerson($('b-category').value, username, position, parish, name.join(', '))); }
    catch (err) { problems.push({ line, reason: err.message }); }
  }
  if (!lines.length) throw new Error(t('Paste at least one line.'));
  // มีบรรทัดผิด = ยังไม่บันทึกอะไรเลย จะได้แก้แล้วส่งใหม่ทั้งชุด
  throwLineProblems(problems);
  const added = await insertNew('people', [...rows.values()], 'diocese_id,roblox_key');
  $('b-text').value = '';
  await loadPeople();
  setNotice('bulk-msg', bulkResult(added, lines.length), 'success');
});

function downloadCsv() {
  // ช่องที่ขึ้นต้นด้วย = + - @ จะถูก Excel มองเป็นสูตร จึงเติม ' นำหน้า
  const cell = v => `"${String(v ?? '').replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""')}"`;
  const lines = [['Group', 'Position', 'Name', 'Roblox username', parishLabel(currentPlace())].map(h => t(h)),
    ...visiblePeople().map(p => [t(GROUP_LABEL[p.category]), t(p.position), p.display_name, p.roblox_username, p.parish])];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
  a.download = $('diocese').selectedOptions[0].textContent + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const me = await requireAuth();
    if (!me) return;
    let list = await fetchDioceses();
    if (me.role !== 'admin') {
      const mine = new Set((await run(sb.from('diocese_managers').select('diocese_id').eq('user_id', me.id))).map(m => m.diocese_id));
      list = list.filter(d => mine.has(d.id));
    }
    if (!list.length) return setNotice('page-msg', t(me.role === 'admin'
      ? 'There are no dioceses yet. Add them in Administration first.'
      : 'You are approved, but no diocese has been assigned to you yet. Ask an administrator.'), 'info');

    places = list;
    $('diocese').innerHTML = list.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('');
    const wanted = new URLSearchParams(window.location.search).get('id');
    if (list.some(d => String(d.id) === wanted)) $('diocese').value = wanted;
    $('diocese').disabled = false;

    $('diocese').addEventListener('change', async () => {
      setEditing(null);
      showPlace();
      setNotice('bulk-msg', '');
      people = [];
      render();
      try { await loadPeople(); setNotice('page-msg', ''); }
      catch (e) { console.error(e); setNotice('page-msg', errorText(e)); }
    });
    $('p-category').addEventListener('change', () => { $('p-position').value = defaultPosition(); });
    $('q').addEventListener('input', render);
    $('person-form').addEventListener('submit', savePerson);
    $('bulk-form').addEventListener('submit', saveBulk);
    $('btn-cancel').addEventListener('click', () => setEditing(null));
    $('btn-csv').addEventListener('click', downloadCsv);
    $('people-tbody').addEventListener('click', async e => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const p = people.find(x => x.id === Number(btn.dataset.id));
      if (btn.dataset.action === 'edit') return setEditing(p);
      if (!confirm(t('Remove {name} from this diocese?', { name: p.roblox_username }))) return;
      try {
        await run(sb.from('people').delete().eq('id', p.id));
        if (editingId === p.id) setEditing(null);
        await loadPeople();
      } catch (err) { console.error(err); setNotice('page-msg', errorText(err)); }
    });

    $('positions').innerHTML = POSITIONS.map(p => `<option>${esc(t(p))}</option>`).join('');
    showPlace();
    await loadPeople();
    $('editor').hidden = false;
  } catch (e) {
    console.error(e);
    setNotice('page-msg', errorText(e));
  }
});
