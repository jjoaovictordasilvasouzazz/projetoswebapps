import { createHmac, timingSafeEqual } from 'node:crypto';

export function sign(value) {
  const secret = process.env.ACCESS_SECRET;
  if (!secret || secret.length < 32) throw Error('Missing secret');
  return createHmac('sha256', secret).update(value).digest('hex');
}

export async function redis(...args) {
  const response = await fetch(process.env.UPSTASH_REDIS_REST_URL, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + process.env.UPSTASH_REDIS_REST_TOKEN,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  const data = await response.json();
  if (!response.ok || data.error) throw Error('Redis unavailable');
  return data.result;
}

export function saleKey(code) {
  return 'rei:sale:' + sign('sale:' + code.trim().toLowerCase());
}
export function buyer(email) {
  return sign('email:' + email.trim().toLowerCase());
}
export async function authorized(req) {
  const token = req.headers.cookie?.match(
    /(?:^|;\s*)rei_access=([a-f0-9]{64})\.([a-f0-9]{64})(?:;|$)/,
  );
  if (!token) return false;
  const record = await redis('GET', 'rei:sale:' + token[1]);
  if (!record || record === 'revoked') return false;
  return timingSafeEqual(
    Buffer.from(token[2]),
    Buffer.from(sign('access:' + token[1] + record)),
  );
}
