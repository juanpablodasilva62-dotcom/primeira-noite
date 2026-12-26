// A lembrança em pessoa: quem te ensinou aparece feito de lume na sua frente, fazendo o gesto do ofício, e some.
// É o mesmo boneco da vila, emprestado por uns segundos: muda de lugar e de matéria, e depois volta pra casa como estava.
import * as T from '../lib/three.js';

export const VISAO = {
  dura: 4.6, entra: .7, sai: .9,   // segundos no total, aparecendo e se desfazendo
  longe: 2.5,                      // a quantos metros de você
  pula: .9,                        // antes disso o clique não passa (é o clique da escolha que ainda tá no dedo)
  anda: .5,                        // a menina atravessa andando (metros por segundo)
};
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;

export function criarVisao({ cena, tx, j, P, pisoEm, giro }) {
  const V_ = VISAO, u = { value: 0 };
  // só a beirada do corpo acende, como fumaça com luz por trás; por dentro fica quase vazio
  const lume = new T.MeshStandardMaterial({ color: 0x000000, roughness: 1, emissive: new T.Color(1.55, .68, .17), transparent: true, blending: T.AdditiveBlending, fog: false, side: T.FrontSide });
  lume.onBeforeCompile = (s) => { s.uniforms.uK = u; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uK;\nvoid main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float beira = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 1.5); totalEmissiveRadiance *= (.11 + 1.15 * beira) * uK;'); };
  const luz = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: new T.Color(1.3, .7, .2), blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); luz.visible = false; cena.add(luz);
  let a = null;
  // quem: { o: o grupo do boneco, p: a posição que o jogo usa (se tiver), antes(), depois() }
  function mostra(id, quem, fim) {
    acaba(); let yaw = P.yaw; const s = (y) => ({ x: P.x - Math.sin(y) * V_.longe, z: P.z - Math.cos(y) * V_.longe }); const p = s(yaw); a = { id, quem, fim, t: 0, x: p.x, z: p.z, lado: Math.cos(yaw), ladoZ: -Math.sin(yaw), guarda: { o: quem.o.position.clone(), r: quem.o.rotation.clone(), p: quem.p?.clone(), vis: quem.o.visible }, mats: [] };
    quem.o.traverse((m) => { if (m.isMesh || m.isSkinnedMesh) { a.mats.push([m, m.material, m.castShadow]); m.material = lume; m.castShadow = false; } }); quem.antes?.(); j.visao = id; poe(0);
  }
  function poe(dt) { const x = a.x + (a.id === 'menina' ? a.lado * (a.t - V_.dura / 2) * V_.anda : 0), z = a.z + (a.id === 'menina' ? a.ladoZ * (a.t - V_.dura / 2) * V_.anda : 0), y = pisoEm(x, z); if (a.quem.p) a.quem.p.set(x, y, z); a.quem.o.position.set(x, y, z); a.ang = a.id === 'menina' ? Math.atan2(a.lado, a.ladoZ) : Math.atan2(P.x - x, P.z - z); a.quem.o.visible = true; luz.position.set(x, y + .8, z); }
  // chamado depois que o jogo mexeu nos bonecos: o lugar e o lado são da visão
  function passo(dt) {
    if (!a) return; a.t += dt; poe(dt); a.quem.o.rotation.y = a.ang; const k = lim(a.t / V_.entra, 0, 1) * lim((V_.dura - a.t) / V_.sai, 0, 1); u.value = k * (.94 + .06 * Math.sin(j.t * 9)); luz.visible = true; luz.scale.setScalar(2.6); luz.material.opacity = .16 * k;
    P.trava = Math.max(P.trava, .1); P.yaw += giro(P.yaw, Math.atan2(P.x - a.x, P.z - a.z)) * Math.min(1, dt * 4); P.pitch = mix(P.pitch, a.quem.pitch ?? -.16, Math.min(1, dt * 4));
    if (a.t >= V_.dura) { const f = a.fim; acaba(); f?.(); }
  }
  function acaba() { if (!a) return; const g = a.guarda, q = a.quem; for (const [m, mat, s] of a.mats) { m.material = mat; m.castShadow = s; } q.o.position.copy(g.o); q.o.rotation.copy(g.r); q.o.visible = g.vis; if (q.p) q.p.copy(g.p); q.depois?.(); luz.visible = false; a = null; j.visao = ''; }
  const pula = () => { if (!a || a.t < V_.pula) return !!a; a.t = Math.max(a.t, V_.dura - V_.sai); return true; };
  return { mostra, passo, acaba, pula, ativa: () => !!a };
}
