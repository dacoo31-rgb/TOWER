#!/usr/bin/env bash
set -Eeuo pipefail
cd "$(dirname "$0")"
echo "Installing TOWER Browser dependencies..."
npm install
npx playwright install chromium
mkdir -p extensions logs
chmod +x open-browser.sh install.sh
echo "Install complete. Start the browser with: ./open-browser.sh"
