from base import *
J = empieza(sys.argv[2], 33); T = J['T']; b, c, d, u, e, f, g = (T[k] for k in 'bcduefg'); N, C, TC = J['NOM'], J['CADA'], J['TC']
CH = [(45, 57, 60, 64, 69), (41, 57, 60, 65, 69), (48, 55, 60, 64, 67), (43, 55, 59, 62, 67)]
B = C / 2.5; soplo(0, 1.1, .3, 250, 7000, .3); boom(0, .5, 40)
compas(0, 6, N / 6, CH, .8, bat=0, hh=.4, voz=marimba, oct=12); compas(N, 12, B, CH, .95, bat=.7, hh=.6, voz=marimba, oct=12)
for i in range(5): soplo(N + i * C - .32, .6, .24, 400, 9000, .55); boom(N + i * C + .05, .35, 44, .8); marimba((69, 72, 76, 79, 81)[i], N + i * C + .1, .24)
pad((40, 52, 55, 59, 64), c, d - c + .2, .13, 2, .4); latido(c + .6, .3); soplo(c + .85, 1.4, .24, 5000, 200, .5); piano(76, c + .4, .14, 0, 3); piano(71, c + 1.3, .14, 0, 3)
subida(d - .4, u - d + .38, .38); boom(u, .95, 36, 2.4); metal(u, .2, 262, 2.8, 1.3); cristal(u + .05, .09, 88)
B2 = (g - u) / 28; compas(u, 27, B2, CH, 1., bat=.9, hh=.9, voz=cuerda, oct=12)
soplo(e - .35, 1.4, .3, 200, 7000, .5)
for i, a in enumerate(TC): soplo(a - .15, .7, .26, 400, 9000, .5); aviso(a + .12, .15, (76, 79, 84)[i]); toque(a + .1, .2)
for i in range(6): marimba((69, 72, 74, 76, 79, 81)[i], TC[2] + .35 + i * .1, .13)
soplo(f - .4, 1.1, .3, 300, 8000, .5); toque(f + .4, .3); cristal(f + .45, .06, 91)
subida(g - .95, .94, .3); final_marca(g, 57); acaba(sys.argv[1])
