// Tudo o que o jogo diz, num lugar só: a abertura, as conversas, os avisos da tela, os objetivos e o resumo do mapa.
// Cada fala é [quem, o quê, gesto?]; quem vazio ('') é a narração.
// Mudou um texto? A voz antiga para de tocar sozinha e fica só a legenda, até gravar de novo (`node ferramentas/roteiro.mjs falta` lista o que falta).
// `node ferramentas/roteiro.mjs` junta tudo isto no ROTEIRO.md, na ordem em que acontece, com a marca de quem já tem voz.
export const VO = 'Vó Randu', EU = 'Potaba', VOZ = 'Voz', NARRADOR = 'Narrador', FE = 'Ferreiro', OL = 'Oleira', AC = 'Acauã', ME = 'Menina-quati', CH = 'Acendedor';

// ---------- a abertura: seis quadros, só legenda. Quem é você, onde tá, o que é luz branca, quem é a Vigília, o que a vó tem e o que falta ----------
// (ideia da IA, sem o sim do Juan) a Vigília vem em noite sem lua, porque no escuro a luz branca aparece de longe. É o motivo de ela estar na estrada justo hoje
export const ABRE = [
  'Você é o Potaba. Mora com a sua avó, a Vó Randu, nessa vila no meio do pinheiral.',
  'Aqui todo mundo sopra luz amarela: acende forno, abre folha, alumia caminho. Pede pra terra e devolve. Você nunca aprendeu.',
  'Quem puxa da terra e não devolve solta luz branca. Em volta dela o chão morre e fica cinza. O mundo já acabou assim, uma vez.',
  'Por isso existe a Vigília: gente de máscara de guará e lampião na mão. Em noite sem lua ela desce a estrada farejando luz. Quem não tem luz, ela deixa passar. Quem solta branco, ela caça.',
  // (dito pelo Juan) a vó planta fumo e fuma: por isso o peito. A folha é o que tira ela do fumo e alivia a dor, no chá, no bolo e na comida. Sem julgamento
  'A vó fumou cachimbo a vida inteira e planta o próprio fumo. O peito cobrou: tem três dias que piorou. O que tira ela do fumo e alivia a dor é a folha, no chá, no bolo, na comida. Quem prepara é você.',
  'Hoje a folha acabou. E hoje não tem lua.',
];

