#!/usr/bin/env bash
# Controle dos servidores locais do projeto (nativos do Astro, em segundo plano).
# Uso: scripts/devctl.sh <dev|preview> <up|down|status|logs>
#   dev     porta 5177, loopback, hot reload (astro dev)
#   preview porta 4177, loopback, serve o dist/ (astro preview)
#
# Regra de segurança: nenhum sinal é enviado a um processo sem prova de identidade.
# O PID vem do arquivo de controle do Astro e só é aceito se, ao mesmo tempo:
#   1. o processo existe;
#   2. o diretório de trabalho é o do projeto e o comando contém "astro";
#   3. ele é o dono (PID de escuta) da porta do servidor.
# Antes de cada sinal a prova é refeita (o stop nativo do Astro não é usado, pois
# ele relê o PID por conta própria), e o instante de início do processo precisa ser o mesmo da prova
# inicial (descarta reaproveitamento de PID). Se não for possível comprovar, o
# script falha sem encerrar nada.
#
# Estados: running | stale (PID inexistente) | foreign (PID de outro programa) |
#          unproven (cwd e comando parecem do projeto, mas sem posse da porta ou
#          sem como verificá-la) | busy (porta de terceiro) | stopped.
#
# Pontos de injeção para testes (nunca usados na operação normal; com qualquer um
# deles, 'up' fica desativado). Exigem DEVCTL_STATE_DIR junto com a porta do tipo
# (DEVCTL_DEV_PORT ou DEVCTL_PREVIEW_PORT); as portas 5177 e 4177 e o diretório
# .astro do projeto são recusados, para nunca tocar no servidor real.
set -u

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
WITH_NODE="$ROOT/scripts/with-node.sh"
HOST=127.0.0.1
STATE_DIR="${DEVCTL_STATE_DIR:-.astro}"
INJECTED=0
if [ -n "${DEVCTL_STATE_DIR:-}${DEVCTL_DEV_PORT:-}${DEVCTL_PREVIEW_PORT:-}" ]; then INJECTED=1; fi

KIND="${1:-}"
ACTION="${2:-}"
case "$KIND" in
  dev) PORT="${DEVCTL_DEV_PORT:-5177}" ;;
  preview) PORT="${DEVCTL_PREVIEW_PORT:-4177}" ;;
  *) echo "uso: $0 <dev|preview> <up|down|status|logs>" >&2; exit 64 ;;
esac
case "$PORT" in '' | *[!0-9]*) echo "porta inválida: $PORT" >&2; exit 64 ;; esac
if [ "$INJECTED" = 1 ]; then
  injected_port="${DEVCTL_DEV_PORT:-}"
  [ "$KIND" = preview ] && injected_port="${DEVCTL_PREVIEW_PORT:-}"
  if [ -z "${DEVCTL_STATE_DIR:-}" ] || [ -z "$injected_port" ]; then
    echo "ERRO: modo de teste exige DEVCTL_STATE_DIR e a porta de '$KIND' definidos juntos." >&2
    exit 64
  fi
  case "$PORT" in 5177 | 4177) echo "ERRO: modo de teste recusa as portas reais (5177, 4177)." >&2; exit 64 ;; esac
  case "$STATE_DIR" in .astro | .astro/ | "$ROOT/.astro" | "$ROOT/.astro/") echo "ERRO: modo de teste recusa o diretório de estado real (.astro)." >&2; exit 64 ;; esac
fi
META="$STATE_DIR/$KIND.json"
LOG="$STATE_DIR/$KIND.log"
URL="http://$HOST:$PORT/"

pid_from_meta() {
  [ -f "$META" ] || return 1
  grep -o '"pid": *[0-9]*' "$META" | grep -o '[0-9]*$' | head -n 1
}

# PID que escuta na porta (vazio se livre ou invisível para este usuário).
listener_pid() {
  ss -H -ltnp "sport = :$PORT" 2> /dev/null | grep -o 'pid=[0-9]*' | head -n 1 | cut -d= -f2
}

port_in_use() {
  [ -n "$(ss -H -ltn "sport = :$PORT" 2> /dev/null)" ]
}

# Instante de início do processo (campo 22 de /proc/PID/stat), estável por PID.
start_time() {
  local stat
  stat="$(cat "/proc/$1/stat" 2> /dev/null)" || return 1
  printf '%s' "${stat##*) }" | awk '{print $20}'
}

describe_pid() {
  local pid="$1"
  if [ -r "/proc/$pid/cmdline" ]; then
    printf 'pid %s: %s' "$pid" "$(tr '\0' ' ' < "/proc/$pid/cmdline" | sed -e "s#$ROOT#.#g" -e 's#[^ ]*/bin/node#node#' | cut -c1-110)"
  else
    printf 'pid %s' "$pid"
  fi
}

