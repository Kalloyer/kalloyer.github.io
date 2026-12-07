#!/usr/bin/env bash
# Executa um comando com o Node da .nvmrc, sem alterar o Node padrão da shell
# nem qualquer configuração global. Uso: scripts/with-node.sh <comando> [args...]
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [ ! -s "$NVM_DIR/nvm.sh" ]; then
  echo "nvm não encontrado em $NVM_DIR (instale o nvm ou defina NVM_DIR)." >&2
  exit 127
fi
# shellcheck disable=SC1091
. "$NVM_DIR/nvm.sh" --no-use
VERSION="$(tr -d '[:space:]' < "$ROOT/.nvmrc")"
if ! nvm use --silent "$VERSION" > /dev/null 2>&1; then
  echo "Node $VERSION (.nvmrc) não está instalado no nvm. Instale com: nvm install $VERSION" >&2
  exit 127
fi
export ASTRO_TELEMETRY_DISABLED=1
cd "$ROOT" || exit 1
exec "$@"
