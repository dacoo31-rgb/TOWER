#!/usr/bin/env python3
from pathlib import Path
import sys

root = Path(sys.argv[1] if len(sys.argv) > 1 else "/usr/share/novnc")
script_tag = '<script src="/tower-audio.js"></script>'
pages = [root / "vnc.html", root / "index.html"]
installed = 0

for page in pages:
    if not page.is_file():
        continue
    html = page.read_text()
    if script_tag not in html:
        if "</body>" in html:
            html = html.replace("</body>", script_tag + "\n</body>", 1)
        elif "</html>" in html:
            html = html.replace("</html>", script_tag + "\n</html>", 1)
        else:
            print(f"Skipping {page}: no HTML closing tag", file=sys.stderr)
            continue
        page.write_text(html)
    installed += 1
    print(f"Audio button enabled in {page}")

if not installed:
    raise SystemExit(f"No noVNC HTML entry page found in {root}")
if not (root / "tower-audio.js").is_file():
    raise SystemExit(f"Audio script missing: {root / 'tower-audio.js'}")
