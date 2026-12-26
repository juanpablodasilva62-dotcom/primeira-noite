# Pytuna

Jogo em primeira pessoa. A avó piorou e o remédio acabou: Potaba entra na mata de noite, pega a folha e volta pra casa. Na volta os mascarados caçam, e dá pra passar escondido ou enfrentar; no terreiro velho tem um que não deixa passar.

*Pytuna* é "noite" em tupi antigo (a conferência do nome tá no `DECISOES.md`). O jogo se chamava "Primeira noite"; o repositório e o link continuam com o nome antigo.

A noite vai inteira, do começo ao fim: a casa, a vila de tarde, a saída, a ida, a folha, a volta (com a luta), o Acendedor no terreiro velho, o remédio, a bronca, o rádio, a conversa e o amanhecer. As noites seguintes ainda não têm cena escrita.

## Onde ficou cada versão

| Onde | O que tem |
| --- | --- |
| `main` | **A versão final: a noite do Potaba com a luta do Pavio dentro.** É a que o link público mostra |
| `primeira-noite-historia` | A noite sem luta, como estava antes da junção (commit `b943111`). Guardada, não foi mexida |
| `versao-lanterna` | A versão antiga (três peças, lanterna, veado, coruja, vizinho da fita vermelha). Guardada, não foi mexida. O vizinho volta numa noite futura: o código dele tá lá, em `src/jogo.js` (funções `porVizinho` e `levar`), `src/figuras.js` e `src/mundo.js` (`mundo.vizinho`) |
| `claude/gifted-einstein-fpcnxm` | O ramo onde a junção foi feita, passo a passo. Igual à `main` |
| Repositório `teste-1h-souls` (Pavio) | A referência da luta. Não foi mexido |

O que foi decidido na junção, e por quê, tá no `DECISOES.md`.

## Abrir

Precisa de um servidor (abrir o arquivo direto não funciona). No GitHub: Settings > Pages > Branch > Save. O link aparece ali.

No celular ele abre em tela cheia ao tocar em Jogar. Pra pôr na tela do celular, abre o link do GitHub Pages no Chrome, menu (três pontinhos), "Adicionar à tela inicial". Nome, ícone e tela cheia vêm de `manifest.json`; o ícone tá em `arte/icone-512.png` e `arte/icone-192.png`.

## Teclas

Mouse e teclado primeiro. Cada tecla aparece na tela na hora em que serve.

| Tecla | O que faz |
| --- | --- |
| W A S D (ou setas) | andar |
| Mouse | olhar |
| Shift | correr (eles ouvem) |
| Espaço | pular. Na volta, com A, S ou D junto, desvia pro lado ou pra trás |
| Botão esquerdo | falar e seguir a conversa; na volta, bate com o corta-pavio (e no treino do pião, de dia). **Segurar** arma o golpe forte; soltar com a lâmina brilhando dá o golpe |
| Botão direito | a ferramenta da vez: sopro, mica ou pinhão |
| Rodinha | troca a ferramenta |
| E | falar e usar: beber da moringa, descansar na moita ou no pouso, catar pinhão |
| 1 a 4 | escolhem (ou mexe o mouse e clica) |
| P ou Tab | o mapa, que também é a pausa: pra onde ir, por quê, o que já aconteceu e os ajustes (tremor da câmera, som, tela cheia) |
| M | som |

Ctrl não é usado em nada. O botão direito não abre o menu do navegador e a rodinha não rola a página.

No toque: dedo esquerdo anda, dedo direito olha, botões Correr, Pular, Soprar (vira a ferramenta da vez), Bater (segurar dá o golpe forte), Trocar e Mapa, e um que aparece na hora de beber, descansar ou catar pinhão. Só no toque, com o celular em pé e deitado, um robô foi da porta de casa até o fim; em aparelho de verdade ninguém testou.

## Onde fica cada coisa

