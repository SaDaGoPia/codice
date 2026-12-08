#!/usr/bin/env bash
# Crea tu copia privada de Códice (el código + tus escritos) a partir del repo público.
#
# Uso, desde la carpeta del repo público:
#   bash scripts/crear-repo-privado.sh https://github.com/TU-USUARIO/codice-escritos.git
#
# Deja una carpeta hermana "<nombre>-escritos" con dos remotos:
#   origin   → tu repo privado (aquí viven tus escritos; Cloudflare publica desde aquí)
#   upstream → el repo público (solo para traer mejoras de código; push bloqueado)
set -euo pipefail

URL_PRIVADO="${1:?Uso: bash scripts/crear-repo-privado.sh <url-del-repo-privado> [carpeta]}"
URL_PUBLICO="$(git remote get-url origin 2>/dev/null)" || {
  echo "Este repo todavía no tiene remoto 'origin'. Sube primero el repo público (DESPLIEGUE.md, paso 1)." >&2
  exit 1
}
CARPETA="${2:-../$(basename "$(pwd)")-escritos}"

if [ -e "$CARPETA" ]; then
  echo "Ya existe $CARPETA. Bórrala o indica otra carpeta como segundo argumento." >&2
  exit 1
fi

git clone "$URL_PUBLICO" "$CARPETA"
cd "$CARPETA"

git remote rename origin upstream
# Candado: desde la copia privada nunca se puede subir nada al repo público.
git remote set-url --push upstream "NO-SUBIR-AL-REPO-PUBLICO"
git remote add origin "$URL_PRIVADO"

# Archivos personales: si la plantilla y tu copia cambian el mismo archivo, gana tu versión.
git config merge.ours.driver true
cat > .git/info/attributes <<'ATRIBUTOS'
public/admin/config.yml merge=ours
src/data/sitio.json merge=ours
src/content/paginas/sobre-mi.md merge=ours
src/content/escritos/** merge=ours
ATRIBUTOS

git push -u origin main

echo
echo "Listo: tu copia privada está en $(pwd)"
echo "Siguiente paso: DESPLIEGUE.md, paso 3."
