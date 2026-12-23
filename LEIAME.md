# Primeira noite

Teste jogável de um jogo em primeira pessoa: sair de dia, achar três peças, montar a lanterna, atravessar a noite. O nome é provisório.

## Abrir

Precisa de um servidor (abrir o arquivo direto não funciona). No GitHub: Settings > Pages > Branch `main` > Save. O link aparece ali.

## Teclas

W A S D anda, mouse olha, Shift corre, Espaço pula, E pega e usa (e entra no carrinho), F segurando reacende, M liga e desliga o som. O jogo começa sem som.

## Onde fica cada coisa

| Arquivo | O que tem |
| --- | --- |
| `src/jogo.js` | Regras, controles, carrinho e o quadro `AJUSTE` com os números que mudam a sensação |
| `src/mundo.js` | Relevo, chão, casas por dentro e por fora, carrinho, mata, céu e luz |
| `src/pintura.js` | Carrega as texturas da pasta `arte/` |
| `src/imagem.js` | Acabamento da imagem: brilho da luz, cor e borda escura |
| `src/lanterna.js` | Tocha, lanterna, peças e mão |
| `src/figuras.js` | As figuras |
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
| Palha, madeira, trançado, parede, cerâmica, pedra, rede | geradas pra este jogo | do projeto |

As licenças completas estão em `arte/LICENCAS.txt`.

## O que o teste responde

Dá vontade de jogar de novo?

## Carrinho e prancha

A física dos dois mora em `src/veiculos.js`; os números que mudam a sensação estão no quadro `RODA`, no topo do arquivo.

## Mata

`src/mata.js` faz crescer as árvores; `ferramentas/desenhar_ramos.py` desenha as folhas.

## Noites e melhorias

Cada noite atravessada dá uma melhoria (quadro `GANHOS` em `src/jogo.js`) e aperta a próxima (função `preparaNoite`). O progresso fica guardado só no navegador de quem joga.

## Desempenho

O jogo mede a fluidez e desce a qualidade sozinho (quadro `NIVEIS` em `src/jogo.js`).

## As figuras da noite

Cada cabeça pede um comportamento (dentro de `moverFiguras`, em `src/jogo.js`): perto do veado, não correr; a coruja, não encarar. Quem erra perde chama até apagar (enquanto a figura te pega, a chama não se recupera), quem acerta ganha um pouco. A coruja só conta a menos de 16 m, de onde dá pra ver a cara dela. As forças ficam em `AJUSTE.veado` e `AJUSTE.coruja`. Onça e anta têm modelo pronto, mas ainda não aparecem (lista `NOITE` em `src/figuras.js`).

## O primeiro vizinho

Uma das casas da aldeia fica apagada de noite e tem um poste de fita vermelha na frente. Na beira da estrada, sempre no mesmo canto, um veado tem a mesma fita no braço (função `porVizinho`, em `src/jogo.js`).

Com a lanterna acesa, segurar F (no toque, o botão vira Rosto) levanta a lanterna até o seu rosto e a estrada escurece. A menos de 9 m, de frente pra ele e sem correr, ele te reconhece em pouco mais de um segundo e meio (função `levar`). Daí em diante ele anda atrás de você: sai de lado se você volta pra cima dele, espera se ficar mais de 30 m pra trás e, quando chega na aldeia com você, entra na casa dele. A casa acende (`mundo.vizinho`, em `src/mundo.js`) e, no fim da noite, tem um presente na bancada (função `presente`), sem gastar a escolha da noite.

Correr perto dele continua encolhendo a chama. Se você acordar em casa ou na fogueira sem lembrar de ter voltado, ele volta pro canto dele. O que já aconteceu fica em `prog.voltou`; o botão "Voltar pra noite 1" apaga.

## Testar só a noite

Acrescente `#noite` ao endereço da página. O jogo começa de noite, com as peças no bolso e a lanterna montada (função `pularProEscuro`, em `src/jogo.js`). O atalho vale uma vez por visita e some do endereço depois de usado.
