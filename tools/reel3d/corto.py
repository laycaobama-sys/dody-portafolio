"""Versiones de menos de 30 segundos de los anuncios, para la ficha de Google (admite 30 s como máximo).
Quita escenas enteras: cada corte cae donde empieza una escena y ninguna frase de la voz se parte.
Uso: python tools/reel3d/corto.py [nombre]   deja los vídeos en perfil-google/"""
import subprocess
import sys

# Trozos del vídeo entero que se quedan: [desde, hasta]
CORTES = {
    'Ibraguimov Studio': [[0, 9.55], [16.1, 36.4]],
    'DNI Growth': [[0, 12.8], [15.88, 18.08], [20.48, 26.28], [28.62, 37.5]],
    'DNI Directos': [[0, 22.1], [29.82, 37.1]],
}
CRUCE = 0.05  # el sonido se funde a los dos lados de cada corte para que no chasquee

for nombre, trozos in CORTES.items():
    if len(sys.argv) > 1 and sys.argv[1] != nombre:
        continue
    n, total, f = len(trozos), sum(b - a for a, b in trozos), []
    assert total < 29.95, (nombre, total)
    f.append(f'[0:v]fps=30,split={n}' + ''.join(f'[v{i}]' for i in range(n)))
    f.append(f'[0:a]asplit={n}' + ''.join(f'[a{i}]' for i in range(n)))
    for i, (a, b) in enumerate(trozos):
        f.append(f'[v{i}]trim={a}:{b},setpts=PTS-STARTPTS[w{i}]')
        f.append(f'[a{i}]atrim={a - (CRUCE if i else 0)}:{b + (CRUCE if i < n - 1 else 0)},asetpts=PTS-STARTPTS[b{i}]')
    f.append(''.join(f'[w{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=0,format=yuv420p[v]')
    previo = '[b0]'
    for i in range(1, n):
        f.append(f'{previo}[b{i}]acrossfade=d={CRUCE * 2}:c1=tri:c2=tri[x{i}]')
        previo = f'[x{i}]'
    f.append(f'{previo}afade=t=out:st={total - 0.6:.2f}:d=0.6[a]')
    salida = f'perfil-google/video-{nombre.lower().replace(" ", "-")}.mp4'
    subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', f'propuestas/publicidad/{nombre}.mp4', '-filter_complex', ';'.join(f), '-map', '[v]', '-map', '[a]',
                           '-c:v', 'libx264', '-threads', '3', '-preset', 'medium', '-crf', '22', '-maxrate', '2300k', '-bufsize', '4600k',
                           '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                           '-c:a', 'aac', '-ar', '48000', '-b:a', '128k', '-movflags', '+faststart', salida])
    print('listo', salida, round(total, 2), flush=True)
