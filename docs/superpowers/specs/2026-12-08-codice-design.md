# Códice: diseño

Fecha: 2026-12-08
Estado: aprobado en conversación, pendiente de revisión escrita

## Objetivo

Un sitio personal para publicar poemas, pensamientos, prosa y fragmentos propios, con un editor en el navegador para escribir desde cualquier dispositivo. Todo en planes gratuitos, con los escritos guardados en un repositorio privado del autor y sin depender de editores alojados por terceros.

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Hosting | Cloudflare Pages, subdominio gratuito (`codice.pages.dev` o el nombre disponible más cercano). Sin dominio propio. |
| Generador | Astro (última versión estable), sitio 100 % estático. |
| Almacenamiento | Archivos Markdown en un repo **privado** de GitHub del autor. |
| Editor | Sveltia CMS servido por el propio sitio en `/admin`. |
| Login del editor | Cloudflare Worker `sveltia-cms-auth` (OAuth con una GitHub OAuth App del autor). |
| Estética | «Libro»: papel crema, serif clásica (Cormorant Garamond para títulos, EB Garamond para texto), composición centrada. |
| Portada | «Lo último, destacado»: el escrito más reciente con sus primeros versos y un enlace para seguir leyendo; debajo, lista de los anteriores. |
| Extras | Modo noche automático (sepia oscuro) y dos escritos de ejemplo. |

## Arquitectura

```
[Navegador del autor] --/admin--> Sveltia CMS --(token vía Worker OAuth)--> GitHub API --> repo privado
                                                                                  |
                                                                       push a main
                                                                                  v
                                                              Cloudflare Pages: build Astro --> codice.pages.dev
[Lectores] ----------------------------------------------------------------------> sitio estático
```

- **Astro** lee `src/content/escritos/*.md` y genera HTML estático.
- **Sveltia CMS** es una página estática (`public/admin/index.html` + `public/admin/config.yml`) que carga el CMS desde su CDN y escribe directamente en el repo mediante la API de GitHub.
- **Worker de auth**: lo único que hace es el intercambio OAuth con GitHub. No guarda datos. Variables: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `ALLOWED_DOMAINS`.
- **Control de acceso**: solo pueden guardar las cuentas con permiso de escritura en el repo, o sea, solo el autor.

## Modelo de contenido

### Colección `escritos` (`src/content/escritos/<slug>.md`)

| Campo | Tipo | Notas |
|---|---|---|
| `titulo` | texto, obligatorio | |
| `fecha` | fecha, obligatoria | Por defecto, hoy (en el CMS). |
| `tipo` | `poema` \| `pensamiento` \| `prosa` \| `fragmento` | Obligatorio. |
| `etiquetas` | lista de textos, opcional | En minúsculas; la URL se normaliza (sin tildes ni espacios). |
| `borrador` | booleano, por defecto `false` | Si es `true`, el escrito no se genera en ninguna página, lista ni RSS. |
| cuerpo | Markdown | Un salto de línea simple se respeta como salto de verso (`remark-breaks`); una línea en blanco separa estrofas o párrafos. |

- El slug sale del título al crearlo (por ejemplo, «La casa de mi abuela» → `la-casa-de-mi-abuela`) y no cambia aunque se edite el título después.
- El esquema se valida con Zod en las content collections de Astro: un archivo inválido hace fallar el build, y Cloudflare mantiene publicada la versión anterior.

### Página «Sobre mí» (`src/content/paginas/sobre-mi.md`)
Un solo archivo con `titulo` y cuerpo. En el CMS es una colección de tipo *file*.

### Ajustes del sitio (`src/data/sitio.json`)
`nombre` («Códice»), `descripcion` y `autor`. Se editan desde el CMS y se usan en el encabezado, los metadatos y el RSS.

## Páginas

