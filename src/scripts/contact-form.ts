import { CONTACT, leadText, mailLink, validate, vcard, waLink, type Lead } from './contact';
import { track } from './metrics';
import { $, $$ } from './motion';
import { t } from './textos';

let timer = 0;
function toast(text: string) {
  const box = $('[data-toast]')!;
  box.textContent = text;
  box.classList.add('on');
  clearTimeout(timer);
  timer = window.setTimeout(() => box.classList.remove('on'), 2600);
}

export function contactForm() {
  const form = $<HTMLFormElement>('[data-form]')!, ok = $('.form__ok', form)!;
  const field = (k: string) => form.elements.namedItem(k) as HTMLInputElement;
  const read = (): Lead => {
    const d = new FormData(form), g = (k: string) => String(d.get(k) ?? '');
    return { reason: g('reason'), name: g('name'), web: g('web'), message: g('message'), accept: d.get('accept') === 'on' };
  };
  const paint = (only?: string) => {
    const errors = validate(read());
    for (const k of ['name', 'web', 'message', 'accept'] as const) {
      if (only && only !== k) continue;
      $(`#e-${k}`, form)!.textContent = errors[k] ?? '';
      if (errors[k]) field(k).setAttribute('aria-invalid', 'true');
      else field(k).removeAttribute('aria-invalid');
    }
    return errors;
  };
  form.addEventListener('input', (e) => { const f = e.target as HTMLInputElement; if (f.hasAttribute('aria-invalid')) paint(f.name); });
  form.addEventListener('change', (e) => { if ((e.target as HTMLInputElement).name === 'accept') paint('accept'); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ok.textContent = '';
    const first = Object.keys(paint())[0];
    if (first) { field(first).focus(); return; }
    track('formulario');
    const lead = read(), text = leadText(lead), mail = (e.submitter as HTMLButtonElement | null)?.value === 'mail';
    const href = mail ? mailLink(`${lead.reason} (${lead.name.trim()})`, text) : waLink(text);
    if (mail) location.href = href;
    else window.open(href, '_blank', 'noopener');
    const again = document.createElement('a');
    Object.assign(again, { href, textContent: t('Ábrelo aquí.'), rel: 'noopener', target: mail ? '' : '_blank' });
    ok.append(`${mail ? t('Tu correo está preparado.') : t('Tu mensaje está escrito en WhatsApp.')} ${t('Solo falta que pulses enviar. ¿No se ha abierto?')} `, again);
  });

  $$<HTMLButtonElement>('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const text = b.dataset.copy!.replace(/ /g, ' ');
    try {
      await navigator.clipboard.writeText(text);
      b.classList.add('ok');
      setTimeout(() => b.classList.remove('ok'), 1800);
      toast(text.includes('@') ? t('Correo copiado') : t('Teléfono copiado'));
    } catch {
      toast(text);
    }
  }));

  saveContact();
}

/** Descarga el contacto para guardarlo en la agenda. */
export function saveContact() {
  $('[data-vcard]')?.addEventListener('click', () => {
    track('agenda');
    const url = URL.createObjectURL(new Blob([vcard(location.protocol === 'https:' ? location.origin : '')], { type: 'text/vcard' }));
    const a = document.createElement('a');
    Object.assign(a, { href: url, download: `${CONTACT.name}.vcf` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast(t('Contacto descargado. Ábrelo para guardarlo.'));
  });
}
