from base import *
J = empieza(sys.argv[2], 21); T = J['T']; b, c, d, e, f, g = (T[k] for k in 'bcdefg'); P = J['PR']
B = g / 44; CH = [(41, 53, 57, 60, 65), (38, 53, 57, 62, 65), (46, 53, 58, 62, 65), (48, 55, 60, 64, 67)]
ambiente(0, g, .03, 120, 900); boom(0, .4, 40); papel(.02, .35)
compas(0, 12, B, CH, .8, bat=0, hh=0, voz=piano, oct=12); compas(12 * B, 32, B, CH, .9, bat=.6, hh=.55, ini=12, voz=piano, oct=12)
clavo = lambda t, v=.3: (tecla(t, v), toque(t, v * .7))
for i in range(5): clavo(b - .3 + i * .32, .2); papel(b + .14 + i * .32, .3); marimba((65, 69, 72, 77, 81)[i], b + .5 + i * .32, .15)
papel(b - .35, .4); papel(c - .4, .5)
for i, a in enumerate(P): clavo(a - .42, .3); papel(a + .05, .45); boom(a + .7, .35, 42, 1.2); marimba((65, 69, 72)[i], a + .75, .2)
papel(d - .45, .45); papel(d + .5, .5); soplo(d + .4, 1, .16, 400, 6000, .5)
for i, a in enumerate(J['TI']): toque(a, .3); marimba((69, 72, 74, 77)[i], a + .1, .18); papel(a + .02, .12)
papel(f, .5); soplo(f, 1, .16, 400, 6000, .5)
for i in range(9): papel(f + 1.7 + i * .155, .16 + .05 * (i % 2))
marimba(77, f + 3.15, .2); marimba(81, f + 3.3, .2)
subida(g - .95, .94, .26); final_marca(g, 53); acaba(sys.argv[1])
