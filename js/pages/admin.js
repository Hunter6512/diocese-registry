/* admin.html — จัดการสังฆมณฑลและผู้ดูแล (ทุกคำสั่งตรวจสิทธิ์ซ้ำด้วย RLS) */
let dioceses = [], profiles = [], links = [];
let editingId = null;
let myId = null;

const STATUS = { pending: ['Pending', 'pending'], approved: ['Approved', 'approved'], rejected: ['Declined', 'rejected'] };

function toDiocese(name, country, continent) {
  const match = CONTINENTS.find(c => c === canonical(CONTINENTS, continent));
  if (!name || !country) throw new Error(t('the name or country is missing'));
  if (!match) throw new Error(t('the continent must be one of: {list}', { list: CONTINENTS.map(c => t(c)).join(', ') }));
  return { name, country: canonicalCountry(country), continent: match };
}

function renderDioceses() {
  const q = $('q').value.trim().toLowerCase();
  const nameOf = new Map(profiles.map(p => [p.id, p.username]));
  $('diocese-tbody').innerHTML = dioceses.filter(d => `${d.name} ${d.country} ${countryName(d.country)}`.toLowerCase().includes(q)).map(d => `
    <tr><td><a href="manage.html?id=${d.id}">${esc(d.name)}</a></td><td>${esc(countryName(d.country))}</td>
        <td>${d.clergy_count}</td><td>${d.laity_count}</td>
        <td>${esc(links.filter(l => l.diocese_id === d.id).map(l => nameOf.get(l.user_id)).join(', ') || '—')}</td>
        <td><div class="actions">
          <button class="btn btn--ghost btn--sm" type="button" data-action="edit-diocese" data-id="${d.id}" aria-label="${esc(t('Edit {name}', { name: d.name }))}">${esc(t('Edit'))}</button>
          <button class="btn btn--danger btn--sm" type="button" data-action="delete-diocese" data-id="${d.id}" aria-label="${esc(t('Delete') + ' ' + d.name)}">${esc(t('Delete'))}</button>
        </div></td></tr>`).join('') || emptyRow(6, t(dioceses.length ? 'No diocese matches your search.' : 'No dioceses yet. Add the first one with the form.'));
}

function renderManagers() {
  const pending = profiles.filter(p => p.status === 'pending').length;
  $('pending-count').textContent = pending;
  $('pending-count').hidden = !pending;
  $('manager-tbody').innerHTML = profiles.map(p => {
    const mine = new Set(links.filter(l => l.user_id === p.id).map(l => l.diocese_id));
    const [label, cls] = STATUS[p.status];
    const looksAfter = p.role === 'admin' ? esc(t('All dioceses (administrator)')) : `
      <div class="assigned">${dioceses.filter(d => mine.has(d.id)).map(d => `<span class="tag">${esc(d.name)}<button type="button"
        data-action="unassign" data-id="${d.id}" data-user="${p.id}" aria-label="${esc(t('Remove {diocese} from {user}', { diocese: d.name, user: p.username }))}">×</button></span>`).join('')}</div>
      <select class="input input--sm" data-assign="${p.id}" aria-label="${esc(t('Add a diocese for {user}', { user: p.username }))}">
        <option value="">${esc(t('Add a diocese…'))}</option>${dioceses.filter(d => !mine.has(d.id)).map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select>`;
    const button = (status, text, style) => p.status === status || p.role === 'admin' ? '' :
      `<button class="btn ${style} btn--sm" type="button" data-action="${status}" data-user="${p.id}">${esc(t(text))}</button>`;
    // ถอดตัวเองไม่ได้ จะได้เหลือแอดมินอย่างน้อย 1 คนเสมอ
    const adminButton = p.id === myId ? `<span class="muted">${esc(t('This is you'))}</span>`
      : p.role === 'admin' ? `<button class="btn btn--danger btn--sm" type="button" data-action="demote" data-user="${p.id}">${esc(t('Remove as administrator'))}</button>`
      : p.status === 'approved' ? `<button class="btn btn--ghost btn--sm" type="button" data-action="promote" data-user="${p.id}">${esc(t('Make administrator'))}</button>` : '';
    return `<tr><td><strong>${esc(p.username)}</strong></td><td>${esc(p.discord || '—')}</td><td>${esc(p.requested_diocese || '—')}</td>
      <td><span class="status status--${cls}">${esc(t(label))}</span></td><td>${looksAfter}</td>
      <td><div class="actions">${button('approved', 'Approve', 'btn--approve')}${button('rejected', p.status === 'approved' ? 'Remove access' : 'Decline', 'btn--danger')}${adminButton}${p.role !== 'admin' && p.status === 'approved'
        ? `<button class="btn btn--ghost btn--sm" type="button" data-action="reset" data-user="${p.id}">${esc(t('Reset password'))}</button>` : ''}</div></td></tr>`;
  }).join('');
}

