import { existsSync } from 'node:fs';
import tmi from 'tmi.js';
import { criarResponder } from './comandos.js';
import { faixaRecente } from './lastfm.js';

if (existsSync('.env')) process.loadEnvFile('.env');

const nomes = ['TWITCH_USUARIO', 'TWITCH_TOKEN', 'TWITCH_CANAL', 'LASTFM_API_KEY', 'LASTFM_USUARIO'];
const faltando = nomes.filter((n) => !process.env[n]);
if (faltando.length) {
  console.error(`Preencha no arquivo .env: ${faltando.join(', ')}`);
  process.exit(1);
}
const env = process.env;

const cliente = new tmi.Client({
  connection: { reconnect: true, secure: true },
  identity: { username: env.TWITCH_USUARIO, password: `oauth:${env.TWITCH_TOKEN.replace(/^oauth:/, '')}` },
  channels: env.TWITCH_CANAL.split(',').map((c) => c.trim()).filter(Boolean),
});

const responder = criarResponder({
  buscarFaixa: () => faixaRecente({ apiKey: env.LASTFM_API_KEY, usuario: env.LASTFM_USUARIO }),
});

cliente.on('connected', () => console.log('Bot conectado ao chat da Twitch.'));
cliente.on('message', async (canal, _usuario, mensagem, proprio) => {
  if (proprio) return;
  const texto = await responder(canal, mensagem);
  if (texto) cliente.say(canal, texto).catch((erro) => console.error('Não consegui responder:', erro));
});

cliente.connect().catch((erro) => {
  console.error('Não consegui entrar na Twitch. Confira o token:', erro);
  process.exit(1);
});
