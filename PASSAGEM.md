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

- **Manga na cena da costura** (`MANGA` no `jogo.js`): braço esquerdo com manga, rasgo e pontos vermelhos. Fotografei: dá pra ver o braço, a manga, o rasgo e os pontos, na frente do colo da vó. **O pano ainda parece um tubo duro** e a mão dela não encosta nele: vale amolecer (dobra, caimento) e trazer a agulha dela pra cima do rasgo.
- **Rancho da forja** (`RANCHO` no `oficios.js`): o Ferreiro não fica mais em chão aberto.
- **Missão das três peças** (`PECAS`, `MONTOU`, `PECA`, `j.pecas`): o Ferreiro manda buscar cabo, olho e corda; com as três ele monta o corta-pavio e só aí vem o pião. As duas falas com voz dele foram preservadas, só mudaram de lugar.
- **Vó fumante** (dito pelo Juan): só no texto. Falta a roça de fumo do lado da casa e o cachimbo de barro.
- **Mascarado apagado some** em vez de ficar caído (`LUTA.some`). O Acendedor não some.

## O que o Juan pediu nesta rodada e NÃO foi feito

Na ordem em que eu faria. As propostas são **ideia da IA, sem o sim do Juan**. Uma por vez, e ele joga antes da próxima.

1. **Luta do Acendedor.** "Quando eu morro, o bichão vai lá no meio da ilha e eu não consigo atacar ele de volta. Mudar o local da luta vai fazer mais sentido." e "Por que que eu luto com ele na vila? Não dá pra mudar?" Hoje ele fica de posto no terreiro e volta pra lá quando você sai da arena (`chefe.js`, `C.larga`, estado `'volta'`); depois que você cai, `chefe.zera()` põe ele de volta no posto. Proposta: levar a luta pra **ponte ou clareira no caminho de volta**, antes da vila, num chão fechado de onde ele não sai; e quando você cai, recomeçar na beira dessa arena com ele já de frente. Antes de mexer, reproduzir o "não consigo atacar de volta" com um robô.
2. **O sopro.** "Melhorar a animação do poder da respiração", "não faz sentido a hora que ele aprende esse poder", "não faz sentido esse poder dessa respiração". Isso encosta na virada do final (a luz branca): **perguntar ao Juan o que não faz sentido pra ele** antes de mudar a história. Proposta barata pro visual: a mão aberta na frente do rosto, o ar puxado como poeira clara que vem do chão pra mão, e o chão perdendo cor em volta do pé na hora, não depois.
3. **Remédio antes do chefe.** "Antes de lutar com o chefão eu tenho que fazer um medicamento e deixar um pouquinho pra minha avó, e esse medicamento vai ser a cura que eu vou usar contra o inimigo." Depois: "Não a arma contra o chefão, só um remédio, uma cura." Proposta: no pouso, ferver parte da folha na moringa; cada gole cura você e é um gole a menos pra vó (liga com o final).
4. **A sopa pra vó.** "A hora que ele faz a sopa pra avó, não tem cena dele mostrando a sopa pra avó." Falta a cena de entregar a cuia na mão dela (hoje vai da panela pro "ela bebe"). Fases `remedio` e `bebe` em `depois.js`.
5. **Semente.** "E daí sempre ele pega uma semente e planta essa planta mágica." Proposta: ao colher, cai uma semente; você planta no lugar (pede licença e devolve, que é regra do mundo) e isso entra no final (`FIM.broto` já fala de broto).
6. **Habilidades (lembranças).** "Queria pôr mais contexto nisso", "melhorar as habilidades", "o nome das habilidades, por que ele recebe tal habilidade". Rascunho: cada uma ganha uma frase de memória que diz de onde vem. Ferreiro, "O peso do martelo" ("Quem bate é o chão. O braço só leva."); vó, "O casco da vó" (ela tosse a noite inteira e levanta antes de você); Acauã, "O olho do Acauã" (olhar a sombra antes do dono); menina, "Pisar de quati" (pisar onde ela pisa); Oleira, "A moringa funda". Ficam em `LEMBRANCA` no `falas.js` e `lembrancas.js`.
7. **Animação da luta.** "Melhorar a animação da luta, de quando eu derroto os personagens, a movimentação deles, a minha movimentação." O sumir já entrou. Falta o golpe de vocês dois ter peso. Se precisar de animação nova do Meshy, dizer o custo antes.
8. **Menina-quati.** "Quando a quatizinha usa o poder dela, a animação fica muito esquisita." Não reproduzi; fotografar a cena da moita (`j.men` de 3 a 7).
9. **Treino.** "Esse treinamento tá muito merda." Ele não disse o quê. Proposta mínima: mostrar "1 de 3, 2 de 3, 3 de 3" no objetivo e pôr o Ferreiro falando a cada etapa (`treino.js`).
10. **Mapa.** "O mapa tá uma bosta." Dito logo depois de pausar: palpite de que é o desenho do mapa na tela de pausa, não o mundo. Perguntar o que nele incomoda.
11. **Gráficos.** "E foca em melhorar os gráficos também." Sem alvo dito. Perguntar o que ele olhou e achou feio antes de sair mexendo em tudo.
12. **"Essa fita das camas."** Não entendi qual é. Perguntar (palpite: a faixa vermelha das redes ou das esteiras dentro de casa).
13. **Roça de fumo e cachimbo da vó**, que ficaram de fora desta rodada.
14. De antes e ainda aberto: mascarado que dá medo, NPCs com vida, a conversa da vó como um todo, a "ferramenta fora da mão" (não reproduzi), vozes das falas novas (`node ferramentas/roteiro.mjs falta`, 2157 letras).

**Cobrança que já fiz e vale repetir uma vez:** em poucos minutos ele abriu mais de quinze frentes. Fechar uma, ele joga, depois a próxima.

## Perguntas abertas pro Juan (uma por vez)

- Pra onde levar a luta do Acendedor (meu palpite: uma clareira no caminho de volta).
- O que não faz sentido no sopro e na hora de aprender.
- O mapa ruim é o desenho da tela de pausa ou o mundo, e o que nele incomoda.
- Qual é "a fita das camas".
- Onde ele viu a ferramenta fora da mão.
- O que incomodou no treino e na luta.
- "Batalhas e guerras": a vila não tem guerra. Segui pelo ofício do corta-pavio. Confirmar.
- Nome da planta. O ChatGPT sugeriu Folha-de-sopro, Mão-aberta e Solta-peito, e escolheria a primeira. A planta é cannabis por escolha do Juan e fica; "a folha" na boca do povo continua valendo.
- "Nunca aprendi. Tinha a vó pra cuidar." tem voz. O ChatGPT notou que o fim da frase explica um mistério que era pra ficar aberto. Cortar "Tinha a vó pra cuidar." é decisão do Juan.
- Antigas: nome do Acendedor (o Candeeiro, o Lume, o Guará-velho, o Mestre da Vigília), ícone do jogo, e trocar "governo" por "conselho" na skill da cultura.

## Dívidas da conversa anterior com o Juan

- Gastei 38 créditos do Meshy sem dizer o custo antes, em duas vezes (20 na forma da menina, 18 no esqueleto e animações dela). Ele já foi avisado. Não repetir.
- Lembrete na agenda dele pra cancelar o Meshy: 20/01/2027.
