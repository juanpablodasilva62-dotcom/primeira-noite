"""Segunda leva de vozes (26/12/2026): as falas da história nova, sem regravar as antigas.

  pip install "sherpa-onnx<2" numpy   (e precisa de ffmpeg)
  python3 ferramentas/vozes_novas.py NOVAS ANTIGAS
NOVAS tem um mp3 por personagem só com as falas que faltavam (o texto sai de  python3 ferramentas/vozes_elenco.py novas ).
ANTIGAS é a pasta da primeira leva (as gravações inteiras e whisper/sherpa-onnx-whisper-small).
O que ele faz: corta as falas novas pelos tempos de palavra que a gravação devolveu, tira duas falas de dentro de uma antiga que foi
partida, dá a cada arquivo o nome da cena de hoje, confere as novas com o transcritor e escreve vozes/lista.json e vozes/volume.json.
Os arquivos antigos não são gravados de novo: o volume é acertado na hora de tocar (volume.json), sem perder qualidade.
"""
import difflib, json, os, re, shutil, subprocess, sys, unicodedata
import numpy as np, sherpa_onnx as so
import vozes_elenco as elenco
T = 44100
# (fim da fala, começo da próxima), em segundos: os vãos entre as falas, lidos das marcas de palavra de cada gravação nova
VAOS = {'Potaba': [(.84, 1.04), (2.46, 2.84), (5.12, 5.36), (6.64, 6.873), (8.48, 8.704), (9.44, 9.667), (10.56, 10.72), (13.48, 13.68)],
        'Vó Randu': [(2.48, 2.707), (4.08, 4.24), (7.68, 7.92), (9.64, 9.973), (11.16, 11.44), (14.331, 14.4)],
        'Acauã': [(2.96, 3.44), (6.08, 6.547)], 'Menina-quati': [(1.4, 1.52), (2.4, 2.64), (3.6, 3.84), (5.0, 5.408)], 'Narrador': [(3.04, 3.28)]}
VOLUME = {'alvo': .14, 'teto': .95, 'sobe': 3.5, 'baixinho': .8}   # força média que cada fala deve ter; o pico mais alto que a fala pode ter depois do acerto (acima disso estoura); o máximo que sobe; quanto vale um sussurro
BAIXINHO = ('whispers', 'softly', 'quietly', 'weakly')
def som(arq): return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', arq, '-ac', '1', '-ar', str(T), '-f', 'f32le', '-']), np.float32).copy()
def calmo(x, de, ate):
    """o ponto mais quieto entre de e ate (segundos): é ali que corta"""
    a, b = int(de * T), max(int(ate * T), int(de * T) + 1); j = int(T * .012); e = np.convolve(np.abs(x[max(0, a - j):b + j]), np.ones(j) / j, 'same')[min(a, j):][:b - a]; return (a + int(np.argmin(e))) / T
def apara(p):
    forte = np.where(np.abs(p) > .012)[0]
    if len(forte): p = p[max(0, forte[0] - int(.03 * T)):min(len(p), forte[-1] + int(.14 * T))]
    p = p.copy(); f = int(.01 * T); p[:f] *= np.linspace(0, 1, f); f = int(.05 * T); p[-f:] *= np.linspace(1, 0, f); pico = np.abs(p).max(); return p * min(3, .89 / pico) if pico else p
