/* history.html — ใครแก้อะไรเมื่อไร (เขียนโดย trigger ในฐานข้อมูล; ผู้ดูแลเห็นเฉพาะแห่งของตัวเองด้วย RLS) */
const STEP = 50;
let lastId = null;   // id ของแถวล่างสุด ใช้โหลดหน้าถัดไป
let token = 0;

const ACTIONS = {
  person_added:       'Added {name}',
  people_added:       'Added {n} people: {names}',
  person_changed:     'Changed {name}',
  person_removed:     'Removed {name}',
  diocese_added:      'Added the diocese',
  diocese_changed:    'Changed the diocese',
  diocese_deleted:    'Deleted the diocese and its list ({n})',
  crest_changed:      'Changed the crest',
  crest_removed:      'Removed the crest',
  manager_assigned:   'Made {name} a manager here',
  manager_unassigned: '{name} is no longer a manager here',
  account_approved:   'Approved the account of {name}',
  account_declined:   'Declined the account of {name}',
  admin_added:        'Made {name} an administrator',
  admin_removed:      'Removed {name} as administrator',
  password_reset:     'Reset the password of {name}'
};
const FIELDS = { roblox_username: 'Roblox username', display_name: 'Name', position: 'Position', parish: 'Parish', category: 'Group',
                 name: 'Name', country: 'Country', continent: 'Continent', kind: 'Type' };
const VALUES = { clergy: 'Clergy', laity: 'Member', diocese: 'Diocese', seminary: 'Central seminary' };

function showValue(field, v) {
  if (v === null || v === undefined || v === '') return '—';
  if (field === 'country') return countryName(v);
  if (field === 'category' || field === 'kind') return t(VALUES[v] || v);
  return field === 'position' || field === 'continent' ? t(v) : v;
}

function detailLines({ action, details: d }) {
  if (action === 'person_changed' || action === 'diocese_changed') {
    return Object.entries(d).map(([f, [from, to]]) => `${t(FIELDS[f] || f)}: ${showValue(f, from)} → ${showValue(f, to)}`);
  }
  if (action === 'person_added' || action === 'person_removed') {
    return [[d.position && t(d.position), d.display_name, d.parish].filter(Boolean).join(' · ')].filter(Boolean);
  }
  return [];
}

function rowHtml(h) {
  const names = h.details.names || [];
  const text = t(ACTIONS[h.action] || h.action, { name: h.subject, n: h.details.count,
    names: names.join(', ') + (h.details.count > names.length ? '…' : '') });
  const when = new Date(h.created_at).toLocaleString(LANG === 'en' ? 'en-GB' : LANG, { dateStyle: 'medium', timeStyle: 'short' });
  return `<tr><td class="when">${esc(when)}</td><td><strong>${esc(h.actor_name)}</strong></td><td>${esc(h.diocese_name || '—')}</td>
    <td>${esc(text)}${detailLines(h).map(l => `<div class="detail">${esc(l)}</div>`).join('')}</td></tr>`;
}

async function load(more = false) {
  const mine = ++token;
  $('btn-more').disabled = true;
  let q = sb.from('history').select('*').order('id', { ascending: false }).limit(STEP);
  if ($('h-diocese').value) q = q.eq('diocese_id', Number($('h-diocese').value));
  if (more) q = q.lt('id', lastId);
  const rows = await run(q);
  if (mine !== token) return;
  const html = rows.map(rowHtml).join('');
  if (more) $('history-tbody').insertAdjacentHTML('beforeend', html);
  else $('history-tbody').innerHTML = html || emptyRow(4, t('Nothing has been changed yet.'));
  if (rows.length) lastId = rows[rows.length - 1].id;
  $('btn-more').hidden = rows.length < STEP;
  $('btn-more').disabled = false;
}

const guarded = fn => fn().catch(e => { console.error(e); $('btn-more').disabled = false; setNotice('page-msg', errorText(e)); });

document.addEventListener('DOMContentLoaded', () => guarded(async () => {
  const me = await requireAuth();
  if (!me) return;
  const places = await fetchMyPlaces(me);
  $('h-diocese').innerHTML = `<option value="">${esc(t('All'))}</option>` + places.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
  $('h-diocese').addEventListener('change', () => guarded(() => load()));
  $('btn-more').addEventListener('click', () => guarded(() => load(true)));
  await load();
}));
