// Pytuna sem internet. Gerado por ferramentas/gerar_offline.py: não editar à mão, rodar o gerador.
// Regra: com rede, vale sempre a versão nova (pergunta pro servidor antes, sem confiar na cópia do navegador).
// A cópia guardada só entra quando a rede não responde.
const VERSAO = '8c186cddaa', GUARDA = 'pytuna-' + VERSAO, FONTES = 'pytuna-fontes', ESPERA = 8000;
const FONTE_CSS = "https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@500;700&family=Alegreya:wght@800&display=swap";
const ARQUIVOS = [ "./", "arte/barro.jpg", "arte/cacador-vigilia-andando.glb", "arte/capim2.webp", "arte/capim2_n.webp", "arte/casca_a.jpg", "arte/casca_a_n.jpg", "arte/casca_b.jpg", "arte/casca_b_n.jpg", "arte/ceramica.jpg", "arte/ceramica_n.jpg", "arte/corda.jpg", "arte/corda_n.jpg", "arte/embauba.webp", "arte/embauba_n.webp", "arte/folha_larga.png", "arte/franja.png", "arte/fronde.png", "arte/grimpa.webp", "arte/grimpa_n.webp", "arte/guaimbe.webp", "arte/guaimbe_n.webp", "arte/icone-192.png", "arte/icone-512.png", "arte/icone-mascara-192.png", "arte/icone-mascara-512.png", "arte/jeriva.webp", "arte/jeriva_n.webp", "arte/madeira.jpg", "arte/madeira_n.jpg", "arte/mao.js", "arte/mao_cor.jpg", "arte/mata.jpg", "arte/mata_n.jpg", "arte/mica.jpg", "arte/palha.jpg", "arte/palha_n.jpg", "arte/parede.jpg", "arte/parede_n.jpg", "arte/pedra.jpg", "arte/pedra_n.jpg", "arte/pele.jpg", "arte/pele_n.jpg", "arte/piso.jpg", "arte/piso_n.jpg", "arte/ramo_a.webp", "arte/ramo_a_n.webp", "arte/ramo_b.webp", "arte/ramo_b_n.webp", "arte/ramo_c.webp", "arte/ramo_c_n.webp", "arte/ramo_ipe.webp", "arte/ramo_ipe_n.webp", "arte/rede.jpg", "arte/tabua.jpg", "arte/tabua_n.jpg", "arte/terra.jpg", "arte/terra_n.jpg", "arte/trama.jpg", "arte/trama_n.jpg", "lib/LICENCA-three.txt", "lib/three.js", "manifest.json", "modelos/acaua.glb", "modelos/acendedor.glb", "modelos/ferreiro.glb", "modelos/fogareiro.glb", "modelos/folha.glb", "modelos/lamina.glb", "modelos/lampiao.glb", "modelos/lanca-breu.glb", "modelos/menina.glb", "modelos/oleira.glb", "modelos/planta.glb", "modelos/radio.glb", "modelos/trancado.glb", "modelos/vo.glb", "src/abertura.js", "src/arma.js", "src/avo.js", "src/cacador.js", "src/chefe.js", "src/cuia.js", "src/depois.js", "src/falas.js", "src/fogareiro.js", "src/fumo.js", "src/gente.js", "src/imagem.js", "src/impacto.js", "src/jogo.js", "src/lampiao.js", "src/lembrancas.js", "src/luta.js", "src/mao.js", "src/marcas.js", "src/mata.js", "src/modelo.js", "src/mundo.js", "src/namao.js", "src/oficios.js", "src/pintura.js", "src/planta.js", "src/radio.js", "src/rumo.js", "src/semente.js", "src/som.js", "src/sopro.js", "src/treino.js", "src/trilho.js", "src/veiculos.js", "src/vida.js", "src/visao.js", "src/voz.js", "vozes/acaua-1-1.mp3", "vozes/acaua-2-1.mp3", "vozes/acaua-3-1.mp3", "vozes/acaua-4-1.mp3", "vozes/acaua-4-2.mp3", "vozes/agora-1.mp3", "vozes/aula-1.mp3", "vozes/bebe-1.mp3", "vozes/bebe-2.mp3", "vozes/branca-1.mp3", "vozes/bronca-1.mp3", "vozes/bronca-10.mp3", "vozes/bronca-11.mp3", "vozes/bronca-12.mp3", "vozes/bronca-13.mp3", "vozes/bronca-2.mp3", "vozes/bronca-3.mp3", "vozes/bronca-4.mp3", "vozes/bronca-5.mp3", "vozes/bronca-6.mp3", "vozes/bronca-7.mp3", "vozes/bronca-8.mp3", "vozes/bronca-9.mp3", "vozes/casa-1.mp3", "vozes/casa-10.mp3", "vozes/casa-11.mp3", "vozes/casa-2.mp3", "vozes/casa-3.mp3", "vozes/casa-4.mp3", "vozes/casa-5.mp3", "vozes/casa-6.mp3", "vozes/casa-7.mp3", "vozes/casa-8.mp3", "vozes/casa-9.mp3", "vozes/conta-1.mp3", "vozes/conta-2.mp3", "vozes/conta-3.mp3", "vozes/conta-4.mp3", "vozes/conta-5.mp3", "vozes/conta-6.mp3", "vozes/denovo-1.mp3", "vozes/desliga-1.mp3", "vozes/ferreiro-1-1.mp3", "vozes/ferreiro-1-2.mp3", "vozes/ferreiro-2-1.mp3", "vozes/ferreiro-3-1.mp3", "vozes/lista.json", "vozes/menina-1-1.mp3", "vozes/menina-2-1.mp3", "vozes/menina-3-1.mp3", "vozes/mostra-1.mp3", "vozes/noite-1.mp3", "vozes/noite-2.mp3", "vozes/noite-3.mp3", "vozes/noite-4.mp3", "vozes/nunca-1.mp3", "vozes/nunca-2.mp3", "vozes/nunca-3.mp3", "vozes/outros-1.mp3", "vozes/panela-1.mp3", "vozes/panela-2.mp3", "vozes/pergunta-1.mp3", "vozes/pergunta-2.mp3", "vozes/porta-1.mp3", "vozes/porta-2.mp3", "vozes/porta-3.mp3", "vozes/quieta-1.mp3", "vozes/quieta-2.mp3", "vozes/quieta-3.mp3", "vozes/radio-1.mp3", "vozes/remedio-1.mp3", "vozes/responde-1.mp3", "vozes/responde-2.mp3", "vozes/saiu-1.mp3", "vozes/volume.json" ];

