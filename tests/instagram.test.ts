import { describe, expect, it } from 'vitest';
// @ts-expect-error: herramienta sin tipos, compartida con la tarea de la nube
import { cola, ficha, historia, historias, toca } from '../tools/cola.mjs';

type Pieza = { id: string; clave?: string; premium?: boolean; ia?: boolean; fecha: string; tipo: string; texto: string; reel?: string; laminas?: { alt?: string }[] };
const lista = cola as Pieza[];

describe('cola de Instagram', () => {
  it('cumple los límites de Instagram', () => {
    for (const x of lista) {
      expect(x.texto.length, x.id).toBeLessThanOrEqual(2200);
      expect((x.texto.match(/#[\p{L}\d_]+/gu) ?? []).length, x.id).toBeLessThanOrEqual(5);
      if (x.tipo === 'carrusel') expect(x.laminas!.length, x.id).toBeGreaterThanOrEqual(2);
      if (x.tipo === 'foto') expect(x.laminas!.length, x.id).toBe(1);
      if (x.tipo === 'reel') expect(x.reel, x.id).toBeTruthy();
      for (const l of x.laminas ?? []) { expect(l.alt?.length, x.id).toBeGreaterThan(20); expect(l.alt!.length, x.id).toBeLessThanOrEqual(1000); }
    }
  });
  it('no repite nombres ni principios, porque así se sabe qué está publicado', () => {
    expect(new Set(lista.map((x) => x.id)).size).toBe(lista.length);
    expect(new Set(lista.map((x) => (ficha(x) as { empieza_por: string }).empieza_por)).size).toBe(lista.length);
  });
  it('va en orden y a una hora de Madrid', () => {
    const t = lista.map((x) => Date.parse(x.fecha));
    expect(t).toEqual([...t].sort((a, b) => a - b));
    for (const x of lista) expect(x.fecha).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\+0[12]:00$/);
  });
  it('solo entrega lo que ya toca y descarta lo muy atrasado', () => {
    expect((toca(new Date('2026-12-21T19:30:00Z')) as Pieza[]).map((x) => x.id)).toEqual(['03-precios', '04-navidad', '05-corredera']);
    expect(toca(new Date('2026-12-17T10:00:00Z'))).toEqual([]);
    expect(toca(new Date('2027-03-01T10:00:00Z'))).toEqual([]);
  });
  it('avisa de lo hecho con IA y pide la palabra que luego se contesta', () => {
    const p = lista.filter((x) => x.premium);
    expect(p.length).toBe(11);
    for (const x of p) expect(x.texto, x.id).toContain(`Comenta «${x.clave}»`);
    expect(p.filter((x) => (ficha(x) as { hecho_con_ia: boolean }).hecho_con_ia).map((x) => x.id).sort()).toEqual(['p01-cerrado', 'p02-cuanto-cuesta', 'p03-la-llamada', 'p04-que-te-encuentren', 'p05-de-cinco-a-una', 'p06-las-mismas-preguntas', 'p07-la-prueba', 'p08-tu-restaurante', 'p09-tus-citas', 'p11-ia-si-y-no']);
  });
  it('como mucho una publicación al día, y la historia solo en su día', () => {
    expect(new Set(lista.slice(2).map((x) => x.fecha.slice(0, 10))).size).toBe(lista.length - 2);
    const h = historias as Pieza[], dias = new Set(lista.map((x) => x.fecha));
    for (const x of h) expect(dias.has(x.fecha), x.id).toBe(true);
    expect((historia(new Date('2027-01-07T19:05:00Z')) as Pieza[]).map((x) => x.id)).toEqual(['ph1-reservar']);
    expect(historia(new Date('2027-01-08T19:05:00Z'))).toEqual([]);
  });
});
