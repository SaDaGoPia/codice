import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import sitio from '../data/sitio.json';
import { publicados, extracto } from '../lib/escritos';

export async function GET(context: APIContext) {
  const escritos = publicados(await getCollection('escritos'));
  return rss({
    title: sitio.nombre,
    description: sitio.descripcion,
    site: context.site ?? 'https://codice.pages.dev',
    items: escritos.map((e) => ({
      title: e.data.titulo,
      pubDate: e.data.fecha,
      link: `/escritos/${e.id}/`,
      description: extracto(e.body ?? '').join(' / '),
    })),
    customData: '<language>es</language>',
  });
}
