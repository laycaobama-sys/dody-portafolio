/** Campañas de temporada: fechas de cada temporada, medianoche de Madrid y el mismo precio que cobran las apps. */
import { describe, expect, it } from 'vitest';
import { PLANTILLAS, conPct, fechas, medianoche, pctDirectos, pctGrowth } from '../src/campanas';

const de = (id: string) => PLANTILLAS.find((p) => p.id === id)!;

describe('campañas de temporada', () => {
  it('Black Friday cae en viernes, después del cuarto jueves de noviembre, y dura hasta el lunes', () => {
    expect(fechas(de('black-friday'), '2026-12-21')).toEqual(['2027-11-26', '2027-11-29']);
    expect(fechas(de('black-friday'), '2026-01-10')).toEqual(['2026-11-27', '2026-11-30']);
  });
  it('si la temporada ya ha empezado, empieza hoy; si ha terminado, la del año que viene', () => {
    expect(fechas(de('navidad'), '2026-12-21')).toEqual(['2026-12-21', '2027-01-06']);
    expect(fechas(de('rebajas'), '2026-12-21')).toEqual(['2027-01-07', '2027-01-31']);
  });
  it('medianoche en Madrid, en invierno y en verano', () => {
    expect(new Date(medianoche('2027-01-07')).toISOString()).toBe('2027-01-06T23:00:00.000Z');
    expect(new Date(medianoche('2027-07-01')).toISOString()).toBe('2027-06-30T22:00:00.000Z');
  });
  it('DNI Directos nunca baja del precio mínimo y DNI Growth no pasa del 50 %', () => {
    expect(pctDirectos(30, 19, 15)).toBe(21);
    expect(conPct(19, pctDirectos(30, 19, 15))).toBeGreaterThanOrEqual(15);
    expect(pctDirectos(30, 15, 15)).toBe(0);
    expect(pctDirectos(10, 24, 15)).toBe(10);
    expect(pctGrowth(70, 129)).toBe(50);
    expect(conPct(129, 20)).toBe(103.2);
  });
  it('cada plantilla tiene una frase que cabe en el aviso', () => {
    for (const p of PLANTILLAS) expect(p.titular(Math.max(p.sugerido.directos, p.sugerido.growth)).length).toBeLessThanOrEqual(120);
  });
});