def grava(p, arq): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(T), '-ac', '1', '-i', '-', '-b:a', '64k', arq], input=p.astype(np.float32).tobytes(), check=True)
# volume: mede a força média de cada arquivo e calcula o quanto tocar mais baixo ou mais alto pra todas ficarem parecidas. Só o volume:  python3 ferramentas/vozes_novas.py volume
def volume(pasta, lista):
    vol = {}; antes = []; depois = []
    for k, arq in lista.items():
        x = som(f'{pasta}/{arq}'); r = float(np.sqrt(np.mean(x * x))); pico = float(np.abs(x).max()); txt = k.split('|', 1)[1]; alvo = VOLUME['alvo'] * (VOLUME['baixinho'] if any(m in elenco.JEITO.get(txt, '') for m in BAIXINHO) else 1)
        g = round(min(VOLUME['sobe'], VOLUME['teto'] / pico, alvo / r), 2); vol[arq] = g; antes.append(r); depois.append(r * g)
    print('força média antes: de %.3f a %.3f (mediana %.3f). Depois: de %.3f a %.3f (mediana %.3f)' % (min(antes), max(antes), np.median(antes), min(depois), max(depois), np.median(depois)))
    json.dump(vol, open(elenco.AQUI + '/vozes/volume.json', 'w'), ensure_ascii=False, indent=0)
if sys.argv[1] == 'volume': volume(elenco.AQUI + '/vozes', elenco.tem()); sys.exit()
NOVAS, ANTIGAS = sys.argv[1], sys.argv[2]; VOZES = elenco.AQUI + '/vozes'; SAI = NOVAS + '/pronto'; shutil.rmtree(SAI, ignore_errors=True); os.makedirs(SAI);
limpa = lambda t: re.sub('[^a-z ]', '', unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode()).strip()
W = ANTIGAS + '/whisper/sherpa-onnx-whisper-small/small'
ouv = so.OfflineRecognizer.from_whisper(encoder=W + '-encoder.int8.onnx', decoder=W + '-decoder.int8.onnx', tokens=W + '-tokens.txt', language='pt', num_threads=4)
def ouve(x):
    s = ouv.create_stream(); s.accept_waveform(T, np.concatenate([np.zeros(T // 4, np.float32), x, np.zeros(T // 2, np.float32)])); ouv.decode_stream(s); return s.result.text.strip()
velha = elenco.tem(); pedacos = {}
for quem, vaos in VAOS.items():
    x = som(f'{NOVAS}/{quem}.mp3'); cortes = [0] + [calmo(x, fim - .02, ini + .02) for fim, ini in vaos] + [len(x) / T]; falas = elenco.roteiro(quem, True); assert len(falas) == len(cortes) - 1, (quem, len(falas), len(cortes))
    for (arq, txt), a, b in zip(falas, cortes, cortes[1:]): pedacos[f'{quem}|{txt}'] = apara(x[int(a * T):int(b * T)])
for txt, (quem, a, b) in elenco.PARTIDAS.items(): x = som(f'{ANTIGAS}/{quem}.mp3'); pedacos[f'{quem}|{txt}'] = apara(x[int(calmo(x, a - .12, a + .04) * T):int(calmo(x, b - .02, b + .14) * T)])
lista = {}; ruins = []
for arq, quem, txt in elenco.falas():
    k = f'{quem}|{txt}'
    if k in pedacos:
        p = pedacos[k]; dito = ouve(p); nota = difflib.SequenceMatcher(None, limpa(txt), limpa(dito)).ratio(); print(f'{"ok " if nota > .8 else "VER"} {nota:.2f} {len(p) / T:5.2f}s {arq:16} {quem:13} | {txt} | {dito}')
        if nota <= .8: ruins.append((arq, txt, dito))
        grava(p, f'{SAI}/{arq}'); lista[k] = arq
    elif k in velha: shutil.copyfile(f'{VOZES}/{velha[k]}', f'{SAI}/{arq}'); lista[k] = arq
    else: print('SEM VOZ', arq, quem, '|', txt)
volume(SAI, lista)
for f in os.listdir(VOZES):
    if f.endswith('.mp3'): os.remove(f'{VOZES}/{f}')
for f in os.listdir(SAI): shutil.copyfile(f'{SAI}/{f}', f'{VOZES}/{f}')
json.dump(lista, open(VOZES + '/lista.json', 'w'), ensure_ascii=False, indent=0)
print(len(lista), 'falas com voz.', 'Pra conferir de ouvido:', ruins)
