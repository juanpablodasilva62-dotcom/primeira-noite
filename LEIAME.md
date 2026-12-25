# Pytuna

Jogo em primeira pessoa. A avó piorou e o remédio acabou: Potaba entra na mata de noite, pega a folha e volta pra casa. Na volta os mascarados caçam, e dá pra passar escondido ou enfrentar; na frente da porta tem um que não deixa passar.

*Pytuna* é "noite" em tupi antigo (a conferência do nome tá no `DECISOES.md`). O jogo se chamava "Primeira noite"; o repositório e o link continuam com o nome antigo.

A noite vai inteira, do começo ao fim: a casa, a vila de tarde, a saída, a ida, a folha, a volta (com a luta), o Acendedor na porta, o remédio, a bronca, o rádio, a conversa e o amanhecer. As noites seguintes ainda não têm cena escrita.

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
| Botão esquerdo | falar e seguir a conversa; na volta, bate com o bordão |
| Botão direito | a ferramenta da vez: sopro, mica ou pinhão |
| Rodinha | troca a ferramenta |
| E | falar e usar: beber da moringa, descansar na moita ou no pouso, catar pinhão |
| 1 e 2 | escolhem |
| M, P | som, pausa |

Ctrl não é usado em nada. O botão direito não abre o menu do navegador e a rodinha não rola a página.

No toque: dedo esquerdo anda, dedo direito olha, botões Correr, Pular, Soprar (vira a ferramenta da vez), Bater, Trocar e Usar. A luta foi feita pra mouse e teclado; no toque ela existe e os botões foram testados num tablet imitado pelo navegador, mas não em aparelho de verdade.

## Onde fica cada coisa

| Arquivo | O que tem |
| --- | --- |
| `src/jogo.js` | Regras da noite, controles e o quadro `N` com os números da fuga |
| `src/luta.js` | A luta: bordão, desvio, fôlego, moringa, descanso, mica, pinhão, pouso, os três tipos de mascarado e o quadro `LUTA` com todos os números dela |
| `src/chefe.js` | O Acendedor: as duas fases e os cinco golpes |
| `src/marcas.js` | A marca de perigo no chão e a conta de quem tá dentro dela (`dentro`), as bolas de breu e as faíscas |
| `src/falas.js` | Todas as falas do jogo |
| `src/voz.js` | Toca a voz de cada fala; o quadro `FALA` tem volume, distância e pausa |
| `vozes/` | Um mp3 por fala, e `lista.json`, que diz qual arquivo é de qual fala |
| `src/depois.js` | De volta em casa: remédio, bronca, rádio, conversa e amanhecer |
| `src/gente.js` | Vó Randu, Ferreiro, Acauã e Menina-quati: figuras provisórias |
| `src/cacador.js` | O corpo do caçador: o modelo 3D, os movimentos e o boneco antigo de reserva (o jeito dele pensar fica em `pensa`, em `src/jogo.js`) |
| `arte/cacador-vigilia-andando.glb` | O modelo 3D do caçador, com os seis movimentos |
| `src/mundo.js` | Relevo, chão, casas por dentro e por fora, carrinho, mata, céu, luz e terra cinza |
| `src/mata.js` | Faz crescer as árvores |
| `src/veiculos.js` | Carrinho e prancha |
| `src/mao.js` | A mão de Potaba |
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
| Vozes (`vozes/`) | geradas com Piper, vozes `cadu` e `faber`, português do Brasil | CC0, uso livre |
| Palha, madeira, trançado, parede, cerâmica, pedra, rede | geradas pra este jogo | do projeto |

As licenças completas estão em `arte/LICENCAS.txt`.

## O que o teste responde

Dá vontade de jogar de novo?

## A casa e a vila

As falas ficam em `src/falas.js`. A avó manda perguntar na vila, só o Ferreiro é obrigatório, e a noite cai quando Potaba volta pra casa. Ninguém na vila diz que luz branca é coisa de gente de fora: isso entregaria o final.

## A fuga

Correndo, os caçadores ouvem; andando, não. Na ida eles cheiram e largam. Depois do branco, caçam. Parar numa moita esconde. Soprar prende por 5 segundos quem tá a menos de 10 metros, deixa o chão cinza e chama os outros. Quem cai acorda na última moita. Encostar não pega mais: agora eles golpeiam, com aviso (ver "A luta").

