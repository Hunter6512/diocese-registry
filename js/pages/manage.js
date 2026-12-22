/* manage.html — ผู้ดูแลกรอกรายชื่อของสังฆมณฑลตัวเอง (แอดมินเลือกได้ทุกแห่ง) */
let places = [];     // สังฆมณฑล/สามเณราลัยที่ผู้ใช้นี้ดูแล
let people = [];
let editingId = null;
let loadToken = 0;   // กันผลของที่เก่ามาทับ เมื่อสลับสังฆมณฑลเร็วๆ

const GROUP_LABEL = { clergy: 'Clergy', laity: 'Member' };
const currentDiocese = () => Number($('diocese').value);

const currentPlace = () => places.find(d => d.id === currentDiocese());
const defaultPosition = () => $('p-category').value === 'laity' ? 'Member'
  : currentPlace().kind === 'seminary' ? 'Seminarian' : 'Priest';
const OTHER = '__other';

/** เติมเมนูตำแหน่งตามกลุ่มและสังฆมณฑล แล้วเลือก position (ไม่มีในเมนู = "อื่นๆ") */
function showPositions(position = defaultPosition()) {
  const groups = POSITION_GROUPS.filter(g => g.for === $('p-category').value && (!g.romeOnly || isRome(currentPlace())));
  $('p-position').innerHTML = groups.map(g => `<optgroup label="${esc(t(g.title))}">${g.positions
    .map(p => `<option value="${esc(p)}">${esc(t(p))}</option>`).join('')}</optgroup>`).join('')
    + `<option value="${OTHER}">${esc(t('Other (type it)'))}</option>`;
  const listed = groups.some(g => g.positions.includes(position));
  $('p-position').value = listed ? position : OTHER;
  $('p-other').value = listed ? '' : t(position);
  $('other-field').hidden = listed;
}

function showPlace() {
  const label = t(parishLabel(currentPlace()));
  $('parish-label').textContent = $('parish-head').textContent = label;
  $('bulk-format').textContent = t('username, position, {parish}, name', { parish: label.toLowerCase() });
  showPositions();
  showCrest();
  $('link-import').href = 'import.html?id=' + currentDiocese();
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
  if (p) showPositions(p.position);
  else if (wasEditing) showPositions();   // ไม่ให้ตำแหน่งของคนก่อนค้างไปถึงคนถัดไป
  $('p-display').value = p ? p.display_name || '' : '';
  $('p-parish').value = p ? p.parish || '' : '';
  $('form-title').textContent = t(p ? 'Edit person' : 'Add a person');
  $('btn-save').textContent = t(p ? 'Save changes' : 'Add person');
  $('btn-cancel').hidden = !p;
  setNotice('form-msg', '');
  if (p) $('p-username').focus();
}

/* ─── ตราประจำสังฆมณฑล ─── */
function showCrest() {
  $('crest').innerHTML = crestHtml(currentPlace(), t('Crest'));
  $('btn-crest-remove').hidden = !currentPlace().crest_url;
  setNotice('crest-msg', '');
}

/** ย่อให้ด้านยาวไม่เกิน 512px — โหลดเร็ว และลบข้อมูลแฝงในไฟล์ (เช่น พิกัด GPS) ไปด้วย */
async function shrinkImage(file) {
  let bitmap;
  try { bitmap = await createImageBitmap(file); }
  catch (e) { console.error(e); throw new Error(t('That file is not an image this browser can open.')); }
  const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width  = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.9));   // browser ที่ทำ webp ไม่ได้จะให้ png
}

/** file = null คือเอาตราออก */
async function saveCrest(file) {
  const place = currentPlace();
  const controls = [$('crest-file'), $('btn-crest-remove'), $('diocese')];
  controls.forEach(el => { el.disabled = true; });
  setNotice('crest-msg', '');
  try {
    const bucket = sb.storage.from('crests');
    let url = null;
    if (file) {
      if (file.size > 10 * 1024 * 1024) throw new Error(t('That image is larger than 10 MB. Choose a smaller one.'));
      const blob = await shrinkImage(file);
      const path = `${place.id}/${Date.now()}.${blob.type === 'image/webp' ? 'webp' : 'png'}`;
      await run(bucket.upload(path, blob, { contentType: blob.type }));
      url = bucket.getPublicUrl(path).data.publicUrl;
    }
    await run(sb.rpc('set_crest', { p_diocese: place.id, p_url: url }));
    const old = place.crest_url;
    place.crest_url = url;
    showCrest();
    setNotice('crest-msg', t(url ? 'The crest was saved.' : 'The crest was removed.'), 'success');
    // ลบไฟล์เก่า — ไม่สำเร็จก็ไม่กระทบผู้ใช้
    if (old) bucket.remove([`${place.id}/${old.split('/').pop()}`]).then(({ error }) => { if (error) console.error(error); });
  } catch (e) {
    console.error(e);
    setNotice('crest-msg', errorText(e));
  } finally {
    $('crest-file').value = '';
    controls.forEach(el => { el.disabled = false; });
  }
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
  const row = toPerson(currentPlace(), v('p-category'), v('p-username'), v(v('p-position') === OTHER ? 'p-other' : 'p-position'), v('p-parish'), v('p-display'));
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
    try { rows.set(username.toLowerCase(), toPerson(currentPlace(), $('b-category').value, username, position, parish, name.join(', '))); }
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
    places = await fetchMyPlaces(me);
    if (!places.length) return setNotice('page-msg', noPlacesText(me), 'info');

    $('diocese').innerHTML = places.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('');
    const wanted = new URLSearchParams(window.location.search).get('id');
    if (places.some(d => String(d.id) === wanted)) $('diocese').value = wanted;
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
    $('p-category').addEventListener('change', () => showPositions());
    $('p-position').addEventListener('change', () => {
      $('other-field').hidden = $('p-position').value !== OTHER;
      if (!$('other-field').hidden) $('p-other').focus();
    });
    $('q').addEventListener('input', render);
    $('person-form').addEventListener('submit', savePerson);
    $('bulk-form').addEventListener('submit', saveBulk);
    $('btn-cancel').addEventListener('click', () => setEditing(null));
    $('crest-file').addEventListener('change', e => { if (e.target.files[0]) saveCrest(e.target.files[0]); });
    $('btn-crest-remove').addEventListener('click', () => { if (confirm(t('Remove the crest of {name}?', { name: currentPlace().name }))) saveCrest(null); });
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

    showPlace();
    await loadPeople();
    $('editor').hidden = false;
  } catch (e) {
    console.error(e);
    setNotice('page-msg', errorText(e));
  }
});
