import { describe, expect, it } from 'vitest';
import { CONTACT, leadText, mailLink, normalizeWeb, validate, vcard, waLink } from '../src/scripts/contact';

const lead = { reason: 'Quiero mejorar mi web', name: 'Ana', web: 'tunegocio.es', message: 'Quiero más reservas & menos llamadas', accept: true };

describe('contacto', () => {
  it('el WhatsApp, el teléfono y el tel: son el mismo número', () => {
    const digits = CONTACT.phone.replace(/\D/g, '');
    expect(CONTACT.wa).toBe(digits);
    expect(CONTACT.tel).toBe(`+${digits}`);
  });
  it('normaliza webs y rechaza las que no lo son', () => {
    expect(normalizeWeb(' tunegocio.es ')).toBe('https://tunegocio.es');
    expect(normalizeWeb('http://a.com/x')).toBe('http://a.com/x');
    expect(normalizeWeb('')).toBe('');
    expect(normalizeWeb('hola')).toBeNull();
    expect(normalizeWeb('javascript:alert(1)')).toBeNull();
  });
  it('valida nombre, web y mensaje', () => {
    expect(validate(lead)).toEqual({});
    expect(Object.keys(validate({ ...lead, name: ' ', web: 'nada', message: 'hola', accept: false }))).toEqual(['name', 'web', 'message', 'accept']);
  });
  it('el texto llega entero a WhatsApp, con símbolos y saltos de línea', () => {
    const u = new URL(waLink(leadText(lead)));
    expect(u.host + u.pathname).toBe('wa.me/34677467134');
    expect(u.searchParams.get('text')).toBe('Hola Dody, soy Ana.\nMotivo: Quiero mejorar mi web\nMi web: https://tunegocio.es\n\nQuiero más reservas & menos llamadas');
  });
  it('omite la web si no hay', () => {
    expect(leadText({ ...lead, web: '' })).not.toContain('Mi web');
  });
  it('el correo va a la dirección correcta y codifica el asunto', () => {
    expect(mailLink('Hola & adiós', 'a\nb')).toBe(`mailto:${CONTACT.email}?subject=Hola%20%26%20adi%C3%B3s&body=a%0D%0Ab`);
  });
  it('la tarjeta de contacto es un vCard 3.0 válido', () => {
    const v = vcard('https://ejemplo.com');
    expect(v.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n')).toBe(true);
    expect(v.endsWith('END:VCARD\r\n')).toBe(true);
    expect(v).toContain(`TEL;TYPE=CELL,VOICE:${CONTACT.tel}`);
  });
});
