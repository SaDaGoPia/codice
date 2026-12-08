# Cómo publicar Códice

Una sola vez, unos 20–25 minutos. Al final tendrás:

| Repositorio | Visibilidad | Contiene | Para qué |
|---|---|---|---|
| `codice` | **Público** | Código + 2 textos de ejemplo | Tu portafolio |
| `codice-escritos` | **Privado** | Código + tus escritos y borradores | Lo que publica Cloudflare y edita `/admin` |

Y en tu computadora, dos carpetas: `Códice` (pública) y `Códice-escritos` (privada).

**La regla de oro:** el código se mejora en `Códice` y luego se trae a la privada con `bash scripts/sincronizar.sh`. Los escritos viven **solo** en la privada. La privada no puede subir nada al repo público, porque tiene un candado.

Necesitas tu cuenta de GitHub y una cuenta gratis de Cloudflare (https://dash.cloudflare.com/sign-up). Ejecuta los comandos en **Git Bash** (o en la terminal de VS Code con Git Bash).

---

## Paso 1: Subir el repo público

1. En https://github.com/new crea **`codice`** como **Public**. No agregues README, licencia ni `.gitignore`, porque ya vienen en el proyecto.
2. Desde la carpeta `Códice`:

   ```bash
   git remote add origin https://github.com/TU-USUARIO/codice.git
   git push -u origin main
   ```

## Paso 2: Crear tu copia privada

1. En https://github.com/new crea **`codice-escritos`** como **Private**, también vacío.
2. Desde la carpeta `Códice`:

   ```bash
   bash scripts/crear-repo-privado.sh https://github.com/TU-USUARIO/codice-escritos.git
   ```

   Esto crea la carpeta `../Códice-escritos` conectada a tu repo privado, con el candado puesto y la protección de tus archivos personales al sincronizar. Después la sube.

> A partir de aquí, **todos los pasos se refieren a `codice-escritos`** (el privado).

## Paso 3: Publicar el sitio en Cloudflare Pages

1. En https://dash.cloudflare.com ve a **Workers & Pages → Create → Pages → Connect to Git** (o **Import an existing Git repository**).
2. Autoriza a Cloudflare y elige **`codice-escritos`**.
3. Configuración:
   - **Project name:** `codice`. Esto define tu dirección: `codice.pages.dev`. Si el nombre está tomado, anota cuál quedó.
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variables:**
     - `NODE_VERSION` = `22`
     - `SITE_URL` = `https://<nombre>.pages.dev`
4. **Save and Deploy**. En 1–2 minutos tu sitio está en línea. 🎉

## Paso 4: Crear el Worker de inicio de sesión

1. Abre https://github.com/sveltia/sveltia-cms-auth y pulsa **Deploy to Cloudflare** (en su README).
2. Sigue el asistente y anota la URL del Worker, por ejemplo `https://sveltia-cms-auth.TU-SUBDOMINIO.workers.dev`.

## Paso 5: Registrar la app de login en GitHub

1. Entra a https://github.com/settings/applications/new.
2. Completa:
   - **Application name:** `Códice editor`
   - **Homepage URL:** `https://<nombre>.pages.dev`
   - **Authorization callback URL:** `https://sveltia-cms-auth.TU-SUBDOMINIO.workers.dev/callback`
3. **Register application**. Copia el **Client ID**; después pulsa **Generate a new client secret** y copia el secreto, que solo se muestra una vez.

## Paso 6: Darle las claves al Worker

En Cloudflare: **Workers & Pages → sveltia-cms-auth → Settings → Variables and Secrets**. Agrega:

| Nombre | Valor |
|---|---|
| `GITHUB_CLIENT_ID` | el Client ID |
| `GITHUB_CLIENT_SECRET` | el secreto (marca **Encrypt**) |
| `ALLOWED_DOMAINS` | `<nombre>.pages.dev` |

## Paso 7: Conectar el editor con tu repo privado

En la carpeta **`Códice-escritos`**, edita `public/admin/config.yml` y cambia las tres líneas marcadas con `# CAMBIAR`:

```yaml
repo: TU-USUARIO/codice-escritos
base_url: https://sveltia-cms-auth.TU-SUBDOMINIO.workers.dev
site_url: https://<nombre>.pages.dev
```

Guarda y sube:

```bash
git commit -am "Configura el editor"
git push
```

> Este archivo queda protegido: cuando sincronices mejoras desde el repo público, se conserva tu versión.

## Paso 8: ¡A escribir!

1. Abre `https://<nombre>.pages.dev/admin/` y pulsa **Sign In with GitHub**. En el celular, guárdalo en la pantalla de inicio.
2. **Ajustes → Ajustes del sitio**: pon tu nombre en "Autor".
3. **Páginas → Sobre mí**: escribe tu presentación.
4. Borra los dos escritos de ejemplo cuando quieras. Solo se borran de tu copia privada; en el repo público se quedan como demostración.

---

## Para que luzca en tu portafolio

En la página de `codice` en GitHub:

1. Pulsa el engranaje junto a **About**:
   - **Description:** `Sitio para publicar poemas y escritos propios con editor en el navegador. Astro + Cloudflare Pages + Sveltia CMS.`
   - **Website:** `https://<nombre>.pages.dev`
   - **Topics:** `astro`, `cloudflare-pages`, `cloudflare-workers`, `sveltia-cms`, `static-site`, `poetry`, `typescript`
2. En tu perfil de GitHub: **Customize your pins** → elige `codice`.
3. Si tu dirección no quedó `codice.pages.dev`, cambia el enlace «Ver el sitio en vivo» en `README.md` (repo público).

---

## Día a día

| Quiero… | Dónde | Cómo |
|---|---|---|
| Escribir o editar un texto | Navegador | `https://<nombre>.pages.dev/admin/` |
| Mejorar el código o el diseño | Carpeta `Códice` | Cambias, `git commit`, `git push` |
| Llevar esa mejora a mi sitio | Carpeta `Códice-escritos` | `bash scripts/sincronizar.sh` |

`sincronizar.sh` trae lo que escribiste en el editor, trae las mejoras del público, corre los tests, compila y, si todo pasa, publica. Si algo falla, se detiene sin publicar nada.

## Si algo falla

- **El build falla en Cloudflare:** abre el detalle del deploy y busca la primera línea con `error`. Lo más común es que falte `NODE_VERSION`. Mientras tanto, el sitio sigue mostrando la última versión buena.
- **Error al iniciar sesión en `/admin`:** revisa que la callback URL termine en `/callback`, que `ALLOWED_DOMAINS` coincida con tu dominio (sin `https://`) y que `base_url` sea la URL del Worker.
- **El editor no encuentra el repo:** revisa `repo:` en `config.yml` (`usuario/codice-escritos`).
- **`sincronizar.sh` muestra un conflicto:** ocurre si cambiaste en la copia privada un archivo de código que también cambió en el público. Resuélvelo, haz `git commit` y vuelve a correr el script. Para evitarlo, haz los cambios de código siempre en `Códice`.
- **Error `NO-SUBIR-AL-REPO-PUBLICO`:** es el candado funcionando. Intentaste subir desde la copia privada al repo público; usa `git push` a secas, que va a tu repo privado.
