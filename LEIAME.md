# Primeira noite

Teste jogável de um jogo em primeira pessoa: sair de dia, achar três peças, montar a lanterna, atravessar a noite. O nome é provisório.

## Abrir

Precisa de um servidor (abrir o arquivo direto não funciona). No GitHub: Settings > Pages > Branch `main` > Save. O link aparece ali.

## Onde fica cada coisa

| Arquivo | O que tem |
| --- | --- |
| `src/jogo.js` | Regras, controles e o quadro `AJUSTE` com os números que mudam a sensação |
| `src/mundo.js` | Relevo, estrada, casas, mata, céu e luz |
| `src/pintura.js` | Texturas pintadas por código |
| `src/lanterna.js` | Tocha, lanterna, peças e mão |
| `src/figuras.js` | As figuras |
| `src/som.js` | Sons |
| `lib/three.js` | Biblioteca three.js 0.188.0 (licença MIT ao lado) |

## Trocar as texturas

Em `criarTexturas()`, no `src/pintura.js`, cada `t.nome` é uma textura. Pra usar uma imagem, troque por `new T.TextureLoader().load('./arte/nome.jpg')`, com `colorSpace = T.SRGBColorSpace` e `wrapS = wrapT = T.RepeatWrapping`. A imagem precisa repetir sem emenda.

## O que o teste responde

Dá vontade de jogar de novo?
