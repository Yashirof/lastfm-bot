const nome = (faixa) => `${faixa.artista} - ${faixa.titulo}`;

const respostas = {
  '!musica': (f) => (f?.tocando ? `🎵 Tocando agora: ${nome(f)}` : 'Nenhuma música tocando no momento.'),
  '!ultima': (f) => (f ? `🎧 ${f.tocando ? 'Tocando agora' : 'Última música'}: ${nome(f)}` : 'Ainda não há músicas no Last.fm.'),
  '!link': (f) => (f ? `🔗 ${nome(f)}: ${f.link}` : 'Ainda não há músicas no Last.fm.'),
};
const apelidos = { '!música': '!musica', '!song': '!musica', '!última': '!ultima' };

/** Cria a função que transforma uma mensagem do chat em resposta (ou null). */
export function criarResponder({ buscarFaixa, esperaMs = 5000, agora = Date.now }) {
  const usos = new Map();
  return async (canal, mensagem) => {
    const palavra = mensagem.trim().toLowerCase().split(/\s+/)[0];
    const comando = apelidos[palavra] ?? palavra;
    if (!Object.hasOwn(respostas, comando)) return null;

    const chave = `${canal}:${comando}`;
    if (agora() - (usos.get(chave) ?? -Infinity) < esperaMs) return null;
    usos.set(chave, agora());

    try {
      return respostas[comando](await buscarFaixa()).slice(0, 450);
    } catch (erro) {
      console.error(erro.message);
      return 'Não consegui falar com o Last.fm agora.';
    }
  };
}
