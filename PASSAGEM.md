# Passagem de conversa (26/12/2026, noite)

Escrito pela conversa anterior pra próxima. Lê isto, depois o `DECISOES.md` (o que o Juan aprovou e derrubou, com o porquê) e o `ROTEIRO.md` (tudo o que o jogo diz). O `LEIAME.md` explica os arquivos.

## Onde tá tudo

- Jogo **Pytuna**, 3D em primeira pessoa, three.js local, sem build. Roda no tablet Android do Juan com mouse e teclado; toque é a segunda opção e não pode quebrar.
- O Juan só joga pelo link publicado (GitHub Pages da `main`). O trabalho desta rodada tá no ramo `claude/gifted-einstein-fpcnxm`. Confere com `git log origin/main..origin/claude/gifted-einstein-fpcnxm`: se vier vazio, já foi publicado.
- Testes: `ferramentas/robos/` (ver o LEIAME). `node --check` não pega erro em módulo: usar `ferramentas/robos/confere.sh`. Dois navegadores em paralelo cabem; quatro não.
- Texto do jogo mora todo em `src/falas.js`. Mudou texto: `node ferramentas/roteiro.mjs`. Antes de publicar: `git add -A && python3 ferramentas/gerar_offline.py && git add sw.js`.

## Regras do Juan que valem sempre

- Trabalha no seu ramo e **não junta na `main` sem o ok dele**. Cada publicação pede um ok novo. Não mexer nos ramos `primeira-noite-historia` e `versao-lanterna`. Não criar PR.
- **Crédito:** dizer quanto custa ANTES de gastar. Meshy liberado, mas "tenta economizar" (saldo 344 em 26/12). ElevenLabs tem 84 créditos de voz e renova por volta de 14/01/2027. Krea, vidIQ, Canva: não gastar.
- Seguir as skills `jeito-do-juan`, `cultura-do-primeira-noite` e `fazer-jogo-com-ia`. Da cultura: **nunca** deixar escapar que o Potaba veio de fora, e ninguém na vila sugere que luz branca é coisa de gente de fora. É a virada do final.
- Não mexer no rádio ("Eu vi a sua luz.") nem no final ("Nunca responde essa voz."). Fala que já tem voz só muda onde o Juan manda; fala nova é curta e sai só na legenda até gravar.
- Não usar Ctrl. Mouse: esquerdo bate, direito usa, rodinha troca.
- Ideia sua sobre o mundo: anotar no DECISOES como "ideia da IA, sem o sim do Juan".
- Nunca dizer que ficou divertido ou gostoso. Dizer o que testou e o que não testou.
- Resposta pro Juan: começa pela resposta, curta, coloquial. Uma pergunta por vez, já com o seu palpite.

## O que o Juan disse depois de jogar (26/12, por voz)

> "A ferramenta fora da mão dele. O diálogo com a avó dele tá muito merda. Tá faltando uma introdução. Uma parte nova. O mapa tá muito pequeno. Você não fez a alteração no mapa que eu falei. Os bonecos não estão dando medo e a gente não sabe o que eles estão fazendo ali, quem são, por quê. Os NPC estão meio merda. Tá faltando bastante coisa na história, na gameplay. A luta também ficou meio merda."

> "Por que do nada eles não me atacam e daí eles estão atacando? Ah, mas daí o Falcão explica. Ah, foda-se o Falcão. Eu não entendi nada."

Leitura da conversa anterior: **explicação em conversa não entra**. Ele ouviu o Acauã e não ficou. O que funciona com ele é ver acontecendo. Antes de pôr mais texto, pôr cena.

## O que esta rodada fez (tá no ramo)

