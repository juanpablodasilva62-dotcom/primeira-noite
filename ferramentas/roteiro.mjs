// O roteiro inteiro do jogo, na ordem em que acontece, tirado de src/falas.js.
//   node ferramentas/roteiro.mjs          escreve o ROTEIRO.md
//   node ferramentas/roteiro.mjs falta    lista as falas que ainda não têm voz, por personagem, com o tanto de letras (é o que custa crédito)
//   node ferramentas/roteiro.mjs json     todas as falas ditas em voz alta, pras outras ferramentas: [{ quem, texto, onde, voz }]
import { readFileSync, writeFileSync } from 'node:fs';
import * as F from '../src/falas.js';
const RAIZ = new URL('../', import.meta.url), ler = (a) => readFileSync(new URL(a, RAIZ), 'utf8');
const VOZES = JSON.parse(ler('vozes/lista.json')), NUM = Object.fromEntries([...ler('src/lembrancas.js').matchAll(/^ {2}(ferreiro|vo|acaua|menina|oleira): ([\d.]+)/gm)].map((m) => [m[1], +m[2]]));
const quemE = (q) => q || F.NARRADOR, tem = (q, t) => !!VOZES[`${quemE(q)}|${t}`], ditas = [];
const L = [], tit = (t) => L.push('', `## ${t}`, ''), sub = (t) => L.push('', `### ${t}`, ''), nota = (t) => L.push(`_${t}_`, ''), aviso = (t) => L.push(`- na tela: ${typeof t === 'string' ? t : Array.isArray(t) ? t.join(' / ') : t.mouse}`);
const fala = (l, onde) => { for (const [q, t] of l) { ditas.push({ quem: quemE(q), texto: t, onde, voz: tem(q, t) }); L.push(`- ${q ? `**${q}:** ` : ''}${q ? t : `*${t}*`}${tem(q, t) ? ' (voz)' : ''}`); } };
const cena = (...ids) => { for (const id of ids) fala(F.FALAS[id], id); }, objetivo = (id) => { const [o, p] = F.RUMO[id]; L.push(`> Objetivo: **${o}**${p ? `. ${p}.` : ''}`, ''); };
const papo = (id) => { const q = F.PAPO[id]; fala(q.oi, id); for (const g of q.perguntas) { L.push('', `Você pergunta: **${g.p}**${g.obrigatoria ? '' : ' (opcional)'}`, ''); fala(g.r, id); } L.push('', `Ou: **${F.TCHAU}**`); };
const escolha = (e) => { const [p, ops] = F.ESCOLHA[e]; L.push('', p ? `Escolha: ${p}` : 'Escolha:'); for (const [o, d] of ops) L.push(`- **${o}**${d ? `. ${d}` : ''}`); L.push(''); };
const A = F.AVISO, por = (id) => `${Math.round(NUM[id] * (NUM[id] > 1 ? 1 : 100))}%`;

