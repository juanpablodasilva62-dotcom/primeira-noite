// ajudas dos robôs: conversar, escolher, visitar os vizinhos e treinar no pião. Roda dentro da página
exports.ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
exports.ajuda = () => {
  const J = window.J, D = (i) => document.getElementById(i);
  window.dica = window.txt = () => D('dica').textContent; window.meta = () => D('meta').firstElementChild.textContent + ' | ' + D('meta').lastElementChild.textContent;
  window.botoes = () => [...document.querySelectorAll('#escolha button')].map((b) => b.textContent.trim());
  window.passo = (n) => { for (let i = 0; i < n; i++) J.atualizar(1 / 60); };
  window.olha = (o) => { J.P.yaw = Math.atan2(-(o.x - J.P.x), -(o.z - J.P.z)); };
  window.fala = (ultima) => { if (J.j.escolhe) J.j.escolhe(ultima ? botoes().length - 1 : 0); else J.falar(); };
  window.treina = (passo) => { const K = J.treino.K; for (let i = 0; i < 80 && J.j.treino === 1; i++) { const o = K.o.position; J.P.x = o.x; J.P.z = o.z + 2; J.P.yaw = 0; passo(4); if (K.est === 'aviso') { J.tecla.KeyS = 1; J.pular(); J.tecla.KeyS = 0; passo(100); } else if (K.pediu) { J.tecla.esq = 1; J.esquerdo(); passo(50); J.tecla.esq = 0; passo(30); } else { J.esquerdo(); passo(30); } } };
  window.pegaPeca = (q, passo) => { J.P.x = q.p.x + .4; J.P.z = q.p.z; for (let n = 0; n < 40 && !q.tem; n++) { passo(20); if (J.conversando() || J.j.escolhe) fala(true); } }; /* o vizinho do lado cumprimenta quando você chega: o robô se despede e pega */
  window.pecas = (passo) => { for (let n = 0; n < 30 && J.j.pecas !== 1 && J.conversando() && !J.j.escolhe; n++) { passo(30); J.falar(); } if (J.j.pecas !== 1) return; for (const q of J.PECAS) pegaPeca(q, passo); vaiAte(J.POVO[0]); for (let n = 0; n < 40 && J.j.treino !== 1; n++) { passo(30); if (J.conversando()) J.falar(); } }; /* busca as três peças do corta-pavio e leva pro Ferreiro montar */
  window.vaiAte = (q) => { const p = q.p, L = { x: -24, z: 4 }, d = Math.hypot(L.x - p.x, L.z - p.z) || 1, r = q.id === 'acaua' ? 5.2 : 2.3; J.P.esc = false; J.P.vx = J.P.vz = 0; J.P.x = p.x + (L.x - p.x) / d * r; J.P.z = p.z + (L.z - p.z) / d * r; olha(p); };
  window.visita = (i, passo, tudo) => { const q = J.POVO[i]; vaiAte(q); for (let n = 0; n < 60 && !J.j.sei[q.id]; n++) { passo(30); fala(); } if (q.id === 'ferreiro') pecas(passo); if (J.j.treino === 1) treina(passo); for (let n = 0; n < 60 && (J.conversando() || J.j.escolhe || tudo && J.resta(q).length); n++) { passo(30); fala(!tudo); } };
  window.vizinhos = (passo, tudo) => { for (const i of [3, 0, 1]) visita(i, passo, tudo); passo(30); };
};
