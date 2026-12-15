/** Qué se acepta contar y cómo se resume cada visita. Nada de lo que sale de aquí identifica a nadie. */
import { z } from 'zod';
import { DEPTHS, SOURCES, TIMES } from '../src/scripts/origin';

export const Visit = z.object({
  tipo: z.enum(['ver', 'salida', 'whatsapp', 'telefono', 'correo', 'formulario', 'contacto', 'agenda', 'herramienta', 'carga-rapida', 'carga-media', 'carga-lenta']),
  pagina: z.string().max(80).regex(/^\/[a-z0-9/-]*$/),
  origen: z.enum(SOURCES),
  tiempo: z.enum(TIMES).optional(),
  lectura: z.enum(DEPTHS).optional(),
});
export type Visit = z.infer<typeof Visit>;

const first = (ua: string, list: [RegExp, string][], other: string) => list.find(([re]) => re.test(ua))?.[1] ?? other;
/** Familia del aparato, del navegador y del sistema. No se guarda la cadena completa ni la versión. */
export const device = (ua: string) => first(ua, [[/iPad|Tablet|PlayBook|Android(?!.*Mobile)/i, 'tableta'], [/Mobi|iPhone|iPod/i, 'movil']], 'ordenador');
export const browser = (ua: string) => first(ua, [[/Instagram|FBAN|FBAV|TikTok|musical_ly|LinkedInApp/i, 'App de red social'], [/Edg(e|A|iOS)?\//, 'Edge'], [/OPR\/|Opera/, 'Opera'], [/SamsungBrowser/, 'Samsung Internet'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']], 'Otro');
export const system = (ua: string) => first(ua, [[/iPhone|iPad|iPod/, 'iOS'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/CrOS/, 'ChromeOS'], [/Mac OS X|Macintosh/, 'macOS'], [/Linux/, 'Linux']], 'Otro');

/** Robots conocidos que se presentan por su nombre. El orden importa: el más concreto va antes. */
const ROBOTS: [RegExp, string][] = [
  'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'Claude-SearchBot', 'Claude-User', 'ClaudeBot', 'Perplexity-User', 'PerplexityBot', 'MistralAI-User', 'DuckAssistBot', 'DuckDuckBot', 'Meta-ExternalAgent', 'Meta-ExternalFetcher',
  'Amazonbot', 'Applebot', 'CCBot', 'Bytespider', 'YouBot', 'cohere-ai', 'Google-InspectionTool', 'GoogleOther', 'Googlebot', 'bingbot', 'YandexBot', 'Qwantbot', 'SeznamBot',
].map((n) => [new RegExp(n, 'i'), n === 'bingbot' ? 'Bingbot' : n]);
export const robot = (ua: string) => ROBOTS.find(([re]) => re.test(ua))?.[1];

export const today = (d = new Date()) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(d);
const hour = () => new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', hourCycle: 'h23' }).format(new Date()).slice(0, 2);

export interface Place { country?: string; region?: string }
/** Los contadores a los que suma una visita: [dimensión, valor, página]. Van sueltos, sin relación entre ellos. */
export function counts(v: Visit, ua: string, at: Place): [string, string, string][] {
  if (v.tipo === 'salida') return [...(v.tiempo ? [['tiempo', v.tiempo, v.pagina] as [string, string, string]] : []), ...(v.lectura ? [['lectura', v.lectura, v.pagina] as [string, string, string]] : [])];
  // Quien pasa de una página a otra ya se contó al entrar
  if (v.tipo !== 'ver' || v.origen === 'interno') return [];
  const c = /^[A-Z]{2}$/.test(at.country ?? '') ? at.country! : '??';
  return [['pais', c, ''], ...(at.region ? [['region', `${c}·${at.region.slice(0, 40)}`, ''] as [string, string, string]] : []), ['aparato', device(ua), ''], ['navegador', browser(ua), ''], ['sistema', system(ua), ''], ['hora', hour(), '']];
}
