/* diocese.html?id=1 — รายชื่อพระสงฆ์ของสังฆมณฑลหนึ่ง (สาธารณะ) */
document.addEventListener('DOMContentLoaded', async () => {
  $('btn-print').addEventListener('click', () => window.print());
  try {
    requireConfig();
    const id = Number(new URLSearchParams(window.location.search).get('id'));
    const d = Number.isSafeInteger(id) && await run(sb.from('dioceses_public').select('*').eq('id', id).maybeSingle());
    if (!d) return setNotice('msg', t('That diocese was not found. Choose one from the list of dioceses.'));

    const people = (await fetchAll(() =>
      sb.from('people').select('*').eq('diocese_id', id).eq('category', 'clergy').order('id'))).sort(byRank);
    document.title = `${d.name} · Diocesan Registry`;
    $('d-name').textContent = d.name;
    if (d.crest_url) $('d-crest').innerHTML = crestHtml(d, t('Crest')).replace(' loading="lazy"', '');
    $('parish-head').textContent = t(parishLabel(d));
    $('d-place').textContent = `${countryName(d.country)}, ${t(d.continent)}`;
    $('d-laity').textContent = t('Clergy: {c} · Members: {m}', { c: d.clergy_count, m: d.laity_count })
      + ' — ' + t('Members’ names are visible only to managers.');
    $('people-tbody').innerHTML = people.map(p => `
      <tr><td>${esc(t(p.position))}</td><td>${esc(p.display_name || '—')}</td>
          <td>${esc(p.roblox_username)}</td><td>${esc(p.parish || '—')}</td></tr>`).join('')
      || emptyRow(4, t('No clergy have been added yet.'));
    $('content').hidden = false;
  } catch (e) {
    console.error(e);
    setNotice('msg', errorText(e));
  }
});
