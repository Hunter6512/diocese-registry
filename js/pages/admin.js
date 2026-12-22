/* admin.html — จัดการสังฆมณฑลและผู้ดูแล (ทุกคำสั่งตรวจสิทธิ์ซ้ำด้วย RLS) */
let dioceses = [], profiles = [], links = [];
let editingId = null;

const STATUS = { pending: ['Pending', 'pending'], approved: ['Approved', 'approved'], rejected: ['Declined', 'rejected'] };

function toDiocese(name, country, continent) {
  const match = CONTINENTS.find(c => c.toLowerCase() === (continent || '').toLowerCase());
  if (!name || !country) throw new Error('the name or country is missing');
  if (!match) throw new Error(`the continent must be one of ${CONTINENTS.join(', ')}`);
  return { name, country, continent: match };
}

function renderDioceses() {
  const q = $('q').value.trim().toLowerCase();
  const nameOf = new Map(profiles.map(p => [p.id, p.username]));
  $('diocese-tbody').innerHTML = dioceses.filter(d => `${d.name} ${d.country} ${d.continent}`.toLowerCase().includes(q)).map(d => `
    <tr><td><a href="manage.html?id=${d.id}">${esc(d.name)}</a></td><td>${esc(d.country)}</td>
        <td>${d.clergy_count}</td><td>${d.laity_count}</td>
        <td>${esc(links.filter(l => l.diocese_id === d.id).map(l => nameOf.get(l.user_id)).join(', ') || '—')}</td>
        <td><div class="actions">
          <button class="btn btn--ghost btn--sm" type="button" data-action="edit-diocese" data-id="${d.id}" aria-label="Edit ${esc(d.name)}">Edit</button>
          <button class="btn btn--danger btn--sm" type="button" data-action="delete-diocese" data-id="${d.id}" aria-label="Delete ${esc(d.name)}">Delete</button>
        </div></td></tr>`).join('') || emptyRow(6, dioceses.length ? 'No diocese matches your search.' : 'No dioceses yet. Add the first one with the form.');
}

function renderManagers() {
  const pending = profiles.filter(p => p.status === 'pending').length;
  $('pending-count').textContent = pending;
  $('pending-count').hidden = !pending;
  $('manager-tbody').innerHTML = profiles.map(p => {
    const mine = new Set(links.filter(l => l.user_id === p.id).map(l => l.diocese_id));
    const [label, cls] = STATUS[p.status];
    const looksAfter = p.role === 'admin' ? 'All dioceses (administrator)' : `
      <div class="assigned">${dioceses.filter(d => mine.has(d.id)).map(d => `<span class="tag">${esc(d.name)}<button type="button"
        data-action="unassign" data-id="${d.id}" data-user="${p.id}" aria-label="Remove ${esc(d.name)} from ${esc(p.username)}">×</button></span>`).join('')}</div>
      <select class="input input--sm" data-assign="${p.id}" aria-label="Add a diocese for ${esc(p.username)}">
        <option value="">Add a diocese…</option>${dioceses.filter(d => !mine.has(d.id)).map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select>`;
    const button = (status, text, style) => p.status === status || p.role === 'admin' ? '' :
      `<button class="btn ${style} btn--sm" type="button" data-action="${status}" data-user="${p.id}">${text}</button>`;
    return `<tr><td><strong>${esc(p.username)}</strong></td><td>${esc(p.discord || '—')}</td><td>${esc(p.requested_diocese || '—')}</td>
      <td><span class="status status--${cls}">${label}</span></td><td>${looksAfter}</td>
      <td><div class="actions">${button('approved', 'Approve', 'btn--approve')}${button('rejected', p.status === 'approved' ? 'Remove access' : 'Decline', 'btn--danger')}</div></td></tr>`;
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

function setEditing(d) {
  editingId = d ? d.id : null;
  $('d-name').value = d ? d.name : '';
  $('d-country').value = d ? d.country : '';
  if (d) $('d-continent').value = d.continent;
  $('d-kind').value = d ? d.kind : 'diocese';
  $('form-title').textContent = d ? 'Edit diocese' : 'Add a diocese';
  $('btn-save').textContent = d ? 'Save changes' : 'Add diocese';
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
  const text = `${row.name} was ${editingId ? 'saved' : 'added'}.`;
  setEditing(null);
  return text;
});

const saveBulk = e => submitting(e, 'bulk-msg', async () => {
  const rows = new Map(), problems = [];
  const lines = parseLines($('b-text').value);
  for (const { line, cells } of lines) {
    try { rows.set((cells[0] || '').toLowerCase(), toDiocese(...cells)); }
    catch (err) { problems.push(`Line ${line}: ${err.message}.`); }
  }
  if (!lines.length) throw new Error('Paste at least one line.');
  if (problems.length) throw new Error(`Nothing was added. Fix these lines first:\n${problems.slice(0, 10).join('\n')}`
    + (problems.length > 10 ? `\n…and ${problems.length - 10} more.` : ''));
  const added = await insertNew('dioceses', [...rows.values()], 'name_key');
  $('b-text').value = '';
  const skipped = lines.length - added;
  return `Added ${added}.` + (skipped ? ` Skipped ${skipped} already on the list or repeated.` : '');
});

function onAction(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const { action, user } = btn.dataset;
  const d = dioceses.find(x => x.id === Number(btn.dataset.id));
  const p = profiles.find(x => x.id === user);
  if (action === 'edit-diocese') return setEditing(d);
  if (action === 'delete-diocese') {
    const n = d.clergy_count + d.laity_count;
    if (!confirm(`Delete ${d.name}${n ? ` and the ${n} people on its list` : ''}? This cannot be undone.`)) return;
    if (editingId === d.id) setEditing(null);
    return act('page-msg', () => run(sb.from('dioceses').delete().eq('id', d.id)).then(() => ''), `${d.name} was deleted.`);
  }
  if (action === 'unassign') {
    return act('page-msg', () => run(sb.from('diocese_managers').delete().eq('user_id', user).eq('diocese_id', d.id)).then(() => ''),
      `${p.username} no longer looks after ${d.name}.`);
  }
  if (action === 'rejected' && !confirm(`${p.status === 'approved' ? 'Remove access for' : 'Decline'} ${p.username}?`)) return;
  act('page-msg', () => run(sb.from('profiles').update({ status: action }).eq('id', user)).then(() => ''),
    `${p.username} was ${action === 'approved' ? 'approved' : 'declined'}.`);
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const me = await requireAuth({ admin: true });
    if (!me) return;
    $('d-continent').innerHTML = CONTINENTS.map(c => `<option>${c}</option>`).join('');
    document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('.tabs button').forEach(x => {
        x.setAttribute('aria-selected', String(x === b));
        $(x.getAttribute('aria-controls')).hidden = x !== b;
      });
    }));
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
        `${profiles.find(p => p.id === user).username} now looks after ${dioceses.find(d => d.id === id).name}.`);
    });
    await load();
  } catch (e) {
    console.error(e);
    setNotice('page-msg', errorText(e));
  }
});
