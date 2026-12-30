import { t } from './textos.ts';

/** Datos de contacto y construcción de mensajes. Es lógica pura: se prueba en tests/contact.test.ts. */
export const CONTACT = {
  name: 'Dody Ibraguimov',
  org: 'Ibraguimov Studio',
  phone: '+34 677 467 134',
  tel: '+34677467134',
  wa: '34677467134',
  email: 'hola@ibraguimovstudio.com',
  instagram: 'https://www.instagram.com/ibraguimovstudio/',
  facebook: 'https://www.facebook.com/profile.php?id=61598170773916',
  /** Ficha de Google: la misma en el buscador y en Maps. */
  maps: 'https://www.google.com/maps?cid=3655515779283268770',
  resena: 'https://g.page/r/CaK0A8c7ALsyEBM/review',
} as const;

export interface Lead { reason: string; name: string; web?: string; message: string; accept: boolean }
export type LeadErrors = Partial<Record<'name' | 'web' | 'message' | 'accept', string>>;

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
  if (l.name.trim().length < 2) e.name = t('Escribe tu nombre.');
  if (l.web && normalizeWeb(l.web) === null) e.web = t('Revisa la dirección. Ejemplo: tunegocio.es');
  if (l.message.trim().length < 10) e.message = t('Cuéntame un poco más, con una frase basta.');
  if (!l.accept) e.accept = t('Marca la casilla para poder enviarlo.');
  return e;
}

export function leadText(l: Lead): string {
  const web = normalizeWeb(l.web ?? '');
  return [`${t('Hola Dody, soy')} ${l.name.trim()}.`, `${t('Motivo')}: ${l.reason}`, web ? `${t('Mi web')}: ${web}` : '', '', l.message.trim()]
    .filter((x, i) => x || i === 3).join('\n').trim();
}
export const waLink = (text: string) => `https://wa.me/${CONTACT.wa}?text=${encodeURIComponent(text)}`;
export const mailLink = (subject: string, body: string) => `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;

export function vcard(url = ''): string {
  return ['BEGIN:VCARD', 'VERSION:3.0', 'N:Ibraguimov;Dody;;;', `FN:${CONTACT.name}`, `ORG:${CONTACT.org}`, `TITLE:${t('Fundador')}`,
    `TEL;TYPE=CELL,VOICE:${CONTACT.tel}`, `EMAIL;TYPE=INTERNET:${CONTACT.email}`, url && `URL:${url}`, 'END:VCARD', ''].filter((x, i, a) => x || i === a.length - 1).join('\r\n');
}

/** Número en formato internacional, sin signos. Añade el 34 a los números españoles de nueve cifras. */
export function phone(raw: string): string | null {
  const plus = /^\s*(\+|00)/.test(raw), d = raw.replace(/\D/g, '').replace(/^00/, '');
  if (!plus && /^[6789]\d{8}$/.test(d)) return `34${d}`;
  return d.length >= 10 && d.length <= 15 && !d.startsWith('0') ? d : null;
}
export const link = (tel: string, msg: string) => `https://wa.me/${tel}${msg.trim() ? `?text=${encodeURIComponent(msg.trim())}` : ''}`;
