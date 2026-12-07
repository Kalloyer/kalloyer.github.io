#!/usr/bin/env bash
# Controle dos servidores locais do projeto (nativos do Astro, em segundo plano).
# Uso: scripts/devctl.sh <dev|preview> <up|down|status|logs>
#   dev     porta 5177, loopback, hot reload (astro dev)
#   preview porta 4177, loopback, serve o dist/ (astro preview)
# Só encerra um processo depois de confirmar que ele é deste projeto: o PID vem do
# arquivo de controle do Astro e precisa ter o diretório de trabalho do projeto, o
# comando "astro" e ser o dono da porta. Nunca encerra processos de terceiros.
set -u

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
WITH_NODE="$ROOT/scripts/with-node.sh"
HOST=127.0.0.1

KIND="${1:-}"
ACTION="${2:-}"
case "$KIND" in
  dev) PORT=5177 ;;
  preview) PORT=4177 ;;
  *) echo "uso: $0 <dev|preview> <up|down|status|logs>" >&2; exit 64 ;;
esac
META=".astro/$KIND.json"
LOG=".astro/$KIND.log"
URL="http://$HOST:$PORT/"

pid_from_meta() {
  [ -f "$META" ] || return 1
  grep -o '"pid": *[0-9]*' "$META" | grep -o '[0-9]*$' | head -n 1
}

# PID escutando na porta (vazio se livre ou se não for visível para este usuário).
listener_pid() {
  ss -H -ltnp "sport = :$PORT" 2> /dev/null | grep -o 'pid=[0-9]*' | head -n 1 | cut -d= -f2
}

port_in_use() {
  [ -n "$(ss -H -ltn "sport = :$PORT" 2> /dev/null)" ]
}

describe_pid() {
  local pid="$1"
  if [ -r "/proc/$pid/cmdline" ]; then
    printf 'pid %s: %s' "$pid" "$(tr '\0' ' ' < "/proc/$pid/cmdline" | sed -e "s#$ROOT#.#g" -e 's#[^ ]*/bin/node#node#' | cut -c1-110)"
  else
    printf 'pid %s' "$pid"
  fi
}

# 0 se o PID é um servidor deste projeto.
is_ours() {
  local pid="$1" cwd cmd
  [ -n "$pid" ] && kill -0 "$pid" 2> /dev/null || return 1
  cwd="$(readlink "/proc/$pid/cwd" 2> /dev/null)" || return 1
  [ "$cwd" = "$ROOT" ] || return 1
  cmd="$(tr '\0' ' ' < "/proc/$pid/cmdline" 2> /dev/null)"
  case "$cmd" in *astro*) return 0 ;; *) return 1 ;; esac
}

# Define STATE: running | stale | busy | stopped (e OWN_PID quando running/stale).
compute_state() {
  OWN_PID=""
  STATE=stopped
  if [ -f "$META" ]; then
    OWN_PID="$(pid_from_meta)"
    if is_ours "$OWN_PID"; then STATE=running; return; fi
    STATE=stale
    return
  fi
  if port_in_use; then STATE=busy; fi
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
    busy)
      local o; o="$(listener_pid)"
      echo "[$KIND] parado; a porta $PORT está ocupada por outro processo (${o:+$(describe_pid "$o")}${o:-não identificável}). Nada foi alterado."
      return 1 ;;
    *)
      echo "[$KIND] parado ($URL livre)."
      return 0 ;;
  esac
}

wait_ready() {
  local i
  for i in $(seq 1 60); do
    if curl -s -o /dev/null --max-time 2 "$URL"; then return 0; fi
    sleep 0.5
  done
  return 1
}

cmd_up() {
  compute_state
  case "$STATE" in
    running)
      echo "[$KIND] já em execução: $URL ($(describe_pid "$OWN_PID")). Nada a fazer."
      return 0 ;;
    stale)
      echo "[$KIND] removendo arquivo de controle obsoleto ($META, pid ${OWN_PID:-?})."
      rm -f "$META" ;;
    busy)
      local o; o="$(listener_pid)"
      echo "ERRO: a porta $PORT já está em uso por outro processo (${o:+$(describe_pid "$o")}${o:-não identificável}). O Makefile não o encerra." >&2
      echo "Diagnóstico: ss -ltnp 'sport = :$PORT'" >&2
      return 2 ;;
  esac
  if [ "$KIND" = preview ] && [ ! -f dist/index.html ]; then
    echo "ERRO: dist/ ausente. Rode 'make build' antes do preview." >&2
    return 1
  fi
  local sub="$KIND"
  "$WITH_NODE" npx astro "$sub" --background --port "$PORT" --host "$HOST" > "$LOG.start" 2>&1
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
  local lp; lp="$(listener_pid)"
  if [ "$STATE" != running ] || { [ -n "$lp" ] && [ "$lp" != "$OWN_PID" ]; }; then
    echo "ERRO: a porta $PORT não pertence ao servidor iniciado (dono: ${lp:-desconhecido})." >&2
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
      echo "[$KIND] PID obsoleto (${OWN_PID:-?}) removido; nenhum processo encerrado."
      rm -f "$META"
      return 0 ;;
    busy)
      local o; o="$(listener_pid)"
      echo "[$KIND] não há servidor do projeto; a porta $PORT é de outro processo (${o:+$(describe_pid "$o")}${o:-não identificável}). Nada foi encerrado."
      return 0 ;;
  esac
  local pid="$OWN_PID" i
  "$WITH_NODE" npx astro "$KIND" stop > /dev/null 2>&1
  for i in $(seq 1 20); do
    kill -0 "$pid" 2> /dev/null || break
    sleep 0.5
  done
  if kill -0 "$pid" 2> /dev/null && is_ours "$pid"; then
    echo "[$KIND] o stop nativo não bastou; enviando SIGTERM ao pid $pid (verificado como deste projeto)."
    kill -TERM "$pid" 2> /dev/null
    for i in $(seq 1 10); do
      kill -0 "$pid" 2> /dev/null || break
      sleep 0.5
    done
    if kill -0 "$pid" 2> /dev/null && is_ours "$pid"; then
      kill -KILL "$pid" 2> /dev/null
    fi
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
