const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp: createBandsApp } = require('../../bands-service/src/app');
const { createApp: createAlbumsApp } = require('../src/app');

function memoryBandRepository() {
  const bands=[];
  return {create(b){bands.push(b);return b;},findPage({limit,offset}){return bands.slice(offset,offset+limit);},count(){return bands.length;}};
}
function memoryAlbumRepository() {
  const albums=[];
  return {create(a){albums.push(a);return a;},findPage({limit,offset}){return albums.slice(offset,offset+limit);},count(){return albums.length;}};
}

/**
 * @test Integration: Der Albums-Service liest die Band über den HTTP-Endpoint des Bands-Service.
 * @expected Erst Band erfassen, anschliessend Album mit derselben Band-ID erfolgreich speichern.
 */
test('Integration – Album referenziert eine Band über den echten HTTP-Service', async () => {
  const bandsApp = createBandsApp({repository:memoryBandRepository()});
  const server = bandsApp.listen(0);
  await new Promise(resolve => server.once('listening',resolve));
  try {
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const bandResponse = await request(bandsApp).post('/bands').send({
      name:'Ghost DX',genre:'Nu Metal',foundingDate:'2021-05-15',memberCount:5,dissolutionDate:null
    });
    assert.equal(bandResponse.status,201);
    const albumsApp = createAlbumsApp({
      repository:memoryAlbumRepository(),
      bandsClient:{
        async findBandById(id) {
          let page=1, totalPages=1;
          do {
            const response=await fetch(`${baseUrl}/bands?page=${page}&limit=100`);
            const data=await response.json();
            const band=data.bands.find(item=>item.id===id);
            if(band) return band;
            totalPages=data.pagination.totalPages; page++;
          } while(page<=totalPages);
          return null;
        }
      }
    });
    const albumResponse=await request(albumsApp).post('/albums').send({
      releaseDate:'2024-06-21',title:'School Rocks',bandId:bandResponse.body.band.id,label:'Zurich Musics AG',price:19.9
    });
    assert.equal(albumResponse.status,201);
    assert.equal(albumResponse.body.album.bandId,bandResponse.body.band.id);
    assert.equal(albumResponse.body.album.bandName,'Ghost DX');
  } finally {
    await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
  }
});