export const FALAS = {
  // ---------- em casa, de tarde ----------
  // o terceiro item de uma fala é o som ou o gesto que acontece junto com ela (ver `mostra` no jogo.js)
  casa: [[VO, 'Essa manga abriu de novo. Vem cá.'], ['', 'Ela costura a sua manga. A mão treme.', 'costura'], [VO, 'Quem te ensinou remédio?'], [EU, 'A senhora.'], [VO, 'Eu, não. Foi a minha panela, de tanto você queimar.'], [EU, 'E a senhora bebia.'], [VO, 'Bebia. E tô aqui.'], ['', 'Ela tosse.', 'tosse'], [EU, 'É o cachimbo, vó.'], [VO, 'Sem a folha, eu volto pro fumo.'],
    [VO, 'O pote secou, menino.'], [EU, 'Eu busco mais.'], [VO, 'Hoje não tem lua. É noite de Vigília.'], [EU, 'Eu não sopro, vó. Eles não querem nada comigo.'], [VO, 'Pergunta na vila. E volta com sol.'], ['', 'Ela ajeita o casco no cordão do seu pescoço. Faz isso toda vez que você sai.']],
  // ---------- a menina para você no caminho de casa ----------
  some: [[ME, 'Você não me viu!'], [ME, 'Na moita, se eu não mexo, ninguém me acha.'], [ME, 'Se eu corro, todo mundo ouve.']], // só se você ainda não conversou com ela na moita
  mostra: [[ME, 'Olha o que eu aprendi hoje.']], agora: [['', 'Amarela. Ela devolve, e a cor do chão volta.'], [ME, 'Agora você.']],
  nunca: [[ME, 'Nem um pouquinho?'], [EU, 'Nunca aprendi. Tinha a vó pra cuidar.'], [ME, 'Amanhã eu te ensino.']],
  grita: [['', 'O Acauã canta do telhado. É o aviso: a Vigília já saiu.']],
  // ---------- a noite ----------
  noite: [[EU, 'Ninguém tem, vó.'], [VO, 'Então amanhã.'], [EU, 'Tem um pé na mata.'], [VO, 'De noite, não.']],
  falha: [['', 'O peito dela para. Um tempo comprido. Depois volta, curto.']],
  espera: [['', 'Você espera. E para de novo, mais tempo que antes.']], // se você escolhe esperar o dia clarear
  // ---------- na folha: a primeira magia, em dois tempos ----------
  saiu: [[EU, 'Saiu. Saiu!']], branca: [[EU, 'A da menina não era branca.']],
  // ---------- o Acendedor, no terreiro velho ----------
  duelo: [[CH, 'Achei. Foi você que soprou branco.'], [EU, 'A minha vó precisa da folha.'], [CH, 'A terra também precisava.']],
  caiu: [[CH, 'Você nem sabe o que tirou, menino.']],
  // ---------- de volta em casa ----------
  remedio: [[EU, 'Voltei, vó. Aguenta aí.']],
  bebe: [[EU, 'Bebe. Devagar.'], ['', 'Ela bebe. O peito dela solta.']],
  // o remédio fervido no pouso: chegou inteiro, chegou pela metade ou você bebeu tudo
  inteiro: [[VO, 'Esse aí é do mato. Tá forte.'], [EU, 'Fervi no caminho. Nem provei.']],
  pouco: [[VO, 'Veio pouco.'], [EU, 'Bebi um tanto no caminho.'], [VO, 'Bebeu e chegou. Tá certo.']],
  panela: [[VO, 'Queimou a panela?'], [EU, 'Quase.']],
  bronca: [[VO, 'Eu falei o quê?'], [EU, 'De noite, não.'], [VO, 'E você foi.'], [EU, 'Fui.'], [VO, 'Com mascarado na estrada!'], [EU, 'E no terreiro.'], [VO, 'Esse eu ouvi. E não consegui levantar.'], [VO, 'Se a mata não te engole, quem te engole sou eu.'], ['', 'Você ri. Ri de alívio.'], [VO, 'Tá rindo do quê, menino?'], [EU, 'A senhora tá brigando.'], ['', 'Ela quase ri também.'], [VO, 'Vai dormir.']],
  radio: [[VOZ, 'Eu vi a sua luz.']],
  responde: [[EU, 'Quem é?'], ['', 'Ninguém responde.']],
  desliga: [['', 'Você desliga. O cristal demora a apagar.']],
  // ela pergunta: a primeira se você respondeu a voz, a segunda se desligou
  pergunta: [[VO, 'Com quem você tava falando?'], [VO, 'Que chiado foi esse?']],
  conta: [[EU, 'O rádio ligou sozinho. Falou comigo.'], [VO, 'Falou o quê?'], [EU, 'Que viu a minha luz.'], [VO, 'Que luz, menino?'], [EU, 'A folha tava fechada. Eu pus a mão na terra e soprei.'], [EU, 'Saiu branco, vó. O chão ficou cinza.']],
  denovo: [[EU, 'E eu fiz de novo, na volta.']], // só se você soprou na fuga
  porta: [[EU, 'O do terreiro era grande. Apaguei o lampião dele.'], [VO, 'Ele viu a porta?'], [EU, 'Não. Ficou no escuro.']], // sempre: sem apagar o lampião do Acendedor ninguém entra em casa
  outros: [[EU, 'E o de outros, no caminho.']], // só se você apagou lampião de mascarado comum
  devolveu: [[EU, 'Lá no pouso eu devolvi o lume que juntei.']], // só se você devolveu lume pra terra
  quieta: [['', 'Ela não briga. Fica quieta um tempo comprido.'], ['', 'Ela fecha a mão no casco que você leva no pescoço. E aperta.'], [VO, 'Nunca responde essa voz.']],
  // no amanhecer: ela veio cumprir o 'Amanhã eu te ensino.'
  aula: [[ME, 'Potaba! Hoje eu te ensino.']],
};

