from base import *
J = empieza(sys.argv[2], 5); T = J['T']; b, c, d, e, g = T['b'], T['c'], T['d'], T['e'], T['f']
# La cocina: rumor, timbre y vibración sobre el metal
ambiente(0, b + .4, .13, 120, 1100); pad((38, 45, 53), 0, 6.4, .10, 2.1, .3); pad((62, 65), 1, 5.4, .035, 2.1)
for a in (.05, 1.26, 2.47, 3.68, 4.89): tono_llamada(a, .15); vibra(a, .75, .055)
for a in np.arange(.3, 6.3, .41): metal(a + rng.uniform(-.1, .1), rng.uniform(.004, .014), rng.uniform(1700, 3600), .3, .4, rng.uniform(-.8, .8))
boom(0, .3, 38); boom(3.1, .28, 36); tono_llamada(6.1, .08)
boom(6.35, .6, 32, 1.6); vibra(6.35, .18, .1); soplo(6.55, .95, .42, 200, 5000, .86)
# El restaurante vacío: piano solo
boom(b, .4, 34, 2.2); ambiente(b, c - b, .05, 100, 500); pad((38, 45, 53, 57), b, 3.1, .12, 2.1, .4); pad((34, 46, 53, 58), b + 3.3, 2.6, .13, 2.1, .4)
for i, a in enumerate(J['TL']): soplo(a - .16, .4, .13, 400, 6000, .5); boom(a, .26, 44, .6); marimba(70 - i * 2, a + .02, .14); marimba(63 - i * 2, a + .1, .1)
for i, (a, m) in enumerate(((.3, 77), (1., 74), (1.7, 69), (2.6, 72), (3.5, 74), (4.2, 70), (4.9, 65), (5.6, 69))): piano(m, b + a, .11, (-.3, .3)[i % 2], 3)
soplo(b + 3.05, .8, .2, 200, 4500, .4); subida(c - 1.05, 1.03, .26)
# La solución: luz, compás tranquilo
B = (g - c) / 23; CH = [(41, 57, 60, 65, 69), (48, 55, 60, 64, 67), (38, 57, 62, 65, 69), (46, 58, 62, 65, 70)]
boom(c, .7, 36, 2); cristal(c, .05, 77); compas(c, 4, B, CH, .8, bat=0, hh=.5); compas(c + 4 * B, 18, B, CH, 1., bat=.85, hh=.8, ini=4)
for i, a in enumerate(J['TC']): toque(a, .3); marimba((77, 81, 84)[i], a + .02, .12)
aviso(J['TC'][2] + .2, .15, 81); cristal(J['TC'][2] + .35, .06, 89)
soplo(d - .8, 1.1, .36, 250, 7000, .72); aviso(d + 1.35, .16, 84); soplo(d + 1.2, .35, .12)
soplo(e - .45, 1., .3, 200, 5000, .5); s = S(2.6); put(band(ru(2.6), 90, 1300) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 15 * s))) * np.sin(np.pi * s / 2.6), e + .1, .2, 0, .3)  # la persiana
subida(g - 1., .98, .3); final_marca(g, 53)
acaba(sys.argv[1])
