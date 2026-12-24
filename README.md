# TOWER Browser

A separate Chromium browser for the TOWER desktop. It does not use Tor and does not modify the old BROWSER project.

## Quick start — start the desktop and ports

In the TOWER Codespaces terminal, run:

```bash
cd /workspaces/TOWER
git pull --ff-only
bash start-desktop.sh
bash open-browser.sh
```

Then open the **Ports** tab in Codespaces and make sure these ports are forwarded:

- **6080** — noVNC desktop (open this in your browser)
- **6081** — desktop audio WebSocket

Set both ports to **Public** if your Codespaces browser needs public forwarding. Do **not** forward port 5901; it is the local VNC connection used internally.

The desktop startup script starts the listeners for ports 6080 and 6081. The Ports tab controls Codespaces forwarding; the shell commands do not change port visibility. In noVNC, choose **Remote Resizing** to fit the tab, then click **Enable sound** in the bottom-left corner.

## Install the Linux desktop

For a new Codespace, run this once first:

```bash
cd /workspaces/TOWER
git pull --ff-only
chmod +x install-desktop.sh start-desktop.sh open-browser.sh
./install-desktop.sh
./start-desktop.sh
```

Open forwarded port **6080** from the Codespaces Ports tab to access the XFCE desktop through noVNC. Then run:

```bash
./open-browser.sh
```

The browser uses a persistent profile at `~/.tower-browser-profile`. Put unpacked Chrome extensions (each with a root-level `manifest.json`) in `extensions/`.

The desktop setup creates a PulseAudio sink named `TowerAudio` and runs the audio capture WebSocket server on port 6081. Chromium sends audio to that sink. The noVNC page has an **Enable sound** button in its bottom-left corner. Click it once to enable audio; click **Mute sound** to stop playback. You do not need to open a separate audio page.

## Requirements

GitHub Codespaces with sudo access and enough disk space for XFCE, Chromium, and Playwright.
