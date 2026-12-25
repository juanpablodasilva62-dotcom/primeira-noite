# Decisões

**Etapa agora: 3 de 5** — os 3 mascarados, o Acendedor, a mica, o pinhão e o pouso estão no jogo; falta testar a noite inteira dos dois jeitos.

## De onde parti

- Base: este repositório, ramo `primeira-noite-historia`, commit `b943111` ("Andar sem travar..."), juntado no ramo de trabalho `claude/gifted-einstein-fpcnxm` (que saiu da `main` em `3febf27`).
- Referência: Pavio, `juanpablodasilva62-dotcom/teste-1h-souls`, commit `2c8cf14` ("Câmera da morte mostra o inimigo inteiro"). De lá vem o jeito de jogar e a conta da marca no chão (`dentro`, de `js/efeitos.js`). História e arte de lá não vêm.

## O plano em poucas linhas

1. A noite fica inteira e na mesma ordem. A luta entra na volta (depois do branco), que é quando os mascarados caçam.
2. Nada de barra, tecla ou regra nova quando já tem uma que serve: o fôlego é o mesmo ar do sopro, a moita vira também o lugar de descansar, pular pro lado vira desviar, o E continua sendo "usar".
3. Quem eu enfrento são os mascarados. Ninguém morre: a "vida" deles é a chama do lampião. Apagou, ele ajoelha no escuro e só olha.
4. Três tipos com o mesmo corpo (tamanho, lampião e cor da luz diferentes) e um chefão de duas fases na entrada da aldeia.
5. Arquivos novos (`src/luta.js` e companhia), com um quadro só de números.

## Peso (medido no mesmo computador, modo `#teste`, 1280x720, três caçadores na tela)

| Quando | Chamadas de desenho | Triângulos | Conta por quadro (ms) |
| --- | --- | --- | --- |
| Antes (commit `b943111`) | 181 | 763.036 | 0,108 |
