# Passagem de conversa (26/12/2026, noite, segunda rodada)

Escrito pela conversa anterior pra próxima. Lê isto, depois o `DECISOES.md` (o que o Juan aprovou e derrubou, com o porquê) e o `ROTEIRO.md` (tudo o que o jogo diz). O `LEIAME.md` explica os arquivos.

## Onde tá tudo

- Jogo **Pytuna**, 3D em primeira pessoa, three.js local, sem build. Roda no tablet Android do Juan com mouse e teclado; toque é a segunda opção e não pode quebrar.
- O Juan só joga pelo link publicado (GitHub Pages da `main`). O trabalho tá no ramo `claude/gifted-einstein-fpcnxm`. Confere com `git log origin/main..origin/claude/gifted-einstein-fpcnxm`: se vier vazio, já foi publicado.
- Testes: `ferramentas/robos/` (ver o LEIAME). `node --check` não pega erro em módulo: usar `ferramentas/robos/confere.sh`. Dois navegadores em paralelo cabem; quatro não.
- Texto do jogo mora todo em `src/falas.js`. Mudou texto: `node ferramentas/roteiro.mjs`. Antes de publicar: `git add -A && python3 ferramentas/gerar_offline.py && git add sw.js`.

## Regras do Juan que valem sempre

- **Publicar na `main`: o Juan liberou em 26/12, por escrito: "eu quero que vá, que mexa na main sem a minha autorização." / "Nessas 4 horas."** Ou seja: durante a rodada de quatro horas da conversa nova, pode publicar sem perguntar. Antes valia "não junta na main sem o meu ok", e **depois das quatro horas volta a valer** até ele dizer outra coisa. Três cuidados que são meus: só depois de a bateria de robôs passar, avançando a `main` sem reescrever nada, e avisando a ele o que foi publicado. Não mexer nos ramos `primeira-noite-historia` e `versao-lanterna`. Não criar PR.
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

## Segunda rodada da mesma noite (também tá no ramo)

O Juan jogou a versão publicada e foi falando por voz. Feito e gravado:

- **Manga na cena da costura** (`MANGA` no `jogo.js`): braço esquerdo com manga, rasgo e pontos vermelhos. Fotografei: dá pra ver o braço, a manga, o rasgo e os pontos, na frente do colo da vó. O pano era um tubo duro e foi refeito com dobra, trama e agulha.
- **Rancho da forja** (`RANCHO` no `oficios.js`): o Ferreiro não fica mais em chão aberto.
- **Missão das três peças** (`PECAS`, `MONTOU`, `PECA`, `j.pecas`): o Ferreiro manda buscar cabo, olho e corda; com as três ele monta o corta-pavio e só aí vem o pião. As duas falas com voz dele foram preservadas, só mudaram de lugar.
- **Vó fumante** (dito pelo Juan): só no texto. A roça e o cachimbo entraram depois (`fumo.js`).
- **Mascarado apagado some** em vez de ficar caído (`LUTA.some`). O Acendedor não some.

## O que o Juan pediu nesta rodada e NÃO foi feito

Na ordem em que eu faria. As propostas são **ideia da IA, sem o sim do Juan**. Uma por vez, e ele joga antes da próxima.

