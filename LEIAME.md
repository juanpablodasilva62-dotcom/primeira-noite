# Primeira noite

Jogo em primeira pessoa. A avó piorou e o remédio acabou: Potaba entra na mata de noite, pega a folha e volta pra casa sem ser pego. O nome é provisório.

A noite tá sendo montada um passo por vez neste ramo (`primeira-noite-historia`). Pronto, do começo ao fim: a casa, a vila de tarde, a saída, a fuga, o remédio, a bronca, o rádio, a conversa e o amanhecer. As noites seguintes ainda não têm cena escrita.

A versão anterior (três peças, lanterna, veado, coruja, vizinho da fita vermelha e melhorias) tá inteira no ramo `versao-lanterna`. O vizinho volta numa noite futura: o código dele tá lá, em `src/jogo.js` (funções `porVizinho` e `levar`), `src/figuras.js` e `src/mundo.js` (`mundo.vizinho`).

## Abrir

Precisa de um servidor (abrir o arquivo direto não funciona). No GitHub: Settings > Pages > Branch > Save. O link aparece ali.

No celular ele abre em tela cheia ao tocar em Jogar. Pra pôr na tela do celular, abre o link do GitHub Pages no Chrome, menu (três pontinhos), "Adicionar à tela inicial". Nome, ícone e tela cheia vêm de `manifest.json`; o ícone tá em `arte/icone-512.png` e `arte/icone-192.png`.

## Teclas

W A S D anda, mouse olha, Shift corre, Espaço pula, clique ou E fala e sopra (na brasa, segura), 1 e 2 escolhem, M liga e desliga o som, P pausa. No toque: dedo esquerdo anda, dedo direito olha, botões Correr, Pular e Soprar.

## Onde fica cada coisa

| Arquivo | O que tem |
| --- | --- |
| `src/jogo.js` | Regras da noite, controles e o quadro `N` com os números que mudam a sensação |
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

Correndo, os caçadores ouvem; andando, não. Na ida eles cheiram e largam. Depois do branco, caçam. Parar numa moita esconde. Soprar prende por 5 segundos quem tá a menos de 10 metros, deixa o chão cinza e chama os outros. Quem é pego acorda na última moita.

## O caçador

**A parada.** Na volta, quando tá rondando, ele trava no meio do passo, vira a máscara pra um lado e depois segue. Isso acontece de dois jeitos:

- Por barulho: você corre ou pula perto e ele não tá te vendo. Vira pro teu lado.
- Sorteada: de 7 a 15 segundos entre uma e outra, lado no dado. Não consulta onde você tá, e não começa se ele já tá te vendo.

Com a cabeça virada, a visão, o facho e a luz viram junto. Se ele te vê ali, corre na hora. Na moita você continua invisível. Os números ficam no quadro `TRAVA`, em `src/jogo.js`.

**O corpo.** Os números ficam no quadro `CORPO`, em `src/cacador.js`: tamanho, brilho no escuro, tempo de troca entre movimentos e a velocidade em que o pé não patina. Se mudar o tamanho, muda essa velocidade na mesma proporção.

**Trocar o modelo.** Salve com o mesmo nome. Ele precisa olhar pro +X, ter altura 1, o osso `R_Hand` (segura o lampião) e os movimentos `andar`, `correr`, `encarar`, `farejar`, `travar-esquerda` e `travar-direita`. Se faltar algo ou o arquivo não carregar, o jogo usa o boneco antigo e segue.

## De volta em casa

Tudo em `src/depois.js`. Aqui ninguém perde.

1. **O remédio.** Segura pra soprar a brasa, solta antes da chama subir. O calor precisa ficar na faixa laranja até a água ferver. Os números ficam no quadro `BRASA`. Antes, uma escolha: usar a folha inteira ou guardar um pedaço.
2. **A bronca.** Ela bebe, melhora e briga.
3. **O rádio.** A casa escurece, o rádio acende sozinho e fala quando você chega perto. Escolha: responder ou desligar. Na legenda ele é só "Voz".
4. **A conversa.** A primeira pergunta da avó muda com a escolha do rádio. Quem soprou na fuga conta que fez de novo.
5. **O amanhecer.** Quem soprou na fuga vê um mascarado rondando a aldeia. A última imagem é sempre o chão sem cor.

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