## A luta (só na volta)

Depois do branco, os mascarados caçam. Dá pra passar de moita em moita, como antes, ou enfrentar.

- **Bordão** (botão esquerdo): três golpes em sequência. Gasta fôlego. O cobre canta e chama os outros.
- **Desvio** (Espaço com A, S ou D): pulo curto com um instante sem levar golpe. Gasta fôlego.
- **O golpe deles avisa:** o lampião cresce e avermelha, toca um som e aparece a marca no chão. A marca é a área exata: fora dela, o golpe não pega.
- **Lampião, não gente:** o bordão apaga o lampião. Mascarado de lampião apagado ajoelha e só olha.
- **Moringa** (E): três goles.
- **Descansar** (E dentro da moita ou no pouso, sem mascarado alerta por perto): enche a vida e a moringa, e os lampiões apagados acendem de novo.
- **Cair:** acorda na última moita, com tudo cheio, e a tela diz o que te pegou e como sair.
- **Os três:** o Trançado (grande, escudo: bate pelas costas ou depois do golpe), o Batedor (bote em linha reta: sai pro lado), o Lança-breu (pequeno, pote de breu no alto: sai da faixa ou rebate a bola).
- **O pouso:** do outro lado da estrada, perto do entroncamento. Mascarado comum não entra. Tem pinhão.
- **Mica** (botão direito, depois de trocar na rodinha): no aviso do golpe, de frente, cega o mascarado.
- **Pinhão:** joga longe e eles vão ver o barulho.
- **O Acendedor:** fica na frente da porta e não dá pra passar escondido. Duas fases; na segunda ele quebra o vidro do lampião.
- **O preço:** quem apagou lampião vê isso no amanhecer e na conversa com a vó.

Os números ficam todos no quadro `LUTA`, no começo de `src/luta.js`.

## O caçador

**A parada.** Na volta, quando tá rondando, ele trava no meio do passo, vira a máscara pra um lado e depois segue. Isso acontece de dois jeitos:

- Por barulho: você corre ou pula perto e ele não tá te vendo. Vira pro teu lado.
- Sorteada: de 7 a 15 segundos entre uma e outra, lado no dado. Não consulta onde você tá, e não começa se ele já tá te vendo.

Com a cabeça virada, a visão, o facho e a luz viram junto. Se ele te vê ali, corre na hora. Na moita você continua invisível. Os números ficam no quadro `TRAVA`, em `src/jogo.js`.

**O corpo.** Os números ficam no quadro `CORPO`, em `src/cacador.js`: tamanho, brilho no escuro, tempo de troca entre movimentos e a velocidade em que o pé não patina. Se mudar o tamanho, muda essa velocidade na mesma proporção.

**Trocar o modelo.** Salve com o mesmo nome. Ele precisa olhar pro +X, ter altura 1, o osso `R_Hand` (segura o lampião) e os movimentos `andar`, `correr`, `encarar`, `farejar`, `travar-esquerda` e `travar-direita`. Se faltar algo ou o arquivo não carregar, o jogo usa o boneco antigo e segue. Os movimentos de luta que ainda faltam, com o nome que o código espera, estão no `DECISOES.md`: se o arquivo novo trouxer um clipe com aquele nome, ele toca sozinho.

## De volta em casa

Tudo em `src/depois.js`. Aqui ninguém perde.

1. **O remédio.** Segura pra soprar a brasa, solta antes da chama subir. O calor precisa ficar na faixa laranja até a água ferver. Os números ficam no quadro `BRASA`. Antes, uma escolha: usar a folha inteira ou guardar um pedaço.
2. **A bronca.** Ela bebe, melhora e briga.
3. **O rádio.** A casa escurece, o rádio acende sozinho e fala quando você chega perto. Escolha: responder ou desligar. Na legenda ele é só "Voz".
4. **A conversa.** A primeira pergunta da avó muda com a escolha do rádio. Quem soprou na fuga conta que fez de novo.
5. **O amanhecer.** Quem soprou na fuga vê um mascarado rondando a aldeia. Quem não soprou mas apagou lampião vê um mascarado parado, de lampião apagado, olhando a casa. A última imagem é sempre o chão sem cor.

