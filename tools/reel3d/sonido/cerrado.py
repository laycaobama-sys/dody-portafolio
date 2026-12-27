# Sonido del reel «Cerrado»: música y efectos creados aquí desde cero (sin muestras ni derechos de nadie).
# Los tiempos son los del reel original; el mapa los lleva al ritmo pausado.
# Uso: python tools/reel3d/sonido/cerrado.py salida.wav datos.json
import json, sys, wave
import numpy as np
J = json.load(open(sys.argv[2])); MO = np.arange(len(J['mapa'])) * J['paso']; al = lambda o: float(np.interp(o, MO, J['mapa'])); dt = lambda o, d: al(min(o + d, MO[-1])) - al(o)
SR, D = 48000, J['dur']; N = int(SR * D); out = np.zeros((2, N)); wet = np.zeros((2, N)); rng = np.random.default_rng(12)
f = lambda m: 440 * 2 ** ((m - 69) / 12); S = lambda d: np.arange(int(d * SR)) / SR
def put(x, at, g=1., pan=0., send=.25):
    i = int(al(at) * SR); n = min(len(x), N - i)
    if n <= 0: return
    for c, k in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))): out[c, i:i + n] += x[:n] * k * g; wet[c, i:i + n] += x[:n] * k * g * send
def band(x, lo, hi):
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (lo / np.maximum(q, 1)) ** 4) / (1 + (q / hi) ** 4), len(x))
ru = lambda d: rng.standard_normal(int(d * SR))
def pad(ns, at, d, g, corte=1.9, sub=.5):
    d = dt(at, d); s = S(d + 1.4); e = np.clip(s / sub, 0, 1) ** 1.5 * np.clip((d + 1.4 - s) / 1.4, 0, 1) ** 1.5
    for k, m in enumerate(ns):
        for a, p in ((-.07, -.7), (0, 0), (.06, .7)): put(sum(np.sin(2 * np.pi * f(m + a) * s * h + k * h) / h ** corte for h in range(1, 9)) * e, at, g / len(ns), p, .5)
def piano(m, at, g, pan=0., d=2.6):
    s = S(d); put(sum(np.sin(2 * np.pi * f(m) * h * (1 + .0004 * h * h) * s) * np.exp(-s * (1.5 + h * .9)) / h ** 1.35 for h in range(1, 9)) * np.clip(s / .003, 0, 1), at, g, pan, .55)
def boom(at, g, f0=38, d=1.5): s = S(d); put(np.sin(2 * np.pi * (f0 * s + 85 * (1 - np.exp(-s * 26)) / 26)) * np.exp(-s * 3.2) * np.clip(s / .002, 0, 1), at, g, 0, .2)
def kick(at, g): s = S(.4); put(np.sin(2 * np.pi * (45 * s + 95 * (1 - np.exp(-s * 38)) / 38)) * np.exp(-s * 9.5) * np.clip(s / .002, 0, 1), at, g, 0, .04)
def palma(at, g): s = S(.24); put(band(ru(.24), 1100, 6500) * (np.exp(-s * 24) + .6 * np.exp(-np.abs(s - .014) * 260)), at, g, .06, .5)
def plato(at, g, d=.06): put(band(ru(d), 6500, 15000) * np.exp(-S(d) * (3.6 / d)), at, g, rng.uniform(-.4, .4), .12)
def bajo(m, at, d, g): d = dt(at, d); s = S(d); put(np.tanh(1.7 * (np.sin(2 * np.pi * f(m) * s) + .35 * np.sin(4 * np.pi * f(m) * s))) * np.exp(-s * 1.7) * np.clip(s / .008, 0, 1) * np.clip((d - s) / .05, 0, 1), at, g, 0, .03)
def soplo(at, d, g, lo=250, hi=5200, pico=.62, pa=(-.6, .6)):
    d = dt(at, d); n = int(d * SR); s = np.linspace(0, 1, n); x = rng.standard_normal(n); y = (band(x, lo, hi * .25) * (1 - s) + band(x, lo * 3, hi) * s) * np.where(s < pico, (s / pico) ** 2.4, ((1 - s) / (1 - pico)) ** 1.6)
    k = np.linspace(pa[0], pa[1], n); i = int(al(at) * SR); n = min(n, N - i)
    for c, w in enumerate((np.cos((k + 1) * np.pi / 4), np.sin((k + 1) * np.pi / 4))): out[c, i:i + n] += (y * w)[:n] * g; wet[c, i:i + n] += (y * w)[:n] * g * .5
