const form = document.querySelector('#album-form');
const select = document.querySelector('#band-select');
const message = document.querySelector('#form-message');
const list = document.querySelector('#albums-list');
const pageLabel = document.querySelector('#page-label');
const previous = document.querySelector('#previous'), next = document.querySelector('#next');
let page = 1, totalPages = 1;
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
async function loadBands() {
  try {
    const bands = [];
    let current = 1, total = 1;
    do {
      const response = await fetch(`http://localhost:3001/bands?page=${current}&limit=100`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Bands konnten nicht geladen werden.');
      bands.push(...data.bands);
      total = data.pagination.totalPages;
      current += 1;
    } while (current <= total);
    select.innerHTML = '<option value="">Bitte Band auswählen</option>' +
      bands.map(b => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.name)} (${escapeHtml(b.genre)})</option>`).join('');
    if (!bands.length) select.innerHTML = '<option value="">Zuerst eine Band erfassen</option>';
  } catch (error) {
    select.innerHTML = `<option value="">${escapeHtml(error.message)}</option>`;
  }
}
async function loadAlbums() {
  list.textContent = 'Lade Alben …';
  try {
    const response = await fetch(`/albums?page=${page}&limit=25`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Alben konnten nicht geladen werden.');
    totalPages = data.pagination.totalPages || 1;
    pageLabel.textContent = `Seite ${page} von ${totalPages} · ${data.pagination.total} Alben`;
    previous.disabled = page <= 1; next.disabled = page >= totalPages;
    if (!data.albums.length) { list.textContent = data.message || 'Keine Alben vorhanden.'; return; }
    list.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Titel</th><th>Band</th><th>Veröffentlicht</th><th>Label</th><th>Preis (CHF)</th><th>ID</th></tr></thead><tbody>${
      data.albums.map(a => `<tr><td>${escapeHtml(a.title)}</td><td>${escapeHtml(a.bandName)}</td><td>${escapeHtml(a.releaseDate)}</td><td>${escapeHtml(a.label)}</td><td>${Number(a.price).toFixed(2)}</td><td>${escapeHtml(a.id)}</td></tr>`).join('')
    }</tbody></table></div>`;
  } catch (error) { list.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`; }
}
form.addEventListener('submit', async event => {
  event.preventDefault(); message.className = '';
  const data = Object.fromEntries(new FormData(form).entries()); data.price = Number(data.price);
  try {
    const response = await fetch('/albums', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const result = await response.json();
    if (!response.ok) throw new Error((result.errors || [result.error]).filter(Boolean).join(' '));
    message.textContent = `Album "${result.album.title}" wurde gespeichert.`;
    message.className = 'success'; form.reset(); page = 1; await loadAlbums();
  } catch (error) { message.textContent = error.message; message.className = 'error'; }
});
previous.addEventListener('click', () => { if(page > 1){page--;loadAlbums();} });
next.addEventListener('click', () => { if(page < totalPages){page++;loadAlbums();} });
document.querySelector('#reload').addEventListener('click', loadAlbums);
loadBands(); loadAlbums();
