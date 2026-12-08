import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkBreaks from 'remark-breaks';

export default defineConfig({
  site: 'https://codice.pages.dev',
  // remark-breaks: un salto de línea simple se respeta como salto de verso.
  markdown: { processor: unified({ remarkPlugins: [remarkBreaks] }) },
});
