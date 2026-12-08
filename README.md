# Códice

**Un cuaderno digital para publicar poemas, pensamientos y prosa propios.** Se escribe desde el navegador (también desde el celular) y se publica solo, sin servidores ni costos: todo funciona en planes gratuitos.

**[Ver el sitio en vivo →](https://codice.sgdotdev.workers.dev)**

<p align="center">
  <img src="docs/capturas/portada-claro.png" alt="Portada de Códice en modo claro: el último poema destacado con sus primeros versos y la lista de escritos anteriores" width="68%">
  &nbsp;
  <img src="docs/capturas/poema-noche-movil.png" alt="Un poema en un celular con el modo noche sepia" width="24%">
</p>

## Qué hace

- **Editor en el navegador** en `/admin`: escribes, guardas y en un minuto está publicado. Funciona en el celular.
- **Los poemas respetan sus versos.** Cada salto de línea se mantiene y una línea en blanco separa estrofas, algo que Markdown normalmente no hace.
- **Borradores** que se guardan sin publicarse.
- **Organización** por tipo (poema, pensamiento, prosa, fragmento), etiquetas, archivo por año y feed RSS.
- **Estética de libro impreso:** papel crema, Cormorant y EB Garamond, columna de lectura estrecha.
- **Modo noche automático** en sepia oscuro, según la preferencia del sistema.
- **Accesible:** contraste AA en ambos temas, HTML semántico, `lang="es"` y foco visible.
- **Privado por diseño:** las fuentes van alojadas en el propio sitio (sin Google Fonts), no hay analíticas ni cookies, y el editor no depende de servicios de terceros.

## Cómo funciona

```mermaid
flowchart LR
  A[Autor en /admin<br/>Sveltia CMS] -- login OAuth --> W[Cloudflare Worker<br/>sveltia-cms-auth]
  W -- token --> A
  A -- commit vía API --> G[(Repo GitHub<br/>Markdown)]
  G -- push --> P[Cloudflare Workers Builds<br/>build Astro]
  P --> S[Sitio estático<br/>lectores]
```

1. Los escritos son archivos Markdown en el repositorio, validados con un esquema (Zod) en las *content collections* de Astro. Un texto mal formado hace fallar el build, nunca rompe el sitio publicado.
2. **Sveltia CMS** es una página estática dentro del sitio que guarda directamente en GitHub. El único componente "de servidor" es un Worker mínimo para el intercambio OAuth.
3. Cada commit dispara un build en Cloudflare, que genera HTML puro y lo publica como un Worker de solo archivos estáticos (`wrangler.jsonc`), sin adaptador ni servidor.

### Código público, escritos privados

Este repositorio es la **plantilla**: el código y dos textos de ejemplo. El sitio real se publica desde una copia privada que añade los escritos y los borradores. Las mejoras de código fluyen en una sola dirección, de público a privado, con [`scripts/sincronizar.sh`](scripts/sincronizar.sh). La copia privada tiene bloqueado el push hacia el repo público, y sus archivos personales (configuración, textos) usan una estrategia de merge `ours`, así nunca se pisan.

## Stack

| | |
|---|---|
| Generador | [Astro 7](https://astro.build) (estático) + `remark-breaks` |
| Editor | [Sveltia CMS](https://github.com/sveltia/sveltia-cms) |
| Hosting | Cloudflare Workers con static assets (plan gratis) |
| Tipos y tests | TypeScript estricto, `astro check`, Vitest |
| Tipografía | Cormorant Garamond y EB Garamond vía `@fontsource` |

## Úsalo para tu propio sitio

Sigue **[DESPLIEGUE.md](DESPLIEGUE.md)**. Son unos 20 minutos y solo necesitas cuentas gratuitas de GitHub y Cloudflare.

## Desarrollo local

Requiere Node 22.12 o superior.

```bash
npm install
npm run dev      # http://localhost:4321
npm test         # tests de la lógica (orden, borradores, extractos, etiquetas, fechas)
npm run check    # revisión de tipos
npm run build    # genera dist/
```

```
src/content/escritos/   textos en Markdown (frontmatter: titulo, fecha, tipo, etiquetas, borrador)
src/content/paginas/    "Sobre mí"
src/data/sitio.json     nombre, descripción y autor (editable desde el CMS)
src/lib/escritos.ts     lógica pura y testeada que usan todas las páginas
src/pages/              portada, escrito, secciones, etiquetas, archivo, RSS, 404
src/styles/global.css   tema "Libro" claro y noche
public/admin/           configuración del CMS
scripts/                creación y sincronización de la copia privada
docs/superpowers/       documento de diseño y plan de implementación
```

## Licencia

El código se distribuye bajo licencia [MIT](LICENSE). Los textos publicados en el sitio del autor no forman parte de este repositorio y conservan todos los derechos reservados.

---

### English

**Códice** is a static site for publishing your own poetry and short writing, with an in-browser editor that works on mobile. It's built with Astro, Sveltia CMS and Cloudflare Workers, entirely on free tiers. Poems keep their line breaks, drafts stay unpublished, and the "printed book" theme has an automatic sepia dark mode. This public repo is the template; the author's live site builds from a private copy that holds the actual writing, and code updates flow one way, from public to private. See [DESPLIEGUE.md](DESPLIEGUE.md) (Spanish) to deploy your own.