As duas escolhas mudam as falas e a tela final, e mais nada por enquanto: o efeito delas é pra noite seguinte.

Pra ver só essa parte, põe `#remedio` no fim do link e recarrega. `#remedio-cinza` abre como se você tivesse soprado na fuga.

## Andar sem travar

- **Paredes e móveis:** quadro `PAREDE`, em `src/jogo.js`. Quem tá dentro da casa fica dentro, quem tá fora fica fora, e o vão da porta passa. Quem encosta do lado da porta escorrega pra ela.
- **Marca laranja:** dentro de casa, ela aponta pra porta.
- **Aparelho lento:** o relógio do jogo segue o de verdade. A qualidade desce sozinha até o aparelho dar conta. O quadro `NIVEIS` tem os oito degraus. A sombra é a parte mais cara, então cada degrau refaz a sombra com menos frequência.

## As vozes

São provisórias, feitas por computador. Cada fala é um mp3 em `vozes/`, com o nome da cena e o número: `casa-1.mp3`, `ferreiro-2-1.mp3`.

- **Trocar por voz de gente:** salva o mp3 novo com o mesmo nome.
- **Mudar um texto:** a voz antiga daquela fala para de tocar sozinha e fica só a legenda. Pra gravar de novo, roda `ferramentas/gravar_vozes.py` (as instruções estão no começo dele). O quadro `ELENCO`, ali, tem a voz, a velocidade e o tom de cada personagem.
- **Sem voz:** se um arquivo não carregar, o jogo segue com a legenda.

## Carrinho e prancha

Existem, mas nesta noite não rodam (função `parados`, em `src/veiculos.js`): são mais rápidos que o caçador. O carrinho tá sem óleo e a prancha fica encostada na parede de casa. A física dos dois continua no arquivo, com os números no quadro `RODA`.

## Mata

`ferramentas/desenhar_ramos.py` desenha as folhas que `src/mata.js` usa.

## Desempenho

O jogo mede a fluidez e desce a qualidade sozinho (quadro `NIVEIS` em `src/jogo.js`).

Pra comparar o corpo novo com o antigo no mesmo aparelho, põe `#fluidez` ou `#fluidez-antes` no fim do link e recarrega. O jogo abre direto na fuga, com a qualidade travada igual nos dois, e mostra os quadros por segundo no canto.

## O que foi testado, o que não foi e o que ficou de fora

**Testado** (por um robô que joga com tecla e botão de verdade, mais os prints olhados um a um): a noite inteira dos dois jeitos, lutando e só se escondendo; cada golpe e cada tipo; as ferramentas; o pouso; cair e acordar; botão direito e rodinha. A lista completa tá no `DECISOES.md`.

**Não testado:**

- Em tablet ou celular de verdade. O peso foi medido num computador sem placa de vídeo (números no `DECISOES.md`), não num Android.
- A luta no toque, com dedo. Os botões foram testados num tablet imitado pelo navegador; ninguém jogou neles num aparelho.
- Com gente jogando. O robô sabe onde a marca tá e desvia na hora certa; a dificuldade pra uma pessoa não foi medida. Os números do quadro `LUTA` são um primeiro palpite.
- O som, de ouvido. Os sons novos tocam sem erro, mas ninguém escutou se ficaram bons.

**Cortado ou simplificado:**

- Movimentos de golpe: o modelo não tem, e gerar fora do código não podia. O aviso e o golpe são feitos com lampião, marca, som e as poses que existem.
- Voz pras duas falas novas do Potaba: ficaram só com legenda.
- Um corpo diferente por tipo: os quatro usam o mesmo, mudando tamanho e o que carregam.

## Instalar no tablet e jogar sem internet

No Chrome do Android: abrir o link, menu dos três pontinhos, "Instalar app" (ou "Adicionar à tela inicial"). Abre em tela cheia, deitado. Depois da primeira visita com internet o jogo abre sem rede. Com internet ele sempre busca a versão nova.

Quem alterar arquivo do jogo roda `python3 ferramentas/gerar_offline.py` antes de publicar: ele refaz o `sw.js` com a lista e o número da versão.
