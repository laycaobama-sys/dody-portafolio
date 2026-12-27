"""Pone la voz a un reel ya grabado, sin tocar la imagen: cada frase entra en su segundo y la música baja mientras habla.
Uso: python tools/reel3d/voz.py <vídeo.mp4> <plan.json> <salida.mp4>
plan.json = {"voz": "locución.wav", "frases": [[desde, hasta, entra], ...]}  (desde y hasta: segundos de la locución; entra: segundo del vídeo)"""
import json
import subprocess
import sys

video, plan, salida = sys.argv[1:4]
p = json.load(open(plan, encoding='utf8'))
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]))
fr = p['frases']
for i, (a, b, t) in enumerate(fr):
    fin = t + b - a
    if fin > dur - 0.15: sys.exit(f'La frase {i + 1} acaba en {fin:.2f} s y el vídeo dura {dur:.2f} s')
    if i + 1 < len(fr) and fin > fr[i + 1][2] - 0.05: sys.exit(f'La frase {i + 1} pisa a la siguiente ({fin:.2f} s)')
f = [f'[1:a]asplit={len(fr)}' + ''.join(f'[s{i}]' for i in range(len(fr)))]
for i, (a, b, t) in enumerate(fr):
    f.append(f'[s{i}]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b - a - 0.05:.3f}:d=0.05,adelay={round(t * 1000)}:all=1[f{i}]')
f.append(''.join(f'[f{i}]' for i in range(len(fr))) + f'amix=inputs={len(fr)}:normalize=0:duration=longest,'
         'highpass=f=75,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3800:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2,'
         f'aformat=channel_layouts=stereo,apad,atrim=0:{dur},asplit[v][llave]')
f.append('[0:a]aresample=48000,volume=-7dB[m];[m][llave]sidechaincompress=threshold=0.02:ratio=5:attack=60:release=450[bajo]')
f.append('[v]volume=3dB[va];[bajo][va]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-2:LRA=11,aresample=48000,alimiter=limit=0.7:attack=3:release=60:level=false[fin]')
subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', video, '-i', p['voz'], '-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[fin]',
                       '-c:v', 'copy', '-c:a', 'aac', '-ar', '48000', '-b:a', '192k', '-t', str(dur), '-movflags', '+faststart', salida])
print('listo', salida)
