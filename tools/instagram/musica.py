# Música de los vídeos verticales, creada aquí desde cero (sin muestras ni derechos de nadie).
# Uso: python tools/instagram/musica.py salida.wav datos.json → {dur, tono, serie, cortes, fx:[{t,k,v}]}
import json, sys, wave
import numpy as np
J = json.load(open(sys.argv[2], encoding='utf-8'))
SR, D, KEY, CUTS = 48000, J['dur'], J['tono'], J['cortes']
N = int(SR * D); t = np.arange(N) / SR; B = .525
rng = np.random.default_rng(KEY + 100); out = np.zeros((2, N)); wet = np.zeros((2, N))
f = lambda m: 440 * 2 ** ((m + KEY - 69) / 12)
def put(x, at, pan=0., send=.3, g=1.):
    i = int(at * SR); n = min(len(x), N - i)
    if n <= 0: return
    for c, k in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))): out[c, i:i + n] += x[:n] * k * g; wet[c, i:i + n] += x[:n] * k * g * send
def band(x, lo, hi):
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (lo / np.maximum(q, 1)) ** 4) / (1 + (q / hi) ** 4), len(x))
def pad(notes, at, d, g):
    n = int((d + 1.2) * SR); s = np.arange(n) / SR; e = np.clip(s / .5, 0, 1) ** 1.5 * np.clip((d + 1.2 - s) / 1.2, 0, 1) ** 1.5
    for k, m in enumerate(notes):
        for a, p in ((-.06, -.6), (.05, .6)): ph = 2 * np.pi * f(m + a) * s; put(sum(np.sin(ph * h + k) / h ** 1.9 for h in range(1, 7)) * e, at, p, .5, g / len(notes))
def pluck(m, at, g, pan):
    s = np.arange(int(1.1 * SR)) / SR
    put((np.sin(2 * np.pi * f(m) * s) + .35 * np.sin(4 * np.pi * f(m) * s) * np.exp(-s * 9)) * np.exp(-s * 5.6) * np.clip(s / .004, 0, 1), at, pan, .5, g)
def kick(at, g):
    s = np.arange(int(.34 * SR)) / SR; put(np.sin(2 * np.pi * (46 * s + 60 * (1 - np.exp(-s * 34)) / 34)) * np.exp(-s * 11) * np.clip(s / .003, 0, 1), at, 0, .05, g)
def hat(at, g): n = int(.06 * SR); put(band(rng.standard_normal(n), 6000, 14000) * np.exp(-np.arange(n) / SR * 70), at, .25, .1, g)
def bass(m, at, g): s = np.arange(int(B * .9 * SR)) / SR; put((np.sin(2 * np.pi * f(m) * s) + .3 * np.sin(4 * np.pi * f(m) * s)) * np.exp(-s * 3.5) * np.clip(s / .006, 0, 1), at, 0, .04, g)
def whoosh(at, d, g): n = int(d * SR); s = np.linspace(0, 1, n); x = rng.standard_normal(n); put((band(x, 300, 1200) * (1 - s) + band(x, 900, 5200) * s) * np.sin(np.pi * s ** 1.6) ** 2, at, 0, .6, g)
def clap(at, g): n = int(.16 * SR); s = np.arange(n) / SR; put(band(rng.standard_normal(n), 900, 5200) * (np.exp(-s * 34) + .5 * np.exp(-np.abs(s - .012) * 260)), at, .08, .45, g)
def toque(at, g): s = np.arange(int(.07 * SR)) / SR; put((np.sin(2 * np.pi * 1900 * s) * np.exp(-s * 190) + .7 * np.sin(2 * np.pi * 320 * s) * np.exp(-s * 70)), at, 0, .15, g)
def pop(at, g): s = np.arange(int(.2 * SR)) / SR; put(np.sin(2 * np.pi * (420 * s + 5200 * s ** 2 * np.exp(-s * 9))) * np.exp(-s * 26) * np.clip(s / .004, 0, 1), at, .2, .35, g)
def tecla(at, g): n = int(.03 * SR); put(band(rng.standard_normal(n), 1800, 7000) * np.exp(-np.arange(n) / SR * 190), at, rng.uniform(-.2, .2), .05, g * rng.uniform(.6, 1))
def golpe(at, g): s = np.arange(int(.5 * SR)) / SR; put(np.sin(2 * np.pi * (38 * s + 70 * (1 - np.exp(-s * 22)) / 22)) * np.exp(-s * 7) * np.clip(s / .003, 0, 1), at, 0, .25, g)
def brillo(at, g):
    for i, m in enumerate((74, 78, 81, 86, 90)): pluck(m, at + i * .045, g * .5, (-.5, .5, -.2, .2, 0)[i])
def subida(at, d, g): n = int(d * SR); s = np.linspace(0, 1, n); put(band(rng.standard_normal(n), 700, 8000) * s ** 3 * np.clip((1 - s) * 40, 0, 1), at, 0, .4, g)
CH = [[(47, 59, 62, 66), (43, 59, 62, 67), (50, 57, 62, 66), (45, 57, 61, 64)], [(50, 57, 62, 66), (47, 59, 62, 66), (43, 59, 62, 67), (45, 57, 61, 64)], [(43, 59, 62, 67), (45, 57, 61, 64), (47, 59, 62, 66), (50, 57, 62, 69)]][J['serie']]
beats = int(D / B)
for b in range(0, beats, 4):
    c = CH[(b // 4) % 4]; pad(c, b * B, min(4 * B, D - b * B), .12)
    for i in range(8):
        at = (b + i / 2) * B
        if CUTS[0] <= at < CUTS[-1] + B * 3: pluck((c[1] + 12, c[2] + 12, c[3] + 12, c[2] + 12)[i % 4], at, .15 * (1.2 if i % 4 == 0 else .8), -.5 if i % 2 else .5)
for i, m in enumerate((62, 66, 71, 74)): pluck(m, .1 + i * .16, .18, (-.4, .4, -.2, .2)[i])
for b in range(beats):
    at = b * B
    if CUTS[0] - .01 <= at < CUTS[-1]: kick(at, .36 if b % 2 == 0 else .24); hat(at + B / 2, .05); hat(at + B / 4 * 3, .022); b % 2 and clap(at, .1); bass(CH[(b // 4) % 4][0] - 12, at, .16)
kick(CUTS[-1], .42)
golpe(.02, .5)
for x in CUTS: whoosh(max(0, x - .42), .75, .13); golpe(x, .34)
subida(max(0, CUTS[-1] - 1.6), 1.6, .07)
NIVEL = dict(toque=.5, pop=.2, tecla=.13, golpe=.4, brillo=.22)
for e in J['fx']: globals()[e['k']](e['t'], NIVEL[e['k']] * e['v'])
n = int(2.2 * SR); s = np.arange(n) / SR; L = 2 ** int(np.ceil(np.log2(N + n)))
for c in (0, 1): ir = band(rng.standard_normal(n), 250, 5200) * np.exp(-s * 3); ir /= np.sqrt((ir ** 2).sum()); out[c] += np.fft.irfft(np.fft.rfft(wet[c], L) * np.fft.rfft(ir, L), L)[:N] * .5
out = np.array([band(x, 32, 15000) for x in out]) * np.clip(t / .05, 0, 1) * np.clip((D - t) / .9, 0, 1) ** 1.2
out = np.tanh(out / np.abs(out).max() * 1.2) * .8
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32767).astype('<i2').tobytes())