// ---------- a vila: você escolhe a pergunta, o vizinho responde ----------
// oi: o que ele diz quando você chega. perguntas: p é o que você pergunta (o botão), r é a resposta. obrigatoria: conta na busca da folha. depois: só aparece quando essa outra já foi respondida.
// da: o que acontece quando ele termina de responder (quem lê isso é o jogo.js)
export const PAPO = {
  oleira: { oi: [[OL, 'Potaba! A Randu melhorou?']], perguntas: [
    { id: 'folha', obrigatoria: 1, p: 'Não. E a folha do chá acabou. Você tem?', r: [[OL, 'Nem um talo. A última que eu tinha foi pra ela mesmo.'], [OL, 'Leva essa moringa, então. Barro meu: cansou, machucou, bebe um gole.']], da: 'moringa' },
    { id: 'sopro', p: 'Como é que vocês sopram luz?', r: [[OL, 'É troca. Você pede pra terra, acende e devolve. Aí a luz sai amarela.'], [OL, 'Quem puxa e não devolve solta luz branca. E o chão em volta morre: fica cinza.']] },
    { id: 'cinza', depois: 'sopro', p: 'Já soltaram luz branca aqui?', r: [[OL, 'Já, no tempo da mãe da minha mãe. Na beira da estrada tem o lugar.'], [OL, 'Ninguém devolveu, e até hoje não nasce nada ali.']] },
  ] },
  ferreiro: { oi: [[FE, 'Fala, Potaba.']], perguntas: [
    { id: 'folha', obrigatoria: 1, p: 'O remédio da vó acabou. Você tem a folha?', r: [[FE, 'Folha? Usei a última na minha mão. Olha o estado dela.'], [FE, 'Tem um pé na beira da mata. Mas ainda tá fechado.'], [FE, 'Só abre com luz soprada, e com a mão assim eu não sopro. Lampião não serve: eu já tentei.'], [FE, 'É longe: pra ir e voltar com sol, hoje já não dá. Amanhã cedinho eu vou lá com a Oleira.'], [FE, 'E o teu corta-pavio tá quase. A lâmina eu já bati. Falta o cabo, o olho e a corda.'], [FE, 'Quem vai usar é que busca. Me traz os três.']], da: 'pecas' },
    { id: 'curandeira', depois: 'folha', p: 'E se eu chamar a curandeira?', r: [[FE, 'A curandeira mora a uma noite daqui. A pé, que o carrinho tá sem óleo.']] },
    { id: 'radio', p: 'E o rádio da vó, tem conserto?', r: [[FE, 'E o rádio da tua vó, desiste. Abri três vezes. Aquilo não fala mais.']] },
  ] },
  acaua: { oi: [[AC, 'Potaba. Aqui em cima.']], perguntas: [
    { id: 'folha', obrigatoria: 1, p: 'Daí de cima, você vê folha de remédio?', r: [[AC, 'Um pé só, na pedra, do outro lado da estrada. Mas hoje nem eu ia lá.'], [AC, 'Hoje tem guará na estrada. É a Vigília.'], [EU, 'Guará? O bicho?'], [AC, 'É gente. Gente de lampião na mão.'], [AC, 'Máscara de lobo-guará. Nem pediram pro lobo.'], [AC, 'Eles caçam luz branca. Se não tem luz, só olham.'], [AC, 'Quem tem cheiro de luz, mesmo amarela, eles seguram até clarear.']], da: 'marca' },
    { id: 'motivo', depois: 'folha', p: 'O que eles têm contra luz branca?', r: [[AC, 'Onde sopram branco, o chão fica cinza.'], [AC, 'O mundo já acabou assim, uma vez.']] },
    { id: 'pegam', depois: 'folha', p: 'E quando eles pegam alguém?', r: [[AC, 'Levam pro conselho. De lá, ninguém volta na mesma noite.'], [AC, 'E o que bate de porta em porta é o Acendedor. O do lampião grande.']] },
  ] },
  menina: { oi: [[ME, 'Você não me viu!']], perguntas: [
    { id: 'some', p: 'Como é que você some assim?', r: [[ME, 'Na moita, se eu não mexo, ninguém me acha.'], [ME, 'Se eu corro, todo mundo ouve.']] },
    { id: 'lume', p: 'Você tem folha de remédio?', r: [[ME, 'Folha, não. Mas de noite a mata enche de vaga-lume.'], [ME, 'Eu junto o lume deles e devolvo pra terra, lá no pouso. Aí ela me lembra de coisa boa.']] },
  ] },
};
export const TCHAU = 'Tchau.';
// quando o Ferreiro ouve o cobre (ou desiste de esperar)
// (pedido do Juan) "ele tem que montar sua arma, a arma dele é especial": você busca as peças e o Ferreiro monta na sua frente.
// (ideia da IA, sem o sim do Juan) por que ela é especial: na vila todo mundo apaga lampião no sopro. Você não sopra, então o seu sopro é o cobre
export const MONTOU = [['', 'Ele encaixa a lâmina no cabo, assenta o olho de quartzo e aperta a corda.', 'monta'], [FE, 'Tem quem apague lampião no sopro. Você não sopra. O teu sopro é esse cobre.'], [FE, 'Teu corta-pavio ficou pronto. Cabo novo, pra você apagar os lampiões da vila.'], [FE, 'Bate ali no pião. Quero ouvir o cobre cantar.']];
export const PECA = {
  cabo: ['o cabo', 'O cabo: a vara que a vó deixou secando do lado de casa faz três invernos. Madeira que não racha.'],
  olho: ['o olho', 'O olho de quartzo: a Oleira poliu no barro fino. É ele que acende quando o golpe tá pronto.'],
  corda: ['a corda', 'A corda: algodão torcido com fio de cobre, do Acauã. É o que não deixa o cabo fugir da mão.'],
};
export const TREINO = {
  vira: ['Tá cantando. Agora ele responde: não fica na frente.', 'Isso. Sai primeiro, bate depois. Agora junta força.'], // na virada de cada etapa, só na legenda (ideia da IA, sem o sim do Juan)
  cantou: [[FE, 'Cantou bonito. Amanhã cedo você apaga os da vila.']],
  chega: [[FE, 'Deixa, tá escurecendo. Amanhã você treina mais.']],
};

