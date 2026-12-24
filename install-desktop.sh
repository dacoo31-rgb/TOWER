#!/usr/bin/env bash
set -Eeuo pipefail
cd "$(dirname "$0")"

if ! command -v sudo >/dev/null 2>&1; then
  echo "sudo is required to install the Linux desktop packages." >&2
  exit 1
fi

sudo apt-get update
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y \
  xvfb xfce4 xfce4-terminal dbus-x11 x11vnc novnc websockify \
  pulseaudio pulseaudio-utils wmctrl xterm fonts-liberation

npm install
npx playwright install-deps chromium
mkdir -p logs extensions
chmod +x start-desktop.sh open-browser.sh install-desktop.sh
echo
echo "TOWER desktop dependencies installed."
echo "Next run: ./start-desktop.sh"