async function load() {
  [dioceses, profiles, links] = await Promise.all([
    fetchDioceses(),
    fetchAll(() => sb.from('profiles').select('*').order('created_at').order('id')),
    fetchAll(() => sb.from('diocese_managers').select('*').order('user_id').order('diocese_id'))
  ]);
  const order = { pending: 0, approved: 1, rejected: 2 };
  profiles.sort((a, b) => order[a.status] - order[b.status]);
  renderDioceses();
  renderManagers();
}

/** ทำงาน โหลดใหม่ แล้วแจ้งผลใน msgId */
async function act(msgId, fn, okText) {
  setNotice(msgId, '');
  try {
    const text = await fn();
    await load();
    setNotice(msgId, text || okText || '', 'success');
  } catch (e) {
    console.error(e);
    setNotice(msgId, errorText(e));
  }
}

/** แก้ profile — RLS ที่ไม่อนุญาตจะไม่ error แต่แก้ 0 แถว จึงต้องเช็กเอง */
async function updateProfile(id, values) {
  const rows = await run(sb.from('profiles').update(values).eq('id', id).select('id'));
  if (!rows.length) throw new Error(t('You do not have permission to do this.'));
  return '';
}

function setEditing(d) {
  editingId = d ? d.id : null;
  $('d-name').value = d ? d.name : '';
  $('d-country').value = d ? countryName(d.country) : '';
  if (d) $('d-continent').value = d.continent;
  $('d-kind').value = d ? d.kind : 'diocese';
  $('form-title').textContent = t(d ? 'Edit diocese' : 'Add a diocese');
  $('btn-save').textContent = t(d ? 'Save changes' : 'Add diocese');
  $('btn-cancel').hidden = !d;
  if (d) $('d-name').focus();
}

async function submitting(e, msgId, fn) {
  e.preventDefault();
  const btn = e.target.querySelector('[type="submit"]');
  btn.disabled = true;
  await act(msgId, fn);
  btn.disabled = false;
}

const saveDiocese = e => submitting(e, 'form-msg', async () => {
  const row = toDiocese($('d-name').value.trim(), $('d-country').value.trim(), $('d-continent').value);
  row.kind = $('d-kind').value;
  if (editingId) await run(sb.from('dioceses').update(row).eq('id', editingId));
  else await run(sb.from('dioceses').insert(row));
  const text = t(editingId ? 'Saved: {name}' : 'Added: {name}', { name: row.name });
  setEditing(null);
  return text;
});

const saveBulk = e => submitting(e, 'bulk-msg', async () => {
  const rows = new Map(), problems = [];
  const lines = parseLines($('b-text').value);
  for (const { line, cells } of lines) {
    try { rows.set((cells[0] || '').toLowerCase(), toDiocese(...cells)); }
    catch (err) { problems.push({ line, reason: err.message }); }
  }
  if (!lines.length) throw new Error(t('Paste at least one line.'));
  throwLineProblems(problems);
  const added = await insertNew('dioceses', [...rows.values()], 'name_key');
  $('b-text').value = '';
  return bulkResult(added, lines.length);
});

function showTemporaryPassword(user, password) {
  $('temp').hidden = !password;
  $('temp-text').textContent = password ? t('Temporary password for {user}:', { user }) : '';
  $('temp-password').textContent = password || '';
}

