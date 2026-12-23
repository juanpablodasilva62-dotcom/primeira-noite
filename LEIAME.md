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
| `src/pintura.js` | Texturas provisórias, feitas por código, e a lista `ARTE` |
| `src/imagem.js` | Acabamento da imagem: brilho da luz, cor e borda escura |
| `src/lanterna.js` | Tocha, lanterna, peças e mão |
| `src/figuras.js` | As figuras |
| `src/som.js` | Sons |
| `lib/three.js` | Biblioteca three.js 0.188.0 (licença MIT ao lado) |

## Trocar as texturas pela arte de verdade

As texturas de agora são provisórias. Pra trocar uma, ponha a imagem na pasta `arte/` e acrescente uma linha em `ARTE`, no começo de `src/pintura.js`:

    export const ARTE = { terraCheia: './arte/terra-batida-1024.jpg' };

Nomes que dá pra trocar: `terraCheia` (estrada e terreiro), `mata` (chão da mata), `palha`, `telha`, `parede`, `casca`, `madeira`, `tabua`, `trama`, `laca` (carrinho), `pedra`, `piso`. A imagem precisa repetir lado a lado sem emenda.

## O que o teste responde

Dá vontade de jogar de novo?