1. **FEITO e publicado: luta do Acendedor.** Mudou pro terreiro velho, com roda de fogo; a causa do "não consigo atacar" tá no DECISOES. **Falta o Juan jogar.**
2. **FEITO só o visual do sopro** (`sopro.js`). **Continua aberto, é pergunta pro Juan:** "não faz sentido a hora que ele aprende esse poder".
3. **FEITO: remédio antes do chefe**, no pouso (`LUTA.remedio`, `ferve` no `luta.js`). **Falta o Juan jogar.**
4. **FEITO: a cuia na mão da vó** (`cuia.js`). **Falta o Juan jogar.**
5. **FEITO: a semente** (`semente.js`). **Falta o Juan jogar.**
6. **FEITO: as lembranças** com nome novo, frase de onde vêm e a pessoa aparecendo feita de lume (`visao.js`). **Falta o Juan jogar.**
7. **FEITO: o peso do golpe** (`LUTA.peso`, poses `apagado` e `LEVAR` no `cacador.js`). A sua movimentação (desvio, ombro, lâmina com peso, fôlego) é o quadro `LUTA.corpo`. **Falta o Juan jogar.**
8. **FEITO: a menina-quati** agacha, pega a luz com as duas mãos e devolve (quadro `EMP` e `corpoMenina()` no `jogo.js`). **Falta o Juan jogar.**
9. **FEITO: o treino em três etapas**, com o número no canto e o Ferreiro falando na virada (`treino.js`, `LUTA.treino`). Ele não disse o que era ruim: se continuar ruim, perguntar o quê. **Falta o Juan jogar.**
10. **Mapa. Casas e matas refeitas, falta o Juan jogar** (DECISOES, itens 18 e 19)**:** é o mundo inteiro, não só o desenho do P: "As casas, as florestas."
10b. **Casa do Ferreiro: feita e publicada com o ok do Juan, falta ele jogar** (DECISOES, rodada nova, item 17). "Quando eu falei pra você fazer uma casa pro ferreiro, era uma casa real, em volta da vila. Não na frente da vila, ficou uma bosta." Casa inteira, na roda das outras; tirar o galpão da frente.
10c. **Feito na hora livre de 27/12, falta o Juan jogar** (DECISOES, item 20): plantas do chão por trecho e sem sombra na `main`, céu de noite sem lua, fumaça nas casas, pássaros e pétala de ipê de tarde, faísca na forja (`vida.js`), tear na casa de quem tece e o mapa bordado com as três matas e a marca de cada casa.
10c2. **Feito nas duas horas livres de 27/12, falta o Juan jogar** (DECISOES, item 21): a manhã ganhou luz de manhã (usava a da tarde), o Acauã ganhou um patamar com peitoril no telhado o brilho das moitas apaga de manhã e a beira da estrada ganhou neblina baixa de noite (`VIDA.bruma`). No toque, o botão de beber não fica mais por cima da tela do fim. O `dedo2.js` acusa se voltar. A neblina não nasce perto de casa e sai sozinha em aparelho fraco (nível 5 pra baixo).
10d. **Robô `noite moita` que parava às vezes: achado e consertado (27/12).** Era o robô, não o jogo: quando ele era visto cedo e pulava a moita de sempre, acabava sem moita mais perto de casa, voltava pra primeira e ficava rodando entre três moitas pra sempre (o log mostrou 1700 s de jogo assim). Agora, sem moita mais perto, ele anda pra casa. Passou 4 de 4 seguidas já por esse caminho novo. A parada "no rádio" de antes devia ser o mesmo laço acabando o tempo mais tarde, mas isso é palpite: aquele log se perdeu.
11. **Gráficos.** "E foca em melhorar os gráficos também." Sem alvo dito. Perguntar o que ele olhou e achou feio antes de sair mexendo em tudo.
12. **"Essa fita das camas."** Não entendi qual é. Perguntar (palpite: a faixa vermelha das redes ou das esteiras dentro de casa).
13. **FEITO: roça de fumo, varal e cachimbo da vó** (`fumo.js`). O cachimbo emborca na hora do remédio. **Falta o Juan jogar.**
14. **FEITO: mascarado que dá medo** (`VIGIA`, `vigia()` e `chamaOutros()` no `jogo.js`): na ida ele vem atrás quando você não olha, e na volta eles se respondem. **Falta o Juan jogar.**
15. **COMEÇADO: NPCs com vida** (`VISITA`, `passeia()` no `jogo.js`): a Oleira visita o Ferreiro. A menina espia e o Acauã vigia (`espreita()`). **Falta o Juan jogar.**
16. **FEITO: ferramenta na mão** (`namao.js`): mica, pinhão e moringa não apareciam. Perguntar se era isso que ele via. **Falta o Juan jogar.**
17. De antes e ainda aberto: a conversa da vó como um todo, vozes das falas novas (`node ferramentas/roteiro.mjs falta`, 2157 letras).

**Cobrança que já fiz e vale repetir uma vez:** em poucos minutos ele abriu mais de quinze frentes. Fechar uma, ele joga, depois a próxima.

## Perguntas abertas pro Juan (uma por vez)

- Pra onde levar a luta do Acendedor (meu palpite: uma clareira no caminho de volta).
- O que não faz sentido no sopro e na hora de aprender.
- No mundo (casas e florestas), o que mais incomoda: a forma, a repetição ou o vazio.
- Qual é "a fita das camas".
- Se a ferramenta fora da mão era a mica, o pinhão e a moringa (não apareciam; agora aparecem).
- O que incomodou no treino e na luta.
- "Batalhas e guerras": a vila não tem guerra. Segui pelo ofício do corta-pavio. Confirmar.
- Nome da planta. O ChatGPT sugeriu Folha-de-sopro, Mão-aberta e Solta-peito, e escolheria a primeira. A planta é cannabis por escolha do Juan e fica; "a folha" na boca do povo continua valendo.
- "Nunca aprendi. Tinha a vó pra cuidar." tem voz. O ChatGPT notou que o fim da frase explica um mistério que era pra ficar aberto. Cortar "Tinha a vó pra cuidar." é decisão do Juan.
- Antigas: nome do Acendedor (o Candeeiro, o Lume, o Guará-velho, o Mestre da Vigília), ícone do jogo, e trocar "governo" por "conselho" na skill da cultura.

## Dívidas da conversa anterior com o Juan

- Gastei 38 créditos do Meshy sem dizer o custo antes, em duas vezes (20 na forma da menina, 18 no esqueleto e animações dela). Ele já foi avisado. Não repetir.
- Lembrete na agenda dele pra cancelar o Meshy: 20/01/2027.
