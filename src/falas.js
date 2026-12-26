// Todas as falas do jogo. Cada fala é [quem, o quê]; quem vazio ('') é a narração, sem voz.
// Mudou um texto? A voz antiga para de tocar sozinha e fica só a legenda, até gravar de novo (ferramentas/gravar_vozes.py).
export const VO = 'Vó Randu', EU = 'Potaba', VOZ = 'Voz', NARRADOR = 'Narrador'; // o Narrador é a voz das linhas sem nome
export const FALAS = {
  // ---------- antes de escurecer ----------
  // o terceiro item de uma fala é o som ou o gesto que acontece junto com ela (ver `mostra` no jogo.js)
  casa: [[VO, 'Essa manga abriu de novo. Vem cá.'], ['', 'Ela costura a sua manga. A mão treme.', 'costura'], [VO, 'Quem te ensinou remédio?'], [EU, 'A senhora.'], [VO, 'Eu, não. Foi a minha panela, de tanto você queimar.'], [EU, 'E a senhora bebia.'], [VO, 'Bebia. E tô aqui.'], ['', 'Ela tosse.', 'tosse'],
    [VO, 'O pote secou, menino.'], [EU, 'Eu busco mais.'], [VO, 'Pergunta na vila. E volta com sol.']],
  noite: [[EU, 'Ninguém tem, vó.'], [VO, 'Então amanhã.'], [EU, 'Tem um pé na mata.'], [VO, 'De noite, não.']],
  // morador: diz a primeira leva quando você chega perto; as outras, uma por toque
  ferreiro: [['Folha? Usei a última na minha mão. Olha o estado dela.', 'Tem um pé na beira da mata. Mas ainda tá fechado.'], ['A curandeira mora a uma noite daqui. A pé, que o carrinho tá sem óleo.'], ['E o rádio da tua vó, desiste. Abri três vezes. Aquilo não fala mais.']],
  acaua: [['Hoje tem guará na estrada. É a Vigília.'], ['Eles caçam luz branca. Se não tem luz, só olham.'], ['Máscara de lobo-guará. Nem pediram pro lobo.'], ['Onde sopram branco, o chão fica cinza.', 'O mundo já acabou assim, uma vez.']], // a última é o motivo da Vigília, na boca do povo
  menina: [['Você não me viu!'], ['Na moita, se eu não mexo, ninguém me acha.'], ['Se eu corro, todo mundo ouve.']],
  // ---------- falas novas de contexto e do treino: só legenda, sem voz gravada (ideia da IA, sem o sim do Juan) ----------
  cortaPavio: [['Ferreiro', 'Teu corta-pavio tá pronto. Troquei o cabo.'], ['Ferreiro', 'Testa no pião, que eu quero ouvir o cobre.']], // o Ferreiro devolve a lâmina de apagar lampião e manda testar
  cantou: [['Ferreiro', 'Cantou bonito. Amanhã cedo você apaga os da vila.'], ['Ferreiro', 'Só não o do Acendedor. Aquele só acende quando alguém solta branco.']], chega: [['Ferreiro', 'Deixa, tá escurecendo. Amanhã você treina mais.'], ['Ferreiro', 'E reza pra nunca ver aceso o do Acendedor. Aquele só acende quando alguém solta branco.']],
  grita: [['', 'No telhado, o Acauã canta o aviso do fim da tarde.']], // antes das duas primeiras falas dele, que aí chegam pra vila toda
  oleira: [['Sopro é troca, menino: pede, acende, devolve.'], ['Quem tira e não devolve, solta branco. E a terra fica cinza.'], ['Soltou branco, a Vigília acorda o Acendedor. E ele bate de porta em porta.']], // a regra do sopro, e o Acendedor avisado antes da noite
  decide: [['', 'Amanhã pode ser tarde.'], ['', 'Você pega o corta-pavio e sai sem fazer barulho.']], // depois da respiração dela falhar
  // a menina mostra a luz dela, depois do Ferreiro: a noite só cai depois desta cena
  mostra: [['Menina-quati', 'Olha o que eu aprendi hoje.']], agora: [['Menina-quati', 'Agora você.']],
  nunca: [['Menina-quati', 'Nem um pouquinho?'], [EU, 'Nunca aprendi. Tinha a vó pra cuidar.'], ['Menina-quati', 'Amanhã eu te ensino.']],
  // no amanhecer, depois do chão sem cor: ela veio cumprir o 'Amanhã eu te ensino.'
  aula: [['Menina-quati', 'Potaba! Hoje eu te ensino.']],
  // na folha: a primeira magia, em dois tempos
  saiu: [[EU, 'Saiu. Saiu!']], branca: [[EU, 'A da menina não era branca.']],
  // ---------- de volta em casa ----------
  remedio: [[EU, 'Voltei, vó. Aguenta aí.']],
  bebe: [[EU, 'Bebe. Devagar.'], ['', 'Ela bebe. O peito dela solta.']],
  panela: [[VO, 'Queimou a panela?'], [EU, 'Quase.']],
  bronca: [[VO, 'Eu falei o quê?'], [EU, 'De noite, não.'], [VO, 'E você foi.'], [EU, 'Fui.'], [VO, 'Com mascarado na estrada!'], [EU, 'E no terreiro.'], [VO, 'Esse eu ouvi. E não consegui levantar.'], [VO, 'Se a mata não te engole, quem te engole sou eu.'], ['', 'Você ri. Ri de alívio.'], [VO, 'Tá rindo do quê, menino?'], [EU, 'A senhora tá brigando.'], ['', 'Ela quase ri também.'], [VO, 'Vai dormir.']],
  radio: [[VOZ, 'Eu vi a sua luz.']],
  responde: [[EU, 'Quem é?'], ['', 'Ninguém responde.']],
  desliga: [['', 'Você desliga. O cristal demora a apagar.']],
  // ela pergunta: a primeira se você respondeu a voz, a segunda se desligou
  pergunta: [[VO, 'Com quem você tava falando?'], [VO, 'Que chiado foi esse?']],
  conta: [[EU, 'O rádio ligou sozinho. Falou comigo.'], [VO, 'Falou o quê?'], [EU, 'Que viu a minha luz.'], [VO, 'Que luz, menino?'], [EU, 'A folha tava fechada. Eu pus a mão na terra e soprei.'], [EU, 'Saiu branco, vó. O chão ficou cinza.']],
  denovo: [[EU, 'E eu fiz de novo, na volta.']], // só se você soprou na fuga
  // falas novas da luta: só legenda, ainda sem voz gravada
  porta: [[EU, 'O do terreiro era grande. Apaguei o lampião dele.'], [VO, 'Ele viu a porta?'], [EU, 'Não. Ficou no escuro.']], // sempre: sem apagar o lampião do Acendedor ninguém entra em casa
  outros: [[EU, 'E o de outros, no caminho.']], // só se você apagou lampião de mascarado comum
  quieta: [['', 'Ela não briga. Fica quieta um tempo comprido.'], ['', 'Ela fecha a mão no casco que você leva no pescoço. E aperta.'], [VO, 'Nunca responde essa voz.']],
};
