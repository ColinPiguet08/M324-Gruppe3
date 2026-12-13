const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../src/app');

function makeRepository(initial = []) {
  const bands = [...initial];
  return {
    create(band) { bands.push(band); return band; },
    findPage({ limit, offset }) { return bands.slice(offset, offset + limit); },
    count() { return bands.length; }
  };
}
const validBand = { name:'Ghost DX', genre:'Nu Metal', foundingDate:'2021-05-15', memberCount:5, dissolutionDate:null };

/**
 * @test POST /bands speichert eine Band mit gültigen Angaben.
 * @expected HTTP 201, generierte eindeutige ID und NULL-Auflösungsdatum.
 */
test('POST /bands – gültige Band wird erstellt (Happy Path)', async () => {
  const app = createApp({ repository: makeRepository() });
  const response = await request(app).post('/bands').send(validBand);
  assert.equal(response.status, 201);
  assert.equal(response.body.band.name, 'Ghost DX');
  assert.ok(response.body.band.id);
  assert.equal(response.body.band.status, 'aktiv');
});

/**
 * @test POST /bands weist fehlende Pflichtangaben zurück.
 * @expected HTTP 400 mit verständlicher Fehlermeldung.
 */
test('POST /bands – fehlender Name (Sad Path)', async () => {
  const app = createApp({ repository: makeRepository() });
  const response = await request(app).post('/bands').send({ ...validBand, name:' ' });
  assert.equal(response.status, 400);
  assert.ok(response.body.errors.some(e => e.includes('Name')));
});

/**
 * @test POST /bands prüft die chronologische Reihenfolge der Daten.
 * @expected HTTP 400, wenn das Auflösungsdatum nicht nach dem Gründungsdatum liegt.
 */
test('POST /bands – Auflösungsdatum vor Gründungsdatum (Sad Path)', async () => {
  const app = createApp({ repository: makeRepository() });
  const response = await request(app).post('/bands').send({ ...validBand, dissolutionDate:'2020-01-01' });
  assert.equal(response.status, 400);
  assert.ok(response.body.errors.some(e => e.includes('nach dem Gründungsdatum')));
});

/**
 * @test GET /bands liefert Bandfelder und Status paginiert zurück.
 * @expected HTTP 200 mit vollständigen Feldern und aktivem Status.
 */
test('GET /bands – Bands werden vollständig zurückgegeben (Happy Path)', async () => {
  const band = { id:'band-1', ...validBand };
  const app = createApp({ repository: makeRepository([band]) });
  const response = await request(app).get('/bands');
  assert.equal(response.status, 200);
  assert.equal(response.body.bands[0].id, 'band-1');
  assert.equal(response.body.bands[0].status, 'aktiv');
  assert.equal(response.body.bands[0].memberCount, 5);
  assert.equal(response.body.pagination.total, 1);
});

/**
 * @test GET /bands liefert bei leerem Bestand eine Meldung.
 * @expected HTTP 200, leeres Array und verständliche Meldung.
 */
test('GET /bands – leerer Bestand (Boundary Path)', async () => {
  const app = createApp({ repository: makeRepository() });
  const response = await request(app).get('/bands');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body.bands, []);
  assert.match(response.body.message, /Keine Bands/);
});

/**
 * @test GET /bands weist ungültige Pagination-Parameter zurück.
 * @expected HTTP 400 mit einer Erklärung.
 */
test('GET /bands – ungültiger limit-Parameter (Sad Path)', async () => {
  const app = createApp({ repository: makeRepository() });
  const response = await request(app).get('/bands?limit=1000');
  assert.equal(response.status, 400);
  assert.match(response.body.error, /höchstens 100/);
});

/**
 * @test GET / liefert die HTML-Benutzeroberfläche des Bands-Service.
 * @expected HTTP 200 und HTML-Dokument.
 */
test('GET / – Benutzeroberfläche wird ausgeliefert', async () => {
  const app = createApp({ repository: makeRepository() });
  const response = await request(app).get('/');
  assert.equal(response.status, 200);
  assert.match(response.headers['content-type'], /text\/html/);
  assert.match(response.text, /Neue Band erfassen/);
});

/**
 * @test Der Bands-Service erlaubt der Alben-Oberfläche den Browserzugriff auf die Bands-API.
 * @expected CORS-Header für http://localhost:3002.
 */
test('CORS – Alben-Oberfläche darf Bands abrufen', async () => {
  const app = createApp({ repository: makeRepository() });
  const response = await request(app)
    .get('/bands')
    .set('Origin', 'http://localhost:3002');
  assert.equal(response.status, 200);
  assert.equal(response.headers['access-control-allow-origin'], 'http://localhost:3002');
});