// ---------- escolhas ----------
export const ESCOLHA = {
  sair: ['A vó não aguenta até amanhã. Você não tem cheiro de luz: a Vigília te deixa passar. Mas lá na pedra você vai ter que soprar, e nunca conseguiu.', [['Buscar a folha agora'], ['Esperar mais um pouco']]],
  sair2: ['Não dá pra esperar.', [['Buscar a folha agora']]],
  primeira: 'Você pega o corta-pavio e para na porta. Pra ter coragem, você lembra de quem?',
  mais: 'O lume que você juntou volta pra terra. Ela te devolve uma lembrança. Qual?',
  panela: ['Quanto da folha vai pra panela?', [['Tudo', 'Ela fica bem por mais dias.'], ['Guardar um pedaço', 'Pra plantar depois no chão que ficou cinza. O chá ajuda por menos dias.']]],
  radio: ['', [['Responder'], ['Desligar']]],
};

// ---------- avisos da tela. Quando o texto muda entre mouse e toque: { mouse, dedo } ----------
export const AVISO = {
  // de dia
  anda: { mouse: 'W, A, S, D andam. O mouse olha. Sai pela porta.', dedo: 'O dedo esquerdo anda, o direito olha. Sai pela porta.' },
  mapa: { mouse: 'P abre o mapa que a vó bordou na sua manga. O fio dele mostra o caminho no chão.', dedo: 'O botão Mapa abre o mapa que a vó bordou na sua manga. O fio dele mostra o caminho no chão.' },
  longe: 'Primeiro, a vila: alguém pode ter a folha.', longe2: 'Primeiro, conta pra vó.',
  menina: 'A menina quer te mostrar uma coisa.',
  tenta: { mouse: 'Tenta: botão direito sopra.', dedo: 'Tenta: aperta Soprar.' }, pecasVai: 'As três peças tão pela vila, cada uma com um brilho em cima. A seta mostra a mais perto.', pecasTodas: 'Você tem as três. Leva pro Ferreiro.',
  soAr: 'Nada. Só ar.', soAr1: { mouse: 'Nada. Só ar. Clica de novo.', dedo: 'Nada. Só ar. Aperta de novo.' },
  oleo: 'O carrinho tá sem óleo. Hoje é a pé.', semPrancha: 'A prancha ficou em casa. Hoje é a pé.', prancha: 'Sua prancha. Faz barulho demais: hoje fica em casa.',
  moringa: 'Você ganhou a moringa da Oleira.', marca: 'Você marca o lugar da folha no mapa.',
  // o pião do Ferreiro
  piao: { mouse: 'Chega perto e bate no lampião do pião: botão esquerdo.', dedo: 'Chega perto e bate no lampião do pião: botão Bater.' },
  piaoGira: { mouse: 'O pião gira e o saco volta. Sai da marca do chão: Espaço com A, S ou D desvia.', dedo: 'O pião gira e o saco volta. Sai da marca do chão: anda pro lado e aperta Pular.' },
  piaoLonge: 'Pegou no ar. Chega mais perto, de frente pro pião.', piaoPassou: 'Passou. Agora volta e bate: ele demora a girar de novo.', piaoPegou: 'O saco te pegou. Quando a marca fechar, você já tem que ter saído.',
  piaoForte: { mouse: 'Agora segura o botão esquerdo, espera a lâmina brilhar e solta.', dedo: 'Agora segura o Bater, espera a lâmina brilhar e solta.' },
  barras: 'No canto: a barra vermelha é a sua vida, a clara é o fôlego de bater e desviar. As bolinhas são os goles da moringa.',
  // a ida
  sai: { mouse: 'Shift corre, Espaço pula. Segue o fio no chão até a folha.', dedo: 'Correr e Pular ficam do lado direito. Segue o fio no chão até a folha.' },
  vigilia: 'Os mascarados são da Vigília. Eles farejam luz, e você não tem nenhuma. Por isso só olham.',
  cheira: 'Ele vem farejar se você tem luz. Você nunca soprou: deixa ele chegar.', cheirou: 'Ele te farejou e largou: você não tem cheiro de luz.',
  velho: 'Aqui o chão é cinza. Alguém soltou branco, faz muito tempo, e nada voltou a nascer.',
  lume: 'Vaga-lume: encosta neles pra juntar lume.', lume2: 'Esse brilho é lume: solta de vaga-lume e de lampião apagado. Devolve onde tem brasa acesa, e vira lembrança.',
  moita: 'Aqui dentro ninguém te vê.', fim: 'Daqui pra frente o mato fecha.',
  // a folha
  fechada: { mouse: 'É ela. Só abre com luz soprada. Você nunca conseguiu, mas hoje tem que sair: botão direito sopra.', dedo: 'É ela. Só abre com luz soprada. Você nunca conseguiu, mas hoje tem que sair: aperta Soprar.' }, soAr2: 'Só ar. E a vó não tem a noite inteira.', puxa: 'Você puxa com tudo.',
  volta: 'Volta pra folha.', viraram: 'Todas as cabeças viraram. A Vigília caça luz branca, e a sua saiu branca.',
  // a volta
  semente: 'Uma semente veio junto. Você planta no lugar.',
  branco: 'A folha tá na sua mão. Você puxou da terra e não devolveu: por isso a luz saiu branca, e agora a Vigília te caça.',
  corre: 'Leva a folha pra vó. Andando, eles não te ouvem. Parado numa moita dourada, você some.',
  facho: 'O lampião é o olho deles. Fora do facho, eles não te veem.',
  percebeu: 'Ele te percebeu. Sai da frente dele ou some numa moita dourada.',
  viu: { mouse: 'Ele te viu! Some numa moita dourada ou apaga o lampião dele: botão esquerdo bate.', dedo: 'Ele te viu! Some numa moita dourada ou apaga o lampião dele com o botão Bater.' }, viu2: 'Ele te viu!',
  fareja: 'Ele tá farejando. Não mexe.', casco: 'Ele viu o casco no seu pescoço. E foi embora.',
  escapou: 'Você se soltou e correu até a última moita. A folha ainda tá na sua mão.',
  sopro: { mouse: 'Botão direito sopra de novo: prende quem tá perto. Mas mata mais chão, e os outros vêm.', dedo: 'Soprar de novo prende quem tá perto. Mas mata mais chão, e os outros vêm.' },
  mica: { mouse: 'Na pedra da folha você pegou uma lasca de mica. Ela joga a luz do lampião de volta. A rodinha escolhe.', dedo: 'Na pedra da folha você pegou uma lasca de mica. Ela joga a luz do lampião de volta. O botão Trocar escolhe.' },
  prendeu: ['Prendeu! Bate ou corre.', 'Prendeu dois! Bate ou corre.'], naoPrendeu: 'Não prendeu ninguém. E agora eles sabem onde você tá.', prendeuChefe: 'A raiz segura o Acendedor só um instante. Bate agora!',
  // a luta
  golpe: { mouse: 'O lampião cresceu: vem golpe. Sai da marca do chão. Espaço com A ou D desvia.', dedo: 'O lampião cresceu: vem golpe. Sai da marca do chão.' },
  raspou: 'Passou raspando! O próximo golpe vale o dobro.',
  guarda: { mouse: 'O escudo segurou. Segura o botão, espera a lâmina brilhar e solta: golpe forte quebra.', dedo: 'O escudo segurou. Segura o Bater, espera a lâmina brilhar e solta: golpe forte quebra.' }, quebrou: 'Quebrou a guarda! Bate.',
  apagou: 'Apagou. O lampião é o olho dele: no escuro, ele não te caça. Mas o barulho chamou os outros.',
  bola: { mouse: 'Bola de breu: sai da faixa, ou bate nela na hora. Ela volta.', dedo: 'Bola de breu: sai da faixa.' }, voltou: 'Voltou pra ele!',
  beber: { mouse: 'Doeu. Aperta E pra beber da moringa.', dedo: 'Doeu. Toca em Beber.' }, secou: 'A moringa secou. Ela enche quando você descansa.',
  usaMica: { mouse: 'Troca o sopro pela mica com a rodinha. Quando o lampião dele crescer, botão direito de frente pra ele: cega.', dedo: 'Troca o sopro pela mica no botão Trocar. Quando o lampião dele crescer, usa o botão branco de frente pra ele: cega.' }, cegou: 'Cegou! Bate enquanto ele não enxerga.', micaErrou: 'Não cegou ninguém: a mica só funciona na hora do aviso, de frente. E o brilho foi visto.',
  // descansar, lume e pouso
  ferve: 'Você tira um pedaço. O resto fica pra ela.', ferveuPouso: 'O remédio tá na moringa. Cada gole te cura inteiro, e é um gole a menos pra vó.', bebeuRem: 'Esse gole era dela.',
  pouso: 'Brasa acesa do outro lado da estrada: é um pouso. Lá mascarado não entra.',
  noPouso: { mouse: 'Pouso: aqui mascarado não entra. E descansa e cata pinhão. Descansar enche a moringa e devolve o seu lume pra terra, mas reacende os lampiões que você apagou.', dedo: 'Pouso: aqui mascarado não entra. O botão que aparece descansa ou cata pinhão. Descansar enche a moringa e devolve o seu lume pra terra, mas reacende os lampiões que você apagou.' },
  descansa: 'Descansando…', descansou: 'Descansou: a moringa encheu.', descansou2: 'Descansou: a moringa encheu. E os lampiões apagados acenderam de novo.', alerta: 'Com mascarado alerta por perto não dá pra descansar.',
  falta: (n) => `Falta${n > 1 ? 'm' : ''} ${n} de lume pra próxima lembrança.`,
  pinhao: { mouse: 'Pinhão no bolso. A rodinha escolhe, o botão direito joga longe: eles vão ouvir lá.', dedo: 'Pinhão no bolso. Trocar escolhe, o botão branco joga longe: eles vão ouvir lá.' }, semPinhao: 'Acabou o pinhão. Tem mais no pouso.', ouviram: 'Ele foi ver o barulho. Passa, ou chega pelas costas.',
  // o Acendedor
  semMoita: 'O Acendedor ilumina a moita. Dele não dá pra sumir.', quebrouVidro: 'Ele quebrou o vidro do lampião. Agora a chama tá solta.', rodaAcesa: 'A roda continua acesa. Ele tá parado no meio, esperando você pisar pra dentro.', roda: 'O breu fechou a roda. O fogo só morre quando o lampião dele apagar.', portaAcesa: 'Com o lampião dele aceso, ele vê em que porta você entra. Volta e apaga.',
  anel: { mouse: 'Anel de fogo no chão: Espaço pula por cima.', dedo: 'Anel de fogo no chão: pula por cima.' },
  escuro: 'O lampião grande apagou, e a vila escureceu junto. Ele não vê em que porta você entra. Entra em casa!',
  // o remédio
  brasa: { mouse: 'Segura o clique pra soprar a brasa. Solta antes da chama subir.', dedo: 'Segura o botão pra soprar a brasa. Solta antes da chama subir.' }, isso: 'Isso. Segura o calor aí.', chamaAlta: 'A chama subiu. Solta e deixa baixar.', ferveu: 'Ferveu.', radio: 'O rádio acendeu sozinho.',
};

