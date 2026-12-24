#!/usr/bin/env bash
set -Eeuo pipefail
cd "$(dirname "$0")"
export DISPLAY="${DISPLAY:-:1}"
mkdir -p logs

find_window() {
  command -v wmctrl >/dev/null 2>&1 || return 1
  wmctrl -lx 2>/dev/null | awk 'tolower($0) ~ /(chromium|chrome)/ {print $1; exit}'
}
focus_window() {
  local id
  id="$(find_window || true)"
  [[ -n "$id" ]] || return 1
  wmctrl -ia "$id" >/dev/null 2>&1
}

if focus_window; then exit 0; fi

if [[ ! -d node_modules/playwright ]]; then
  echo "TOWER Browser is not installed yet. Run ./install.sh first."
  exit 1
fi

nohup npm start >> logs/browser.log 2>&1 < /dev/null &
for _ in {1..30}; do
  sleep 1
  if focus_window; then exit 0; fi
  if ! pgrep -f '[n]ode chromium.js' >/dev/null 2>&1; then break; fi
done

echo "Chromium did not open. Recent log:" >&2
tail -60 logs/browser.log >&2 || true
exit 1