| Arquivo | O que tem |
| --- | --- |
| `src/jogo.js` | Regras da noite, controles e o quadro `N` com os números da fuga |
| `src/luta.js` | A luta: corta-pavio, desvio, fôlego, moringa, descanso, mica, pinhão, pouso, os três tipos de mascarado e o quadro `LUTA` com todos os números dela |
| `src/chefe.js` | O Acendedor: as duas fases e os cinco golpes |
| `src/arma.js` | O corta-pavio na mão esquerda: a lâmina, o olho de quartzo, o reflexo do cobre e o braço que acompanha o golpe. Os números ficam em `LUTA.arma` |
| `src/planta.js` | O pé de cannabis: fecha, abre no branco, acende e perde a folha colhida |
| `src/lampiao.js` | O lampião, um só pro jogo inteiro: mascarados, pião, postes, varandas e sala. O quadro `LAMPIAO` tem tamanho, cor do vidro e brilho |
| `src/rumo.js` | Pra onde ir: o objetivo no canto, o fio que acende no chão e o mapa bordado (a pausa) |
| `src/trilho.js` | O caminho a pé até um lugar, contornando casa, poste e bancada. É ele que o fio segue |
| `src/abertura.js` | Os quatro quadros do começo |
| `src/lembrancas.js` | O lume e as lembranças: a evolução do Potaba. Os números estão no quadro `LEMBRA` |
| `src/impacto.js` | O peso dos golpes: congelada, câmera lenta e tremor. Os números estão no quadro `PESO` |
| `src/avo.js` | Os gestos da Vó Randu: costurar, tossir, deitar na rede, segurar o casco |
| `src/modelo.js` | O encaixe pra modelo 3D pronto (arquivo `.glb` com esqueleto e animação) no lugar do boneco de código. O quadro `MODELOS` diz quem usa modelo: hoje os cinco moradores. Tirar a linha de um deles devolve o boneco de código; abrir o jogo com `#bonecos` no fim do link devolve todos de uma vez, pra comparar. Também prende coisa na mão (`pega`: o martelo, o pote), faz piscar (`olhos`) e monta a pose de trabalho osso por osso (`oficio`), que o `src/jogo.js` chama pro Ferreiro e pra Oleira |
| `modelos/` | O que veio do Meshy, já enxugado: os cinco moradores (de 860 KB a 1,3 MB cada, com os movimentos "parado", "anda" e "fala" dentro; a Vó Randu e a Menina-quati têm boca que abre), os corpos do Trançado, do Lança-breu e do Acendedor, a planta, a folha, a lâmina, o lampião, o rádio e o fogareiro. Se um arquivo não carregar, entra a versão feita no código (no mascarado, o corpo do Batedor) |
| `ferramentas/juntar_modelo.py` | Junta o que o Meshy entrega (um arquivo pro corpo e um por animação, 3,7 MB cada) num arquivo só, com a imagem reduzida |
| `ferramentas/preparar_objeto.py` | Põe um objeto do Meshy no tamanho e no eixo do jogo e reduz as imagens |
| `ferramentas/simplificar.mjs` | Tira triângulo de um objeto ou de um corpo com esqueleto, sem desmanchar a pintura |
| `ferramentas/enxugar.mjs` | Junta ponto repetido e tira triângulo de um objeto que já tá pronto, sem mexer no resto |
| `ferramentas/robos/` | Os robôs que jogam e fotografam o jogo num navegador sem tela. `./confere.sh` confere a escrita; `./tudo.sh` roda as duas noites inteiras (lutando e só se escondendo) e os testes de tela; `./comsrv.sh node dedo2.js 240 360 740` joga a fuga só no toque; `./comsrv.sh node cena-nova.js` fotografa a abertura e a cena da luz branca. As fotos e os relatórios saem na própria pasta e não entram no repositório |
| `ferramentas/pintar_objeto.py` | Acerta a cor do rádio e do fogareiro pelo lugar da peça |
| `ferramentas/esculpir_menina.py` | Faz da forma que o gerador deu um quati de verdade: focinho, orelha e rabo |
| `ferramentas/dar_rosto.py` | Dá boca que abre e acerta a pintura da Vó Randu e da Menina-quati |
| `ferramentas/gerar_madeira.py` | Desenha a madeira e a tábua (`arte/madeira.jpg`, `arte/tabua.jpg` e os relevos), com o veio correndo reto |
| `ferramentas/roteiro.mjs` | Escreve o `ROTEIRO.md`: todas as falas e avisos, na ordem, dizendo o que tem voz. Com `falta` no fim, lista o que falta gravar |
| `ferramentas/pintar_mascarado.py` | Acerta a pintura do Trançado, do Lança-breu e do Acendedor pelo lugar no corpo: máscara com furo no olho, capuz, barro rachado, pavio queimado |
| `ferramentas/vestir_esqueleto.py` | Veste um corpo do Meshy no esqueleto do Batedor, pra ele usar os mesmos movimentos |
| `ferramentas/pintar_mao.py` | Acerta o tom da pintura da mão |
| `src/oficios.js` | Os lugares de trabalho: a forja do Ferreiro (com sinos e lâminas esperando cabo no varal) e o canto da Oleira (forno, tábua com pote secando) |
| `src/sopro.js` | O sopro visto da mão: a palma aberta, a poeira que sobe do chão e o chão que perde a cor na hora. Os números ficam no quadro `SOPRO` |
| `src/cuia.js` | A cuia do remédio: da sua mão pra da vó, pra boca dela e de volta. Os números ficam no quadro `CUIA` |
| `src/semente.js` | A semente que ele planta no lugar da folha, e o broto de manhã. Os números ficam no quadro `SEMENTE` |
| `src/visao.js` | A lembrança em pessoa: quem te ensinou aparece feito de lume e some. Os números ficam no quadro `VISAO` |
| `src/fumo.js` | A roça de fumo da vó, o varal de folhas e o cachimbo de barro. Lugar, tamanho e quantidade no quadro `FUMO` |
| `src/treino.js` | O pião do Ferreiro: o treino de dia, onde se aprende a bater, desviar e ler a marca no chão |
| `src/marcas.js` | A marca de perigo no chão e a conta de quem tá dentro dela (`dentro`), as bolas de breu e as faíscas |
| `src/falas.js` | Todas as falas do jogo. Pra ler em ordem, abre o `ROTEIRO.md` |
| `src/voz.js` | Toca a voz de cada fala; o quadro `FALA` tem volume, distância e pausa |
| `vozes/` | Um mp3 por fala, e `lista.json`, que diz qual arquivo é de qual fala |
| `src/depois.js` | De volta em casa: remédio, bronca, rádio, conversa e amanhecer |
| `src/radio.js` | O rádio da vó: o pote de barro que fala, com o cristal que acende |
| `src/fogareiro.js` | O fogareiro, a panela do remédio, a brasa que se sopra e a chama |
| `src/gente.js` | Os bonecos feitos no código, de reserva: entram se o modelo 3D não carregar |
| `src/cacador.js` | O corpo dos mascarados: o modelo 3D, a roupa de cada um (quadro `ROUPA`), os movimentos, as poses de luta e o boneco antigo de reserva (o jeito deles pensarem fica em `pensa`, em `src/jogo.js`) |
| `arte/cacador-vigilia-andando.glb` | O corpo do Batedor, com o esqueleto e os seis movimentos que os quatro mascarados usam |
| `src/mundo.js` | Relevo, chão, casas por dentro e por fora, carrinho, mata, céu, luz e terra cinza |
| `src/mata.js` | Faz crescer as árvores |
| `src/veiculos.js` | Carrinho e prancha |
| `src/mao.js` | A mão de Potaba. A pintura dela é `arte/mao_cor.jpg` |
| `src/pintura.js` | Carrega as texturas da pasta `arte/` |
| `src/imagem.js` | Acabamento da imagem: brilho da luz, cor e borda escura |
| `src/som.js` | Sons |
| `lib/three.js` | Biblioteca three.js 0.188.0 (licença MIT ao lado) |

