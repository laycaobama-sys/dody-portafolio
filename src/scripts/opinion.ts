import { $, $$ } from './motion';
import { t } from './textos';

const lang = () => document.documentElement.lang.slice(0, 2);

/** Trae las opiniones publicadas. Si no hay ninguna o falla la conexión, se queda el texto que ya está en la página. */
async function fill() {
  const box = $('[data-opis]');
  // En la página de opiniones el servidor ya las ha escrito
  if (!box || $('.opi__l', box)) return;
  const r = await fetch(`/opiniones/lista?l=${lang()}`).catch(() => null), html = r?.ok ? await r.text() : '';
  if (html) box.innerHTML = html;
}

type Field = 'nota' | 'nombre' | 'correo' | 'texto' | 'acepto';
function form(f: HTMLFormElement) {
  const get = (k: string) => f.elements.namedItem(k) as HTMLInputElement, ok = $('.form__ok', f)!, go = $<HTMLButtonElement>('[type=submit]', f)!;
  const stars = $$<HTMLInputElement>('[name=nota]', f);
  const wrong = (): Record<Field, string> => ({
    nota: stars.some((s) => s.checked) ? '' : t('Elige una nota de 1 a 5.'),
    nombre: get('nombre').value.trim().length < 2 ? t('Escribe tu nombre.') : '',
    correo: /^\S+@\S+\.\S{2,}$/.test(get('correo').value.trim()) ? '' : t('Revisa tu correo. Ejemplo: ana@tunegocio.es'),
    texto: get('texto').value.trim().length < 20 ? t('Cuéntame un poco más, con una o dos frases basta.') : '',
    acepto: get('acepto').checked ? '' : t('Marca la casilla para poder publicarla.'),
  });
  const paint = (only?: string) => {
    const w = wrong();
    for (const k of Object.keys(w) as Field[]) {
      if (only && only !== k) continue;
      $(`#oe-${k}`, f)!.textContent = w[k];
      (k === 'nota' ? stars : [get(k)]).forEach((e) => (w[k] ? e.setAttribute('aria-invalid', 'true') : e.removeAttribute('aria-invalid')));
    }
    return (Object.keys(w) as Field[]).find((k) => w[k]);
  };
  f.addEventListener('input', (e) => { const i = e.target as HTMLInputElement; if (i.hasAttribute('aria-invalid')) paint(i.name); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const first = paint();
    if (first) { (first === 'nota' ? stars[0]! : get(first)).focus(); return; }
    go.disabled = true;
    ok.textContent = '';
    ok.classList.remove('mal');
    const body = JSON.stringify({ nota: Number(stars.find((s) => s.checked)!.value), nombre: get('nombre').value, negocio: get('negocio').value, correo: get('correo').value, texto: get('texto').value, web: get('web').value, acepto: true, idioma: lang() });
    const r = await fetch('/opiniones/enviar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }).catch(() => null);
    go.disabled = false;
    if (r?.ok) {
      f.reset();
      f.classList.add('hecho');
      ok.textContent = t('Gracias, la he recibido. La compruebo en persona y después la publico tal como la has escrito.');
    } else {
      ok.classList.add('mal');
      ok.textContent = r?.status === 429 ? t('Has enviado varias seguidas. Espera un minuto y prueba otra vez.') : t('No se ha podido enviar. Prueba otra vez en un momento o escríbeme por WhatsApp.');
    }
    ok.focus();
  });
}

export function opinion() {
  const f = $<HTMLFormElement>('[data-opinion]');
  if (f) form(f);
  const box = $<HTMLDialogElement>('[data-opi-d]');
  if (box) {
    const open = () => { box.showModal(); document.documentElement.classList.add('quieto'); };
    $('[data-opi-abre]')!.addEventListener('click', (e) => { e.preventDefault(); open(); });
    $('[data-opi-x]', box)!.addEventListener('click', () => box.close());
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    box.addEventListener('close', () => document.documentElement.classList.remove('quieto'));
  }
  void fill();
}
