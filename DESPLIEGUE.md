# Cómo publicar Códice

Son unos 15–20 minutos, una sola vez. Al final tendrás:

- tu sitio en `https://<nombre>.pages.dev`
- tu editor en `https://<nombre>.pages.dev/admin/`

Necesitas tu cuenta de GitHub y una cuenta gratis de Cloudflare (https://dash.cloudflare.com/sign-up).

> Todo el proyecto ya está construido y probado en esta carpeta. Lo que falta son pasos que requieren tus cuentas.

---

## Paso 1: Subir el proyecto a un repo privado de GitHub

1. Entra a https://github.com/new.
2. **Repository name:** `codice`. Marca **Private**. **No** marques "Add a README" ni nada más.
3. Clic en **Create repository**.
4. En una terminal, dentro de la carpeta `Códice`, ejecuta (cambia `TU-USUARIO`):

   ```bash
   git checkout main
   git merge sitio-inicial
   git remote add origin https://github.com/TU-USUARIO/codice.git
   git push -u origin main
   ```

   La primera vez Git te pedirá iniciar sesión en GitHub (se abre una ventana del navegador).

## Paso 2: Publicar el sitio en Cloudflare Pages

1. En https://dash.cloudflare.com, ve a **Compute (Workers & Pages) → Create → Pages → Connect to Git**. Si no ves "Pages", busca la opción **Import an existing Git repository**.
2. Autoriza a Cloudflare a leer tu GitHub y elige el repo `codice`.
3. Configuración del build:
   - **Project name:** `codice`. Esto define tu dirección: `codice.pages.dev`. Si el nombre está tomado, Cloudflare te sugiere otro; anota cuál quedó.
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - En **Environment variables**, agrega `NODE_VERSION` = `22`.
4. **Save and Deploy**. En 1–2 minutos verás tu sitio en `https://<nombre>.pages.dev`. 🎉

## Paso 3: Crear el Worker de inicio de sesión

Este Worker solo hace de puente para que el editor pueda iniciar sesión con GitHub. No guarda nada.

1. Abre https://github.com/sveltia/sveltia-cms-auth y pulsa el botón **Deploy to Cloudflare** (está en el README).
2. Sigue el asistente con tu cuenta de Cloudflare.
3. Al terminar, anota la URL del Worker. Se parece a `https://sveltia-cms-auth.TU-SUBDOMINIO.workers.dev`.

## Paso 4: Registrar la app de login en GitHub

1. Entra a https://github.com/settings/applications/new (GitHub → Settings → Developer settings → OAuth Apps → New OAuth App).
2. Completa:
   - **Application name:** `Códice editor`
   - **Homepage URL:** `https://<nombre>.pages.dev`
   - **Authorization callback URL:** `https://sveltia-cms-auth.TU-SUBDOMINIO.workers.dev/callback` (la URL del Worker + `/callback`)
3. **Register application**.
4. Copia el **Client ID**. Luego pulsa **Generate a new client secret** y copia el secreto. Solo se muestra una vez.

## Paso 5: Darle las claves al Worker

1. En Cloudflare: **Workers & Pages → sveltia-cms-auth → Settings → Variables and Secrets**.
2. Agrega estas tres variables (marca **Encrypt** en el secreto):

   | Nombre | Valor |
   |---|---|
   | `GITHUB_CLIENT_ID` | el Client ID del paso 4 |
   | `GITHUB_CLIENT_SECRET` | el secreto del paso 4 |
   | `ALLOWED_DOMAINS` | `<nombre>.pages.dev` |

3. Guarda y vuelve a desplegar si Cloudflare te lo pide.

## Paso 6: Conectar el editor con tu repo

Edita dos archivos (puedes hacerlo directamente en GitHub con el ícono del lápiz):

1. `public/admin/config.yml`. Cambia las tres líneas marcadas con `# CAMBIAR`:
   ```yaml
   repo: TU-USUARIO/codice
   base_url: https://sveltia-cms-auth.TU-SUBDOMINIO.workers.dev
   site_url: https://<nombre>.pages.dev
   ```
2. `astro.config.mjs`. Si tu dirección no quedó `codice.pages.dev`, cambia `site:` a la tuya. Se usa en el feed RSS.

Guarda (commit). Cloudflare vuelve a publicar solo.

## Paso 7: ¡A escribir!

1. Abre `https://<nombre>.pages.dev/admin/`. Mejor desde el celular también: guárdalo en la pantalla de inicio.
2. **Sign In with GitHub** → autoriza.
3. **Escritos → Nuevo**, escribe y pulsa **Guardar/Publicar**.
4. En 30–60 segundos aparece en tu sitio.

Primeras cosas que te recomiendo hacer en el editor:

- **Ajustes → Ajustes del sitio**: pon tu nombre en "Autor"; aparece en el pie de página.
- **Páginas → Sobre mí**: escribe tu presentación.
- Borra los dos escritos de ejemplo ("Inventario" y "Sobre la prisa") cuando quieras.

---

## Si algo falla

- **El build falla en Cloudflare:** abre el detalle del deploy y busca la primera línea con `error`. Lo más común es `NODE_VERSION` faltante (paso 2.3). Mientras tanto, el sitio sigue mostrando la última versión buena.
- **"Error" al iniciar sesión en /admin:** revisa que la callback URL del paso 4 termine en `/callback`, que `ALLOWED_DOMAINS` coincida exactamente con tu dominio (sin `https://`) y que `base_url` en `config.yml` sea la URL del Worker.
- **El editor dice que no encuentra el repo:** revisa `repo:` en `config.yml` (`usuario/nombre`, sin `https://github.com/`).