## Trocar as texturas

Ficam em `arte/`. Pra trocar uma, salve a imagem nova com o mesmo nome (ela precisa repetir lado a lado sem emenda). Arquivo que termina em `_n` é o relevo da textura de mesmo nome.

## De onde veio a arte (conferir antes de vender)

| O quê | Origem | Licença |
| --- | --- | --- |
| Cascas de árvore (Bark002, Bark015) | ambientCG | CC0, uso livre |
| Folhas, grão da terra e grama | projeto EZ-Tree, de Daniel Greenheck | MIT, precisa manter o crédito |
| Mão | WebXR Input Profiles | MIT, precisa manter o crédito |
| Caçador (`cacador-vigilia-andando.glb`) | o nome do material dentro do arquivo indica Tripo | conferir o plano da conta que gerou |
| Ferreiro, Oleira e Acauã (`modelos/`) | gerados no Meshy por texto, na conta do Juan (plano pago), em 26/12/2026 | conferir os termos do plano antes de vender |
| Vó Randu e Menina-quati (`modelos/`) | corpo, esqueleto e movimentos gerados no Meshy, na mesma conta, em 26/12/2026; forma da menina, boca e pintura refeitas aqui | conferir os termos do plano antes de vender |
| Planta, folha, lâmina, lampião, rádio e fogareiro (`modelos/`) | gerados no Meshy por texto, na conta do Juan (plano pago), em 26/12/2026 | conferir os termos do plano antes de vender |
| Trançado, Lança-breu e Acendedor (`modelos/`) | corpo gerado no Meshy por texto, na conta do Juan (plano pago), em 26/12/2026; pintura refeita aqui; esqueleto e movimentos são os do Caçador, da linha de cima | conferir os termos dos dois antes de vender |
| Pintura da mão (`arte/mao_cor.jpg`) | feita no Meshy em cima da mão do WebXR Input Profiles | as duas de cima: MIT da mão e termos do Meshy |
| Vozes (`vozes/`) | geradas no ElevenLabs, na conta do Juan (vozes da biblioteca deles) | conferir a licença do plano antes de vender |
| Palha, madeira, trançado, parede, cerâmica, pedra, rede | geradas pra este jogo | do projeto |

