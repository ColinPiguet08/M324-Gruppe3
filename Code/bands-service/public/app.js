const form = document.querySelector('#band-form');
const message = document.querySelector('#form-message');
const list = document.querySelector('#bands-list');
const pageLabel = document.querySelector('#page-label');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
let page = 1, totalPages = 1;

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
async function loadBands() {
  list.textContent = 'Lade Bands …';
  try {
    const response = await fetch(`/bands?page=${page}&limit=25`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Bands konnten nicht geladen werden.');
    totalPages = data.pagination.totalPages || 1;
    pageLabel.textContent = `Seite ${page} von ${totalPages} · ${data.pagination.total} Bands`;
    previous.disabled = page <= 1;
    next.disabled = page >= totalPages;
    if (!data.bands.length) {
      list.textContent = data.message || 'Keine Bands vorhanden.';
      return;
    }
    list.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Name</th><th>Genre</th><th>Gegründet</th><th>Mitglieder</th><th>Aufgelöst</th><th>Status</th><th>ID</th></tr></thead><tbody>${
      data.bands.map(b => `<tr><td>${escapeHtml(b.name)}</td><td>${escapeHtml(b.genre)}</td><td>${escapeHtml(b.foundingDate)}</td><td>${b.memberCount}</td><td>${escapeHtml(b.dissolutionDate || '–')}</td><td><span class="status ${b.status === 'aktiv' ? '' : 'closed'}">${escapeHtml(b.status)}</span></td><td>${escapeHtml(b.id)}</td></tr>`).join('')
    }</tbody></table></div>`;
  } catch (error) {
    list.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`;
  }
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  message.className = '';
  const data = Object.fromEntries(new FormData(form).entries());
  data.memberCount = Number(data.memberCount);
  data.dissolutionDate = data.dissolutionDate || null;
  try {
    const response = await fetch('/bands', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const result = await response.json();
    if (!response.ok) throw new Error((result.errors || [result.error]).filter(Boolean).join(' '));
    message.textContent = `Band "${result.band.name}" wurde gespeichert.`;
    message.className = 'success';
    form.reset(); page = 1; await loadBands();
  } catch (error) {
    message.textContent = error.message; message.className = 'error';
  }
});
previous.addEventListener('click', () => { if(page > 1){page--;loadBands();} });
next.addEventListener('click', () => { if(page < totalPages){page++;loadBands();} });
document.querySelector('#reload').addEventListener('click', loadBands);
loadBands();