| Ruta | Contenido |
|---|---|
| `/` | Escrito más reciente destacado (tipo, título, primeras 4 líneas del cuerpo, «seguir leyendo →») y debajo la lista de los anteriores (título y fecha corta). |
| `/poemas`, `/pensamientos`, `/prosa`, `/fragmentos` | Lista del tipo correspondiente, del más nuevo al más viejo. |
| `/escritos/<slug>` | Escrito completo: tipo, título, fecha larga en español, cuerpo y etiquetas. Enlaces al anterior y al siguiente en orden cronológico. |
| `/etiquetas` y `/etiquetas/<etiqueta>` | Índice de etiquetas y escritos de cada una. |
| `/archivo` | Todos los escritos agrupados por año. |
| `/sobre-mi` | Contenido de la página «Sobre mí». |
| `/rss.xml` | Feed con los escritos publicados. |
| `/admin` | Sveltia CMS. No se indexa (`noindex`) y no aparece en el menú. |
| `/404` | Página de no encontrado con el mismo estilo. |

- **Menú**: Poemas · Pensamientos · Prosa · Fragmentos · Archivo · Sobre mí.
- **Extracto de la portada**: las primeras 4 líneas no vacías del cuerpo Markdown, sin sintaxis Markdown. Es una función pura y tiene test.
- **Fechas**: formateadas con `Intl.DateTimeFormat('es')`.

## Diseño visual

- **Paleta clara**: fondo `#f5efe3`, tinta `#2a2522`, texto secundario `#665747`, acento `#7d6240`, filetes `#ddd0bd`.
- **Paleta noche** (`prefers-color-scheme: dark`): fondo sepia oscuro (≈ `#1f1a15`), tinta crema (≈ `#ece3d3`), con secundario y acento ajustados para cumplir WCAG AA.
- **Tipografía**: autoalojada con `@fontsource` (sin Google Fonts, para no compartir datos de los lectores).
- **Lectura**: columna de unos 34 rem como máximo. Los poemas van alineados a la izquierda dentro de un bloque centrado, para que los versos conserven su forma.
- Todo el texto cumple contraste AA y el HTML lleva `lang="es"`.

## Editor (Sveltia CMS)

- `backend`: `github`, `repo: <usuario>/<repo>`, `branch: main`, `base_url: <url del Worker>`.
- Colecciones: `escritos` (carpeta), `paginas` (archivo `sobre-mi`) y `ajustes` (archivo `sitio.json`).
- Widgets: `string` para el título, `datetime` para la fecha, `select` para el tipo, `list` para las etiquetas, `boolean` para el borrador y `markdown` para el cuerpo.
- `media_folder: public/imagenes` (lo pide la configuración, aunque las imágenes no son un objetivo de esta versión).

## Errores y casos límite

- **Build fallido** (frontmatter inválido): Cloudflare no publica y el sitio sigue mostrando la última versión buena. El CMS valida los campos para que esto sea poco probable.
- **Sin escritos publicados**: la portada muestra un mensaje amable en lugar de fallar.
- **Un solo escrito**: no aparece la lista de anteriores ni los enlaces de navegación vacíos.
- **Etiquetas con tildes o espacios**: se normalizan para la URL y se muestran tal como se escribieron.

## Pruebas

- Tests unitarios (Vitest) para el extracto, la normalización de etiquetas y el filtrado de borradores y orden.
- `astro check` y `astro build` sin errores.
- Prueba de humo local en el navegador: portada, escrito, tipo, etiqueta, archivo, RSS y modo noche.
- Prueba del CMS en local con «Trabajar con repositorio local» de Sveltia (Chrome o Edge).

## Despliegue (pasos del autor, con guía)

1. Crear un repo privado en GitHub y subir el proyecto.
2. En Cloudflare Pages, conectar el repo. Preset: Astro, build `npm run build`, salida `dist`.
3. Desplegar el Worker `sveltia-cms-auth` (botón «Deploy to Cloudflare»).
4. Crear una GitHub OAuth App con callback `<worker>/callback` y cargar el ID y el secreto en el Worker.
5. Poner la URL del Worker y el repo en `public/admin/config.yml`, hacer push y probar `/admin`.

## Fuera de alcance (por ahora)

Comentarios, newsletter, analíticas, buscador, imágenes en los escritos y dominio propio. Se pueden añadir después sin rehacer nada.
