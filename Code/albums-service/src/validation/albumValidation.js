function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10) === value;
}
function validateAlbum(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return ['Request-Body muss ein JSON-Objekt sein.'];
  const errors = [];
  if (!isValidDate(input.releaseDate)) errors.push('Veröffentlichungsdatum muss ein gültiges Datum im Format YYYY-MM-DD sein.');
  if (typeof input.title !== 'string' || !input.title.trim()) errors.push('Titel ist erforderlich.');
  if (typeof input.bandId !== 'string' || !input.bandId.trim()) errors.push('Band-ID ist erforderlich.');
  if (typeof input.label !== 'string' || !input.label.trim()) errors.push('Label ist erforderlich.');
  if (typeof input.price !== 'number' || !Number.isFinite(input.price) || input.price <= 0) errors.push('Verkaufspreis muss eine positive Zahl sein.');
  return errors;
}
module.exports = { validateAlbum };
