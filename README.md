# TOWER Browser

A separate Chromium browser for the TOWER desktop. It does not use Tor and does not modify the old BROWSER project.

## Install the Linux desktop

In the TOWER Codespaces terminal:

```bash
git pull
chmod +x install-desktop.sh start-desktop.sh open-browser.sh
./install-desktop.sh
./start-desktop.sh
```

Open forwarded port **6080** from the Codespaces Ports tab to access the XFCE desktop through noVNC. Then run:

```bash
./open-browser.sh
```

The browser uses a persistent profile at `~/.tower-browser-profile`. Put unpacked Chrome extensions (each with a root-level `manifest.json`) in `extensions/`.

The desktop setup creates a PulseAudio sink named `TowerAudio` and runs the audio capture WebSocket server on port 6081. Chromium sends audio to that sink. The noVNC page now has an **Enable sound** button in its bottom-left corner. Click it once to enable audio; click **Mute sound** to stop playback. If Codespaces asks, forward port **6081** as well. You do not need to open a separate audio page.

## Requirements

GitHub Codespaces with sudo access and enough disk space for XFCE, Chromium, and Playwright.
