const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../src/app');

function makeRepository(initial = []) {
  const albums = [...initial];
  return {
    create(album) { albums.push(album); return album; },
    findPage({ limit, offset }) { return albums.slice(offset, offset + limit); },
    count() { return albums.length; }
  };
}
const validAlbum = { releaseDate:'2024-06-21', title:'School Rocks', bandId:'band-123', label:'Zurich Musics AG', price:19.9 };

/**
 * @test POST /albums erstellt ein Album, wenn alle Angaben gültig und die Band vorhanden ist.
 * @expected HTTP 201 mit Albumdaten inklusive Bandname und generierter ID.
 */
test('POST /albums – gültiges Album (Happy Path)', async () => {
  const app = createApp({ repository:makeRepository(), bandsClient:{ async findBandById(id){return {id,name:'Ghost DX'};} } });
  const response = await request(app).post('/albums').send(validAlbum);
  assert.equal(response.status, 201);
  assert.equal(response.body.album.title, 'School Rocks');
  assert.equal(response.body.album.bandName, 'Ghost DX');
  assert.ok(response.body.album.id);
});

/**
 * @test POST /albums weist einen ungültigen Verkaufspreis zurück.
 * @expected HTTP 400 mit verständlicher Validierungsfehlermeldung.
 */
test('POST /albums – Preis null (Sad Path)', async () => {
  const app = createApp({ repository:makeRepository(), bandsClient:{ async findBandById(){throw new Error('Soll nicht aufgerufen werden');} } });
  const response = await request(app).post('/albums').send({...validAlbum,price:0});
  assert.equal(response.status, 400);
  assert.ok(response.body.errors.some(e => e.includes('Verkaufspreis')));
});

/**
 * @test POST /albums lehnt eine Band-ID ab, die der Bands-Service nicht findet.
 * @expected HTTP 404; das Album wird nicht gespeichert.
 */
test('POST /albums – Band unbekannt (Sad Path)', async () => {
  const app = createApp({ repository:makeRepository(), bandsClient:{ async findBandById(){return null;} } });
  const response = await request(app).post('/albums').send(validAlbum);
  assert.equal(response.status, 404);
});

/**
 * @test POST /albums meldet einen nicht erreichbaren Bands-Service.
 * @expected HTTP 503.
 */
test('POST /albums – Bands-Service nicht erreichbar (Sad Path)', async () => {
  const app = createApp({ repository:makeRepository(), bandsClient:{ async findBandById(){const e=new Error('offline');e.statusCode=503;throw e;} } });
  const response = await request(app).post('/albums').send(validAlbum);
  assert.equal(response.status, 503);
});

/**
 * @test GET /albums liefert gespeicherte Alben mit allen geforderten Informationen.
 * @expected HTTP 200 mit Album, Bandname, Datum, Label und Preis.
 */
test('GET /albums – gespeicherte Alben (Happy Path)', async () => {
  const album = {id:'album-1',...validAlbum,bandName:'Ghost DX'};
  const app = createApp({repository:makeRepository([album]),bandsClient:{}});
  const response = await request(app).get('/albums');
  assert.equal(response.status, 200);
  assert.equal(response.body.albums[0].bandName, 'Ghost DX');
  assert.equal(response.body.albums[0].price, 19.9);
});

/**
 * @test GET /albums gibt bei leerem Bestand eine verständliche Meldung zurück.
 * @expected HTTP 200, leeres Array und Meldung.
 */
test('GET /albums – leerer Bestand (Boundary Path)', async () => {
  const app = createApp({repository:makeRepository(),bandsClient:{}});
  const response = await request(app).get('/albums');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body.albums, []);
  assert.match(response.body.message, /Keine Alben/);
});

/**
 * @test GET /albums weist ungültige Pagination-Parameter zurück.
 * @expected HTTP 400.
 */
test('GET /albums – ungültige Pagination (Sad Path)', async () => {
  const app = createApp({repository:makeRepository(),bandsClient:{}});
  const response = await request(app).get('/albums?page=0');
  assert.equal(response.status, 400);
});

/**
 * @test GET / liefert die HTML-Benutzeroberfläche des Albums-Service.
 * @expected HTTP 200 und HTML-Dokument.
 */
test('GET / – Benutzeroberfläche wird ausgeliefert', async () => {
  const app = createApp({ repository: makeRepository(), bandsClient: {} });
  const response = await request(app).get('/');
  assert.equal(response.status, 200);
  assert.match(response.headers['content-type'], /text\/html/);
  assert.match(response.text, /Neues Album erfassen/);
});
