"""Elenco das vozes do ElevenLabs (25/12/2026): quem fala o quê, com que voz e com que jeito.

Rode  python3 ferramentas/vozes_elenco.py  pra ver o texto que foi mandado pra cada voz (modelo eleven_v4, uma gravação por personagem).
As marcas entre colchetes dizem o jeito de falar e não são ditas. Depois de gravar, vozes_cortar.py separa uma fala por arquivo.
"""
# quem fala o quê, em que ordem, com que voz do ElevenLabs e com que jeito (as marcas entre colchetes não são faladas)
import json, subprocess
import os
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOZES = {'Potaba': 'BOYge8jiiI3FDxFbbxQr', 'Vó Randu': 'fs3nd19KF2GO2hLTzkBm', 'Ferreiro': '55IojctutcNBlgKOsGBe', 'Acauã': 'Vo3lgHqRkD6mBfAYzAGm', 'Menina-quati': 'HReOQZPV9tH5iTEnSbGo', 'Voz': 'DteIEjMXUS22aWAXO1zG', 'Narrador': '7BHDQqSJzFMoEVPlKFW8'}
JEITO = {'Voltei, vó. Aguenta aí.': '[breathless]', 'Bebe. Devagar.': '[softly]', 'Quem é?': '[cautiously]', 'Eu busco mais.': '[calm]', 'O rádio ligou sozinho. Falou comigo.': '[nervous]',
         'O pote secou, menino.': '[tired] [elderly voice]', 'Eu falei o quê?': '[angry]', 'Tá rindo do quê, menino?': '[surprised]', 'Vai dormir.': '[warmly]', 'Com quem você tava falando?': '[curious]', 'Nunca responde essa voz.': '[softly] [slowly]',
         'Você não me viu!': '[whispers] [mischievously]', 'Eu vi a sua luz.': '[whispers] [slowly]', 'Ela bebe. O peito dela solta.': '[softly]'}
def falas():
    """(arquivo, quem, texto) de tudo que é dito em voz alta, na ordem do jogo. Quem lê o src/falas.js é o roteiro.mjs"""
    t_, vistas = tem(), set()
    for n, f in enumerate(json.loads(subprocess.check_output(['node', AQUI + '/ferramentas/roteiro.mjs', 'json'])), 1):
        chave = f"{f['quem']}|{f['texto']}"
        if chave in vistas: continue
        vistas.add(chave); yield t_.get(chave) or f"{f['onde']}-n{n}.mp3", f['quem'], f['texto']
# A Oleira e o Acendedor ainda não têm voz escolhida. O que falta gravar, de todo mundo:  node ferramentas/roteiro.mjs falta
# segunda leva (26/12/2026): as falas da história nova. Só o que ainda não tem arquivo em vozes/lista.json vai pra gravação
JEITO.update({'Olha o que eu aprendi hoje.': '[excited]', 'Nem um pouquinho?': '[surprised]', 'Amanhã eu te ensino.': '[warmly]', 'Potaba! Hoje eu te ensino.': '[shouting happily]',
              'Nunca aprendi. Tinha a vó pra cuidar.': '[quietly]', 'Saiu. Saiu!': '[excited]', 'A da menina não era branca.': '[quietly] [worried]', 'E a senhora bebia.': '[teasing]', 'Quase.': '[tired]', 'E no terreiro.': '[quietly]',
              'Essa manga abriu de novo. Vem cá.': '[warmly]', 'Quem te ensinou remédio?': '[teasing]', 'Bebia. E tô aqui.': '[warmly]', 'Queimou a panela?': '[weakly]', 'Esse eu ouvi. E não consegui levantar.': '[quietly] [sad]', 'Ele viu a porta?': '[worried]',
              'Ela costura a sua manga. A mão treme.': '[softly]', 'O mundo já acabou assim, uma vez.': '[gravely]'})
# falas que não precisam de gravação nova: já estavam dentro de uma fala antiga, que foi partida em duas (arquivo antigo, de onde até onde, em segundos da gravação inteira da personagem)
PARTIDAS = {'Com mascarado na estrada!': ('Vó Randu', 13.18, 14.84), 'Se a mata não te engole, quem te engole sou eu.': ('Vó Randu', 15.04, 17.84)}
def tem():
    try: return json.load(open(AQUI + '/vozes/lista.json'))
    except FileNotFoundError: return {}
def roteiro(quem, novas=False): t_ = tem(); return [(a, t) for a, q, t in falas() if q == quem and not (novas and (f'{q}|{t}' in t_ or t in PARTIDAS))]
# a primeira leva separou as falas com [long pause]; a segunda só com linha em branco, pra caber no crédito que sobrava (o corte usa os tempos de palavra)
def texto(quem, novas=False): return ('\n\n' if novas else '\n\n[long pause]\n\n').join((JEITO.get(t, '') + ' ' + t).strip() for a, t in roteiro(quem, novas))
if __name__ == '__main__':
    tot = 0
    import sys; novas = 'novas' in sys.argv  # python3 ferramentas/vozes_elenco.py novas  mostra só o que falta gravar
    for q in VOZES: s = texto(q, novas); tot += len(s); print('=====', q, VOZES[q], len(roteiro(q, novas)), 'falas', len(s), 'letras'); print(s)
    print('TOTAL', tot)