# Verificações de identidade. Códigos: 0 ok, 1 inexistente, 2 outro programa,
# 3 não comprovado (sem posse da porta ou dono da porta invisível).
check_identity() {
  local pid="$1" cwd cmd lp
  case "$pid" in '' | *[!0-9]*) return 1 ;; esac
  if ! kill -0 "$pid" 2> /dev/null; then
    [ -d "/proc/$pid" ] && return 3 # existe, mas sem permissão (outro usuário)
    return 1
  fi
  cwd="$(readlink "/proc/$pid/cwd" 2> /dev/null)" || return 3
  [ "$cwd" = "$ROOT" ] || return 2
  cmd="$(tr '\0' ' ' < "/proc/$pid/cmdline" 2> /dev/null)" || return 3
  case "$cmd" in *astro*) ;; *) return 2 ;; esac
  lp="$(listener_pid)"
  if [ -z "$lp" ]; then return 3; fi
  [ "$lp" = "$pid" ] || return 3
  return 0
}

# Define STATE e OWN_PID.
compute_state() {
  local rc
  OWN_PID=""
  STATE=stopped
  if [ -f "$META" ]; then
    OWN_PID="$(pid_from_meta)"
    check_identity "$OWN_PID"
    rc=$?
    case $rc in
      0) STATE=running ;;
      1) STATE=stale ;;
      2) STATE=foreign ;;
      *) STATE=unproven ;;
    esac
    return
  fi
  if port_in_use; then STATE=busy; fi
}

owner_text() {
  local o
  o="$(listener_pid)"
  if [ -n "$o" ]; then describe_pid "$o"; else printf 'dono não identificável'; fi
}

# Espera até $2 décimos de segundo o PID $1 terminar.
wait_gone() {
  local n=0
  while kill -0 "$1" 2> /dev/null && [ "$n" -lt "$2" ]; do
    sleep 0.1
    n=$((n + 1))
  done
}

# Envia um sinal só depois de refazer a prova. $1 sinal, $2 pid, $3 instante de início da prova.
safe_signal() {
  local sig="$1" pid="$2" expected="$3" cwd cmd lp now
  now="$(start_time "$pid")" || { echo "[$KIND] pid $pid sumiu antes do sinal $sig." >&2; return 1; }
  if [ "$now" != "$expected" ]; then
    echo "ERRO: o pid $pid mudou de processo (início $now, esperado $expected); sinal $sig cancelado." >&2
    return 1
  fi
  cwd="$(readlink "/proc/$pid/cwd" 2> /dev/null)"
  cmd="$(tr '\0' ' ' < "/proc/$pid/cmdline" 2> /dev/null)"
  if [ "$cwd" != "$ROOT" ]; then
    echo "ERRO: o pid $pid não tem o diretório do projeto; sinal $sig cancelado." >&2
    return 1
  fi
  case "$cmd" in *astro*) ;; *) echo "ERRO: o pid $pid não é um servidor astro; sinal $sig cancelado." >&2; return 1 ;; esac
  lp="$(listener_pid)"
  if [ "$lp" != "$pid" ]; then
    echo "ERRO: a porta $PORT não pertence ao pid $pid (dono: ${lp:-não identificável}); sinal $sig cancelado." >&2
    return 1
  fi
  kill "-$sig" "$pid" 2> /dev/null
}

cmd_status() {
  compute_state
  case "$STATE" in
    running)
      echo "[$KIND] em execução: $URL ($(describe_pid "$OWN_PID"))"
      return 0 ;;
    stale)
      echo "[$KIND] PID obsoleto no arquivo de controle ($META, pid ${OWN_PID:-?}); nenhum servidor do projeto. 'make up' ou 'make down' limpam."
      return 1 ;;
    foreign)
      echo "[$KIND] o PID do arquivo de controle (${OWN_PID:-?}) pertence a outro programa ($(describe_pid "$OWN_PID")). Nada será encerrado; 'make down' remove o arquivo de controle."
      return 1 ;;
    unproven)
      echo "[$KIND] o pid $OWN_PID parece do projeto, mas não comprova a posse da porta $PORT (dono: $(owner_text)). Identidade NÃO comprovada; nada será encerrado. Verifique manualmente: ss -ltnp 'sport = :$PORT'"
      return 1 ;;
    busy)
      echo "[$KIND] parado; a porta $PORT está ocupada por outro processo ($(owner_text)). Nada foi alterado."
      return 1 ;;
    *)
      echo "[$KIND] parado ($URL livre)."
      return 0 ;;
  esac
}

wait_ready() {
  for _ in $(seq 1 60); do
    if curl -s -o /dev/null --max-time 2 "$URL"; then return 0; fi
    sleep 0.5
  done
  return 1
}