As licenças completas estão em `arte/LICENCAS.txt`.

## O que o teste responde

Dá vontade de jogar de novo?

## A casa e a vila

As falas ficam em `src/falas.js`. Ninguém na vila diz que luz branca é coisa de gente de fora: isso entregaria o final.

- **A abertura.** Antes de dizer que o pote secou, a avó chama, costura a sua manga e brinca que quem te ensinou remédio foi a panela queimada. Você chega perto dela sozinho. Ela tosse, e segue. A avó olha pra você quando você chega perto, pisca e mexe a boca quando fala.
- **O começo.** Quatro quadros dentro do jogo dizem quem você é (o Potaba, que mora com a avó), o que é soprar luz, o que a vó tem e o que falta. Clique passa.
- **A Oleira** fica na beira do caminho entre a sua porta e o Ferreiro, na frente do forno e da tábua de potes dela. Ela te dá a moringa e, se você perguntar, explica a magia: "É troca. Você pede pra terra, acende e devolve. Aí a luz sai amarela." E o que é a luz branca.
- **As conversas têm pergunta.** Até três por vez, e "Tchau". Só o que faz a história andar é obrigatório.
- **A forja** fica ao lado do Ferreiro: forno de barro com brasa, a pedra de bater num toco e um varal com sinos e lâminas de cobre esperando cabo. É de lá que sai o seu corta-pavio.
- **O Ferreiro devolve o corta-pavio** (a ferramenta de apagar lampião, que é a sua arma) e manda testar no **pião**: um cesto que gira num esteio, com um lampião velho num braço e um saco de areia no outro. São três etapas, com o número no canto da tela: acertar o lampião três vezes; sair da marca quando o pião gira e só depois bater; apagar com o golpe forte. No treino ninguém cai (a vida não desce de 40), e depois de 120 segundos o Ferreiro libera quem não conseguiu. Tudo em `src/treino.js`; os números em `LUTA.treino`.
- **O aviso do Acauã.** Depois da cena da menina, o Acauã canta do telhado as duas primeiras falas dele pra vila toda (a Vigília, e que sem luz eles só olham), e um mascarado já aparece parado na estrada.
- **A vila anda sozinha:** de vez em quando a Oleira vai até a forja, conversa com o Ferreiro e volta. Se você chega, ela para e te atende.
- **A vila.** O Ferreiro, o treino e a cena da menina são obrigatórios. Não existe governo neste mundo: existe um conselho dos mais velhos, que manda a Vigília, e o povo chama os mascarados de guarás. Quem conta é o Acauã; a última fala dele diz por que a Vigília caça luz branca.
- **A menina mostra a luz.** Depois do Ferreiro, a Menina-quati sai da moita e espera no caminho de casa (a marca laranja aponta pra ela, e o objetivo vira "A menina quer te mostrar uma coisa"). Ela acende uma luz cor de breu na palma: a luz sobe do chão, a terra em volta perde a cor, ela devolve e a cor volta. Na sua vez, o botão de soprar é o mesmo da folha (botão direito, E ou o botão Soprar no toque) e sai só ar: sem luz, sem cinza, sem chamar ninguém. Depois dela ir embora o botão continua, e soprar sozinho mostra "Nada. Só ar.". **A noite só cai depois dessa cena.** O estado da cena é `j.men`, explicado em `src/jogo.js`.
- **A noite** cai quando Potaba volta pra casa. A respiração da avó para, e volta curta. "Ela não aguenta até amanhã. Quem sopra luz, a Vigília segura até clarear. Você nunca soprou: só você passa." Aí você escolhe: buscar a folha agora ou esperar clarear. Na porta, a primeira **lembrança** é de graça.

