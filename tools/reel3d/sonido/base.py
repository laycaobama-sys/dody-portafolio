# Instrumentos y efectos de los reels, creados desde cero (sin muestras ni derechos de nadie).
# Cada reel: from base import *; empieza(sys.argv[2]); …; acaba(sys.argv[1])
import json, os, sys, wave
import numpy as np
SR = 48000; D = 0; N = 0; out = wet = None; rng = np.random.default_rng(12)
def empieza(datos, semilla=12):
    global D, N, out, wet, rng, J
    J = json.load(open(datos)); D = J['dur']; N = int(SR * D); out = np.zeros((2, N)); wet = np.zeros((2, N)); rng = np.random.default_rng(semilla); return J
f = lambda m: 440 * 2 ** ((m - 69) / 12); S = lambda d: np.arange(int(d * SR)) / SR
def put(x, at, g=1., pan=0., send=.25):
    i = int(at * SR); n = min(len(x), N - i)
    if n <= 0: return
    for c, k in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))): out[c, i:i + n] += x[:n] * k * g; wet[c, i:i + n] += x[:n] * k * g * send
def band(x, lo, hi):
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (lo / np.maximum(q, 1)) ** 4) / (1 + (q / hi) ** 4), len(x))
ru = lambda d: rng.standard_normal(int(d * SR))
def pad(ns, at, d, g, corte=1.9, sub=.5):
    s = S(d + 1.4); e = np.clip(s / sub, 0, 1) ** 1.5 * np.clip((d + 1.4 - s) / 1.4, 0, 1) ** 1.5
    for k, m in enumerate(ns):
        for a, p in ((-.07, -.7), (0, 0), (.06, .7)): put(sum(np.sin(2 * np.pi * f(m + a) * s * h + k * h) / h ** corte for h in range(1, 9)) * e, at, g / len(ns), p, .5)
def piano(m, at, g, pan=0., d=2.6):
    s = S(d); put(sum(np.sin(2 * np.pi * f(m) * h * (1 + .0004 * h * h) * s) * np.exp(-s * (1.5 + h * .9)) / h ** 1.35 for h in range(1, 9)) * np.clip(s / .003, 0, 1), at, g, pan, .55)
def boom(at, g, f0=38, d=1.5): s = S(d); put(np.sin(2 * np.pi * (f0 * s + 85 * (1 - np.exp(-s * 26)) / 26)) * np.exp(-s * 3.2) * np.clip(s / .002, 0, 1), at, g, 0, .2)
def kick(at, g): s = S(.4); put(np.sin(2 * np.pi * (45 * s + 95 * (1 - np.exp(-s * 38)) / 38)) * np.exp(-s * 9.5) * np.clip(s / .002, 0, 1), at, g, 0, .04)
def palma(at, g): s = S(.24); put(band(ru(.24), 1100, 6500) * (np.exp(-s * 24) + .6 * np.exp(-np.abs(s - .014) * 260)), at, g, .06, .5)
def plato(at, g, d=.06): put(band(ru(d), 6500, 15000) * np.exp(-S(d) * (3.6 / d)), at, g, rng.uniform(-.4, .4), .12)
def bajo(m, at, d, g): s = S(d); put(np.tanh(1.7 * (np.sin(2 * np.pi * f(m) * s) + .35 * np.sin(4 * np.pi * f(m) * s))) * np.exp(-s * 1.7) * np.clip(s / .008, 0, 1) * np.clip((d - s) / .05, 0, 1), at, g, 0, .03)
def soplo(at, d, g, lo=250, hi=5200, pico=.62, pa=(-.6, .6)):
    n = int(d * SR); s = np.linspace(0, 1, n); x = rng.standard_normal(n); y = (band(x, lo, hi * .25) * (1 - s) + band(x, lo * 3, hi) * s) * np.where(s < pico, (s / pico) ** 2.4, ((1 - s) / (1 - pico)) ** 1.6)
    k = np.linspace(pa[0], pa[1], n); i = int(at * SR); n = min(n, N - i)
    for c, w in enumerate((np.cos((k + 1) * np.pi / 4), np.sin((k + 1) * np.pi / 4))): out[c, i:i + n] += (y * w)[:n] * g; wet[c, i:i + n] += (y * w)[:n] * g * .5
def subida(at, d, g): n = int(d * SR); s = np.linspace(0, 1, n); put((band(rng.standard_normal(n), 500, 9000) * .8 + .25 * np.sin(2 * np.pi * np.cumsum(180 * 2 ** (s * 2.4)) / SR)) * s ** 3.2 * np.clip((1 - s) * 60, 0, 1), at, g, 0, .4)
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
def cuerda(m, at, g, pan=0., d=1.1):  # pulsada, corta y redonda
    s = S(d); put(sum(np.sin(2 * np.pi * f(m) * h * s) * np.exp(-s * (4 + h * 2.2)) / h ** 1.1 for h in range(1, 7)) * np.clip(s / .002, 0, 1), at, g, pan, .4)