cmd_up() {
  if [ "$INJECTED" = 1 ]; then
    echo "ERRO: 'up' fica desativado quando DEVCTL_STATE_DIR ou portas de teste estão definidos." >&2
    return 64
  fi
  compute_state
  case "$STATE" in
    running)
      echo "[$KIND] já em execução: $URL ($(describe_pid "$OWN_PID")). Nada a fazer."
      return 0 ;;
    stale)
      echo "[$KIND] removendo arquivo de controle obsoleto ($META, pid ${OWN_PID:-?}); nenhum processo encerrado."
      rm -f "$META" ;;
    foreign)
      echo "[$KIND] o PID do arquivo de controle (${OWN_PID:-?}) é de outro programa; removendo só o arquivo de controle. Nada foi encerrado."
      rm -f "$META" ;;
    unproven)
      echo "ERRO: o pid $OWN_PID (${META}) parece do projeto, mas não comprova a posse da porta $PORT (dono: $(owner_text)). Identidade não comprovada: nada foi iniciado nem encerrado." >&2
      return 2 ;;
    busy)
      echo "ERRO: a porta $PORT já está em uso por outro processo ($(owner_text)). O Makefile não o encerra." >&2
      echo "Diagnóstico: ss -ltnp 'sport = :$PORT'" >&2
      return 2 ;;
  esac
  if port_in_use; then
    echo "ERRO: a porta $PORT já está em uso por outro processo ($(owner_text)). O Makefile não o encerra." >&2
    echo "Diagnóstico: ss -ltnp 'sport = :$PORT'" >&2
    return 2
  fi
  if [ "$KIND" = preview ] && [ ! -f dist/index.html ]; then
    echo "ERRO: dist/ ausente. Rode 'make build' antes do preview." >&2
    return 1
  fi
  mkdir -p "$STATE_DIR"
  "$WITH_NODE" npx astro "$KIND" --background --port "$PORT" --host "$HOST" > "$LOG.start" 2>&1
  local rc=$?
  if [ $rc -ne 0 ]; then
    echo "ERRO: falha ao iniciar o servidor ($KIND, código $rc):" >&2
    tail -n 15 "$LOG.start" >&2
    rm -f "$LOG.start"
    return 1
  fi
  rm -f "$LOG.start"
  if ! wait_ready; then
    echo "ERRO: o servidor não respondeu em $URL. Últimas linhas do log:" >&2
    tail -n 15 "$LOG" 2> /dev/null >&2
    return 1
  fi
  compute_state
  if [ "$STATE" != running ]; then
    echo "ERRO: o servidor iniciado não comprova a posse da porta $PORT (estado: $STATE, dono: $(owner_text))." >&2
    return 1
  fi
  echo "[$KIND] iniciado: $URL ($(describe_pid "$OWN_PID")). Log: $LOG"
}

cmd_down() {
  compute_state
  case "$STATE" in
    stopped)
      echo "[$KIND] já parado."
      return 0 ;;
    stale)
      echo "[$KIND] PID obsoleto (${OWN_PID:-?}) removido do arquivo de controle; nenhum processo encerrado."
      rm -f "$META"
      return 0 ;;
    foreign)
      echo "[$KIND] o PID ${OWN_PID:-?} do arquivo de controle pertence a outro programa ($(describe_pid "$OWN_PID")); arquivo de controle removido, nenhum processo encerrado."
      rm -f "$META"
      return 0 ;;
    unproven)
      echo "ERRO: identidade do pid $OWN_PID NÃO comprovada (cwd e comando parecem do projeto, mas a porta $PORT é de: $(owner_text)). Nada foi encerrado. Se for mesmo o servidor do projeto, encerre-o manualmente após conferir: ss -ltnp 'sport = :$PORT'" >&2
      return 2 ;;
    busy)
      echo "[$KIND] não há servidor do projeto; a porta $PORT é de outro processo ($(owner_text)). Nada foi encerrado."
      return 0 ;;
  esac
  local pid="$OWN_PID" started
  started="$(start_time "$pid")" || { echo "ERRO: não foi possível ler o início do pid $pid." >&2; return 2; }
  # Só sinais verificados (sem o stop nativo): a prova é refeita antes de cada um.
  safe_signal TERM "$pid" "$started" || return 2
  wait_gone "$pid" 100
  if kill -0 "$pid" 2> /dev/null; then
    echo "[$KIND] o pid $pid segue ativo; enviando SIGKILL com a identidade reverificada."
    safe_signal KILL "$pid" "$started" || return 2
    wait_gone "$pid" 20
  fi
  if kill -0 "$pid" 2> /dev/null; then
    echo "ERRO: o pid $pid continua ativo." >&2
    return 1
  fi
  rm -f "$META"
  echo "[$KIND] encerrado (pid $pid); porta $PORT livre."
}

cmd_logs() {
  if [ ! -f "$LOG" ]; then
    echo "[$KIND] sem log em $LOG."
    return 0
  fi
  if [ "${FOLLOW:-0}" = 1 ]; then
    exec tail -n "${LINES_N:-50}" -f "$LOG"
  fi
  tail -n "${LINES_N:-50}" "$LOG"
}

case "$ACTION" in
  up) cmd_up ;;
  down) cmd_down ;;
  status) cmd_status ;;
  logs) cmd_logs ;;
  *) echo "uso: $0 <dev|preview> <up|down|status|logs>" >&2; exit 64 ;;
esac