## A fuga

Correndo, os caçadores ouvem; andando, não. Na ida eles cheiram e largam (a tela avisa antes: "Ele vem farejar se você tem luz. Você nunca soprou: deixa ele chegar."). Na beira do caminho tem o **cinza velho**: uma mancha antiga de chão sem cor, com troncos secos, que mostra o que o branco faz antes de acontecer com você. Na folha, a luz não sai de primeira: duas vezes sai só ar, e na terceira ele puxa com tudo (`N.tenta`, em `src/jogo.js`). A primeira magia tem dois tempos: "Saiu. Saiu!", um segundo de silêncio com o chão ficando cinza, "A da menina não era branca.", e só aí todas as cabeças viram. Aí a mão desce e pega a folha. Depois do branco, caçam. Parar numa moita esconde. Soprar prende por 5 segundos quem tá a menos de 10 metros, deixa o chão cinza e chama os outros. Quem cai acorda na última moita. Encostar não pega mais: agora eles golpeiam, com aviso (ver "A luta").

## A luta (só na volta)

Depois do branco, os mascarados caçam. Dá pra passar de moita em moita, como antes, ou enfrentar. A luta se aprende de dia, no pião do Ferreiro (ver "A casa e a vila"). No começo da volta os avisos vêm um de cada vez: o que foi o branco, andar e moita, o facho e o olho, o corta-pavio, a mica.

- **O olho** no alto da tela: fechado quando ninguém te vê, abre e fica laranja enquanto alguém te percebe, vermelho com "te viu" quando ele vem.
- **Cada tipo se apresenta** na primeira vez que te vê (uma linha com o nome e o golpe).

- **Corta-pavio** (botão esquerdo): lâmina larga de cobre batido, com um bico que engancha o vidro do lampião, três furos que assobiam e um olho de quartzo. Corta pavio, não gente. Três golpes em sequência. Gasta fôlego. O cobre canta quando bate e chama os outros.
- **Golpe forte** (segura o botão esquerdo e solta): abre o escudo do Trançado e derruba quem tava preparando golpe.
- **Raspando:** quem desvia no último instante ganha fôlego de volta, e o próximo golpe vale o dobro.
- **Desvio** (Espaço com A, S ou D): pulo curto com um instante sem levar golpe. Gasta fôlego.
- **Eles vigiam:** na ida, quem te farejou vem atrás, e só anda quando você não tá olhando. Na volta, quando um te vê, os outros respondem batendo no cobre do lampião: dá pra ouvir de que lado estão.
- **O que você escolhe aparece na mão:** mica, pinhão ou moringa. A folha fica presa na corda do pulso (`src/namao.js`).
- **O golpe deles avisa:** o lampião cresce e avermelha, toca um som e aparece a marca no chão. A marca é a área exata: fora dela, o golpe não pega.
- **Lampião, não gente:** o corta-pavio apaga o lampião. Mascarado de lampião apagado ajoelha e só olha.
- **Moringa** (E): três goles.
- **Descansar** (E dentro da moita ou no pouso, sem mascarado alerta por perto): enche a vida e a moringa, e os lampiões apagados acendem de novo.
- **Cair:** acorda na última moita, com tudo cheio, e a tela diz o que te pegou e como sair.
- **Os três:** o Trançado (veste um cesto e leva escudo: bate pelas costas ou depois do golpe), o Batedor (couro escuro, bote em linha reta: sai pro lado), o Lança-breu (pequeno, avental de barro, pote aceso na ponta da vara: sai da faixa ou rebate a bola).
- **O pouso:** do outro lado da estrada, perto do entroncamento. Mascarado comum não entra. Tem pinhão.
- **Mica** (botão direito, depois de trocar na rodinha): no aviso do golpe, de frente, cega o mascarado.
- **Pinhão:** joga longe e eles vão ver o barulho.
- **O remédio:** no pouso, E ferve um pedaço da folha na brasa. Dá três goles que curam tudo, e cada um falta na cuia da vó no fim.
- **O Acendedor:** o mais alto, coberto de pavios, de máscara de cobre. Te espera no terreiro velho, a clareira da estrada antes da vila. Você pisa na roda de pedra, ele acende o breu em volta e ninguém sai até o lampião dele apagar; se você cai, recomeça na beira da roda. Ele não sabe qual é a sua casa, e quem dá a volta pela mata acha a porta fechada. Na luta, a marca laranja só aparece quando ele sai da tua vista. Quando o lampião dele apaga, ele fala uma vez (o motivo da Vigília, na boca de quem caça) e, no escuro, não vê em que porta você entra. Duas fases; na segunda ele quebra o vidro do lampião.
- **O preço:** quem apagou lampião vê isso no amanhecer e na conversa com a vó.
- **Lume e lembranças:** lampião apagado e vaga-lume soltam lume. Num pouso você devolve o lume pra terra e escolhe uma lembrança, que é o jeito de fazer de alguém da vila: golpe mais forte, mais vida, demoram mais pra te ver, corrida mais rápida e quieta, ou mais um gole na moringa.

