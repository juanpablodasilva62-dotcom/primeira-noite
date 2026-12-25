"""Corta a gravação inteira de cada personagem numa fala por arquivo e confere cada pedaço com um transcritor.

  pip install "sherpa-onnx<2" numpy   (e precisa de ffmpeg)
  python3 ferramentas/vozes_cortar.py PASTA
PASTA tem um mp3 por personagem (Potaba.mp3, Vó Randu.mp3...) e a pasta whisper/sherpa-onnx-whisper-small.
O resultado sai em PASTA/pronto: copie os mp3 e o lista.json pra vozes/.
Se gravar de novo, os tempos de VAOS mudam: são os vãos entre as falas que a gravação devolve.
"""
# corta a gravação de cada personagem numa fala por arquivo, no silêncio mais perto do ponto que o ElevenLabs marcou, e confere cada pedaço com o transcritor
import difflib, json, os, re, subprocess, sys, unicodedata
import numpy as np, sherpa_onnx as so
import vozes_elenco as elenco
D = sys.argv[1]; SAI = D + '/pronto'; os.makedirs(SAI, exist_ok=True)
# (fim da fala, começo da próxima), em segundos, lidos das marcas de palavra que a gravação devolveu
VAOS = {'Potaba': [(1.2, 2.52), (3.54, 4.96), (5.847, 7.0), (8.58, 9.6), (11.06, 12.053), (12.9, 13.84), (14.18, 15.12), (16.387, 17.269), (17.7, 18.72), (21.333, 22.08), (23.253, 24.04), (27.267, 28.08), (30.587, 31.2), (32.6, 33.44), (36.267, 36.84)],
        'Vó Randu': [(2.08, 2.96), (5.68, 6.4), (7.64, 8.48), (9.64, 10.4), (11.32, 11.84), (12.88, 13.177), (17.84, 18.16), (19.52, 20.08), (20.88, 21.488), (22.92, 23.2), (24.68, 24.96), (25.92, 26.297), (27.32, 28.24)],
        'Ferreiro': [(3.76, 5.68), (8.987, 10.36), (14.8, 15.909)], 'Acauã': [(4.0, 5.429), (9.36, 10.72)], 'Menina-quati': [(1.56, 2.96), (5.867, 7.04)], 'Voz': [],
        'Narrador': [(2.68, 3.84), (5.907, 6.72), (8.04, 8.88), (10.04, 10.72), (13.587, 14.373), (17.2, 18.07)]}
def som(arq):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', arq, '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'])
    return np.frombuffer(raw, np.float32).copy()
def silencios(x, taxa, piso=.012, minimo=.05):
    j = int(taxa * .01); e = np.sqrt(np.convolve(x * x, np.ones(j) / j, 'same')); q = e < piso; out = []; i = 0
    while i < len(q):
        if q[i]:
            k = i
            while k < len(q) and q[k]: k += 1
            if (k - i) / taxa >= minimo: out.append((i / taxa, k / taxa))
            i = k
        else: i += 1
    return out
limpa = lambda t: re.sub('[^a-z ]', '', unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode()).strip()
W = D + '/whisper/sherpa-onnx-whisper-small/small'
ouv = so.OfflineRecognizer.from_whisper(encoder=W + '-encoder.int8.onnx', decoder=W + '-decoder.int8.onnx', tokens=W + '-tokens.txt', language='pt', num_threads=4)
def ouve(x, taxa):
    s = ouv.create_stream(); s.accept_waveform(taxa, np.concatenate([np.zeros(taxa // 4, np.float32), x, np.zeros(taxa // 2, np.float32)])); ouv.decode_stream(s); return s.result.text.strip()
rel = []; lista = {}
for quem in elenco.VOZES:
    x = som(f'{D}/{quem}.mp3'); T = 44100; sil = silencios(x, T); cortes = [0]
    for fim, ini in VAOS[quem]:
        meio = (fim + ini) / 2; cand = [s for s in sil if s[1] > fim - .45 and s[0] < ini + .25]
        if cand: a, b = max(cand, key=lambda s: (min(s[1], ini + .25) - max(s[0], fim - .45))); cortes.append((a + b) / 2); rel.append((quem, round(fim, 2), round(ini, 2), 'silêncio', round(a, 2), round(b, 2)))
        else: cortes.append(meio); rel.append((quem, fim, ini, 'SEM SILÊNCIO, cortei no meio'))
    cortes.append(len(x) / T); falas = elenco.roteiro(quem); assert len(falas) == len(cortes) - 1
    for (arq, txt), a, b in zip(falas, cortes, cortes[1:]):
        p = x[int(a * T):int(b * T)]; forte = np.where(np.abs(p) > .012)[0]
        if len(forte): p = p[max(0, forte[0] - int(.04 * T)):min(len(p), forte[-1] + int(.16 * T))]
        f = int(.012 * T); p[:f] *= np.linspace(0, 1, f); f = int(.06 * T); p[-f:] *= np.linspace(1, 0, f)
        pico = np.abs(p).max(); p = p * min(3, .89 / pico) if pico else p
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(T), '-ac', '1', '-i', '-', '-b:a', '64k', f'{SAI}/{arq}'], input=p.astype(np.float32).tobytes(), check=True)
        dito = ouve(p, T); nota = difflib.SequenceMatcher(None, limpa(txt), limpa(dito)).ratio()
        print(f'{"ok " if nota > .8 else "VER"} {nota:.2f} {len(p) / T:5.2f}s {arq:16} {quem:13} | {txt} | {dito}')
        lista[f'{quem}|{txt}'] = arq
json.dump(lista, open(SAI + '/lista.json', 'w'), ensure_ascii=False, indent=0)
print([r for r in rel if 'SEM' in str(r)])