// ---------- o que cada mascarado é (na primeira vez que ele te vê) e o que a tela diz quando você cai ----------
export const MASCARADO = {
  batedor: { quem: 'O Batedor te viu! Ele dá o bote em linha reta: sai pro lado.', causa: ['O bote do Batedor te pegou.', 'Ele vem em linha reta: sai pro lado e bate enquanto ele se levanta.'] },
  trancado: { quem: 'O Trançado te viu! Ele tem escudo: golpe forte quebra.', causa: ['O Trançado desceu o lampião em você.', 'Quando o escudo abre, sai do círculo. Depois bate, que ele fica aberto.'] },
  breu: { quem: 'O Lança-breu te viu! Ele joga fogo de longe: chega perto que ele se enrola.', causa: ['A bola de breu te pegou.', 'Sai da faixa, ou bate na bola quando ela chegar: ela volta pra ele.'] },
  chefe: { varrida: ['A varrida', 'O leque é na frente dele: desvia pra trás, ou passa pras costas.'], batida: ['A batida do lampião', 'Quando ele ergue o lampião, sai do círculo. Depois volta e bate.'], bote: ['O bote', 'Ele vem em linha reta: sai pro lado. Com o vidro quebrado, são dois seguidos.'], anel: ['O anel de fogo', 'O anel corre pelo chão: pula por cima.'], breu: ['A bola de breu', 'São três. Sai da faixa, ou bate nelas: elas voltam pra ele.'] },
  piao: ['O saco de areia te pegou.', 'Quando a marca fechar, você já tem que ter saído.'],
};

