export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const city = String(req.query.cidade || '').trim().slice(0, 100);
  const state = String(req.query.estado || '').trim().toUpperCase().slice(0, 2);
  const name = String(req.query.nome || '').trim().slice(0, 120);

  if (!city) {
    return res.status(400).json({ error: 'Informe uma cidade para buscar pesqueiros.' });
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'A busca integrada está pronta, mas falta configurar a chave da API Places do Google nas variáveis de ambiente da Vercel.'
    });
  }

  const location = [city, state, 'Brasil'].filter(Boolean).join(', ');
  const textQuery = name
    ? `${name} pesqueiro em ${location}`
    : `pesqueiros para pesca esportiva em ${location}`;

  try {
    const googleResponse = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': [
          'places.id',
          'places.displayName',
          'places.formattedAddress',
          'places.rating',
          'places.userRatingCount',
          'places.googleMapsUri',
          'places.primaryTypeDisplayName'
        ].join(',')
      },
      body: JSON.stringify({
        textQuery,
        pageSize: 10,
        languageCode: 'pt-BR',
        regionCode: 'BR'
      }),
      signal: AbortSignal.timeout(10000)
    });

    const data = await googleResponse.json();
    if (!googleResponse.ok) {
      console.error('Google Places request failed:', googleResponse.status, data.error?.message || 'Unknown error');
      return res.status(502).json({ error: 'O Google não conseguiu concluir a busca. Tente novamente em instantes.' });
    }

    const places = (data.places || []).map(place => {
      const placeName = place.displayName?.text || 'Pesqueiro';
      const address = place.formattedAddress || '';
      return {
        id: place.id,
        name: placeName,
        address,
        rating: typeof place.rating === 'number' ? place.rating : null,
        userRatingCount: place.userRatingCount || 0,
        category: place.primaryTypeDisplayName?.text || '',
        mapsUri: place.googleMapsUri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([placeName, address].filter(Boolean).join(', '))}`
      };
    });

    return res.status(200).json({ places, attribution: 'Google Maps' });
  } catch (error) {
    console.error('Google Places request error:', error);
    return res.status(502).json({ error: 'Não foi possível conectar ao Google agora. Tente novamente.' });
  }
}
