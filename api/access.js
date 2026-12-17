import { sign, authorized, redis, saleKey, buyer } from '../lib/license.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const { action, code, email } = req.body || {};
  try {
    if (action === 'status') return res.json({ access: await authorized(req) });
    if (
      action !== 'verify' ||
      typeof code !== 'string' ||
      !code.trim() ||
      code.length > 150 ||
      typeof email !== 'string' ||
      !email.includes('@') ||
      email.length > 254
    )
      return res
        .status(400)
        .json({ error: 'Confira o e-mail e o código de venda.' });
    if (!req.headers['content-type']?.startsWith('application/json'))
      return res.status(415).json({ error: 'Formato inválido.' });
    const key = saleKey(code);
    const hash = buyer(email);
    const limit = 'rei:attempts:' + hash + ':' + Math.floor(Date.now() / 60000);
    const count = await redis('INCR', limit);
    if (count === 1) await redis('EXPIRE', limit, 120);
    if (count > 10)
      return res
        .status(429)
        .json({ error: 'Aguarde um minuto antes de tentar novamente.' });
    if ((await redis('GET', key)) !== hash)
      return res
        .status(403)
        .json({
          error:
            'Compra ainda não confirmada. Confira os dados da Kirvano e tente novamente em instantes.',
        });
    const id = key.split(':').pop();
    res.setHeader(
      'Set-Cookie',
      'rei_access=' +
        id +
        '.' +
        sign('access:' + id + hash) +
        '; Max-Age=31536000; Path=/; HttpOnly; Secure; SameSite=Lax',
    );
    return res.json({ access: true });
  } catch {
    return res
      .status(503)
      .json({
        error:
          'Não foi possível verificar sua compra agora. Tente novamente mais tarde.',
      });
  }
}