// ---------- as lembranças: o que você aprende. Cada uma vem de alguém. Os números estão no quadro LEMBRA, em lembrancas.js ----------
export const LEMBRANCA = {
  ferreiro: { nome: 'O peso do martelo', de: 'Do Ferreiro', sente: 'Seu golpe pesa mais.', diz: (f) => `Seu golpe fica ${f} mais forte.`, lembra: 'O Ferreiro te ensinou a bater: quem bate é o chão. O braço só leva.' },
  vo: { nome: 'O casco da vó', de: 'Da vó', sente: 'Você aguenta mais pancada.', diz: (f) => `Você aguenta ${f} mais pancada.`, lembra: 'A vó tosse a noite inteira. E levanta antes de você, pra costurar a sua roupa.' },
  acaua: { nome: 'O olho do Acauã', de: 'Do Acauã', diz: (f) => `Eles demoram ${f} mais pra te ver, e desviar em cima da hora fica mais fácil.`, lembra: 'O Acauã te ensinou a olhar: primeiro a sombra. O dono vem atrás.' },
  menina: { nome: 'Pisar de quati', de: 'Da menina', sente: 'Você corre mais, e faz menos barulho.', diz: (f) => `Você corre ${f} mais rápido, e o barulho cai pela metade.`, lembra: 'A menina vai na frente no mato, e você pisa onde ela pisa.' },
  oleira: { nome: 'A moringa funda', de: 'Da Oleira', diz: () => 'A moringa ganha um gole, e cada gole cura mais.', lembra: 'A Oleira te ensinou no barro: pote fundo não tem pressa.' },
};

