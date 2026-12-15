import { mailLink, waLink } from './contact';
import { $ } from './motion';

/** Formulario para clientes: prepara el mensaje y lo envía la propia persona. */
export function opinion() {
  const form = $<HTMLFormElement>('[data-opinion]')!;
  const get = (k: string) => form.elements.namedItem(k) as HTMLInputElement;
  const check = () => {
    const bad: Record<string, string> = {
      name: get('name').value.trim().length < 2 ? 'Escribe tu nombre.' : '',
      text: get('text').value.trim().length < 15 ? 'Cuéntame un poco más, con una o dos frases basta.' : '',
      ok: get('ok').checked ? '' : 'Marca la casilla si me das permiso para publicarla.',
    };
    for (const [k, m] of Object.entries(bad)) { $(`#oe-${k}`, form)!.textContent = m; get(k).toggleAttribute('aria-invalid', !!m); }
    return Object.keys(bad).find((k) => bad[k]);
  };
  form.addEventListener('input', (e) => { if ((e.target as Element).hasAttribute('aria-invalid')) check(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const first = check();
    if (first) { get(first).focus(); return; }
    const who = get('name').value.trim(), biz = get('biz').value.trim();
    const text = `Hola Dody, esta es mi opinión sobre tu trabajo:\n\n${get('text').value.trim()}\n\n${who}${biz ? `, ${biz}` : ''}\n\nTe doy permiso para publicarla con mi nombre en ibraguimovstudio.com.`;
    if ((e.submitter as HTMLButtonElement | null)?.value === 'mail') location.href = mailLink(`Opinión de ${who}`, text);
    else window.open(waLink(text), '_blank', 'noopener');
  });
}
