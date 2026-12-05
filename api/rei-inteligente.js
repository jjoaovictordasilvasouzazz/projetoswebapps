const requestsByClient = new Map();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 6;

function isRateLimited(clientIp) {
  const now = Date.now();
  const current = requestsByClient.get(clientIp);
  if (!current || now - current.startedAt >= WINDOW_MS) {
    requestsByClient.set(clientIp, { startedAt: now, count: 1 });
    for (const [ip, entry] of requestsByClient) {
      if (now - entry.startedAt >= WINDOW_MS) requestsByClient.delete(ip);
    }
    return false;
  }
  if (current.count >= MAX_REQUESTS_PER_WINDOW) return true;
  current.count += 1;
  return false;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (!question) {
    return res.status(400).json({ error: 'Escreva sua dúvida antes de enviar.' });
  }
  if (question.length > 1200) {
    return res.status(400).json({ error: 'A dúvida deve ter até 1.200 caracteres.' });
  }

  const clientIp = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
    .split(',')
    .pop()
    .trim();
  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: 'Você enviou várias perguntas em pouco tempo. Aguarde um minuto e tente novamente.' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'A IA está pronta, mas falta configurar OPENAI_API_KEY nas variáveis de ambiente da Vercel.'
    });
  }

  try {
    const openAIResponse = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-5.4-mini',
        instructions: [
          'Você é o Rei Inteligente, um assistente de pesca esportiva para pescadores brasileiros.',
          'Responda sempre em português brasileiro, com clareza, simpatia e orientações práticas.',
          'Ajude com espécies, iscas, equipamentos, técnicas, segurança e preparação de pescarias.',
          'Se faltarem dados importantes, faça uma pergunta curta para entender melhor.',
          'Não invente leis, períodos de defeso, tamanhos mínimos, horários ou regras de locais. Oriente a pessoa a confirmar regras atualizadas com os órgãos oficiais e o pesqueiro.',
          'Incentive a pesca responsável, o respeito ao meio ambiente e a devolução cuidadosa dos peixes quando apropriado.',
          'Se a dúvida não for sobre pesca, explique brevemente que você ajuda com assuntos de pescaria.'
        ].join(' '),
        input: question,
        max_output_tokens: 500
      }),
      signal: AbortSignal.timeout(24_000)
    });

    const data = await openAIResponse.json();
    if (!openAIResponse.ok) {
      console.error('OpenAI response failed:', openAIResponse.status, data.error?.code || data.error?.type || 'unknown');
      return res.status(502).json({ error: 'Não consegui gerar uma resposta agora. Tente novamente em instantes.' });
    }

    const answer = typeof data.output_text === 'string'
      ? data.output_text.trim()
      : (data.output || [])
        .filter(item => item.type === 'message')
        .flatMap(item => item.content || [])
        .filter(part => part.type === 'output_text')
        .map(part => part.text || '')
        .join('\n')
        .trim();

    if (!answer) {
      return res.status(502).json({ error: 'A IA não retornou uma resposta. Tente reformular sua dúvida.' });
    }

    return res.status(200).json({ answer });
  } catch (error) {
    console.error('OpenAI request error:', error.name || 'Error');
    return res.status(502).json({ error: 'Não foi possível conectar à IA agora. Tente novamente.' });
  }
}
