import QRCode from 'qrcode';
import { link, phone } from './contact';
import { track } from './metrics';
import { $ } from './motion';

export function enlace() {
  const form = $<HTMLFormElement>('[data-enlace]')!, tel = $<HTMLInputElement>('#h-tel', form)!, msg = $<HTMLTextAreaElement>('#h-msg', form)!;
  const out = $('[data-link]', form)!, qr = $('[data-qr]', form)!, err = $('#h-err', form)!, copy = $<HTMLButtonElement>('[data-do=copy]', form)!, png = $<HTMLButtonElement>('[data-do=png]', form)!;
  const hint = qr.innerHTML, empty = out.textContent;
  let url = '';
  const paint = async () => {
    const n = phone(tel.value);
    url = n ? link(n, msg.value) : '';
    copy.disabled = png.disabled = !url;
    out.textContent = url || empty;
    if (!url) { qr.innerHTML = hint; return; }
    err.textContent = '';
    tel.removeAttribute('aria-invalid');
    track('herramienta');
    const now = url, svg = await QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0C1426', light: '#FFFBF6' } });
    if (now === url) qr.innerHTML = svg;
  };
  form.addEventListener('input', () => void paint());
  form.addEventListener('submit', (e) => e.preventDefault());
  tel.addEventListener('blur', () => {
    const bad = !!tel.value.trim() && !phone(tel.value);
    err.textContent = bad ? 'Revisa el número. Ejemplo: 612 345 678 o +34 612 345 678' : '';
    if (bad) tel.setAttribute('aria-invalid', 'true');
  });
  copy.addEventListener('click', async () => {
    await navigator.clipboard.writeText(url);
    const label = copy.lastChild!, old = label.textContent;
    label.textContent = 'Copiado';
    setTimeout(() => { label.textContent = old; }, 1800);
  });
  png.addEventListener('click', async () => {
    const a = document.createElement('a');
    Object.assign(a, { href: await QRCode.toDataURL(url, { width: 1200, margin: 3, errorCorrectionLevel: 'M' }), download: 'qr-whatsapp.png' });
    a.click();
  });
}