def subida(at, d, g): d = dt(at, d); n = int(d * SR); s = np.linspace(0, 1, n); put((band(rng.standard_normal(n), 500, 9000) * .8 + .25 * np.sin(2 * np.pi * np.cumsum(180 * 2 ** (s * 2.4)) / SR)) * s ** 3.2 * np.clip((1 - s) * 60, 0, 1), at, g, 0, .4)
def metal(at, g, base=310, d=2.2, br=1., pan=0.):  # golpe de metal: parciales que no son armónicos
    s = S(d); put(sum(np.sin(2 * np.pi * base * r * s + r) * np.exp(-s * (1.6 + i * 1.15) / br) / (i + 1) ** .75 for i, r in enumerate((1, 1.483, 2.09, 2.756, 3.41, 4.62, 5.404, 7.13, 8.933))) * np.clip(s / .0012, 0, 1) + band(ru(d), 2500, 12000) * np.exp(-s * 90) * .8, at, g, pan, .5)
def campana(at, g, m=93, pan=0.):
    s = S(1.8); put(sum(a * np.sin(2 * np.pi * f(m) * r * s) * np.exp(-s * k) for r, a, k in ((1, 1, 3.2), (2.01, .5, 4.6), (2.76, .42, 6), (5.4, .22, 10))) * np.clip(s / .001, 0, 1), at, g, pan, .6)
def tecla(at, g): put(band(ru(.035), 1500, 7500) * np.exp(-S(.035) * 170) + .5 * np.sin(2 * np.pi * 240 * S(.035)) * np.exp(-S(.035) * 120), at, g * rng.uniform(.65, 1), rng.uniform(-.25, .25), .08)
def toque(at, g): s = S(.09); put(np.sin(2 * np.pi * 1500 * s) * np.exp(-s * 130) * .6 + np.sin(2 * np.pi * 210 * s) * np.exp(-s * 55), at, g, 0, .2)
def cristal(at, g, m): 
    for i, k in enumerate((0, 7, 12)): campana(at + i * .035, g * (1 - i * .22), m + k, (-.4, .4, 0)[i])
def aviso(at, g, m): 
    for i, k in enumerate((0, 5)): s = S(.7); put((np.sin(2 * np.pi * f(m + k) * s) + .3 * np.sin(8 * np.pi * f(m + k) * s) * np.exp(-s * 22)) * np.exp(-s * 8) * np.clip(s / .002, 0, 1), at + i * .085, g, .15, .4)
def cadena(at, g, n=5, d=.35):
    for i in range(n): metal(at + d * i / n + rng.uniform(0, .02), g * rng.uniform(.35, 1), rng.uniform(1900, 3300), .22, .35, rng.uniform(-.5, .5))

