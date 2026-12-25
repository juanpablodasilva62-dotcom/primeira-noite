#!/usr/bin/env python3
"""Gera o sw.js (o que deixa o Pytuna abrir sem internet).

Rodar da raiz do repositório sempre que mudar arquivo do jogo:
    python3 ferramentas/gerar_offline.py

O sw.js sai com a lista dos arquivos do jogo e um número de versão tirado do
conteúdo deles. Mudou qualquer arquivo, muda o número, e o aparelho troca a
cópia guardada inteira de uma vez.
"""
import hashlib, json, re, subprocess

FORA = re.compile(r'^(\.claude/|\.gitignore$|\.nojekyll$|ferramentas/|capa\.jpg$|sw\.js$|arte/LICENCAS\.txt$|arte/tela-|arte/icone-opcoes/|.*\.md$)')
arquivos = sorted(a for a in subprocess.check_output(['git', 'ls-files', '--cached', '--others', '--exclude-standard'], text=True).split('\n') if a and not FORA.match(a))
h = hashlib.sha1()
for a in arquivos:
    h.update(a.encode()); h.update(open(a, 'rb').read())
lista = ['./'] + [a for a in arquivos if a != 'index.html']
fonte = re.search(r'href="(https://fonts\.googleapis\.com/[^"]+)"', open('index.html').read())

MOLDE = r"""// Pytuna sem internet. Gerado por ferramentas/gerar_offline.py: não editar à mão, rodar o gerador.
// Regra: com rede, vale sempre a versão nova (pergunta pro servidor antes, sem confiar na cópia do navegador).
// A cópia guardada só entra quando a rede não responde.
const VERSAO = '__VERSAO__', GUARDA = 'pytuna-' + VERSAO, FONTES = 'pytuna-fontes', ESPERA = 8000;
const FONTE_CSS = __FONTE__;
const ARQUIVOS = __LISTA__;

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
"""
h.update(MOLDE.encode())  # mudou a regra do sw, muda a versão também
open('sw.js', 'w').write(MOLDE.replace('__VERSAO__', h.hexdigest()[:10]).replace('__FONTE__', json.dumps(fonte.group(1).replace('&amp;', '&') if fonte else '')).replace('__LISTA__', json.dumps(lista, ensure_ascii=False, indent=0).replace('\n', ' ')))
print('sw.js versão', h.hexdigest()[:10], '-', len(lista), 'arquivos,', round(sum(len(open(a, 'rb').read()) for a in arquivos) / 1e6, 1), 'MB')
