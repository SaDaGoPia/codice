export const TIPOS = {
  poema: { singular: 'Poema', plural: 'Poemas', ruta: 'poemas' },
  pensamiento: { singular: 'Pensamiento', plural: 'Pensamientos', ruta: 'pensamientos' },
  prosa: { singular: 'Prosa', plural: 'Prosa', ruta: 'prosa' },
  fragmento: { singular: 'Fragmento', plural: 'Fragmentos', ruta: 'fragmentos' },
} as const;

export type Tipo = keyof typeof TIPOS;

export interface EscritoBase {
  id: string;
  data: { titulo: string; fecha: Date; tipo: Tipo; etiquetas: string[]; borrador: boolean };
}

/** Quita borradores y ordena del más nuevo al más viejo (a igual fecha, por id). */
export function publicados<T extends EscritoBase>(lista: T[]): T[] {
  return lista
    .filter((e) => !e.data.borrador)
    .sort((a, b) => b.data.fecha.getTime() - a.data.fecha.getTime() || a.id.localeCompare(b.id));
}

function limpiarLinea(linea: string): string {
  if (/^\s*([-*_]\s*){3,}$/.test(linea)) return '';
  return linea
    .replace(/^\s{0,3}(#{1,6}\s+|>\s?|[-*+]\s+|\d+\.\s+)/, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__|\*|_|~~|`)/g, '')
    .replace(/\$/, '')
    .trim();
}

/** Primeras líneas no vacías del cuerpo, sin sintaxis Markdown. */
export function extracto(cuerpo: string, lineas = 4): string[] {
  return cuerpo.split(/\r?\n/).map(limpiarLinea).filter((l) => l.length > 0).slice(0, lineas);
}

export function slugEtiqueta(etiqueta: string): string {
  return etiqueta
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function agruparEtiquetas<T extends EscritoBase>(lista: T[]) {
  const grupos = new Map<string, { slug: string; nombre: string; escritos: T[] }>();
  for (const escrito of lista) {
    for (const etiqueta of escrito.data.etiquetas) {
      const slug = slugEtiqueta(etiqueta);
      if (!slug) continue;
      const grupo = grupos.get(slug) ?? { slug, nombre: etiqueta.trim(), escritos: [] };
      if (!grupo.escritos.includes(escrito)) grupo.escritos.push(escrito);
      grupos.set(slug, grupo);
    }
  }
  return [...grupos.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

export function agruparPorAnio<T extends EscritoBase>(lista: T[]) {
  const grupos = new Map<number, T[]>();
  for (const escrito of lista) {
    const anio = escrito.data.fecha.getUTCFullYear();
    grupos.set(anio, [...(grupos.get(anio) ?? []), escrito]);
  }
  return [...grupos.entries()].sort(([a], [b]) => b - a).map(([anio, escritos]) => ({ anio, escritos }));
}

/** Con la lista de nuevo a viejo: `anterior` es el más viejo y `siguiente` el más nuevo. */
export function vecinos<T extends EscritoBase>(lista: T[], id: string) {
  const i = lista.findIndex((e) => e.id === id);
  return {
    anterior: i >= 0 && i + 1 < lista.length ? lista[i + 1] : null,
    siguiente: i > 0 ? lista[i - 1] : null,
  };
}

const formatos = {
  larga: new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
  corta: new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
};

export function formatearFecha(fecha: Date, estilo: 'larga' | 'corta'): string {
  return formatos[estilo].format(fecha);
}

export function fechaISO(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}
