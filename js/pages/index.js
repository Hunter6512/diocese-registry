/* index.html — รายชื่อสังฆมณฑลทั้งหมด (สาธารณะ) */
let dioceses = [];

function render() {
  const q = $('q').value.trim().toLowerCase();
  const continent = $('f-continent').value;
  const shown = dioceses.filter(d =>
    (!continent || d.continent === continent) && `${d.name} ${d.country}`.toLowerCase().includes(q));
  const groups = [['Central seminary', d => d.kind === 'seminary'],
    ...CONTINENTS.map(c => [c, d => d.kind !== 'seminary' && d.continent === c])];
  $('list').innerHTML = groups.map(([title, belongs]) => {
    const rows = shown.filter(belongs);
    if (!rows.length) return '';
    return `<section class="continent"><h2>${esc(title)}</h2><ul class="dioceses">${rows.map(d => `
      <li><a href="diocese.html?id=${d.id}"><strong>${esc(d.name)}</strong><span class="country">${esc(d.country)}</span>
        <span>${d.clergy_count} clergy</span><span>${d.laity_count} members</span></a></li>`).join('')}</ul></section>`;
  }).join('') || `<p class="muted">${dioceses.length ? 'No diocese matches your search.' : 'No dioceses have been added yet.'}</p>`;
}

document.addEventListener('DOMContentLoaded', async () => {
  $('f-continent').insertAdjacentHTML('beforeend', CONTINENTS.map(c => `<option>${c}</option>`).join(''));
  try {
    requireConfig();
    dioceses = await fetchDioceses();
    const sum = k => dioceses.reduce((n, d) => n + d[k], 0);
    $('totals').textContent = `${dioceses.filter(d => d.kind === 'diocese').length} dioceses, ${sum('clergy_count')} clergy and ${sum('laity_count')} members.`;
    render();
    $('q').addEventListener('input', render);
    $('f-continent').addEventListener('change', render);
  } catch (e) {
    console.error(e);
    $('list').innerHTML = '';
    setNotice('msg', errorText(e));
  }
});
