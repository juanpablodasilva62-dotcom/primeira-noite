// a cena da menina com mouse/teclado e com toque: o botão de soprar aparece, sopra, e não sai branco
const { chromium } = require('playwright'), { ajuda } = require('./robo.js');
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const prepara = async (p) => { await p.evaluate(ajuda); return p.evaluate(() => { const J = window.J; window.passo = (n) => { for (let i = 0; i < n; i++) J.atualizar(1 / 60); }; window.txt = () => document.getElementById('dica').textContent;
  J.solto(true); J.comecar(); passo(5); for (let i = 0; i < 60 && J.j.fase === 'casa'; i++) { passo(40); J.falar(); }
  vizinhos(passo); passo(300);
  const m = J.MENINA.p; J.P.x = m.x - 1.6; J.P.z = m.z + 2.2; J.P.yaw = Math.atan2(-(m.x - J.P.x), -(m.z - J.P.z)); for (let i = 0; i < 40 && J.j.men < 5; i++) { passo(40); if (J.j.men !== 4) J.falar(); } passo(10); return { men: J.j.men, dica: txt() }; }); };
const estado = (p) => p.evaluate(() => ({ men: J.j.men, brancos: J.j.brancos, dica: txt(), botao: document.getElementById('sopra').hidden ? '(escondido)' : document.getElementById('sopra').textContent, carga: getComputedStyle(document.getElementById('carga')).display === 'none' || document.getElementById('carga').hidden ? '(escondida)' : document.getElementById('carga').textContent.trim(), classe: document.body.className }));
(async () => {
  const b = await chromium.launch({ args: ARGS });
  // 1. mouse e teclado
  let p = await b.newPage({ viewport: { width: 1280, height: 720 } }); let erros = []; p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 400)));
  await p.goto('http://localhost:8765/#teste'); await p.waitForFunction(() => window.J, null, { timeout: 240000 });
  console.log('MOUSE chegou na vez de soprar', JSON.stringify(await prepara(p)), JSON.stringify(await estado(p)));
  await p.mouse.move(640, 360); await p.mouse.click(640, 360, { button: 'right' }); await p.evaluate(() => passo(20)); console.log('  botão direito:', JSON.stringify(await estado(p)));
  await p.evaluate(() => { for (let i = 0; i < 40 && J.j.men < 7; i++) { passo(40); J.falar(); } passo(90); J.P.x -= 6; passo(30); }); console.log('  cena acabou:', JSON.stringify(await estado(p)));
  await p.keyboard.press('KeyE'); await p.evaluate(() => passo(20)); console.log('  tecla E sozinho:', JSON.stringify(await estado(p)));
  await p.evaluate(() => passo(200)); await p.mouse.click(640, 360, { button: 'right' }); await p.evaluate(() => passo(20)); console.log('  botão direito sozinho:', JSON.stringify(await estado(p)));
  await p.evaluate(() => passo(200)); await p.mouse.click(640, 360, { button: 'left' }); await p.evaluate(() => passo(20)); console.log('  botão esquerdo sozinho (não sopra):', JSON.stringify(await estado(p)));
  console.log('  ERROS', erros); await p.close();
  // 2. toque
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36' });
  p = await ctx.newPage(); erros = []; p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 400)));
  await p.goto('http://localhost:8765/#teste'); await p.waitForFunction(() => window.J, null, { timeout: 240000 });
  await p.touchscreen.tap(900, 300); console.log('TOQUE chegou na vez de soprar', JSON.stringify(await prepara(p)));
  await p.touchscreen.tap(900, 300); await p.evaluate(() => passo(5)); console.log('  ', JSON.stringify(await estado(p)));
  await p.evaluate(() => { J.ver(); }); await p.screenshot({ path: 'cena-toque.png' });
  const toca = async (id) => { const r = await p.evaluate((id) => { const q = document.getElementById(id).getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, id); await p.touchscreen.tap(r[0], r[1]); await p.evaluate(() => passo(20)); };
  await toca('sopra'); console.log('  tocou em Soprar:', JSON.stringify(await estado(p)));
  await p.evaluate(() => { for (let i = 0; i < 40 && J.j.men < 7; i++) { passo(40); J.falar(); } passo(90); J.P.x -= 6; passo(30); }); console.log('  cena acabou:', JSON.stringify(await estado(p)));
  await toca('sopra'); console.log('  tocou em Soprar sozinho:', JSON.stringify(await estado(p)));
  console.log('  ERROS', erros); await b.close();
})();