// ---------- o objetivo na tela: [o que fazer, por quê] ----------
export const RUMO = {
  casa: ['Escuta a vó', ''],
  vila: ['Pergunta da folha pra Oleira, pro Ferreiro e pro Acauã', 'Sem o chá, a vó não respira direito'],
  pecas: ['Busca as três peças do corta-pavio', 'O cabo, o olho e a corda'],
  montar: ['Leva as peças pro Ferreiro', 'Ele monta o corta-pavio na sua frente'],
  treino1: ['Treino 1 de 3: acerta o lampião do pião', ''],
  treino2: ['Treino 2 de 3: sai da marca, depois bate', 'O pião gira e o saco volta'],
  treino3: ['Treino 3 de 3: apaga com o golpe forte', 'Segura, espera brilhar, solta'],
  menina: ['Fala com a menina-quati', 'Ela tá te esperando perto da sua porta'],
  conta: ['Volta pra casa', 'Conta pra vó que ninguém tem a folha'],
  noite: ['Fica com a vó', ''],
  ida: ['Busca a folha do outro lado da estrada', 'Sem o chá, a vó não aguenta a noite'],
  folha: ['Abre a folha', 'Ela só abre com luz soprada. Sopra até sair'],
  vira: ['Pega a folha', ''],
  volta: ['Leva a folha pra vó', 'A sua luz saiu branca, e a Vigília te caça'],
  ferver: ['Ferve um pedaço da folha no pouso', 'Pra você aguentar. O resto é da vó'],
  chefe: ['Apaga o lampião do Acendedor', 'O maior da Vigília tá entre você e a sua porta'], chefeAtras: ['Apaga o lampião do Acendedor', 'Com ele aceso, ele vê em que porta você entra'],
  entra: ['Entra em casa', 'A vó tá esperando o chá'],
  remedio: ['Faz o chá', 'Sopra a brasa e segura o calor na faixa'],
  bebe: ['Fica com a vó', ''], quieto: ['Fica com a vó', ''],
  radio: ['Chega perto do rádio', 'Ele tá quebrado faz tempo. Não era pra acender'],
  contaVo: ['Conta pra vó', 'Ela ouviu o chiado'],
};

