/** Correo a Dody cuando hay algo que mirar. La dirección es un secreto de Cloudflare (AVISO_A), no está en el código. */
import type { Env } from './index';

export async function notify(env: Env, subject: string, lines: string[]): Promise<boolean> {
  if (!env.CORREO || !env.AVISO_A) return false;
  try {
    await env.CORREO.send({ from: { email: 'avisos@ibraguimovstudio.com', name: 'Ibraguimov Studio' }, to: env.AVISO_A, subject: subject.replace(/\s+/g, ' ').slice(0, 140), text: `${lines.join('\n\n')}\n` });
    return true;
  } catch (err) {
    console.error('No se pudo enviar el aviso', err instanceof Error ? err.message : '');
    return false;
  }
}
