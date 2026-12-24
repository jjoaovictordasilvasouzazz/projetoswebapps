import test from 'node:test';
import assert from 'node:assert/strict';
import { mapsSearchUrl } from '../src/mapsSearch.js';
import handler from '../api/places.js';

function response() { return { statusCode:200, data:null, setHeader(){}, status(n){this.statusCode=n;return this;},json(v){this.data=v;return this;} }; }

test('generates a valid free Google Maps search by city, state and name', () => {
  const link = new URL(mapsSearchUrl('Belo Horizonte','MG'));
  assert.equal(link.hostname,'www.google.com');
  assert.equal(link.searchParams.get('api'),'1');
  assert.equal(link.searchParams.get('query'),'Pesqueiros e pesque-pague, Belo Horizonte, MG, Brasil');
  assert.equal(new URL(mapsSearchUrl('São Paulo','SP','Pesqueiro A & B')).searchParams.get('query'),'Pesqueiro A & B pesqueiro, São Paulo, SP, Brasil');
});

test('detects unavailable API without requesting Google, handles optional paid API with mocks', async () => {
  const key = process.env.GOOGLE_MAPS_API_KEY, checkout = process.env.VITE_KIRVANO_CHECKOUT_URL, oldFetch=globalThis.fetch;
  try {
    delete process.env.GOOGLE_MAPS_API_KEY;
    delete process.env.VITE_KIRVANO_CHECKOUT_URL;
    globalThis.fetch=async()=>{throw Error('Unexpected call');};
    let res=response();
    await handler({method:'GET',headers:{}},res);
    assert.equal(res.statusCode,200);assert.equal(res.data.available,false);
    res=response();
    await handler({method:'POST',headers:{},body:{city:'Belo Horizonte',state:'MG'}},res);
    assert.equal(res.statusCode,503);
    process.env.GOOGLE_MAPS_API_KEY='test-only';
    res=response();await handler({method:'GET'},res);assert.equal(res.data.available,true);
    res=response();await handler({method:'POST',body:{city:'BH',state:'XX'},headers:{}},res);assert.equal(res.statusCode,400);
    globalThis.fetch=async(url,options)=>{
      assert.equal(url,'https://places.googleapis.com/v1/places:searchText');
      const req=JSON.parse(options.body);
      assert.match(req.textQuery,/Belo Horizonte, Minas Gerais, Brasil/);
      assert.equal(req.strictTypeFiltering,undefined);
      return Response.json({places:[{id:'1',displayName:{text:'Exemplo de teste'},googleMapsUri:'https://maps.google.com/?cid=1'},{id:'1',displayName:{text:'Exemplo de teste'},googleMapsUri:'https://maps.google.com/?cid=1'}]});
    };
    res=response();await handler({method:'POST',headers:{},body:{city:'Belo Horizonte',state:'MG'}},res);
    assert.equal(res.statusCode,200);assert.equal(res.data.places.length,1);
    globalThis.fetch=async()=>Response.json({}, {status:403});
    res=response();await handler({method:'POST',headers:{},body:{city:'Belo Horizonte',state:'MG'}},res);
    assert.equal(res.statusCode,502);
  } finally {
    if(key===undefined) delete process.env.GOOGLE_MAPS_API_KEY;else process.env.GOOGLE_MAPS_API_KEY=key;
    if(checkout===undefined) delete process.env.VITE_KIRVANO_CHECKOUT_URL;else process.env.VITE_KIRVANO_CHECKOUT_URL=checkout;
    globalThis.fetch=oldFetch;
  }
});