// letras do jogo (vêm de outro endereço): guarda o que o português usa, sem travar a instalação se falhar
async function fontes() {
  if (!FONTE_CSS) return; const c = await caches.open(FONTES), q = await fetch(FONTE_CSS); if (!q.ok) return;
  const css = await q.clone().text(); await c.put(FONTE_CSS, q);
  await Promise.all([...css.matchAll(/\/\* latin(?:-ext)? \*\/[^}]*?url\((https:[^)]+)\)/g)].map((m) => c.add(m[1]).catch(() => {})));
}

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(GUARDA);
  await c.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'no-cache' }))); // tudo ou nada: cópia pela metade não vale
  await fontes().catch(() => {});
  await self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('pytuna-') && k !== GUARDA && k !== FONTES) await caches.delete(k);
  await self.clients.claim();
})()));

const guardada = async (r, meu) => (await caches.match(r, { ignoreSearch: meu, ignoreVary: true })) || (r.mode === 'navigate' ? caches.match('./') : undefined);

// chegou da rede uma versão diferente da guardada: guarda a nova (protege se alguém esquecer de rodar o gerador)
async function atualiza(r, q) {
  const c = await caches.open(GUARDA), u = r.url.split(/[?#]/)[0], tem = await c.match(u), et = q.headers.get('etag');
  if (tem && et && tem.headers.get('etag') === et) return; await c.put(u, q);
}

self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url), meu = u.origin === location.origin && u.pathname.startsWith(new URL('./', location).pathname);
  if (!meu && !/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  e.respondWith((async () => {
    let relogio; const demorou = new Promise((ok) => { relogio = setTimeout(ok, ESPERA, null); });
    try {
      // pede pelo endereço (um pedido de abrir página não pode ser copiado com outra regra de cópia: dava erro e caía sempre na guardada)
      let q = await Promise.race([meu ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(r), demorou]);
      if (q && q.redirected) q = new Response(q.body, { status: q.status, statusText: q.statusText, headers: q.headers });
      if (q && (q.ok || q.type === 'opaque')) { if (meu && q.status === 200 && !r.headers.has('range')) e.waitUntil(atualiza(r, q.clone()).catch(() => {})); return q; }
      return (await guardada(r, meu)) || q || fetch(r); // rede lenta demais ou servidor com erro: a guardada segura
    } catch (erro) { const g = await guardada(r, meu); if (g) return g; throw erro; } finally { clearTimeout(relogio); }
  })());
});
