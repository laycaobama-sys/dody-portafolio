# Hoja de contactos: python hoja.py salida.jpg ancho columnas foto1 foto2 …
import sys
from PIL import Image
o, w, c = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); L = sys.argv[4:]; h = w * 16 // 9; H = Image.new('RGB', (w * min(c, len(L)), h * -(-len(L) // c)))
for i, f in enumerate(L): H.paste(Image.open(f).resize((w, h), Image.LANCZOS), (i % c * w, i // c * h))
H.save(o, quality=88)