Os números ficam todos no quadro `LUTA`, no começo de `src/luta.js`.

## O caçador

**A parada.** Na volta, quando tá rondando, ele trava no meio do passo, vira a máscara pra um lado e depois segue. Isso acontece de dois jeitos:

- Por barulho: você corre ou pula perto e ele não tá te vendo. Vira pro teu lado.
- Sorteada: de 7 a 15 segundos entre uma e outra, lado no dado. Não consulta onde você tá, e não começa se ele já tá te vendo.

Com a cabeça virada, a visão, o facho e a luz viram junto. Se ele te vê ali, corre na hora. Na moita você continua invisível. Os números ficam no quadro `TRAVA`, em `src/jogo.js`.

**O corpo.** Os números ficam no quadro `CORPO`, em `src/cacador.js`: tamanho, brilho no escuro, tempo de troca entre movimentos e a velocidade em que o pé não patina. Se mudar o tamanho, muda essa velocidade na mesma proporção.

**A roupa de cada um.** O quadro `ROUPA`, em `src/cacador.js`, diz qual arquivo cada mascarado veste. Tirar a linha de um deles devolve o corpo do Batedor. Roupa nova passa por `pintar_mascarado.py`, se a cor vier errada, e por `vestir_esqueleto.py`; o osso muda de comprimento e guarda a rotação, então os movimentos servem sem mexer. Quem agacha desce sozinho até o pé ou o joelho encostar no chão.

**Trocar o modelo de origem.** Salve com o mesmo nome. Ele precisa olhar pro +X, ter altura 1, o osso `R_Hand` (segura o lampião) e os movimentos `andar`, `correr`, `encarar`, `farejar`, `travar-esquerda` e `travar-direita`. Se faltar algo ou o arquivo não carregar, o jogo usa o boneco antigo e segue. Os movimentos de luta que ainda faltam, com o nome que o código espera, estão no `DECISOES.md`: se o arquivo novo trouxer um clipe com aquele nome, ele toca sozinho.

## De volta em casa

Tudo em `src/depois.js`. Aqui ninguém perde.

1. **O remédio.** Segura pra soprar a brasa, solta antes da chama subir. O calor precisa ficar na faixa laranja até a água ferver. Os números ficam no quadro `BRASA`. Antes, uma escolha: usar a folha inteira ou guardar um pedaço.
2. **A bronca.** Ela bebe, melhora, pergunta se você queimou a panela e briga. Ela ouviu a luta no terreiro e não conseguiu levantar.
3. **O rádio.** A casa escurece, o rádio acende sozinho e fala quando você chega perto. Escolha: responder ou desligar. Na legenda ele é só "Voz".
4. **A conversa.** A primeira pergunta da avó muda com a escolha do rádio. Quem soprou na fuga conta que fez de novo. Ela pergunta se o do terreiro viu a porta.
5. **O amanhecer.** Quem soprou na fuga vê um mascarado indo de porta em porta: ele para na do vizinho e vem pra próxima. Quem não soprou mas apagou lampião vê um mascarado de lampião apagado, parado, olhando as casas dos outros, nunca virado pra sua. Depois vem o chão sem cor. E, por último, a Menina-quati chega na sua porta com a luz de breu na palma: "Potaba! Hoje eu te ensino." Os tempos ficam no quadro `TEMPO`.

