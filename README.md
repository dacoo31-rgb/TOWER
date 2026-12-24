# TOWER Browser

A separate Chromium browser for the TOWER desktop. It does not use Tor and does not modify the old BROWSER project.

## Install

Run in the TOWER repository terminal:

```bash
chmod +x install.sh open-browser.sh
./install.sh
```

## Launch

```bash
./open-browser.sh
```

The browser uses a separate persistent profile at `~/.tower-browser-profile`.
Put unpacked Chrome extensions in the `extensions/` folder. Each extension must have a `manifest.json` at its root.

Audio uses the existing `TowerAudio` sink when available; otherwise Chromium uses the desktop's default audio output.

## Requirements

A graphical Linux desktop on display `:1`, PulseAudio/PipeWire audio, and a working Chromium runtime installed by Playwright.