async function resetPassword(p) {
  showTemporaryPassword();
  setNotice('page-msg', '');
  try {
    showTemporaryPassword(p.username, await run(sb.rpc('reset_password', { p_user: p.id })));
    $('temp').scrollIntoView({ block: 'center' });
  } catch (e) {
    console.error(e);
    setNotice('page-msg', errorText(e));
  }
}

function onAction(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const { action, user } = btn.dataset;
  const d = dioceses.find(x => x.id === Number(btn.dataset.id));
  const p = profiles.find(x => x.id === user);
  if (action === 'edit-diocese') return setEditing(d);
  if (action === 'delete-diocese') {
    const n = d.clergy_count + d.laity_count;
    if (!confirm(t('Delete {name} and everyone on its list ({n})? This cannot be undone.', { name: d.name, n }))) return;
    if (editingId === d.id) setEditing(null);
    return act('page-msg', () => run(sb.from('dioceses').delete().eq('id', d.id)).then(() => ''), t('Deleted: {name}', { name: d.name }));
  }
  if (action === 'unassign') {
    return act('page-msg', () => run(sb.from('diocese_managers').delete().eq('user_id', user).eq('diocese_id', d.id)).then(() => ''),
      t('{user} no longer looks after {diocese}.', { user: p.username, diocese: d.name }));
  }
  if (action === 'reset') {
    if (!confirm(t('Reset the password of {user}? Their current password will stop working and they will be logged out.', { user: p.username }))) return;
    return resetPassword(p);
  }
  if (action === 'promote') {
    if (!confirm(t('Make {user} an administrator? They will be able to change every diocese, every list and other administrators.', { user: p.username }))) return;
    return act('page-msg', () => updateProfile(user, { role: 'admin' }), t('{user} is now an administrator.', { user: p.username }));
  }
  if (action === 'demote') {
    if (!confirm(t('Remove {user} as administrator? They will stay an approved manager.', { user: p.username }))) return;
    return act('page-msg', () => updateProfile(user, { role: 'manager' }), t('{user} is no longer an administrator.', { user: p.username }));
  }
  if (action === 'rejected' && !confirm(t(p.status === 'approved' ? 'Remove access for {user}?' : 'Decline {user}?', { user: p.username }))) return;
  act('page-msg', () => updateProfile(user, { status: action }),
    t(action === 'approved' ? 'Approved: {user}' : 'Declined: {user}', { user: p.username }));
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const me = await requireAuth({ admin: true });
    if (!me) return;
    myId = me.id;
    $('d-continent').innerHTML = CONTINENTS.map(c => `<option value="${c}">${esc(t(c))}</option>`).join('');
    document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('.tabs button').forEach(x => {
        x.setAttribute('aria-selected', String(x === b));
        $(x.getAttribute('aria-controls')).hidden = x !== b;
      });
    }));
    $('btn-hide').addEventListener('click', () => showTemporaryPassword());
    $('btn-copy').addEventListener('click', () => navigator.clipboard.writeText($('temp-password').textContent)
      .then(() => setNotice('page-msg', t('Copied.'), 'success'), e => { console.error(e); setNotice('page-msg', t('It could not be copied. Select the password and copy it yourself.')); }));
    $('q').addEventListener('input', renderDioceses);
    $('diocese-form').addEventListener('submit', saveDiocese);
    $('bulk-form').addEventListener('submit', saveBulk);
    $('btn-cancel').addEventListener('click', () => setEditing(null));
    $('diocese-tbody').addEventListener('click', onAction);
    $('manager-tbody').addEventListener('click', onAction);
    $('manager-tbody').addEventListener('change', e => {
      const user = e.target.dataset.assign;
      if (!user || !e.target.value) return;
      const id = Number(e.target.value);
      act('page-msg', () => run(sb.from('diocese_managers').insert({ user_id: user, diocese_id: id })).then(() => ''),
        t('{user} now looks after {diocese}.',
          { user: profiles.find(p => p.id === user).username, diocese: dioceses.find(d => d.id === id).name }));
    });
    await load();
  } catch (e) {
    console.error(e);
    setNotice('page-msg', errorText(e));
  }
});