As duas escolhas mudam as falas e a tela final, e mais nada por enquanto: o efeito delas é pra noite seguinte.

Pra ver só essa parte, põe `#remedio` no fim do link e recarrega. `#remedio-cinza` abre como se você tivesse soprado na fuga.

## Andar sem travar

- **Paredes e móveis:** quadro `PAREDE`, em `src/jogo.js`. Quem tá dentro da casa fica dentro, quem tá fora fica fora, e o vão da porta passa. Quem encosta do lado da porta escorrega pra ela.
- **Marca laranja:** dentro de casa, ela aponta pra porta.
- **Aparelho lento:** o relógio do jogo segue o de verdade. A qualidade desce sozinha até o aparelho dar conta. O quadro `NIVEIS` tem os oito degraus. A sombra é a parte mais cara, então cada degrau refaz a sombra com menos frequência.

## As vozes

Feitas no ElevenLabs (modelo `eleven_v4`), uma voz por personagem e uma pro narrador, que lê as linhas sem nome. Cada fala é um mp3 em `vozes/`, com o nome da cena e o número: `casa-1.mp3`, `ferreiro-2-1.mp3`. São 73 falas com voz.

| Quem | Voz do ElevenLabs |
|---|---|
| Potaba | Gyro - PT-BR |
| Vó Randu | Lucinda - Earthy and Wise |
| Ferreiro | Marcos Frade |
| Acauã | Caio |
| Menina-quati | Bianca |
| Voz (o rádio) | Marcelo Deep |
| Narrador | Igor |

- **Onde ficam as coisas:** `vozes/lista.json` diz qual arquivo é de qual fala, pelo texto exato. `vozes/volume.json` diz o quanto cada arquivo toca mais alto ou mais baixo, pra todas ficarem parecidas (sussurro fica um pouco abaixo de propósito). O volume geral é o quadro `FALA`, em `src/voz.js`.
- **Trocar por voz de gente:** salva o mp3 novo com o mesmo nome e roda `python3 ferramentas/vozes_novas.py volume`.
- **Mudar um texto:** a voz antiga daquela fala para de tocar sozinha e fica só a legenda.
- **Gravar fala nova:** `python3 ferramentas/vozes_elenco.py novas` mostra o texto que falta gravar, por voz, com o jeito de falar entre colchetes. Grava no ElevenLabs (custa crédito: 0,77 por letra, mais ou menos) e depois `ferramentas/vozes_novas.py` corta, confere com um transcritor e acerta o volume. As instruções estão no começo de cada arquivo. `ferramentas/gravar_vozes.py` é o caminho antigo (vozes Piper, de graça): rodar ele troca tudo de volta.
- **Sem voz:** a fala do Acendedor e as dicas de jogo. Se um arquivo não carregar, o jogo segue com a legenda.
- **Ninguém ouviu.** Quem conferiu foi um transcritor, que escreve o que entendeu. Ele entendeu diferente em quatro falas curtas, que vale ouvir primeiro: "A senhora." (`casa-4.mp3`), "Ela tosse." (`casa-8.mp3`), "Você ri. Ri de alívio." e "Quem é?".

## Carrinho e prancha

Existem, mas nesta noite não rodam (função `parados`, em `src/veiculos.js`): são mais rápidos que o caçador. O carrinho tá sem óleo e a prancha fica encostada na parede de casa. A física dos dois continua no arquivo, com os números no quadro `RODA`.

## Mata

`ferramentas/desenhar_ramos.py` desenha as folhas que `src/mata.js` usa.

## Desempenho

O jogo mede a fluidez e desce a qualidade sozinho (quadro `NIVEIS` em `src/jogo.js`).

Pra comparar o corpo novo com o antigo no mesmo aparelho, põe `#fluidez` ou `#fluidez-antes` no fim do link e recarrega. O jogo abre direto na fuga, com a qualidade travada igual nos dois, e mostra os quadros por segundo no canto.

## O que foi testado, o que não foi e o que ficou de fora

**Testado** (por um robô que joga com tecla e botão de verdade, mais os prints olhados um a um): a noite inteira de três jeitos (lutando, soprando na fuga e só se escondendo), passando pela cena da menina; tentar entrar em casa sem ver a cena (a noite não cai); soprar na cena com mouse, tecla e toque (não sai branco nem chama mascarado); cada golpe e cada tipo; as ferramentas; o pouso; cair e acordar; botão direito e rodinha. A lista completa tá no `DECISOES.md`.

