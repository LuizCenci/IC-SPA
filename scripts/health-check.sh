#!/usr/bin/env bash
# Verifica a disponibilidade da aplicação publicada.
# Uso: health-check.sh <url>
# Env opcionais: HEALTH_ATTEMPTS (padrão 3), HEALTH_SLEEP (padrão 10 s)
set -euo pipefail

URL="${1:-}"
if [ -z "$URL" ]; then
  echo "Uso: $0 <url>" >&2
  exit 2
fi

ATTEMPTS="${HEALTH_ATTEMPTS:-3}"
SLEEP="${HEALTH_SLEEP:-10}"
if ! [[ "$ATTEMPTS" =~ ^[1-9][0-9]*$ ]]; then
  ATTEMPTS=3
fi
EXPECTED="RotaCerta"

BODY="$(mktemp)"
trap 'rm -f "$BODY"' EXIT

# Resolve o src de um asset contra a URL da página.
resolve_url() {
  local src="$1" base="$2" origin dir
  origin="$(printf '%s' "$base" | sed -E 's#^([a-zA-Z][a-zA-Z0-9+.-]*://[^/?#]+).*#\1#')"
  case "$src" in
    http://* | https://*) printf '%s' "$src" ;;
    //*) printf '%s' "${base%%://*}:$src" ;;
    /*) printf '%s%s' "$origin" "$src" ;;
    *)
      dir="${base%%[?#]*}"
      case "${dir#*://}" in
        */*) dir="${dir%/*}" ;;
      esac
      src="${src#./}"
      printf '%s/%s' "$dir" "$src"
      ;;
  esac
}

REASON=""
LAST_CODE="-"
LAST_TIME="-"
LAST_CONTENT="não"
LAST_ASSET="não"
ATTEMPT=0

check_once() {
  local out rc=0 code time asset_src asset_url asset_code
  LAST_CODE="-"
  LAST_TIME="-"
  LAST_CONTENT="não"
  LAST_ASSET="não"

  out="$(curl -sS -o "$BODY" -w '%{http_code} %{time_total}' --max-time 15 --proto '=http,https' -- "$URL" 2>/dev/null)" || rc=$?
  if [ "$rc" -ne 0 ]; then
    if [ "$rc" -eq 28 ]; then
      REASON="timeout"
    else
      REASON="falha de conexão (curl $rc)"
    fi
    return 1
  fi
  code="${out%% *}"
  time="${out#* }"
  LAST_CODE="$code"
  LAST_TIME="${time}s"
  if [ "$code" != "200" ]; then
    REASON="HTTP $code"
    return 1
  fi
  if ! grep -q "$EXPECTED" "$BODY"; then
    REASON="conteúdo esperado ausente"
    return 1
  fi
  LAST_CONTENT="sim"

  asset_src="$(grep -oE 'src="[^"]*assets/[^"]*\.js"' "$BODY" | head -n 1 | sed -E 's/^src="//; s/"$//' || true)"
  if [ -z "$asset_src" ]; then
    REASON="asset quebrado (nenhum asset JS referenciado)"
    return 1
  fi
  asset_url="$(resolve_url "$asset_src" "$URL")"
  rc=0
  asset_code="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 --proto '=http,https' -- "$asset_url" 2>/dev/null)" || rc=$?
  if [ "$rc" -ne 0 ]; then
    if [ "$rc" -eq 28 ]; then
      REASON="asset quebrado (timeout em $asset_url)"
    else
      REASON="asset quebrado (falha de conexão em $asset_url)"
    fi
    return 1
  fi
  if [ "$asset_code" != "200" ]; then
    REASON="asset quebrado (HTTP $asset_code em $asset_url)"
    return 1
  fi
  LAST_ASSET="sim"
  return 0
}

write_summary() {
  local status="$1"
  [ -n "${GITHUB_STEP_SUMMARY:-}" ] || return 0
  {
    echo "## Health check: $status"
    echo
    echo "| URL | Status HTTP | Tempo de resposta | Conteúdo encontrado | Asset JS OK | Tentativa |"
    echo "| --- | --- | --- | --- | --- | --- |"
    echo "| $URL | $LAST_CODE | $LAST_TIME | $LAST_CONTENT | $LAST_ASSET | $ATTEMPT/$ATTEMPTS |"
    if [ "$status" != "DISPONÍVEL" ]; then
      echo
      echo "Motivo: $REASON"
    fi
  } >> "$GITHUB_STEP_SUMMARY"
}

while [ "$ATTEMPT" -lt "$ATTEMPTS" ]; do
  ATTEMPT=$((ATTEMPT + 1))
  if check_once; then
    echo "✅ DISPONÍVEL: $URL (tentativa $ATTEMPT/$ATTEMPTS, HTTP $LAST_CODE, $LAST_TIME)"
    write_summary "DISPONÍVEL"
    exit 0
  fi
  echo "❌ tentativa $ATTEMPT/$ATTEMPTS falhou: $REASON"
  if [ "$ATTEMPT" -lt "$ATTEMPTS" ]; then
    sleep "$SLEEP"
  fi
done

echo "❌ INDISPONÍVEL: $URL ($REASON)"
write_summary "INDISPONÍVEL"
exit 1