# 1 · Tensión: nota grave, reloj y piano suelto
pad((35, 47, 54), 0, 6.9, .10, 2.0, .05); pad((62, 66), .2, 6.6, .045, 2.0)
boom(0, .5, 36); metal(0, .12, 240, 1.4, .8); cadena(.05, .055, 6, .6)
for a in (1.45, 2.3): cadena(a, .022, 3, .3)
for i, (a, m) in enumerate(((.15, 71), (.62, 74), (1.25, 78), (1.62, 73), (2.4, 71), (4., 74), (4.7, 78), (5.4, 76), (6.2, 73))): piano(m, a, .13, (-.3, .3)[i % 2])
boom(1.25, .55, 34, 1.8)
for i in range(15): plato(.25 + i * .5, .045 if i % 2 else .07, .022); tecla(.25 + i * .5, .05)
soplo(2.55, 1.15, .5, 200, 6000, .82); boom(3.5, .42, 40); soplo(3.45, .8, .22, 300, 4000, .2, (.5, -.3))
for i in range(22): tecla(4.2 + .95 * i / 22, .2)
soplo(5.3, .45, .12, 500, 7000, .4)
for i in range(3): toque(5.45 + i * .09, .07)
toque(6.15, .34); soplo(6.12, .45, .12, 400, 6000, .3)
for i in range(3): boom(6.45 + i * .3, .2 + .06 * i, 44, .3)
for k, m in enumerate((46, 45)): s = S(.34); put(np.tanh(3 * np.sin(2 * np.pi * f(m) * s) + 1.4 * np.sin(2 * np.pi * f(m + 6.1) * s)) * np.exp(-s * 6) * np.clip(s / .004, 0, 1), 7.35 + k * .17, .22, 0, .3)
boom(7.35, .5, 33, 1.2); soplo(7.78, .4, .1); toque(8.25, .34)
for i, m in enumerate((79, 83, 86)): aviso(8.5 + i * .07, .11, m)
pad((35, 42, 50), 8.4, .9, .13, 2.2, .1); soplo(8.85, .65, .34, 200, 5000, .75)
# 2 · El logotipo encaja
subida(9.12, .87, .34); soplo(9.4, .62, .4, 300, 9000, .94)
boom(10, 1., 34, 2.4); metal(10, .4, 196, 3.2, 1.5, -.15); metal(10.012, .28, 293, 2.8, 1.3, .2); put(band(ru(.5), 300, 9000) * np.exp(-S(.5) * 11), 10, .3, 0, .6)
s = S(.7); put(band(ru(.7), 3000, 14000) * np.sin(np.pi * s / .7) ** 2, 10.1, .09, .3, .6); campana(10.72, .05, 98, .4)
# 3 · Ritmo: re mayor, 0,7 s por tiempo
B = .7; CH = [(50, 57, 62, 66, 69), (47, 57, 62, 66, 71), (43, 55, 62, 66, 71), (45, 57, 61, 64, 69)]
def bloque(t0, tiempos, fuerza=1., ini=0):
    for b in range(tiempos):
        at = t0 + b * B; c = CH[((b + ini) // 2) % 4]
        if b % 2 == 0: pad(c[1:], at, 2 * B, .085 * fuerza, 1.8, .12); bajo(c[0] - 12, at, B * 1.35, .25 * fuerza); bajo(c[0] - 12, at + B * 1.5, B * .45, .19 * fuerza)
        kick(at, .5 * fuerza)
        if b % 2: palma(at, .17 * fuerza); kick(at + B * .75, .26 * fuerza)
        for q in range(4): plato(at + q * B / 4, (.06, .028, .05, .034)[q] * fuerza, .1 if q == 2 else .045)
        for q in range(4): piano((c[2], c[4], c[3], c[4])[q] + 12, at + q * B / 4, .06 * fuerza * (1.25 if q == 0 else .85), (-.5, .5, -.2, .3)[q], 1.3)
bloque(10., 13)
soplo(11.6, .75, .5, 200, 8000, .74); boom(12.1, .3)
for a, m in ((12.8, 86), (14.2, 88), (15.6, 90)): soplo(a - .22, .5, .17, 400, 8000, .5); cristal(a + .02, .075, m); boom(a, .24, 42, .6)
soplo(16.55, .7, .24, 300, 5000, .7)
for a, m in ((17.7, 83), (18.22, 86), (18.75, 88)): aviso(a, .2, m); toque(a, .12)
soplo(19.2, .85, .5, 200, 7500, .55, (.8, -.8)); cadena(19.6, .07, 7, .6); pad((45, 57, 61, 64), 19.1, 1.3, .14, 1.8, .1); subida(19.55, .94, .3)
# 4 · Abierto: la campanilla de la puerta
boom(20.5, .9, 36, 2.); soplo(20.4, .7, .28, 300, 7000, .3, (-.8, .8)); cadena(20.5, .06, 8, .7)
for i, (a, m) in enumerate(((0, 95), (.11, 99), (.24, 95), (.37, 99), (.55, 95))): campana(20.86 + a, .12 * (1 - i * .13), m, (-.25, .25)[i % 2])
bloque(20.5, 5, 1.05); soplo(22.75, .98, .5, 200, 7000, .86)
# 5 · Firma
boom(23.6, .85, 36, 2.6); metal(23.6, .13, 293, 3, 1.4); pad((38, 50, 57, 62, 66, 69), 23.6, 3.6, .19, 1.7, .06)
for i, m in enumerate((74, 78, 81, 86, 90, 93)): piano(m, 23.62 + i * .11, .11, (-.5, .5)[i % 2], 3)
s = S(.8); put(band(ru(.8), 3000, 13000) * np.sin(np.pi * s / .8) ** 2, 23.9, .07, -.2, .6)
soplo(24.55, .4, .15); toque(24.82, .3); cristal(24.84, .07, 86)
for i, (a, m) in enumerate(((25.7, 81), (26.05, 78), (26.4, 74))): piano(m, a, .09, 0, 2.6)

n = int(2.6 * SR); s = np.arange(n) / SR; L = 2 ** int(np.ceil(np.log2(N + n)))
for c in (0, 1): ir = band(rng.standard_normal(n), 220, 6500) * np.exp(-s * 2.5); ir /= np.sqrt((ir ** 2).sum()); out[c] += np.fft.irfft(np.fft.rfft(wet[c], L) * np.fft.rfft(ir, L), L)[:N] * .55
t = np.interp(np.arange(N) / SR, J['mapa'], MO)
hueco = 1 - .75 * np.clip((t - 7.45) / .12, 0, 1) * np.clip((8.24 - t) / .05, 0, 1)  # casi silencio cuando la página no abre
seco = 1 - .9 * np.clip((t - 9.955) / .01, 0, 1) * (t < 9.998)
out = np.array([band(x, 28, 16500) for x in out]) * hueco * seco * np.clip(t / .004, 0, 1) * np.clip((MO[-1] - t) / 1.1, 0, 1) ** 1.3
out = np.tanh(out / np.percentile(np.abs(out), 99.93) * 1.05) * .86
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32767).astype('<i2').tobytes())
