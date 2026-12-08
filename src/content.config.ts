import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const escritos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/escritos' }),
  schema: z.object({
    titulo: z.string().min(1),
    fecha: z.coerce.date(),
    tipo: z.enum(['poema', 'pensamiento', 'prosa', 'fragmento']),
    etiquetas: z.array(z.string()).nullish().transform((v) => v ?? []),
    borrador: z.boolean().nullish().transform((v) => v ?? false),
  }),
});

const paginas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/paginas' }),
  schema: z.object({ titulo: z.string() }),
});

export const collections = { escritos, paginas };