- **Abertura com seis quadros.** Entraram dois: o chão cinza da beira da estrada (o que a luz branca faz) e um mascarado de noite na estrada (quem é a Vigília e a regra: quem não tem luz passa, quem solta branco é caçado).
- **A vó fala da Vigília** antes de você sair: "Hoje não tem lua. É noite de Vigília." / "Eu não sopro, vó. Eles não querem nada comigo."
- **Quando a luz sai branca, a câmera corta** pro mascarado mais perto virando pra você, com o lampião vermelho e um berrante (`N.corte` no `jogo.js`).
- **Trocas do ChatGPT:** o Ferreiro diz por que ninguém busca de tarde; a escolha de sair assume que é aposta; o pouso avisa o preço de descansar; o final não conta mais coisa errada (confissão, mascarado da manhã, broto, modo fuga).
- **Mão de dia:** ela ficava quase preta contra o sol e o corta-pavio parecia solto. Ganhou um mínimo de luz própria de dia.
- **Mapa na tela** (tecla P) maior: de 480 pra até 680 px.

## O que falta, na ordem que eu faria

1. **"A ferramenta fora da mão dele": não achei.** Fotografei a mão com o corta-pavio parada, andando, correndo, batendo, olhando pra cima e pra baixo, de dia e de noite; os quatro mascarados com o lampião; o Ferreiro com o martelo. Em todas a coisa tá na mão. O único defeito que vi foi a mão escura de dia (consertado). **Perguntar ao Juan onde ele viu** (de quem, e em que hora do jogo). Palpite: a mica e o pinhão, que quando você escolhe não aparecem na mão (a folha continua lá).
2. **"O mapa tá muito pequeno": confirmar o que é.** Pode ser o desenho do mapa na tela (aumentei) ou o mundo do jogo (vila, estrada, mata). Meu palpite é o mundo, porque ele pediu "melhorar esse mapa" duas vezes. O mundo nunca cresceu (DECISOES: "sem aumentar nada"). Crescer o mundo é trabalho grande: relevo, caminho, moitas, rondas e a grade do fio (`src/trilho.js`).
3. **Mascarado que dá medo.** Hoje ele é um boneco parado com lampião. Ideias baratas, nenhuma feita: som de respiração e passo quando chega perto, lampião que estala, eles falarem entre si quando te procuram, um deles levar alguém da vila ao anoitecer (mostra o que acontece com quem é pego).
4. **NPCs.** Oleira, Ferreiro e Acauã têm corpo 3D e trabalho, mas só respondem pergunta. Falta vida: reagir a você passar, falar entre eles, mudar de lugar ao anoitecer.
5. **Luta.** Ele disse "meio merda" sem dizer o quê. **Perguntar o que ele sentiu** antes de mexer (a skill manda: ele descreve, você acha a causa). Os números estão no quadro `LUTA` do `src/luta.js`.
6. **Conversa da vó.** Só acrescentei duas falas. Ele achou o diálogo ruim como um todo; as falas da panela têm voz e vieram do documento dele. Perguntar se pode reescrever a conversa inteira (perde a voz até regravar).
7. **Vozes:** as falas novas estão só na legenda (`node ferramentas/roteiro.mjs falta` lista).

## Perguntas abertas pro Juan (uma por vez)

- Onde ele viu a ferramenta fora da mão.
- Mapa pequeno: a tela do mapa ou o mundo.
- O que incomodou na luta.
- Nome da planta. O ChatGPT sugeriu Folha-de-sopro, Mão-aberta e Solta-peito, e escolheria a primeira. A planta é cannabis por escolha do Juan e fica; "a folha" na boca do povo continua valendo.
- "Nunca aprendi. Tinha a vó pra cuidar." tem voz. O ChatGPT notou que o fim da frase explica um mistério que era pra ficar aberto. Cortar "Tinha a vó pra cuidar." é decisão do Juan.
- Antigas: nome do Acendedor (o Candeeiro, o Lume, o Guará-velho, o Mestre da Vigília), ícone do jogo, e trocar "governo" por "conselho" na skill da cultura.

## Dívidas da conversa anterior com o Juan

- Gastei 38 créditos do Meshy sem dizer o custo antes, em duas vezes (20 na forma da menina, 18 no esqueleto e animações dela). Ele já foi avisado. Não repetir.
- Lembrete na agenda dele pra cancelar o Meshy: 20/01/2027.
