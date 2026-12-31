import assert from 'node:assert/strict';
import { test } from 'node:test';
import { criarResponder } from '../src/comandos.js';
import { faixaRecente } from '../src/lastfm.js';

const cru = (extra) => ({ name: 'Título', artist: { '#text': 'Artista' }, album: { '#text': '' }, url: 'https://last.fm/x', ...extra });
const falso = (corpo, ok = true) => async () => ({ ok, status: ok ? 200 : 500, json: async () => corpo });
const ler = (buscar) => faixaRecente({ apiKey: 'k', usuario: 'u', buscar });

test('lê faixa tocando, em lista ou objeto', async () => {
  for (const track of [[cru({ '@attr': { nowplaying: 'true' } })], cru({ '@attr': { nowplaying: 'true' } })]) {
    const faixa = await ler(falso({ recenttracks: { track } }));
    assert.equal(faixa.artista, 'Artista');
    assert.equal(faixa.tocando, true);
  }
  assert.equal(await ler(falso({ recenttracks: { track: [] } })), null);
});

test('avisa quando o Last.fm devolve erro', async () => {
  await assert.rejects(ler(falso({ error: 10, message: 'Invalid API key' })), /Invalid API key/);
  await assert.rejects(ler(falso({}, false)), /500/);
});

test('responde aos comandos e respeita o intervalo', async () => {
  let hora = 0;
  const faixa = { artista: 'A', titulo: 'T', link: 'l', tocando: false };
  const responder = criarResponder({ buscarFaixa: async () => faixa, agora: () => hora });
  assert.equal(await responder('#c', 'oi'), null);
  assert.equal(await responder('#c', 'constructor'), null);
  assert.equal(await responder('#c', '!MUSICA'), 'Nenhuma música tocando no momento.');
  assert.equal(await responder('#c', '!música'), null);
  assert.match(await responder('#c', '!ultima'), /Última música: A - T/);
  hora = 6000; faixa.tocando = true;
  assert.match(await responder('#c', '!song por favor'), /Tocando agora: A - T/);
});

test('falha do Last.fm vira mensagem amigável', async () => {
  const responder = criarResponder({ buscarFaixa: async () => { throw new Error('x'); } });
  assert.match(await responder('#c', '!musica'), /Não consegui/);
});
