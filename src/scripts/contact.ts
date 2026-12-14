/** Datos de contacto y construcción de mensajes. Es lógica pura: se prueba en tests/contact.test.ts. */
export const CONTACT = {
  name: 'Dody Ibraguimov',
  org: 'Ibraguimov Studio',
  phone: '+34 677 467 134',
  tel: '+34677467134',
  wa: '34677467134',
  email: 'ibraguimova19@gmail.com',
} as const;

export interface Lead { reason: string; name: string; web?: string; message: string }
export type LeadErrors = Partial<Record<'name' | 'web' | 'message', string>>;

export function normalizeWeb(raw: string): string | null {
  const v = raw.trim();
  if (!v) return '';
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return /^[^.\s]+(\.[^.\s]+)+$/.test(u.hostname) ? u.href.replace(/\/$/, '') : null;
  } catch {
    return null;
  }
}

export function validate(l: Lead): LeadErrors {
  const e: LeadErrors = {};
  if (l.name.trim().length < 2) e.name = 'Escribe tu nombre.';
  if (l.web && normalizeWeb(l.web) === null) e.web = 'Revisa la dirección. Ejemplo: tunegocio.es';
  if (l.message.trim().length < 10) e.message = 'Cuéntame un poco más, con una frase basta.';
  return e;
}

export function leadText(l: Lead): string {
  const web = normalizeWeb(l.web ?? '');
  return [`Hola Dody, soy ${l.name.trim()}.`, `Motivo: ${l.reason}`, web ? `Mi web: ${web}` : '', '', l.message.trim()]
    .filter((x, i) => x || i === 3).join('\n').trim();
}
export const waLink = (text: string) => `https://wa.me/${CONTACT.wa}?text=${encodeURIComponent(text)}`;
export const mailLink = (subject: string, body: string) => `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;

export function vcard(url = ''): string {
  return ['BEGIN:VCARD', 'VERSION:3.0', 'N:Ibraguimov;Dody;;;', `FN:${CONTACT.name}`, `ORG:${CONTACT.org}`, 'TITLE:Fundador',
    `TEL;TYPE=CELL,VOICE:${CONTACT.tel}`, `EMAIL;TYPE=INTERNET:${CONTACT.email}`, url && `URL:${url}`, 'END:VCARD', ''].filter((x, i, a) => x || i === a.length - 1).join('\r\n');
}
