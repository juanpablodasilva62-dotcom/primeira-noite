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
  const fim = M(`void main(){ vec3 k = texture2D(a,u).rgb + texture2D(b,u).rgb*.28 + texture2D(c,u).rgb*.42;
    float l = dot(k, vec3(.3,.55,.15)); k = mix(vec3(l), k, 1.06); k += vec3(.010,.013,.030) * (1.-smoothstep(0.,.35,l)); // sombra puxa pro azul
    vec2 d = u-.5; k *= 1. - dot(d,d) * mix(.55, .95, noite); gl_FragColor = vec4(k,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`, { a: { value: cheia.texture }, b: { value: m1[0].texture }, c: { value: m2[0].texture }, noite: { value: 0 } });
  const passa = (m, para) => { q.material = m; r.setRenderTarget(para); r.render(cena, cam); }, t = new T.Vector2();
  return {
    ligada: true,
    ajustar() { r.getDrawingBufferSize(t); const w = t.x, h = t.y; cheia.setSize(w, h); for (const x of m1) x.setSize(w >> 2, h >> 2); for (const x of m2) x.setSize(w >> 4, h >> 4); },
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
    desenhar(cenaJogo, camJogo, noite) {
      if (!this.ligada) { r.setRenderTarget(null); r.render(cenaJogo, camJogo); return; }
      r.setRenderTarget(cheia); r.render(cenaJogo, camJogo);
      const sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
      claro.uniforms.a.value = cheia.texture; claro.uniforms.p.value.set(1 / cheia.width, 1 / cheia.height); passa(claro, m1[0]);
      const bl = (de, para, x, y) => { borra.uniforms.a.value = de.texture; borra.uniforms.p.value.set(x / de.width, y / de.height); passa(borra, para); };
      bl(m1[0], m1[1], 1, 0); bl(m1[1], m1[0], 0, 1); bl(m1[0], m2[1], 2, 0); bl(m2[1], m2[0], 0, 1); bl(m2[0], m2[1], 1.6, 0); bl(m2[1], m2[0], 0, 1.6);
      fim.uniforms.noite.value = noite; passa(fim, null); r.shadowMap.autoUpdate = sm;
    },
  };
}
