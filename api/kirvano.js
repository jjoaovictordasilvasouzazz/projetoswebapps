import { timingSafeEqual } from 'node:crypto';
import { redis, saleKey, buyer } from '../lib/license.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const secret = process.env.KIRVANO_WEBHOOK_SECRET;
  const token = Buffer.from(String(req.query?.token || ''));
  if (
    !secret ||
    secret.length < 32 ||
    token.length !== Buffer.byteLength(secret) ||
    !timingSafeEqual(token, Buffer.from(secret))
  )
    return res.status(403).end();
  const { event, sale_id, customer, products, total_price } = req.body || {};
  const code = String(sale_id ?? '').trim();
  if (!code || code.length > 150) return res.status(400).end();
  try {
    const key = saleKey(code);
    if (
      [
        'SALE_REFUNDED',
        'SALE_CHARGEBACK',
        'SALE_CHARGEBACK_REQUESTED',
      ].includes(event)
    ) {
      await redis('SET', key, 'revoked');
    } else if (event === 'SALE_APPROVED') {
      const product = process.env.KIRVANO_PRODUCT_ID;
      if (
        !product ||
        !Array.isArray(products) ||
        !products.some((p) => p.id === product) ||
        !/^(R\$\s*)?47([.,]00)?$/.test(String(total_price).trim()) ||
        typeof customer?.email !== 'string' ||
        !customer.email.includes('@')
      )
        return res.status(422).end();
      // Uma aprovação reenviada não pode reativar uma venda estornada.
      await redis('SET', key, buyer(customer.email), 'NX');
    }
    return res.status(200).json({ received: true });
  } catch {
    return res.status(503).end();
  }
}
