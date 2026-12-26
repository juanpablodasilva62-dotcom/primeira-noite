# troca por texto exato, com conferência: cada pedaço antigo tem que aparecer uma vez só
import sys
def trocar(arq, pares):
    s = open(arq, encoding='utf-8').read(); erro = 0
    for i, (a, b) in enumerate(pares):
        n = s.count(a)
        if n != 1: print(f'!! {arq} troca {i}: achou {n} vezes: {a[:110]!r}'); erro += 1; continue
        s = s.replace(a, b)
    if erro: print('NADA GRAVADO'); sys.exit(1)
    open(arq, 'w', encoding='utf-8').write(s); print(arq, len(pares), 'trocas')