L.push('# Roteiro', '', 'Tudo o que o jogo diz, na ordem em que acontece. Este arquivo é gerado: pra mudar um texto, mude em `src/falas.js` e rode `node ferramentas/roteiro.mjs`.', '', '"(voz)" quer dizer que a fala já foi gravada. As outras saem só na legenda. No toque, os avisos trocam o nome da tecla pelo do botão.');
tit('Abertura'); nota('Seis quadros, só com legenda: a vila de tarde, a Oleira soprando luz (o chão perde a cor e ganha de volta), o chão cinza da beira da estrada, um mascarado da Vigília de noite, a vó sentada em casa, o pote vazio.'); for (const t of F.ABRE) L.push(`- *${t}*`);
tit('Em casa, de tarde'); objetivo('casa'); cena('casa');
tit('A vila'); objetivo('vila'); aviso(A.anda); aviso(A.mapa); aviso(A.prancha); L.push('', 'Se você tenta sair da vila antes da hora:', ''); aviso(A.longe); aviso(A.longe2);
sub('Oleira'); papo('oleira'); L.push(''); aviso(A.moringa);
sub('Ferreiro'); papo('ferreiro'); L.push(''); objetivo('pecas'); aviso(A.pecasVai); for (const k of ['cabo', 'olho', 'corda']) aviso(F.PECA[k][1]); aviso(A.pecasTodas); L.push(''); objetivo('montar'); fala(F.MONTOU, 'ferreiro'); L.push(''); objetivo('treino1'); for (const k of ['piao', 'piaoLonge']) aviso(A[k]); aviso('Ferreiro: ' + F.TREINO.vira[0]); objetivo('treino2'); for (const k of ['piaoGira', 'piaoPegou', 'piaoPassou', 'barras']) aviso(A[k]); aviso('Ferreiro: ' + F.TREINO.vira[1]); objetivo('treino3'); aviso(A.piaoForte); fala(F.TREINO.cantou, 'treino'); L.push('', 'Se você demora demais:', ''); fala(F.TREINO.chega, 'treino');
sub('Acauã'); papo('acaua'); L.push(''); aviso(A.marca);
sub('Menina-quati, escondida na moita (opcional)'); papo('menina');
tit('A menina para você no caminho'); objetivo('menina'); aviso(A.menina); cena('some', 'mostra'); nota('A luz sobe do chão até a mão dela, e em volta a terra perde a cor. Ela devolve, e a cor volta.'); cena('agora'); aviso(A.tenta); aviso(A.soAr); cena('nunca', 'grita');
tit('A noite em casa'); objetivo('conta'); cena('noite', 'falha'); escolha('sair'); L.push('Se você espera:', ''); cena('espera'); escolha('sair2');
sub('Na porta: a primeira lembrança'); L.push(F.ESCOLHA.primeira, ''); for (const id of ['ferreiro', 'vo', 'menina']) L.push(`- **${F.LEMBRANCA[id].nome}**. ${F.LEMBRANCA[id].sente} Na visão: ${F.LEMBRANCA[id].lembra}`);
tit('A ida: a estrada e a mata'); objetivo('ida'); for (const k of ['sai', 'vigilia', 'cheira', 'cheirou', 'casco', 'facho', 'oleo', 'semPrancha', 'lume', 'velho', 'fim']) aviso(A[k]);
tit('A folha'); objetivo('folha'); aviso(A.fechada); aviso(A.volta); aviso(A.soAr1); aviso(A.soAr2); aviso(A.puxa); nota('A luz sai branca. A folha abre, e o chão em volta fica cinza. Dessa vez a cor não volta.'); cena('saiu'); nota('Silêncio.'); cena('branca'); aviso(A.viraram); aviso(A.semente);
tit('A volta: a Vigília caça você'); objetivo('volta'); objetivo('ferver'); for (const k of ['branco', 'corre', 'sopro', 'mica', 'percebeu', 'viu', 'moita', 'fareja', 'prendeu']) aviso(A[k]);
sub('Quem te caça'); for (const id of ['batedor', 'trancado', 'breu']) L.push(`- ${F.MASCARADO[id].quem}`);
sub('A luta'); for (const k of ['golpe', 'raspou', 'guarda', 'quebrou', 'apagou', 'bola', 'voltou', 'beber', 'secou', 'usaMica', 'cegou', 'micaErrou', 'naoPrendeu']) aviso(A[k]);
sub('Quando você cai'); for (const id of ['batedor', 'trancado', 'breu']) L.push(`- **${F.MASCARADO[id].causa[0]}** ${F.MASCARADO[id].causa[1]}`); aviso(A.escapou);
sub('O pouso: descansar, devolver lume e lembrar'); for (const k of ['pouso', 'noPouso', 'lume2', 'descansa', 'alerta', 'descansou', 'descansou2', 'pinhao', 'ouviram', 'semPinhao']) aviso(A[k]); L.push('', F.ESCOLHA.mais, ''); for (const [id, l] of Object.entries(F.LEMBRANCA)) L.push(`- **${l.nome}**. ${l.diz(por(id))} Na visão: ${l.lembra}`);
tit('O Acendedor, no terreiro velho'); objetivo('chefe'); cena('duelo'); for (const k of ['semMoita', 'anel', 'quebrouVidro', 'prendeuChefe', 'roda', 'rodaAcesa', 'portaAcesa']) aviso(A[k]); L.push('', 'Quando você cai:', ''); for (const c of Object.values(F.MASCARADO.chefe)) L.push(`- **${c[0]}.** ${c[1]}`); L.push('', 'Quando o lampião dele apaga:', ''); cena('caiu'); aviso(A.escuro);
tit('O remédio no pouso'); for (const k of ['ferve', 'ferveuPouso', 'bebeuRem']) aviso(A[k]);
tit('De volta em casa'); objetivo('entra'); cena('remedio'); escolha('panela'); objetivo('remedio'); for (const k of ['brasa', 'isso', 'chamaAlta', 'ferveu']) aviso(A[k]); cena('bebe'); L.push('', 'Se ferveu no pouso e não bebeu nada:', ''); cena('inteiro'); L.push('', 'Se bebeu do remédio no caminho:', ''); cena('pouco'); L.push(''); cena('panela', 'bronca');
sub('O rádio'); objetivo('radio'); aviso(A.radio); cena('radio'); escolha('radio'); L.push('Se responde:', ''); cena('responde'); fala([F.FALAS.pergunta[0]], 'pergunta'); L.push('', 'Se desliga:', ''); cena('desliga'); fala([F.FALAS.pergunta[1]], 'pergunta');
sub('Conta pra vó'); objetivo('contaVo'); cena('conta'); for (const [id, q, de, ate] of [['denovo', 'Só se você soprou branco na fuga:'], ['devolveu', 'Só se você devolveu lume pra terra:'], ['porta', 'Sempre:', 0, 1], ['outros', 'Só se você apagou lampião no caminho:'], ['porta', 'Sempre:', 1], ['quieta', 'E ela:']]) { L.push('', q, ''); fala(F.FALAS[id].slice(de, ate), id); }
tit('Amanhece'); cena('aula'); nota('Ela vem correndo do terreiro até a sua porta e acende a luz amarela na palma. Acaba aí: o que ele vai aprender fica pro próximo capítulo.'); L.push(`**${F.FIM.titulo}**`, '', F.FIM.abre, ''); for (const [q, t] of [['Se desligou', F.FIM.respondeu[0]], ['Se respondeu', F.FIM.respondeu[1]], ['Remédio do pouso inteiro', F.FIM.bebeu[0]], ['Bebeu do remédio no caminho', F.FIM.bebeu[1]], ['Folha toda na panela', F.FIM.guardou[0]], ['Guardou um pedaço', F.FIM.guardou[1]], ['Se soprou branco de novo na fuga', F.FIM.porta], ['Se não soprou, mas apagou algum lampião', F.FIM.parado], ['Se devolveu o lume que tirou', F.FIM.broto], ['Se não devolveu', F.FIM.dorme]]) L.push(`- ${q}: ${t}`);
sub('No modo "Só a fuga"'); L.push(`- ${F.FIM.soLimpo}`, `- Se soprou branco no caminho: ${F.FIM.soCinza}`);
tit('A história até aqui, na tela do mapa'); nota('Cada frase entra quando a coisa acontece.'); for (const [, t] of F.ATE_AQUI) L.push(`- ${t}`);

const modo = process.argv[2];
if (modo === 'json') console.log(JSON.stringify(ditas, null, 1));
else if (modo === 'falta') { const f = {}; for (const d of ditas) if (!d.voz) (f[d.quem] ||= new Set()).add(d.texto); let n = 0; for (const [q, s] of Object.entries(f)) { const c = [...s].join(' ').length; n += c; console.log(`${q}: ${s.size} falas, ${c} letras`); for (const t of s) console.log(`  ${t}`); } console.log(`total: ${n} letras`); }
else { writeFileSync(new URL('ROTEIRO.md', RAIZ), L.join('\n').replace(/\n{3,}/g, '\n\n') + '\n'); console.log(`ROTEIRO.md: ${L.length} linhas, ${ditas.length} falas, ${ditas.filter((d) => d.voz).length} com voz`); }
