export function mapsSearchUrl(city, state, searchTerm = '') {
  const clean = value => String(value || '').trim().replace(/\s+/g, ' ').slice(0,80);
  const query = [clean(searchTerm) ? clean(searchTerm) + ' pesqueiro' : 'Pesqueiros e pesque-pague', clean(city), clean(state), 'Brasil'].filter(Boolean).join(', ');
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
}
