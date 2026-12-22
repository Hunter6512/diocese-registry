/* index.html — รายชื่อสังฆมณฑลทั้งหมด (สาธารณะ) */
let dioceses = [];

function render() {
  const q = $('q').value.trim().toLowerCase();
  const continent = $('f-continent').value;
  const shown = dioceses.filter(d =>
    (!continent || d.continent === continent) && `${d.name} ${d.country} ${countryName(d.country)}`.toLowerCase().includes(q));
  const groups = [['Central seminary', d => d.kind === 'seminary'],
    ...CONTINENTS.map(c => [c, d => d.kind !== 'seminary' && d.continent === c])];
  $('list').innerHTML = groups.map(([title, belongs]) => {
    const rows = shown.filter(belongs);
    if (!rows.length) return '';
    return `<section class="continent"><h2>${esc(t(title))}</h2><ul class="dioceses">${rows.map(d => `
      <li><a href="diocese.html?id=${d.id}">${crestHtml(d)}<strong>${esc(d.name)}</strong><span class="country">${esc(countryName(d.country))}</span>
        <span>${esc(t('Clergy'))}: ${d.clergy_count}</span><span>${esc(t('Members'))}: ${d.laity_count}</span></a></li>`).join('')}</ul></section>`;
  }).join('') || `<p class="muted">${esc(t(dioceses.length ? 'No diocese matches your search.' : 'No dioceses have been added yet.'))}</p>`;
}

document.addEventListener('DOMContentLoaded', async () => {
  $('f-continent').insertAdjacentHTML('beforeend', CONTINENTS.map(c => `<option value="${c}">${esc(t(c))}</option>`).join(''));
  try {
    requireConfig();
    dioceses = await fetchDioceses();
    const sum = k => dioceses.reduce((n, d) => n + d[k], 0);
    $('totals').textContent = t('Dioceses: {d} · Clergy: {c} · Members: {m}',
      { d: dioceses.filter(d => d.kind === 'diocese').length, c: sum('clergy_count'), m: sum('laity_count') });
    render();
    $('q').addEventListener('input', render);
    $('f-continent').addEventListener('change', render);
  } catch (e) {
    console.error(e);
    $('list').innerHTML = '';
    setNotice('msg', errorText(e));
  }
});
