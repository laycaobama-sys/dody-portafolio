from base import *
J = empieza(sys.argv[2], 44); T = J['T']; b, c, d, e, f, g = (T[k] for k in 'bcdefg'); TQ = J['TQ']
CH = [(38, 50, 57, 60, 65), (34, 50, 53, 58, 65), (41, 53, 57, 60, 65), (36, 52, 55, 60, 64)]
ambiente(0, c, .04, 100, 900); boom(0, .5, 36); pad((38, 50, 57, 62), 0, c, .1, 2, .1)
for i, a in enumerate(TQ):
    if a > -.1: aviso(a + .1, .17 + .012 * i, (81, 79, 84)[i % 3]); vibra(a + .1, .22, .1)
for i, a in enumerate((.12, 1.1, 2.1, 3.1)): aviso(a, .16, (81, 79, 84, 81)[i]); piano((69, 65, 67, 64)[i], a + .1, .1, 0, 3)
for i in range(12): latido(b + .2 + i * (.42 - i * .012), .16 + i * .014)
subida(c - .95, 1.25, .42); soplo(c - .7, 1.2, .3, 200, 9000, .5); t0 = c + .32
boom(t0, .95, 32, 3); metal(t0, .24, 196, 3.4, 1.6); cristal(t0 + .05, .08, 86); pad((34, 46, 53, 58, 62), t0, 4.4, .12, 2, .4)
B = (e - d) / 14; compas(d, 14, B, CH, .95, bat=.65, hh=.6, voz=marimba, oct=12)
soplo(J['TP'] - .1, .5, .2); aviso(J['TP'] + .1, .18, 81); aviso(J['TR'] + .05, .18, 86)
for i in range(24): tecla(J['TR'] + .45 + i * .085, .13)
soplo(e - .6, .9, .3, 6000, 200, .5); ambiente(e, f - e, .06, 80, 500); pad((41, 48, 53, 57, 64), e, f - e, .13, 2.4, .7)
for i, (a, m) in enumerate(((.4, 72), (1.2, 76), (2.4, 77), (3.1, 81), (4.1, 79))): aviso(e + a, .09, m + 12); piano(m, e + a, .13, (-.3, .3)[i % 2], 3.4)
boom(f, .6, 36); B2 = (g - f) / 11; compas(f, 11, B2, CH, .95, bat=.7, hh=.7, voz=marimba, oct=12)
aviso(J['TN'] + .1, .16, 79); aviso(J['TA'] + .1, .24, 86); aviso(J['TA'] + .28, .24, 91); vibra(J['TA'] + .1, .35, .2)
subida(g - .95, .94, .3); final_marca(g, 50); acaba(sys.argv[1])
