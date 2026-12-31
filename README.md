# Bot de música para a Twitch

[![Testes](https://github.com/Yashirof/lastfm-bot/actions/workflows/testes.yml/badge.svg)](https://github.com/Yashirof/lastfm-bot/actions/workflows/testes.yml)

Mostra no chat da Twitch a música que está tocando no seu Last.fm.

| Comando | Resposta |
|---|---|
| `!musica` ou `!song` | A música que está tocando agora |
| `!ultima` | A última música ouvida |
| `!link` | A página da música no Last.fm |

Cada comando espera 5 segundos entre um uso e outro, para não encher o chat.

## Como rodar

Precisa do Node.js 20.12 ou mais novo.

```bash
git clone https://github.com/Yashirof/lastfm-bot
cd lastfm-bot
npm install
cp .env.example .env   # preencha o arquivo .env
npm start
```

| Onde conseguir | O quê |
|---|---|
| [Last.fm](https://www.last.fm/api/account/create) | `LASTFM_API_KEY` |
| [Twitch](https://dev.twitch.tv/docs/irc/authenticate-bot) | Token de usuário com os escopos `chat:read` e `chat:edit` |

## Testes

```bash
npm test
```
