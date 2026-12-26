// A Vó Randu de corpo inteiro (modelos/vo.glb): sentada no banco, costurando, falando, tossindo, ou deitada na rede com a manta.
// Aqui é só o corpo, montado osso por osso. Quem decide o que ela faz é o jogo (poeVo e mexeGente, em jogo.js).
// As medidas são em metros a partir do pé dela: x pra esquerda dela, y pra cima, z pra frente. Foram medidas no modelo, não no olho.
import * as T from '../lib/three.js';
import { mergeGeometries } from '../lib/three.js';

const V = (x, y, z) => new T.Vector3(x, y, z), lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
const COLO = .565, DESCE = -.27;               // a altura do colo dela sentada; quanto o corpo desce pra assentar no banco
const PERNA = { LeftUpLeg: [['x', -1.35], ['z', .12]], RightUpLeg: [['x', -1.35], ['z', -.12]], LeftLeg: [['x', 1.3]], RightLeg: [['x', 1.3]] };
const ESTICADA = { LeftUpLeg: [['x', -.12]], RightUpLeg: [['x', -.1]], LeftLeg: [['x', .2]], RightLeg: [['x', .16]] };

export function corpoDaAvo(v, tx) {
  const m = v.modelo; if (!m) return null; const raiz = v.o, pano = (color, map, o = {}) => new T.MeshStandardMaterial({ color, map: map || null, roughness: 1, side: T.DoubleSide, emissive: color, emissiveMap: map || null, emissiveIntensity: .1, ...o });

  // ---------- a sua roupa, que ela remenda: o pano no colo e a manga puxada pra mão esquerda ----------
  // algodão tingido de casca, trama à vista e duas listras de fio cru perto da barra: escuro assim, não some em cima do avental claro
  const tecido = (() => { const c = document.createElement('canvas'), n = c.width = c.height = 128, g = c.getContext('2d'), im = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, fio = ((x >> 1) + (y >> 1)) % 2, l = (fio ? 1 : .8) * (.93 + .07 * Math.sin(x * .9 + Math.sin(y * .21) * 3)) * (.95 + .05 * Math.sin(y * 1.7)), lista = y > 96 && y < 103 || y > 108 && y < 111; (lista ? [222, 200, 156] : [142, 88, 56]).forEach((v, q) => { im.data[i + q] = v * l; }); im.data[i + 3] = 255; } g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; })();
  const roupa = new T.Group(); raiz.add(roupa); {
    const g = new T.PlaneGeometry(1, 1, 14, 14), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const u = p.getX(i), s = .5 - p.getY(i), q = s * .5, cai = Math.max(0, q - .28), x = -.03 + u * (.36 - .05 * s), z = q < .28 ? .31 + q : .59 + Math.sin(Math.min(1.5, cai * 7)) * .06, y = COLO + .03 + (q < .28 ? Math.sin(u * 8 + s * 6) * .008 - Math.abs(u) * .02 : -cai * .9); p.setXYZ(i, x + Math.sin(s * 6) * .014, y, z + (cai ? Math.sin(u * 15) * .014 * Math.min(1, cai * 12) : 0)); uv.setXY(i, (u + .5) * 2, (1 - s) * 1.6 + .2); } g.computeVertexNormals();
    // a manga: achatada, com o punho dobrado na mão esquerda
    const manga = new T.TubeGeometry(new T.CatmullRomCurve3([V(.13, COLO + .035, .36), V(.19, COLO + .07, .42), V(.14, .67, .495), V(.02, .69, .515), V(-.09, .655, .53)]), 26, 1, 12), q = manga.attributes.position; { const meio = V(0, 0, 0), d = V(0, 0, 0), por = 13; for (let a = 0; a < q.count; a += por) { meio.set(0, 0, 0); for (let i = 0; i < por - 1; i++) meio.add(d.fromBufferAttribute(q, a + i)); meio.multiplyScalar(1 / (por - 1)); const s = a / (q.count - por), r = .058 - .012 * s; for (let i = 0; i < por; i++) { d.fromBufferAttribute(q, a + i).sub(meio); q.setXYZ(a + i, meio.x + d.x * r, meio.y + d.y * r * .62 + Math.sin(s * 34 + i) * .0022, meio.z + d.z * r); } } } manga.computeVertexNormals(); { const w = manga.attributes.uv; for (let i = 0; i < w.count; i++) w.setXY(i, w.getY(i), 1.75 - w.getX(i) * 1.1); }
    const mt = pano(0xffffff, tecido); mt.emissiveIntensity = .12; for (const k of [g, manga]) { const o = new T.Mesh(k, mt); o.castShadow = o.receiveShadow = true; roupa.add(o); }
    const rem = new T.Mesh(new T.BoxGeometry(.062, .005, .05), pano(0xc9a24a)); rem.position.set(.03, .7225, .512); rem.rotation.z = -.04; roupa.add(rem); // o remendo que ela tá pregando
  }
  const PONTO = V(-.004, .723, .512);          // onde a agulha entra
  const cobre = new T.MeshStandardMaterial({ color: 0xc8803f, metalness: .75, roughness: .3, emissive: 0x6a3410, emissiveIntensity: .7 }), agulha = new T.Mesh(mergeGeometries([new T.CylinderGeometry(.0035, .0008, .12, 6), new T.TorusGeometry(.005, .0014, 4, 8).translate(0, .062, 0)]), cobre); raiz.add(agulha);
  const linha = new T.Mesh(new T.CylinderGeometry(.0016, .0016, 1, 4).translate(0, .5, 0), new T.MeshBasicMaterial({ color: 0xe8d6b0 })); raiz.add(linha);

  // ---------- a manta da rede: cobre do pé à cintura, no relevo do corpo dela, com a beirada dobrada ----------
  const manta = new T.Group(); raiz.add(manta); {
    const folha = (y0, y1, sobe, n) => { const g = new T.PlaneGeometry(1, 1, 22, n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, y = mix(y0, y1, p.getY(i) + .5), x = u * .6, topo = .47 + .05 * suave((y - .55) / .25) - .16 * (1 - suave((y + .06) / .24)), a = Math.min(1, Math.abs(u) * 1.02), z = topo * Math.pow(Math.max(0, 1 - a * a * a * a), .5) - .05 * a; p.setXYZ(i, x * (1 - .05 * Math.sin(y * 9 + u * 2)), y, z + sobe + Math.sin(x * 13 + y * 6) * .008 + Math.sin(y * 21 - x * 4) * .006); } g.computeVertexNormals(); return g; };
    const t = tx.rede.clone(); t.repeat.set(3, 3); t.needsUpdate = true; const corpo = new T.Mesh(folha(-.1, .74, .012, 16), pano(0x6f8f93, t)), dobra = new T.Mesh(folha(.62, .76, .03, 4), pano(0xd8c8a4, t)); for (const o of [corpo, dobra]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; manta.add(o); }
  }

  const E = { c: 0, f: 0, ox: .1, oy: 0, t: Math.random() * 9 }, D = [0, 0, 0], L = [0, 0, 0], q1 = new T.Quaternion(), q2 = new T.Quaternion(), a1 = V(0, 0, 0), a2 = V(0, 0, 0), cab = V(0, 0, 0), CIMA = V(0, 1, 0);
  const leva = (o, a, b, k) => { for (let i = 0; i < 3; i++) o[i] = mix(a[i], b[i], k); return o; };
  // e: { deitada, costura, fala, tosse (0 a 1), ar (-1 a 1, a respiração), dorme, pisca, alvo (pra quem ela olha; null = olha pro que tá fazendo) }
  function passo(dt, e) {
    E.t += dt; const t = E.t, K = (x) => 1 - Math.exp(-dt * x), c = E.c = mix(E.c, e.costura ? 1 : 0, K(4)), f = E.f = mix(E.f, e.fala ? 1 : 0, K(5)), tosse = e.tosse || 0, treme = tosse * Math.abs(Math.sin(t * 13)), ar = e.ar || 0, deita = !!e.deitada;
    m.passo(dt, 'parado'); roupa.visible = agulha.visible = linha.visible = c > .02 && !deita; manta.visible = deita; m.o.position.y = deita ? 0 : DESCE;
    // pra onde a cabeça vai: metade no pescoço, metade na cabeça. Costurando, ela olha a agulha
    let lado = 0, sobe = deita ? -.1 : mix(.12, .5, c);
    if (e.alvo && !e.dorme) { m.ossos.Head.getWorldPosition(cab); a1.copy(e.alvo).sub(cab); raiz.getWorldQuaternion(q1).invert(); a1.applyQuaternion(q1); a1.y -= .06; lado = lim(Math.atan2(a1.x, a1.z), -1.05, 1.05) * (1 - (e.gole || 0)); sobe = lim(-Math.atan2(a1.y, Math.hypot(a1.x, a1.z)), -.55, .5); }
    if (e.gole) sobe = mix(sobe, .3, e.gole); // bebendo, ela olha a cuia
    E.ox = mix(E.ox, sobe, K(3.5)); E.oy = mix(E.oy, lado, K(3.5)); const sim = f * Math.sin(t * 5.2) * .035, ox = E.ox + sim + treme * .3 + ar * .012, oy = E.oy + f * Math.sin(t * 1.7) * .05, tomba = Math.sin(t * .6) * .03 + f * Math.sin(t * 1.15) * .04;
    const pose = deita ? { ...ESTICADA, Spine: [['x', .03 + treme * .16]], Spine1: [['x', .03 + treme * .12 - ar * .02]] } : { ...PERNA, Spine: [['x', .1 + treme * .16 + c * .05], ['z', Math.sin(t * .45) * .012]], Spine1: [['x', .08 + treme * .14 - ar * .014 + c * .05]] };
    pose.Neck = [['x', .06 + ox * .45], ['y', oy * .45]]; pose.Head = [['x', ox * .55], ['y', oy * .55], ['z', tomba]]; pose.LeftArm = [['z', -1.25]]; pose.RightArm = [['z', 1.25]];
    m.oficio(1, pose);
    if (deita) { leva(L, [.13, .86, .42 + ar * .012], [.1, .92, .44], tosse); leva(D, [-.1, .8, .42 + ar * .012], [-.06, 1.12, .56], tosse); if (e.cuia > .01) { raiz.worldToLocal(a1.copy(e.cuiaP)); const k = suave(e.cuia); leva(L, L, [a1.x + .115, a1.y - .06, a1.z - .02], k); leva(D, D, [a1.x - .115, a1.y - .06, a1.z - .02], k); } /* as duas mãos vão na cuia, onde ela estiver */ m.mao('Left', L); m.mao('Right', D); manta.scale.z = 1 + ar * .018; }
    else {
      // o ponto: fura, puxa a linha comprida, volta. A mão direita faz tudo; a esquerda só segura a manga
      const u = (t / 2.7) % 1, puxa = u < .16 ? 0 : u < .55 ? suave((u - .16) / .39) : 1 - suave((u - .55) / .4), fura = u < .16 ? Math.sin(u / .16 * Math.PI) : 0;
      const cose = [-.115 - puxa * .27, .715 + puxa * .2 - fura * .014, .425 + puxa * .07 + fura * .03], calma = [-.15, .615, .37], conta = [-.27 + Math.sin(t * 1.9) * .05, .8 + Math.sin(t * 2.7) * .05, .45 + Math.sin(t * 1.3) * .03];
      leva(D, calma, conta, f * .9 * (1 - c)); leva(D, D, cose, c); leva(D, D, [-.1, .94 - treme * .03, .49], suave(tosse * 1.4)); leva(L, [.15, .6, .37], [.13, .67, .41], c); m.mao('Left', L, [.75, -.55, -.35]); m.mao('Right', D, [.75, -.5, -.35]);
      if (c > .02) { // a agulha sai da ponta dos dedos; furando, aponta pro pano; puxando, a linha vem atrás dela
        const h = m.ossos.RightHand; h.updateWorldMatrix(true, false); a1.set(0, .115, .01).multiplyScalar(1 / m.o.scale.x); h.localToWorld(a1); raiz.worldToLocal(a1); a2.copy(PONTO).sub(a1).normalize(); q1.setFromUnitVectors(a2.clone().negate(), CIMA).invert(); q2.setFromUnitVectors(CIMA, a1.clone().sub(PONTO).normalize()); const vira = puxa > .04; agulha.quaternion.copy(q2); if (vira) agulha.rotateX(Math.PI); agulha.position.copy(a1).addScaledVector(a2, vira ? -.03 : .045); agulha.scale.setScalar(c);
        a1.copy(agulha.position).addScaledVector(a2, vira ? .06 : -.062); a2.copy(a1).sub(PONTO); const d = Math.max(.001, a2.length()); linha.position.copy(PONTO); linha.quaternion.setFromUnitVectors(CIMA, a2.normalize()); linha.scale.set(1, d * c, 1); }
    }
    m.pisca(e.dorme ? 1 : Math.max(e.pisca || 0, tosse * .9)); m.boca(Math.max(e.boca || 0, tosse * (.4 + .5 * Math.abs(Math.sin(t * 13))))); m.olha(e.dorme ? null : e.alvo ? e.alvo : c > .5 && !deita ? raiz.localToWorld(a1.copy(PONTO)) : null, dt);
  }
  return { passo, manta, roupa };
}
