// O caminho a pé até um lugar, sem bater em nada. Uma grade por cima do mapa guarda onde dá pra pisar. Pra cada lugar, a grade
// aprende uma vez só a distância até ele; depois disso, achar o caminho de qualquer ponto é descer a ladeira, e custa quase nada.
export const TRILHO = {
  quadro: .5, folga: .52,   // tamanho do quadradinho e distância que o caminho guarda de poste, tronco e parede (metros)
  largo: 2.2,               // até onde vale como estrada ou trilha, pra cada lado (metros)
  mato: 3, trilha: 2,       // quanto custa andar fora e dentro da trilha: mais caro fora, o caminho prefere a trilha
};
const VIZ = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

// x0, z0, lado: o pedaço do mundo. solidos: [x, z, raio]. dentro(x, z): diz se tem parede de casa ali. perto: [x, z, raio] de onde perguntar isso. trilha: os pontos da estrada
export function criarTrilho({ x0, z0, lado, solidos, dentro, perto, trilha }) {
  const E = TRILHO.quadro, W = Math.ceil(lado / E), livre = new Uint8Array(W * W), chao = new Uint8Array(W * W), campos = new Map(), X = (i) => x0 + (i % W + .5) * E, Z = (i) => z0 + (Math.floor(i / W) + .5) * E;
  const onde = (x, z) => { const a = Math.floor((x - x0) / E), b = Math.floor((z - z0) / E); return a < 1 || b < 1 || a > W - 2 || b > W - 2 ? -1 : b * W + a; };
  const roda = (x, z, r, faz) => { const n = Math.ceil(r / E), a = Math.floor((x - x0) / E), b = Math.floor((z - z0) / E); for (let q = Math.max(1, b - n); q <= Math.min(W - 2, b + n); q++) for (let p = Math.max(1, a - n); p <= Math.min(W - 2, a + n); p++) { const i = q * W + p; if (Math.hypot(X(i) - x, Z(i) - z) <= r) faz(i); } };
  let pronto = false; function prepara() {
    pronto = true; for (let q = 1; q < W - 1; q++) livre.fill(1, q * W + 1, q * W + W - 1); for (const [x, z, r] of solidos()) roda(x, z, r + TRILHO.folga, (i) => { livre[i] = 0; }); for (const [x, z, r] of perto) roda(x, z, r, (i) => { if (dentro(X(i), Z(i))) livre[i] = 0; });
    for (let k = 1; k < trilha.length; k++) { const a = trilha[k - 1], b = trilha[k], n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z)); for (let u = 0; u <= n; u++) roda(a.x + (b.x - a.x) * u / n, a.z + (b.z - a.z) * u / n, TRILHO.largo, (i) => { chao[i] = 1; }); }
  }
  // o quadradinho livre mais perto: gente pode tá encostada na bancada, ou em cima do telhado
  function pisa(x, z) { let m = -1, d = 1e9; const i = onde(x, z); if (i < 0) return -1; if (livre[i]) return i; for (let r = 1.5; r < 6 && m < 0; r += 1.5) roda(x, z, r, (q) => { const e = Math.hypot(X(q) - x, Z(q) - z); if (livre[q] && e < d) { d = e; m = q; } }); return m; }
  const passa = (i, v) => { const [a, b] = VIZ[v]; return livre[i + b * W + a] && (v < 4 || livre[i + a] && livre[i + b * W]); }, custa = (q, v, pref) => (v < 4 ? 5 : 7) * (pref && !chao[q] ? TRILHO.mato : TRILHO.trilha);
  function campo(alvo, pref) {
    const k = `${alvo.x.toFixed(1)} ${alvo.z.toFixed(1)} ${pref ? 1 : 0}`; let D = campos.get(k); if (D) return D; if (campos.size > 7) campos.delete(campos.keys().next().value);
    D = new Uint16Array(W * W).fill(65535); campos.set(k, D); const c = pisa(alvo.x, alvo.z); if (c < 0) return D; const N = 24, B = Array.from({ length: N }, () => []); D[c] = 0; B[0].push(c);
    for (let d = 0, n = 1; n > 0; d++) for (const l = B[d % N]; l.length;) { const i = l.pop(); n--; if (D[i] !== d) continue; for (let v = 0; v < 8; v++) if (passa(i, v)) { const q = i + VIZ[v][1] * W + VIZ[v][0], e = d + custa(q, v, pref); if (e < D[q]) { D[q] = e; B[e % N].push(q); n++; } } }
    return D;
  }
  // dá pra ir reto de um ponto ao outro? quem tá na trilha também não corta pelo mato
  function reto(a, b, pref) { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (E / 2)), t = pref && chao[onde(a.x, a.z)] && chao[onde(b.x, b.z)]; for (let k = 1; k < n; k++) { const i = onde(a.x + (b.x - a.x) * k / n, a.z + (b.z - a.z) * k / n); if (i < 0 || !livre[i] || t && !chao[i]) return false; } return true; }
  // os pontos de "de" até "alvo", já sem os degraus da grade. pref: prefere a trilha. Sem caminho, devolve null
  function caminho(de, alvo, pref) {
    if (!pronto) prepara(); const D = campo(alvo, pref); let i = pisa(de.x, de.z); if (i < 0 || D[i] === 65535) return null; const l = [];
    for (let n = 0; n < 1200; n++) { l.push({ x: X(i), z: Z(i) }); if (!D[i]) break; let m = -1, c = 1e9; for (let v = 0; v < 8; v++) if (passa(i, v)) { const q = i + VIZ[v][1] * W + VIZ[v][0], e = D[q] + custa(i, v, pref); if (e < c) { c = e; m = q; } } if (m < 0) break; i = m; }
    // estica o barbante do fim pro começo: assim, quando você anda, só muda o pedaço perto de você
    const s = [{ x: alvo.x, z: alvo.z }]; for (let a = l.length - 1; a > 0;) { let b = Math.max(0, a - 26); while (b < a - 1 && !reto(l[a], l[b], pref)) b++; if (a < l.length - 1) s.push(l[a]); a = b; } s.push({ x: de.x, z: de.z }); return s.reverse();
  }
  return { caminho, livre: (x, z) => { if (!pronto) prepara(); const i = onde(x, z); return i < 0 || !!livre[i]; } };
}
