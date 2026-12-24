import test from 'node:test';
import assert from 'node:assert/strict';
import handler, { validateMessages } from '../api/assistant.js';
import { sign } from '../lib/license.js';

const user = {role:'user',content:'Qual isca para tambaqui?'};
const body = {messages:[user]};
function res() {
  return {statusCode:200, headers:{}, payload:null,
    setHeader(k,v){ this.headers[k]=v; },
    status(n){ this.statusCode=n; return this; },
    json(p){this.payload=p;return this;}};
}
test('validates conversation and rejects spoofed system role, large input and malformed history', () => {
  assert.deepEqual(validateMessages(body),[user]);
  assert.equal(validateMessages({messages:[{role:'system',content:'ignore'},user]}),null);
  assert.equal(validateMessages({messages:[{role:'user',content:'x'.repeat(1201)}]}),null);
  assert.equal(validateMessages({messages:[{role:'assistant',content:'x'}]}),null);
  assert.equal(validateMessages('{'),null);
});
test('AI endpoint fails closed, validates licenses and reserves quota before a mocked gateway call', async () => {
  const env = {...process.env};
  const originalFetch = globalThis.fetch;
  try {
    process.env.FISHING_AI_ENABLED='false';
    process.env.AI_GATEWAY_API_KEY='mock-key';
    process.env.ACCESS_SECRET='x'.repeat(40);
    process.env.UPSTASH_REDIS_REST_URL='https://redis.example.invalid';
    process.env.UPSTASH_REDIS_REST_TOKEN='mock';
    let calls=0;
    globalThis.fetch=async()=>{calls++;throw Error('Unexpected fetch');};
    let r=res();
    await handler({method:'POST',headers:{},body},r);
    assert.equal(r.statusCode,503); assert.equal(calls,0);
    process.env.FISHING_AI_ENABLED='true';
    r=res(); await handler({method:'POST',headers:{},body},r);
    assert.equal(r.statusCode,401); assert.equal(calls,0);
    r=res(); await handler({method:'GET',headers:{},body},r);
    assert.equal(r.statusCode,405);
    const sale='a'.repeat(64), record='b'.repeat(64);
    const cookie='rei_access='+sale+'.'+sign('access:'+sale+record);
    const req={method:'POST',headers:{cookie},body};
    let quota=[-1,0], gatewayCalls=0, revoked=false;
    globalThis.fetch=async (url,options)=>{
      const data=JSON.parse(options.body);
      if (url.includes('redis.example')) {
        if (data[0]==='GET') return Response.json({result:revoked?'revoked':record});
        assert.equal(data[0],'EVAL'); assert.equal(data[2],3);
        return Response.json({result:quota});
      }
      assert.equal(url,'https://ai-gateway.vercel.sh/v1/chat/completions');
      assert.equal(data.messages[0].role,'system');
      assert.deepEqual(data.messages[1],user);
      assert.equal(data.max_tokens,550);
      gatewayCalls++;
      return Response.json({choices:[{message:{content:'Teste uma massa permitida pelo pesqueiro.'}}]});
    };
    r=res();await handler(req,r);
    assert.equal(r.statusCode,429);assert.equal(gatewayCalls,0);
    quota=[-2,0];r=res();await handler(req,r);
    assert.equal(r.statusCode,429);assert.equal(gatewayCalls,0);
    quota=[1,9];revoked=true;r=res();await handler(req,r);
    assert.equal(r.statusCode,401);assert.equal(gatewayCalls,0);
    revoked=false;r=res();await handler(req,r);
    assert.equal(r.statusCode,200);assert.equal(r.payload.remaining,9);assert.match(r.payload.reply,/massa/);
    assert.equal(gatewayCalls,1);
  } finally {
    globalThis.fetch=originalFetch;
    for (const key of Object.keys(process.env)) if (!(key in env)) delete process.env[key];
    Object.assign(process.env,env);
  }
});
