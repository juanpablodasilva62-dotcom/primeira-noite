// As vozes: um mp3 por fala, em vozes/. vozes/lista.json diz qual arquivo é de qual fala, pelo texto exato.
// Sem arquivo, ou com o texto mudado, o jogo segue só com a legenda.
// vozes/volume.json diz o quanto cada arquivo toca mais alto ou mais baixo, pra todas as falas ficarem parecidas (quem calcula é ferramentas/vozes_novas.py).
import * as som from './som.js';
export const FALA = {
  volume: 1.5,      // volume geral das vozes
  longe: .09,       // quanto a voz perde por metro de distância
  sobra: .55,       // segundos de silêncio depois de cada fala
};
const base = new URL('../vozes/', import.meta.url), crus = {}, prontos = {}; let lista = {}, ganho = {}, atual = null, vez = 0;
const chave = (quem, txt) => lista[`${quem}|${txt}`];
const abre = (a) => prontos[a] ??= crus[a] ? som.decodifica(crus[a].slice(0)).catch(() => null) : null;
// baixa em segundo plano, em fila de quatro, pra não brigar com o resto
export async function carregarVozes() {
  try { const q = await fetch(new URL('lista.json', base)); if (!q.ok) return; lista = await q.json(); } catch { return; }
  try { const q = await fetch(new URL('volume.json', base)); if (q.ok) ganho = await q.json(); } catch {}
  const fila = Object.values(lista); await Promise.all([0, 1, 2, 3].map(async () => { for (let a; (a = fila.shift());) try { const q = await fetch(new URL(a, base)); if (q.ok) crus[a] = await q.arrayBuffer(); } catch {} }));
}
export function cala() { vez++; atual?.para(); atual = null; }
// toca a fala e avisa quanto ela dura, pra legenda esperar. onde() devolve [distância, lado]
export function diz(quem, txt, { radio, onde, dura }) {
  cala(); const a = chave(quem, txt), meu = vez, p = a && abre(a); if (!p) return;
  p.then((b) => { if (!b || meu !== vez) return; atual = som.tocaVoz(b, { radio, volume: FALA.volume * (ganho[a] ?? 1) }); if (atual) atual.onde = onde; acompanha(); dura(b.duration + FALA.sobra); });
}
export function acompanha() { if (!atual) return; const [d, lado] = atual.onde?.() || [0, 0]; atual.lugar(1 / (1 + Math.max(0, d - 1.5) * FALA.longe), lado); }
export const temVoz = (quem, txt) => { const a = chave(quem, txt); return !!(a && crus[a]); };
