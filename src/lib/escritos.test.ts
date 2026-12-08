import { describe, it, expect } from 'vitest';
import {
  publicados, extracto, slugEtiqueta, agruparEtiquetas,
  agruparPorAnio, vecinos, formatearFecha, type EscritoBase,
} from './escritos';

const e = (id: string, fecha: string, extra: Partial<EscritoBase['data']> = {}): EscritoBase => ({
  id,
  data: { titulo: id, fecha: new Date(fecha), tipo: 'poema', etiquetas: [], borrador: false, ...extra },
});

describe('publicados', () => {
  it('quita borradores y ordena del más nuevo al más viejo', () => {
    const r = publicados([e('a', '2026-01-01'), e('b', '2026-03-01', { borrador: true }), e('c', '2026-02-01')]);
    expect(r.map((x) => x.id)).toEqual(['c', 'a']);
  });
  it('desempata por id a igual fecha', () => {
    expect(publicados([e('z', '2026-01-01'), e('m', '2026-01-01')]).map((x) => x.id)).toEqual(['m', 'z']);
  });
});

describe('extracto', () => {
  it('toma las primeras líneas no vacías sin sintaxis markdown', () => {
    const cuerpo = '\n# Título\n\nGuardo la **tarde** en un cajón\n\n> junto a las [llaves](/x)\n---\n*tercera*\ncuarta\nquinta';
    expect(extracto(cuerpo)).toEqual(['Título', 'Guardo la tarde en un cajón', 'junto a las llaves', 'tercera']);
  });
  it('acepta otro número de líneas y saltos CRLF', () => {
    expect(extracto('uno\r\ndos\r\ntres', 2)).toEqual(['uno', 'dos']);
  });
  it('devuelve vacío para un cuerpo vacío', () => {
    expect(extracto('')).toEqual([]);
  });
});

describe('slugEtiqueta', () => {
  it('normaliza tildes, eñes, mayúsculas y espacios', () => {
    expect(slugEtiqueta('  Mañana Lluviosa ')).toBe('manana-lluviosa');
    expect(slugEtiqueta('Canción / Río')).toBe('cancion-rio');
  });
});

describe('agruparEtiquetas', () => {
  it('agrupa por slug, conserva el primer nombre y ordena por nombre', () => {
    const lista = [e('a', '2026-01-02', { etiquetas: ['Río', 'amor'] }), e('b', '2026-01-01', { etiquetas: ['rio'] })];
    const r = agruparEtiquetas(lista);
    expect(r.map((g) => [g.slug, g.nombre, g.escritos.map((x) => x.id)])).toEqual([
      ['amor', 'amor', ['a']],
      ['rio', 'Río', ['a', 'b']],
    ]);
  });
});

describe('agruparPorAnio', () => {
  it('agrupa por año UTC de mayor a menor', () => {
    const r = agruparPorAnio([e('a', '2026-05-01'), e('b', '2026-01-01'), e('c', '2025-12-31')]);
    expect(r.map((g) => [g.anio, g.escritos.map((x) => x.id)])).toEqual([[2026, ['a', 'b']], [2025, ['c']]]);
  });
});

describe('vecinos', () => {
  const lista = [e('nuevo', '2026-03-01'), e('medio', '2026-02-01'), e('viejo', '2026-01-01')];
  it('da el anterior (más viejo) y el siguiente (más nuevo)', () => {
    const r = vecinos(lista, 'medio');
    expect([r.anterior?.id, r.siguiente?.id]).toEqual(['viejo', 'nuevo']);
  });
  it('devuelve null en los extremos', () => {
    expect(vecinos(lista, 'nuevo').siguiente).toBeNull();
    expect(vecinos(lista, 'viejo').anterior).toBeNull();
  });
});

describe('formatearFecha', () => {
  it('formatea en español sin corrimiento de zona horaria', () => {
    const f = new Date('2026-12-03');
    expect(formatearFecha(f, 'larga')).toBe('3 de diciembre de 2026');
    expect(formatearFecha(f, 'corta')).toBe('3 dic');
  });
});
