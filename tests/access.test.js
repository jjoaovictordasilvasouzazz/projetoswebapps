import test from 'node:test';
import assert from 'node:assert/strict';
import access from '../api/access.js';
import webhook from '../api/kirvano.js';
import places from '../api/places.js';

test('Kirvano: validar produto, preço, comprador, cookie e estorno', async (t) => {
  const store = new Map();
  t.mock.method(globalThis, 'fetch', async (_, init) => {
    const [op, key, value, nx] = JSON.parse(init.body);
    if (op === 'SET' && (!nx || !store.has(key))) store.set(key, value);
    return Response.json({
      result: op === 'GET' ? (store.get(key) ?? null) : 1,
    });
  });
  const token = 'k'.repeat(32);
  Object.assign(process.env, {
    VITE_KIRVANO_CHECKOUT_URL: "https://example.org",
    KIRVANO_WEBHOOK_SECRET: token,
    ACCESS_SECRET: 'x'.repeat(32),
    KIRVANO_PRODUCT_ID: 'fish',
  });
  async function invoke(fn, body, secret = token, cookie = '') {
    const res = {
      statusCode: 200,
      status(n) {
        this.statusCode = n;
        return this;
      },
      setHeader(k, v) {
        this[k] = v;
      },
      json(data) {
        this.data = data;
      },
      end() {},
    };
    await fn(
      {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body,
        query: { token: secret },
      },
      res,
    );
    return res;
  }
  const credentials = {
    action: 'verify',
    email: 'buyer@example.org',
    code: 'ABC987',
  };
  const sale = {
    event: 'SALE_APPROVED',
    sale_id: credentials.code,
    customer: { email: credentials.email },
    products: [{ id: 'fish' }],
    total_price: 'R$ 47,00',
  };
  assert.equal((await invoke(places, {})).statusCode, 401);
  assert.equal((await invoke(webhook, sale, 'wrong')).statusCode, 403);
  assert.equal(
    (await invoke(webhook, { ...sale, total_price: '4,70' })).statusCode,
    422,
  );
  assert.equal(
    (await invoke(webhook, { ...sale, products: [] })).statusCode,
    422,
  );
  await invoke(webhook, { ...sale, event: 'SALE_REFUSED' });
  assert.equal((await invoke(access, credentials)).statusCode, 403);
  await invoke(webhook, sale);
  assert.equal(
    (await invoke(access, { ...credentials, email: 'other@example.org' }))
      .statusCode,
    403,
  );
  const cookie = (await invoke(access, credentials))['Set-Cookie'].split(
    ';',
  )[0];
  const status = async (c) =>
    (await invoke(access, { action: 'status' }, token, c)).data.access;
  assert.equal(await status(cookie), true);
  assert.equal(await status(cookie + 'a'), false);
  await invoke(webhook, { ...sale, event: 'SALE_REFUNDED' });
  await invoke(webhook, sale);
  assert.equal(await status(cookie), false);
});
