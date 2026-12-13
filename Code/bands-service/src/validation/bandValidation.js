function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateBand(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return ['Request-Body muss ein JSON-Objekt sein.'];
  const errors = [];
  if (typeof input.name !== 'string' || !input.name.trim()) errors.push('Name ist erforderlich.');
  if (typeof input.genre !== 'string' || !input.genre.trim()) errors.push('Genre ist erforderlich.');
  if (!isValidDate(input.foundingDate)) errors.push('Gründungsdatum muss ein gültiges Datum im Format YYYY-MM-DD sein.');
  if (!Number.isInteger(input.memberCount) || input.memberCount <= 0) errors.push('Bandmitglieder muss eine positive ganze Zahl sein.');
  if (input.dissolutionDate !== undefined && input.dissolutionDate !== null && input.dissolutionDate !== '') {
    if (!isValidDate(input.dissolutionDate)) errors.push('Auflösungsdatum muss leer/null oder ein gültiges Datum im Format YYYY-MM-DD sein.');
    else if (isValidDate(input.foundingDate) && input.dissolutionDate <= input.foundingDate) errors.push('Auflösungsdatum muss nach dem Gründungsdatum liegen.');
  }
  return errors;
}
module.exports = { validateBand, isValidDate };
