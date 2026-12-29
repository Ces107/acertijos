"""python sound.py : the sentences of words.json (Kokoro em_alex), a quiet tick for each second of the countdown and a small bell at twelve -> work/sound.wav, work/times.json. It listens to each sentence with Whisper and prints what it hears."""
import json, os, sys, numpy as np, soundfile as sf, scipy.signal as sg, pyloudnorm
from kokoro_onnx import Kokoro
R = 48000; SC = json.load(open('words.json', encoding='utf-8')); SAY = [b['say'] for b in SC['beats']]; GAP = SC.get('gaps', [.12, .25, 3.3, .3, 1.15]); M = os.environ.get('MODELS', os.path.expanduser('~/.calma-video/models')); os.makedirs('work', exist_ok=True)
K = Kokoro(M + '/kokoro-v1.0.onnx', M + '/voices-v1.0.bin'); X = []
for n, s in enumerate(SAY):
    p = K.tokenizer.phonemize(SC['beats'][n].get('tts', s), 'es'); x, sr = K.create(p, voice='em_alex', speed=SC.get('speed', 1.05), lang='es', is_phonemes=True); x = sg.resample_poly(np.asarray(x, np.float32), R // sr, 1)
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same'); i = np.where(e > .006)[0]; x = x[max(0, i[0] - 960):i[-1] + 2400].copy(); x[:240] *= np.linspace(0, 1, 240); x[-960:] *= np.linspace(1, 0, 960); X.append(x); print(s, '|', p)
from faster_whisper import WhisperModel; m = WhisperModel('small', device='cpu', compute_type='int8')
for s, x in zip(SAY, X): print(s, '| heard:', ' '.join(q.text.strip() for q in m.transcribe(sg.resample_poly(x, 1, 3).astype(np.float32), language='es', beam_size=5)[0]))
for x in X[1:4]: print('words', [(w.word.strip(), round(w.start * R / len(x), 2)) for q in m.transcribe(sg.resample_poly(x, 1, 3).astype(np.float32), language='es', beam_size=5, word_timestamps=True)[0] for w in q.words])   # start of each word, as a part of its sentence: U in film.html
t = 0; T = []
for x, g in zip(X, GAP): t += g; T.append([round(t, 3), round(t + len(x) / R, 3)]); t = T[-1][1]
json.dump(T, open('work/times.json', 'w')); stop = T[4][1] + 1.5; n = int(stop * R); v = np.zeros(n); y = np.zeros(n)
for x, (a, b) in zip(X, T): i = int(a * R); v[i:i + len(x)] += x[:n - i]
def add(t, s): i = int(t * R); y[i:i + len(s)] += s[:max(0, n - i)]
def bell(g, f0=392., d=2.6): u = np.arange(int(d * R)) / R; return g * sum(a * np.sin(2 * np.pi * f0 * k * u) * np.exp(-u * c) for k, a, c in ((.5, .35, 1.4), (1, 1, 2.), (1.19, .4, 2.6), (1.5, .25, 3.2), (2, .5, 3.4), (2.74, .2, 5), (3, .15, 6))) * np.minimum(1, u / .004)
def tick(g): u = np.arange(int(.09 * R)) / R; return g * np.sin(2 * np.pi * 1150 * u) * np.exp(-u * 70) * np.minimum(1, u / .001)
k = SC.get('think', 1); a, b = T[k][1] + .1, T[k + 1][0] - .35   # the silence to think comes after this sentence
for i in range(3): add(a + (b - a) * i / 3, tick(.16))
if SC['id'] == 'uvas': [add(q, bell(.05)) for q in (T[2][0] - .3, T[3][1] - .2)]
else:
    [add(T[i][0] + (T[i][1] - T[i][0]) * u - .04, tick(.05)) for i, U in ((1, (.56, .71, .76)), (2, (.54, .59, .75))) for u in U]; [add(T[3][0] + q, tick(.12)) for q in (.2, .95)]; add(T[3][0] - .1, bell(.035, 523.))
L = lambda w: pyloudnorm.Meter(R).integrated_loudness(w)
def limit(x, top):
    from scipy.ndimage import maximum_filter1d, gaussian_filter1d
    p = maximum_filter1d(np.abs(x).max(1), 481); g = np.minimum(1, top / np.maximum(p, 1e-9)); g = -maximum_filter1d(-g, 481); return x * gaussian_filter1d(g, 120)[:, None]
w = np.stack([v, v], 1); w *= 10 ** ((-15 - L(w)) / 20); w = w + np.stack([y, y], 1)
for _ in range(4): w *= 10 ** ((-15 - L(w)) / 20); w = limit(w, 10 ** (-2.2 / 20))
k = int(.4 * R); w[-k:] *= np.linspace(1, 0, k)[:, None]; sf.write('work/sound.wav', w, R, subtype='PCM_24'); print('times', T, 'stop', round(stop, 2), 'LUFS', round(L(w), 1))
