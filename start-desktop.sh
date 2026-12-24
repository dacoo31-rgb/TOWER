#!/usr/bin/env bash
set -Eeuo pipefail
cd "$(dirname "$0")"
export DISPLAY=:1
export PULSE_SINK=TowerAudio
mkdir -p logs

if ! pgrep -f 'Xvfb :1' >/dev/null 2>&1; then
  # Provide a 16:9 framebuffer with room for noVNC remote resizing.
  nohup Xvfb :1 -screen 0 1920x1080x24 -ac > logs/xvfb.log 2>&1 < /dev/null &
  for _ in {1..10}; do
    sleep 1
    [[ -S /tmp/.X11-unix/X1 ]] && break
  done
fi
if [[ ! -S /tmp/.X11-unix/X1 ]]; then
  echo "Xvfb did not create display :1. See logs/xvfb.log" >&2
  exit 1
fi

if ! pgrep -f '[s]tartxfce4' >/dev/null 2>&1; then
  nohup dbus-launch --exit-with-session startxfce4 > logs/xfce.log 2>&1 < /dev/null &
  sleep 5
fi

pulseaudio --start --exit-idle-time=-1 --log-target=file:logs/pulse.log || true
sleep 2
if ! pactl list short sinks | grep -q 'TowerAudio'; then
  pactl load-module module-null-sink sink_name=TowerAudio sink_properties=device.description=TowerAudio
fi
pactl set-default-sink TowerAudio
export PULSE_SINK=TowerAudio

if ! pgrep -x x11vnc >/dev/null 2>&1; then
  # -xrandr lets noVNC Remote Resizing change the virtual desktop dimensions.
  nohup x11vnc -display :1 -xrandr -localhost -forever -shared -nopw -rfbport 5901 > logs/vnc.log 2>&1 < /dev/null &
fi
if ! pgrep -f '[w]ebsockify.*6080' >/dev/null 2>&1; then
  nohup websockify --web=/usr/share/novnc 6080 127.0.0.1:5901 > logs/websockify.log 2>&1 < /dev/null &
fi
if ! pgrep -f '[n]ode audio-server.js' >/dev/null 2>&1; then
  nohup node audio-server.js > logs/audio.log 2>&1 < /dev/null &
fi

NOVNC_WEB_ROOT="/usr/share/novnc"
if [[ -d "$NOVNC_WEB_ROOT" ]]; then
  sudo install -m 0644 tower-audio.js "$NOVNC_WEB_ROOT/tower-audio.js"
  sudo python3 install-audio-button.py "$NOVNC_WEB_ROOT"
else
  echo "ERROR: noVNC web directory not found: $NOVNC_WEB_ROOT" >&2
  exit 1
fi

echo "TOWER desktop started."
echo "Open forwarded port 6080 and select Remote Resizing in noVNC settings to fill the tab."
echo "Audio sink: $(pactl get-default-sink 2>/dev/null || echo TowerAudio)"
echo "Then launch Chromium with: ./open-browser.sh"