**Testado em 26/12, depois da leva de contexto:** a noite inteira dos três jeitos passando pelo treino do pião (o robô bate, desvia do saco e apaga o lampião); o treino no mouse e no toque (o botão Bater aparece e o primeiro golpe conta); a cena da menina no mouse e no toque; os três finais; a luta com o Acendedor. Sem erro de página em nenhum. As falas e os avisos novos aparecem na ordem esperada. Olhei as fotos da forja, do canto da Oleira, do abafador (a arma daquele dia), do cinza velho, da mão pegando a folha e do olho.

**Testado em 26/12, depois dos modelos 3D:** a noite inteira lutando e se escondendo, o treino, a cena da menina e a conversa com cada morador, com os três modelos no lugar, sem erro; fotos dos três trabalhando, falando e piscando, olhadas uma a uma; o quanto cada animação vira o corpo, medido (foi assim que apareceu o "parado" errado); onde a cabeça do martelo e a mão da Oleira passam, medido (o martelo batia no ar a 34 cm da pedra e a mão alisava o ar a 30 cm do pote; agora encostam); o peso dos três no quadro, num computador sem placa de vídeo.

**Testado em 26/12, depois dos objetos em 3D** (planta, lâmina, mãos e lampião): a noite inteira lutando e se escondendo, o treino no mouse e no toque, a cena da menina e as escolhas pelos botões, sem erro. O Acendedor nas duas fases. O jogo sem o arquivo do lampião e com o mascarado antigo: entra a versão de código e nada quebra. Fotos olhadas uma a uma, de dia e de noite. **Não testado:** tablet de verdade.

**Testado em 26/12, depois do rádio, do fogareiro e dos corpos novos:** a noite inteira lutando e se escondendo, o treino no mouse e no toque, a cena da menina e as escolhas, sem erro. A última cena com e sem os arquivos do rádio e do fogareiro. Os quatro mascarados parados, andando, correndo, em cada golpe, tontos e apagados, de dia e de noite, com a altura e o pé no chão medidos. O jogo sem os três corpos novos. O Lança-breu atacando de oito lugares. Peso com os quatro na tela: 0,3% a mais de triângulos, as mesmas chamadas de desenho e o mesmo tempo de quadro. A colheita quadro a quadro, com a luz e o braço novos. O jogo aberto sem internet depois de guardado, com os 174 arquivos. A memória de vídeo, inteira e com o teto de aparelho fraco (números no `DECISOES.md`). **Não testado:** tablet de verdade. O jogo tem 22,1 MB; eram 14 antes dos objetos, e a planta sozinha pesa 3,7.

**Não testado:**

- Os modelos num tablet de verdade: os corpos com esqueleto e sombra. No computador de teste eles quase não pesam, mas isso não é Android. Se pesar, `#bonecos` no fim do link devolve os bonecos de código pra comparar.
- Se o contexto novo basta pra quem nunca jogou. Isso só gente jogando responde.

- Em tablet ou celular de verdade. O peso foi medido num computador sem placa de vídeo (números no `DECISOES.md`), não num Android.
- A luta no toque, com dedo. Os botões foram testados num tablet imitado pelo navegador; ninguém jogou neles num aparelho.
- Com gente jogando. O robô sabe onde a marca tá e desvia na hora certa; a dificuldade pra uma pessoa não foi medida. Os números do quadro `LUTA` são um primeiro palpite.
- O som, de ouvido. Os sons novos tocam sem erro, mas ninguém escutou se ficaram bons.

**Cortado ou simplificado:**

- Movimentos de golpe: o modelo não tem, e gerar fora do código não podia. O aviso e o golpe são feitos com lampião, marca, som e as poses que existem.
- Voz pras falas novas: 33 saem só na legenda (as três do Acendedor inclusive), até o crédito de voz renovar. `node ferramentas/roteiro.mjs falta` lista todas.

## Instalar no tablet e jogar sem internet

No Chrome do Android: abrir o link, menu dos três pontinhos, "Instalar app" (ou "Adicionar à tela inicial"). Abre em tela cheia, deitado. Depois da primeira visita com internet o jogo abre sem rede. Com internet ele sempre busca a versão nova.

Quem alterar arquivo do jogo roda `python3 ferramentas/gerar_offline.py` antes de publicar: ele refaz o `sw.js` com a lista e o número da versão.
