from base import *
J = empieza(sys.argv[2], 9); T = J['T']; b, p1, p2, p3, h, g = (T[k] for k in ('b', 'p1', 'p2', 'p3', 'f', 'g'))
B = (g - 0) / 40; CH = [(43, 55, 59, 62, 67), (40, 55, 59, 64, 67), (48, 55, 60, 64, 67), (50, 57, 62, 66, 69)]
# Un solo compás de principio a fin, alegre y tranquilo; la batería entra con la primera prueba
boom(0, .6, 38); soplo(0, 1.2, .3, 200, 6000, .3); compas(0, 10, B, CH, .9, bat=.55, hh=.6, voz=marimba, oct=12); compas(10 * B, 30, B, CH, 1., bat=.9, hh=.9, ini=10, voz=marimba, oct=12)
toque(b - .05, .25); soplo(b - .2, .6, .2)
for i in range(12): tecla(b + .6 + 1.2 * i / 12, .2)
for a in (p1, p2, p3, h): soplo(a - .4, 1.1, .4, 250, 8000, .6); boom(a, .5, 38, 1.4)
for a in (p1, p2, p3): cristal(a + .7, .06, 86); metal(a + .7, .05, 900, .8, .6)
for i, a in enumerate((1.9, 2.8, 3.7)): latido(p1 + a, .35); marimba((67, 71, 74)[i], p1 + a, .2)
aviso(p1 + 4.6, .16, 83); soplo(p2 + 2.3, 1.2, .2, 500, 7000, .6); aviso(p2 + 4.2, .14, 83)
toque(p3 + 3.05, .4); aviso(p3 + 3.25, .2, 86); cristal(p3 + 3.35, .07, 91)
for i in range(3): toque(h + .75 + i * .35, .2); marimba((67, 71, 74)[i], h + .77 + i * .35, .16)
subida(g - .95, .94, .3); final_marca(g, 55); acaba(sys.argv[1])
