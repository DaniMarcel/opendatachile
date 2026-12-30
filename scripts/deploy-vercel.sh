#!/usr/bin/env bash
set -euo pipefail

# Despliega los 4 repositorios del ecosistema OpenDataChile en Vercel.
# Requiere: export VERCEL_TOKEN="<tu_token>"
# Opcional: export WORKSPACE_ROOT="/ruta/padre/donde/estan/los/repos"

if [[ -z "${VERCEL_TOKEN:-}" ]]; then
  echo "Error: define VERCEL_TOKEN antes de ejecutar este script."
  echo "Ejemplo: VERCEL_TOKEN=xxxx ./scripts/deploy-vercel.sh"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_ROOT="${WORKSPACE_ROOT:-$(cd "${SCRIPT_DIR}/../.." && pwd)}"

REPOS=(
  "opendatachile"
  "indicadorchile"
  "bencinahoy-chile"
  "alertachile"
)

for repo in "${REPOS[@]}"; do
  REPO_DIR="${WORKSPACE_ROOT}/${repo}"
  if [[ ! -d "${REPO_DIR}" ]]; then
    echo "⚠ Omitiendo ${repo}: no existe el directorio ${REPO_DIR}"
    continue
  fi

  echo "============================================================"
  echo "Desplegando ${repo} desde ${REPO_DIR}..."
  echo "============================================================"
  (
    cd "${REPO_DIR}"
    npx --yes vercel --prod --yes --token "${VERCEL_TOKEN}"
  )
done

echo "✓ Despliegue completado."
