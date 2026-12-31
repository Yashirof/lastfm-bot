const API = 'https://ws.audioscrobbler.com/2.0/';

/** Devolve a faixa mais recente do usuário, ou null se ele nunca ouviu nada. */
export async function faixaRecente({ apiKey, usuario, buscar = fetch }) {
  const parametros = new URLSearchParams({
    method: 'user.getrecenttracks', user: usuario, api_key: apiKey, format: 'json', limit: '1',
  });
  const resposta = await buscar(`${API}?${parametros}`, { signal: AbortSignal.timeout(8000) });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok || dados.error) {
    throw new Error(`Last.fm: ${dados.message ?? `erro ${resposta.status}`}`);
  }
  // Com uma faixa só, o Last.fm pode mandar objeto em vez de lista.
  const faixa = [dados.recenttracks?.track ?? []].flat()[0];
  if (!faixa) return null;
  return {
    titulo: faixa.name,
    artista: faixa.artist?.['#text'] ?? faixa.artist?.name ?? 'Artista desconhecido',
    album: faixa.album?.['#text'] || null,
    link: faixa.url,
    tocando: faixa['@attr']?.nowplaying === 'true',
  };
}
