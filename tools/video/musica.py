# Música del vídeo, creada aquí desde cero (sin muestras ni derechos de nadie). Uso: python tools/video/musica.py .tmp/musica-base.wav
import sys, wave
import numpy as np
SR, D = 48000, 28.0
N = int(SR * D); t = np.arange(N) / SR
rng = np.random.default_rng(7)
out = np.zeros((2, N)); wet = np.zeros((2, N))
f = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(sig, at, pan=0., send=.3, gain=1.):
    i = int(at * SR); n = min(len(sig), N - i)
    if n <= 0: return
    for c, g in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))):
        out[c, i:i + n] += sig[:n] * g * gain; wet[c, i:i + n] += sig[:n] * g * gain * send
def band(x, lo, hi):
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (lo / np.maximum(q, 1)) ** 4) / (1 + (q / hi) ** 4), len(x))
def pad(notes, at, dur, gain):
    n = int((dur + 1.6) * SR); s = np.arange(n) / SR
    env = np.clip(s / .9, 0, 1) ** 1.5 * np.clip((dur + 1.6 - s) / 1.6, 0, 1) ** 1.5
    for k, m in enumerate(notes):
        for d, p in ((-.06, -.6), (.05, .6)):
            ph = 2 * np.pi * f(m + d) * s
            x = sum(np.sin(ph * h + k) / h ** 1.9 for h in range(1, 7)) * (1 + .12 * np.sin(2 * np.pi * .23 * s + k))
            put(x * env, at, p, .5, gain / len(notes))
def pluck(m, at, gain, pan):
    s = np.arange(int(1.3 * SR)) / SR
    x = (np.sin(2 * np.pi * f(m) * s) + .35 * np.sin(4 * np.pi * f(m) * s) * np.exp(-s * 9) + .12 * np.sin(6 * np.pi * f(m) * s) * np.exp(-s * 16)) * np.exp(-s * 5.2) * np.clip(s / .004, 0, 1)
    put(x, at, pan, .55, gain)
def kick(at, gain):
    s = np.arange(int(.34 * SR)) / SR
    put(np.sin(2 * np.pi * (46 * s + 60 * (1 - np.exp(-s * 34)) / 34)) * np.exp(-s * 11) * np.clip(s / .003, 0, 1), at, 0, .05, gain)
def whoosh(at, dur, gain):
    n = int(dur * SR); s = np.linspace(0, 1, n); x = rng.standard_normal(n)
    y = band(x, 300, 1200) * (1 - s) + band(x, 900, 5200) * s
    put(y * np.sin(np.pi * s ** 1.6) ** 2, at, 0, .6, gain)
BEAT = .525
# Acordes: Si menor, Sol, Re, La, Si menor, Sol, Re
for at, dur, n in ((0, 3.0, (47, 59, 62, 66)), (3.0, 4.2, (43, 59, 62, 67)), (7.2, 4.2, (50, 57, 62, 66)), (11.4, 4.2, (45, 57, 61, 64)), (15.6, 4.2, (47, 59, 62, 66)), (19.8, 4.2, (43, 59, 62, 67)), (24.0, 3.2, (50, 57, 62, 66, 69))): pad(n, at, dur, .11)
arp = {7.2: (74, 69, 66, 69, 78, 69, 66, 74), 11.4: (73, 69, 64, 69, 76, 69, 64, 73), 15.6: (74, 71, 66, 71, 78, 71, 66, 74), 19.8: (74, 71, 67, 71, 79, 71, 67, 74)}
for at, seq in arp.items():
    for i in range(16): pluck(seq[i % 8], at + i * BEAT / 2, .17 * (1.15 if i % 4 == 0 else .8), -.5 if i % 2 else .5)
for i, m in enumerate((66, 69, 74)): pluck(m, 4.15 + i * .72, .2, (-.3, 0, .3)[i])
for i, m in enumerate((62, 69, 74, 78)): pluck(m, 1.0 + i * .18, .19, (-.4, .4, -.2, .2)[i])
for i, m in enumerate((62, 66, 69, 74, 78, 81)): pluck(m, 24.0 + i * .13, .2, (-.5, .5, -.3, .3, -.1, .1)[i])
for i in range(32): kick(7.2 + i * BEAT, .34 if i % 2 == 0 else .2)
kick(24.0, .42)
for at in (3.55, 6.75, 10.95, 15.15, 19.35, 23.5): whoosh(at, .75, .07)
# Sala: eco largo y suave
n = int(2.6 * SR); s = np.arange(n) / SR
for c in (0, 1):
    ir = band(rng.standard_normal(n), 250, 5200) * np.exp(-s * 2.6); ir /= np.sqrt((ir ** 2).sum())
    L = 2 ** int(np.ceil(np.log2(N + n))); out[c] += np.fft.irfft(np.fft.rfft(wet[c], L) * np.fft.rfft(ir, L), L)[:N] * .55
out = np.array([band(x, 32, 15000) for x in out])
out *= np.clip(t / .25, 0, 1) * np.clip((D - t) / 1.3, 0, 1) ** 1.2
out = np.tanh(out / np.abs(out).max() * 1.15) * .8
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32767).astype('<i2').tobytes())