def marimba(m, at, g, pan=0.):
    s = S(.9); put((np.sin(2 * np.pi * f(m) * s) * np.exp(-s * 6) + .35 * np.sin(2 * np.pi * f(m) * 3.93 * s) * np.exp(-s * 17) + .12 * np.sin(2 * np.pi * f(m) * 9.2 * s) * np.exp(-s * 40)) * np.clip(s / .0015, 0, 1), at, g, pan, .35)
def papel(at, g, d=.28):  # hoja que se mueve
    s = S(d); put(band(ru(d), 1400, 9000) * np.sin(np.pi * s / d) ** 1.5 * (.6 + .4 * np.sin(2 * np.pi * 23 * s + 1)), at, g, rng.uniform(-.4, .4), .2)
def tono_llamada(at, g):  # timbre de móvil inventado
    for i, m in enumerate((76, 81, 85, 81, 76, 81)): marimba(m, at + i * .125, g, .25)
def vibra(at, d, g): s = S(d); put(np.tanh(2 * np.sin(2 * np.pi * 152 * s)) * (.6 + .4 * np.sin(2 * np.pi * 26 * s)) * np.clip(s / .02, 0, 1) * np.clip((d - s) / .03, 0, 1) + band(ru(d), 200, 1400) * .25, at, g, -.1, .15)
def latido(at, g): kick(at, g); kick(at + .24, g * .7)
def ambiente(at, d, g, lo=150, hi=900):  # aire de sala
    n = int(d * SR); s = S(d)[:n]
    for p in (-.8, .8): put(band(rng.standard_normal(n), lo, hi) * np.clip(s / .8, 0, 1) * np.clip((d - s) / .8, 0, 1), at, g, p, .1)
def compas(t0, tiempos, B, CH, fuerza=1., bat=1., arp=1., hh=1., cada=2, ini=0, voz=piano, oct=12):
    """Bloque de música: acordes, bajo, batería suave y arpegio."""
    for b in range(tiempos):
        at = t0 + b * B; c = CH[((b + ini) // cada) % len(CH)]
        if b % cada == 0: pad(c[1:], at, cada * B, .09 * fuerza, 1.85, .14); bajo(c[0] - 12, at, B * 1.4, .25 * fuerza); bajo(c[0] - 12, at + B * (cada - .5), B * .45, .17 * fuerza)
        if bat: kick(at, .46 * fuerza * bat)
        if bat and b % 2: palma(at, .15 * fuerza * bat); kick(at + B * .75, .2 * fuerza * bat)
        if hh:
            for q in range(4): plato(at + q * B / 4, (.055, .024, .046, .03)[q] * fuerza * hh, .1 if q == 2 else .045)
        if arp:
            for q in range(4): voz((c[2], c[-1], c[3], c[-1])[q] + oct, at + q * B / 4, .062 * fuerza * arp * (1.25 if q == 0 else .85), (-.5, .5, -.2, .3)[q])
def final_marca(t0, raiz=50):  # acorde de cierre, igual en todos los reels: es la firma sonora
    boom(t0, .8, 36, 2.6); metal(t0, .12, 293, 3, 1.4); pad([raiz - 12, raiz, raiz + 7, raiz + 12, raiz + 16, raiz + 19], t0, min(4.4, D - t0 - .4), .19, 1.7, .06)
    for i, m in enumerate((24, 28, 31, 36, 40, 43)): piano(raiz + m, t0 + .02 + i * .13, .11, (-.5, .5)[i % 2], 3)
    s = S(.8); put(band(ru(.8), 3000, 13000) * np.sin(np.pi * s / .8) ** 2, t0 + .35, .06, -.2, .6)
    soplo(t0 + 1., .4, .14); toque(t0 + 1.28, .28); cristal(t0 + 1.3, .065, raiz + 36)
    for i, m in enumerate((31, 28, 24)): piano(raiz + m, t0 + 2.5 + i * .4, .085, 0, 2.6)
def paso(at, g=1., lado=1):  # cambio de escena: aire que cruza y golpe suave
    soplo(at - .38, .72, .34 * g, 260, 6500, .54, (-.7 * lado, .7 * lado)); boom(at, .3 * g, 44, .7)
def acaba(sal, mezcla=None, cola=1.3):
    global out
    n = int(2.6 * SR); s = np.arange(n) / SR; L = 2 ** int(np.ceil(np.log2(N + n)))
    for c in (0, 1): ir = band(rng.standard_normal(n), 220, 6500) * np.exp(-s * 2.5); ir /= np.sqrt((ir ** 2).sum()); out[c] += np.fft.irfft(np.fft.rfft(wet[c], L) * np.fft.rfft(ir, L), L)[:N] * .55
    t = np.arange(N) / SR; out = np.array([band(x, 28, 16500) for x in out]) * (1 if mezcla is None else mezcla(t)) * np.clip(t / .004, 0, 1) * np.clip((D - t) / cola, 0, 1) ** 1.3
    out = np.tanh(out / np.percentile(np.abs(out), 99.93) * 1.05) * .86
    with wave.open(sal, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32767).astype('<i2').tobytes())
