# Códice

Sitio personal de poemas, pensamientos, prosa y fragmentos. Es estático (Astro) y se publica gratis en Cloudflare Pages. Se escribe desde el navegador en `/admin` (Sveltia CMS) y los escritos quedan como archivos Markdown en este repo.

**Para publicarlo por primera vez, sigue [DESPLIEGUE.md](DESPLIEGUE.md).**

## Escribir

- Entra a `https://<tu-sitio>.pages.dev/admin/` e inicia sesión con GitHub.
- Cada salto de línea se respeta como verso; una línea en blanco separa estrofas o párrafos.
- Marca **Borrador** para guardar sin publicar.

## Comandos locales

| Comando | Qué hace |
|---|---|
| `npm install` | Instala dependencias (una vez) |
| `npm run dev` | Sitio en http://localhost:4321 mientras editas |
| `npm test` | Tests de la lógica de escritos |
| `npm run check` | Revisión de tipos |
| `npm run build` | Genera el sitio en `dist/` |

## Estructura

```
src/content/escritos/   ← tus escritos (.md)
src/content/paginas/    ← "Sobre mí"
src/data/sitio.json     ← nombre, descripción y autor
src/lib/escritos.ts     ← lógica: borradores, orden, extractos, etiquetas
src/pages/              ← páginas del sitio y RSS
src/styles/global.css   ← estilo "Libro" (claro y noche)
public/admin/           ← editor Sveltia CMS
```
