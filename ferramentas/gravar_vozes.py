"""ATENÇÃO: as vozes de agora vieram do ElevenLabs (ver vozes_elenco.py e vozes_cortar.py). Rodar este arquivo troca tudo de volta pelas vozes provisórias.

Grava uma voz provisória pra cada fala de src/falas.js e escreve vozes/lista.json.

Usa vozes Piper em português do Brasil, licença CC0, rodando no próprio computador:
  pip install "sherpa-onnx<2" numpy    (e precisa de node e ffmpeg)
  baixar e abrir vits-piper-pt_BR-{cadu,faber}-medium em github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models
  python3 ferramentas/gravar_vozes.py PASTA_DAS_VOZES [PASTA_DO_WHISPER]

Com a segunda pasta (sherpa-onnx-whisper-small, em .../releases/tag/asr-models), grava cada fala
quatro vezes e fica com a que o transcritor entende melhor.

Pra trocar por voz de gente: salva o mp3 com o mesmo nome, em vozes/. Não precisa rodar isto.
"""
import difflib, json, os, re, subprocess, sys, unicodedata
import numpy as np
import sherpa_onnx as so

AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# quem: voz, velocidade da fala (menor é mais lenta), tom (1.2 é 20% mais agudo), grave extra em decibéis
ELENCO = {
    'Vó Randu': ('faber', .76, 1.30, 0),
    'Potaba': ('cadu', .92, 1.10, 0),
    'Ferreiro': ('cadu', .92, .86, 4),
    'Acauã': ('faber', 1.0, 1.12, -4),
    'Menina-quati': ('cadu', .92, 1.62, -3),
    'Voz': ('faber', .52, .93, 2),
}
# quando a voz tropeça num texto, ela lê este aqui no lugar (a legenda não muda)
DIZ = {'Então amanhã.': 'Então, amanhã.', 'Eu vi a sua luz.': 'Eu vi... a sua luz.'}
MORADOR = {'ferreiro': 'Ferreiro', 'acaua': 'Acauã', 'menina': 'Menina-quati'}


def falas():
    js = "import('file://%s/src/falas.js').then(m=>console.log(JSON.stringify(m.FALAS)))" % AQUI
    f = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js]))
    for cena, linhas in f.items():
        if cena in MORADOR:
            for i, leva in enumerate(linhas, 1):
                for n, t in enumerate(leva, 1):
                    yield f'{cena}-{i}-{n}.mp3', MORADOR[cena], t
        else:
            for i, (quem, t) in enumerate(linhas, 1):
                if quem:
                    yield f'{cena}-{i}.mp3', quem, t


def abre(pasta, voz):
    d = os.path.join(pasta, voz + '-medium')
    onnx = next(os.path.join(d, a) for a in os.listdir(d) if a.endswith('.onnx'))
    v = so.OfflineTtsVitsModelConfig(model=onnx, tokens=d + '/tokens.txt', data_dir=d + '/espeak-ng-data')
    return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(vits=v, num_threads=4)))


def ouvido(pasta):
    p = pasta.rstrip('/') + '/small'
    r = so.OfflineRecognizer.from_whisper(encoder=p + '-encoder.int8.onnx', decoder=p + '-decoder.int8.onnx', tokens=p + '-tokens.txt', language='pt', num_threads=4)
    limpa = lambda t: re.sub('[^a-z ]', '', unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode())

    def nota(som, taxa, texto):
        s = r.create_stream()
        s.accept_waveform(taxa, np.concatenate([np.zeros(taxa // 4, np.float32), som, np.zeros(taxa // 2, np.float32)]))
        r.decode_stream(s)
        return difflib.SequenceMatcher(None, limpa(texto), limpa(s.result.text)).ratio()
    return nota


def main(pasta, whisper=None):
    nota = ouvido(whisper) if whisper else None
    abertas, lista = {}, {}
    os.makedirs(AQUI + '/vozes', exist_ok=True)
    for nome, quem, texto in falas():
        voz, vel, tom, grave = ELENCO[quem]
        tts = abertas.setdefault(voz, None) or abre(pasta, voz)
        abertas[voz] = tts
        melhor = -1
        for _ in range(4 if nota else 1):
            b = tts.generate(DIZ.get(texto, texto), sid=0, speed=vel / tom * (.78 if len(texto) < 20 else 1))  # frase curta sai engolida: vai mais devagar. O tom acelera junto; aqui já desconta
            x = np.asarray(b.samples, dtype=np.float32)
            n = nota(x, int(b.sample_rate * tom), texto) if nota else 0
            if n > melhor:
                melhor, a, som = n, b, x
            if n > .97:
                break
        filtro = (f'asetrate={int(a.sample_rate * tom)},aresample=24000,bass=g={grave}:f=160,'
                  'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
                  'loudnorm=I=-17:TP=-2,aresample=24000,adelay=40,apad=pad_dur=0.08')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(a.sample_rate), '-ac', '1', '-i', '-', '-af', filtro,
                        '-ac', '1', '-b:a', '48k', '-map_metadata', '-1', f'{AQUI}/vozes/{nome}'], input=som.tobytes(), check=True)
        print(f'{melhor:.2f} {nome} {texto}', flush=True)
        lista[f'{quem}|{texto}'] = nome
    with open(AQUI + '/vozes/lista.json', 'w') as f:
        json.dump(lista, f, ensure_ascii=False, indent=1)
    print(len(lista), 'falas')


if __name__ == '__main__':
    main(*sys.argv[1:3])
