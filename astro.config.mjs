import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkBreaks from 'remark-breaks';

export default defineConfig({
  // Dirección pública del sitio (se usa en el RSS). En Cloudflare Pages se define con la
  // variable de entorno SITE_URL, así este archivo no cambia entre la plantilla y tu sitio.
  site: process.env.SITE_URL ?? 'https://codice.pages.dev',
  // remark-breaks: un salto de línea simple se respeta como salto de verso.
  markdown: { processor: unified({ remarkPlugins: [remarkBreaks] }) },
});
