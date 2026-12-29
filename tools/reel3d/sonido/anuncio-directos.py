from base import *
J = empieza(sys.argv[2], 21); T = J['T']; G, V, n, a, l, b, c, p, d, e, g, h, i, j, k, v, F = (T[x] for x in ('golpe', 'vivo', 'n', 'a', 'l', 'b', 'c', 'pulsa', 'd', 'e', 'g', 'h', 'i', 'j', 'corte', 'vuelve', 'f'))
CH = [(45, 57, 60, 64, 69), (41, 57, 60, 65, 69), (48, 55, 60, 64, 67), (43, 55, 59, 62, 67)]
# Habitación, lluvia y la tapa que se cierra
ambiente(0, G + .3, .16, 900, 7000); ambiente(0, 3, .06, 100, 500); pad((45, 57, 64), 0, 1.4, .09, 2, .1); soplo(.42, .66, .22, 200, 3000, .9)
toque(G, .9); metal(G, .1, 210, 1.2, .6); boom(G, .95, 36, 1.8); palma(G, .22)
cristal(V - .1, .05, 81); aviso(V + .05, .12, 81)
# Compás: vivo → noche y día → móvil → funciones
B = (a - G) / 11; compas(G, 11, B, CH, .85, bat=.8, hh=.7)
B = (d - a) / 16; compas(a, 16, B, CH, .95, bat=.95, hh=.9, voz=marimba)
B = (k - d) / 28; compas(d, 28, B, CH, 1., bat=1., hh=1.)
for x, m in ((n, 1), (a, 1.15), (l, .8), (b, .8), (c, .7), (d, 1.15), (e, 1), (g, 1), (h, 1), (i, 1), (j, 1)): paso(x, m, 1 if int(x * 10) % 2 else -1)
subida(n + 2.4, a - n - 2.45, .2)
for q in range(3): soplo(a + .1 + q * .24, .6, .12, 500, 7000, .8); toque(a + .86 + q * .24, .32); marimba((76, 79, 84)[q], a + .88 + q * .24, .13)
for q in range(5): marimba((81, 84, 88, 84, 81)[q], l + .5 + q * .5, .07, (-.4, .4)[q % 2])
aviso(b + .55, .13, 84); toque(p, .8); boom(p, .8, 36, 1.8); cristal(p + .05, .08, 81); subida(c + .1, p - c - .1, .22); soplo(p, .9, .32, 200, 8000, .25)
for q, w in enumerate((.35, 1.1, 1.65, 2.15, 2.5)): toque(d + w, .4); marimba((76, 79, 83, 88, 91)[q], d + w + .02, .15, (-.5, .5)[q % 2]); plato(d + w, .1, .14)
for q in range(6): toque(e + .5 + q * .13, .26); marimba(72 + (0, 4, 7, 12, 16, 19)[q], e + .5 + q * .13, .08, (-.4, .4)[q % 2]); cuerda(84 + (0, 4, 7, 12, 7, 12)[q], e + 1.55 + q * .13, .05)
toque(g + .62, .4); soplo(g + .66, .5, .16, 600, 7000, .7); toque(g + 1.17, .5); aviso(g + 1.5, .16, 81)
for q in (.7, 1.2): toque(h + q, .4); cuerda(84, h + q + .02, .07)
toque(h + 1.72, .7); soplo(h + 1.74, .7, .26, 300, 8000, .4); aviso(h + 2., .14, 86)
for q in range(14): plato(i + .35 + q * .1, .05, .03); marimba(72 + q, i + .35 + q * .1, .035)
cristal(i + 1.75, .06, 88)
# Corte: la música se para; vuelve sola
boom(k, .7, 30, 1.2); put(band(ru(.5), 900, 9000) * np.exp(-S(.5) * 9), k, .3, 0, .4)
for q in range(3): put(np.sin(2 * np.pi * 620 * S(.09)) * np.hanning(int(.09 * SR)), k + .22 + q * .19, .09, 0, .3)
toque(v + .15, .7); boom(v + .18, .85, 38, 1.4); cristal(v + .2, .09, 81); aviso(v + .28, .16, 84); subida(v + .2, F - v - .25, .28)
final_marca(F, 57); compas(F + 1.1, 5, .53, CH, .5, bat=.7, hh=.5, arp=.6)
def mezcla(t): m = np.ones_like(t); m[(t > k + .5) & (t < v + .1)] = .8; return m
acaba(sys.argv[1], mezcla, 1.1)
