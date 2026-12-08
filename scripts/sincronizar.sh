#!/usr/bin/env bash
# Trae las mejoras de código del repo público a tu copia privada y las publica.
# Uso, desde la carpeta de tu copia privada:
#   bash scripts/sincronizar.sh
set -euo pipefail

if ! git remote get-url upstream >/dev/null 2>&1; then
  echo "Esta carpeta no tiene remoto 'upstream'. Ejecuta esto en tu copia privada, no en el repo público." >&2
  exit 1
fi
if [ -n "$(git status --porcelain)" ]; then
  echo "Hay cambios sin guardar. Haz commit o descártalos antes de sincronizar." >&2
  exit 1
fi

echo "→ Trayendo lo que escribiste desde el editor…"
git pull --no-rebase --no-edit origin main
echo "→ Trayendo mejoras del repo público…"
git pull --no-rebase --no-edit upstream main
echo "→ Comprobando que todo funcione…"
npm install --no-audit --no-fund
npm test
npm run build
echo "→ Publicando…"
git push origin main
echo "Listo. Cloudflare publicará la nueva versión en un minuto."