// na vila, depois da primeira resposta: quem ainda falta
export const VIZINHO = { oleira: 'a Oleira', ferreiro: 'o Ferreiro', acaua: 'o Acauã' }, AINDA = (l) => `Ainda falta ${l.map((id) => VIZINHO[id]).join(' e ')}`;

// ---------- "até aqui", na tela do mapa: [quando aparece, frase]. O quando é o nome de uma marca em j.sei (jogo.js) ----------
export const ATE_AQUI = [
  ['', 'A Vó Randu fumou cachimbo a vida inteira, e o peito cobrou: tem três dias que piorou. O que alivia é a folha, e a folha acabou.'],
  ['oleira', 'A Oleira não tem a folha. Te deu uma moringa.'],
  ['ferreiro', 'O Ferreiro disse que tem um pé na beira da mata, e que ele só abre com luz soprada. Hoje já não dava tempo de ir e voltar com sol: amanhã ele ia lá com a Oleira.'],
  ['acaua', 'O Acauã avisou que a Vigília tá na estrada: gente de máscara de guará, que caça luz branca. Quem tem cheiro de luz, mesmo amarela, eles seguram até clarear.'],
  ['menina', 'A menina acendeu a luz dela: o chão perdeu a cor, ela devolveu, e a cor voltou. Você tentou, e saiu só ar.'],
  ['noite', 'De noite a vó piorou. Ela disse pra não ir. Você não tem cheiro de luz, e a Vigília deixa passar. Você foi, sem saber se ia conseguir soprar.'],
  ['branco', 'Na frente da folha só saía ar. Aí você puxou com tudo: a luz saiu branca, e o chão em volta morreu. Agora a Vigília te caça.'],
  ['chefe', 'O Acendedor tava no terreiro velho, na boca da vila. Ele quer quem soltou o branco.'],
  ['escuro', 'Você apagou o lampião grande, e a vila escureceu. Ele não vê em que porta você entra.'],
  ['cha', 'A vó bebeu o chá. O peito dela soltou.'],
  ['radio', 'O rádio quebrado ligou sozinho e falou com você.'],
];

// ---------- a tela final ----------
export const FIM = {
  titulo: 'Amanheceu', soFuga: 'Em casa',
  abre: 'A vó respira. Mas alguém viu a sua luz.',
  respondeu: ['O rádio você desligou. O cristal ainda tá morno.', 'E a voz do rádio agora conhece a sua.'],
  guardou: ['A vó tomou tudo, e fica bem por mais dias.', 'Sobrou um pedaço da folha, pra plantar onde a terra ficou cinza.'],
  porta: 'E tem mascarado na vila, indo de porta em porta.', parado: 'E tem um mascarado da estrada parado no terreiro, de olho nas casas.',
  bebeu: ['O remédio que você ferveu no caminho chegou inteiro na mão dela.', 'O que você bebeu no caminho faltou na cuia dela. A folha vai acabar antes.'],
  broto: 'A semente que você plantou brotou no chão cinza: o lume que você devolveu no pouso cobriu o que você tirou.',
  dorme: 'A semente que você plantou ainda dorme no chão cinza.',
  soCinza: 'A folha chegou. Mas o chão ficou cinza no caminho.', soLimpo: 'A folha chegou. E o chão do caminho ficou inteiro.',
};
