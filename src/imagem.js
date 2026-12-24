// Acabamento da imagem: brilho em volta da luz, cor e borda escura.
import * as T from '../lib/three.js';
export function criarImagem(r) {
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), cena = new T.Scene(), q = new T.Mesh(tri); q.frustumCulled = false; cena.add(q);
  const vs = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const M = (f, un) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u; uniform sampler2D a, b, c; uniform vec2 p; uniform float noite;' + f, uniforms: un, depthTest: false, depthWrite: false });
  const o = { type: T.HalfFloatType, depthBuffer: false }, cheia = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), m1 = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, o)), m2 = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, o));
  const claro = M('void main(){ vec3 k = vec3(0.); for(int i=0;i<4;i++){ vec2 d = vec2(i%2==0?-1.:1., i<2?-1.:1.) * p; k += min(texture2D(a, u+d).rgb, vec3(8.)); } k *= .25; float l = max(k.r, max(k.g, k.b)); gl_FragColor = vec4(k * smoothstep(.85, 2.2, l), 1.); }', { a: { value: null }, p: { value: new T.Vector2() } });
  const borra = M('void main(){ vec3 k = texture2D(a,u).rgb*.227; k += (texture2D(a,u+p*1.385).rgb + texture2D(a,u-p*1.385).rgb)*.316; k += (texture2D(a,u+p*3.23).rgb + texture2D(a,u-p*3.23).rgb)*.0703; gl_FragColor = vec4(k,1.); }', { a: { value: null }, p: { value: new T.Vector2() } });
  // raios de sol: do pixel até o sol, soma só o que é céu claro (folha e tronco tampam)
  const m3 = new T.WebGLRenderTarget(4, 4, o);
  const raio = M(`uniform vec2 s; void main(){ vec2 d = (s - u) / 26.; float j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); vec2 q = u + d * j; float pe = 1.; vec3 k = vec3(0.);
    for (int i = 0; i < 26; i++) { vec2 b_ = step(vec2(0.), q) * step(q, vec2(1.)); vec3 c_ = min(texture2D(a, q).rgb, vec3(7.)); k += c_ * smoothstep(1.1, 3.2, c_.r) * pe * b_.x * b_.y; q += d; pe *= .955; }
    gl_FragColor = vec4(k / 26., 1.); }`, { a: { value: null }, s: { value: new T.Vector2() } });
  const fim = M(`uniform sampler2D ra; uniform float forca, rapido, tempo; void main(){ vec3 k;
    if (rapido > .01) { k = vec3(0.); vec2 c_ = (u - vec2(.5, .47)) * rapido * .05; for (int i = 0; i < 7; i++) k += min(texture2D(a, u - c_ * float(i) / 6.).rgb, vec3(12.)); k /= 7.; } else k = texture2D(a,u).rgb;
    k += texture2D(b,u).rgb*.24 + texture2D(c,u).rgb*.38 + texture2D(ra,u).rgb * forca;
    float l = dot(k, vec3(.3,.55,.15)); k = mix(vec3(l), k, 1.0); k += vec3(.004,.006,.013) * (1.-smoothstep(0.,.35,l)); // sombra puxa pro azul
    vec2 d = u-.5; k *= 1. - dot(d,d) * mix(.7, .95, noite); k *= 1. + (fract(sin(dot(gl_FragCoord.xy + tempo, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .045; gl_FragColor = vec4(k,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`, { a: { value: cheia.texture }, b: { value: m1[0].texture }, c: { value: m2[0].texture }, noite: { value: 0 }, ra: { value: m3.texture }, forca: { value: 0 }, rapido: { value: 0 }, tempo: { value: 0 } });
  const passa = (m, para) => { q.material = m; r.setRenderTarget(para); r.render(cena, cam); }, t = new T.Vector2(), olho = new T.Vector3(), alvo = new T.Vector3();
  return {
    ligada: true, so: false,
    // aparelho no limite: sem brilho em volta da luz, mas pelo mesmo caminho, pra não recompilar nada no meio do jogo
    simples(sim) { if (sim === this.so) return; this.so = sim; if (sim) this.limpa(); },
    limpa() { for (const x of [m1[0], m2[0], m3]) { r.setRenderTarget(x); r.clear(); } r.setRenderTarget(null); },
    leve(sim) { if (this.boa === undefined) this.boa = cheia.samples; const n = sim ? 0 : this.boa; if (cheia.samples !== n) { cheia.samples = n; cheia.dispose(); } },
    ajustar() { r.getDrawingBufferSize(t); const w = t.x, h = t.y; cheia.setSize(w, h); m3.setSize(w >> 2, h >> 2); for (const x of m1) x.setSize(w >> 2, h >> 2); for (const x of m2) x.setSize(w >> 4, h >> 4); if (this.so) this.limpa(); },
    // confere se o aparelho aguenta esse acabamento; se não, cai pro desenho direto
    testar() {
      const gl = r.getContext(), px = new Uint8Array(4);
      for (const amostras of [4, 0]) {
        cheia.samples = amostras; cheia.dispose(); this.ajustar(); gl.getError();
        r.setRenderTarget(cheia); r.setClearColor(0x9a9a9a, 1); r.clear();
        claro.uniforms.a.value = cheia.texture; passa(claro, m1[0]); passa(claro, m2[0]); fim.uniforms.noite.value = 0; passa(fim, null);
        gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        if (px[0] + px[1] + px[2] > 90 && !gl.getError()) { r.setClearColor(0x000000, 1); return true; }
      }
      r.setClearColor(0x000000, 1); r.setRenderTarget(null); this.ligada = false; return false;
    },
    preparar(cenaJogo, camJogo) { if (!this.ligada) return; r.setRenderTarget(cheia); r.compile(cenaJogo, camJogo); r.setRenderTarget(null); },
    desenhar(cenaJogo, camJogo, noite, sol, rapido = 0) {
      if (!this.ligada) { r.setRenderTarget(null); r.render(cenaJogo, camJogo); return; }
      r.setRenderTarget(cheia); r.render(cenaJogo, camJogo);
      const sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
      if (this.so) { fim.uniforms.forca.value = 0; fim.uniforms.rapido.value = rapido; fim.uniforms.noite.value = noite; passa(fim, null); r.shadowMap.autoUpdate = sm; return; }
      claro.uniforms.a.value = cheia.texture; claro.uniforms.p.value.set(1 / cheia.width, 1 / cheia.height); passa(claro, m1[0]);
      const bl = (de, para, x, y) => { borra.uniforms.a.value = de.texture; borra.uniforms.p.value.set(x / de.width, y / de.height); passa(borra, para); };
      bl(m1[0], m1[1], 1, 0); bl(m1[1], m1[0], 0, 1); bl(m1[0], m2[1], 2, 0); bl(m2[1], m2[0], 0, 1); bl(m2[0], m2[1], 1.6, 0); bl(m2[1], m2[0], 0, 1.6);
      let f = 0; if (sol && noite < .9) { olho.set(0, 0, -1).transformDirection(camJogo.matrixWorld); const frente = olho.dot(alvo.copy(sol).normalize()); if (frente > .12) { alvo.multiplyScalar(100).add(camJogo.position).project(camJogo); raio.uniforms.s.value.set(alvo.x * .5 + .5, alvo.y * .5 + .5); const fora = Math.max(Math.abs(alvo.x), Math.abs(alvo.y)); f = Math.min(1, (frente - .12) * 2.4) * Math.max(0, 1 - Math.max(0, fora - 1) * .9) * (1 - noite); } }
      if (f > .01) { raio.uniforms.a.value = cheia.texture; passa(raio, m3); bl(m3, m1[1], 1, 0); bl(m1[1], m3, 0, 1); bl(m3, m1[1], 2, 0); bl(m1[1], m3, 0, 2); }
      fim.uniforms.forca.value = f * .34; fim.uniforms.rapido.value = rapido; fim.uniforms.tempo.value = (performance.now() * .06) % 97;
      fim.uniforms.noite.value = noite; passa(fim, null); r.shadowMap.autoUpdate = sm;
    },
  };
}
