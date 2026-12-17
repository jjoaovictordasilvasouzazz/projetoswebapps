import { authorized } from '../lib/license.js';
const brazilianStates = new Set([
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS',
  'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC',
  'SP', 'SE', 'TO'
]);

const stateNames = {
  AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia',
  CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás',
  MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul',
  MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná',
  PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte',
  RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina',
  SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins'
};

function cleanText(value, maxLength) {
  return String(value || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  if (process.env.VITE_KIRVANO_CHECKOUT_URL && !(await authorized(req).catch(() => false))) return res.status(401).json({error:'Recupere seu acesso para pesquisar.'});
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'A busca do Google Maps ainda não está configurada. Adicione GOOGLE_MAPS_API_KEY nas variáveis de ambiente da Vercel.'
    });
  }

  let body = req.body || {};
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Não foi possível ler a busca.' });
    }
  }

  const city = cleanText(body.city, 80);
  const state = cleanText(body.state, 2).toUpperCase();
  const searchTerm = cleanText(body.searchTerm, 80);

  if (city.length < 2 || !brazilianStates.has(state)) {
    return res.status(400).json({ error: 'Informe uma cidade e selecione um estado válido.' });
  }

  const textQuery = searchTerm
    ? `${searchTerm} pesqueiro em ${city}, ${stateNames[state]}, Brasil`
    : `Pesqueiros de pesca esportiva em ${city}, ${stateNames[state]}, Brasil`;

  try {
    const googleResponse = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.googleMapsUri'
      },
      body: JSON.stringify({
        textQuery,
        includedType: 'fishing_pond',
        strictTypeFiltering: true,
        languageCode: 'pt-BR',
        regionCode: 'BR',
        pageSize: 20
      })
    });

    if (!googleResponse.ok) {
      if (googleResponse.status === 400 || googleResponse.status === 403) {
        return res.status(502).json({
          error: 'O Google Places recusou a consulta. Confira se a Places API (New) está habilitada e se a chave da Vercel está válida.'
        });
      }
      return res.status(502).json({ error: 'O Google Places está indisponível no momento. Tente novamente.' });
    }

    const result = await googleResponse.json();
    return res.status(200).json({ places: Array.isArray(result.places) ? result.places : [] });
  } catch {
    return res.status(502).json({ error: 'Não foi possível conectar ao Google Places. Tente novamente.' });
  }
}
