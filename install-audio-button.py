#!/usr/bin/env python3
from pathlib import Path
import sys

novnc = Path(sys.argv[1] if len(sys.argv) > 1 else "/usr/share/novnc")
page = novnc / "vnc.html"
if not page.exists():
    raise SystemExit(f"noVNC page not found: {page}")

html = page.read_text()
tag = '<script src="tower-audio.js"></script>'
if tag not in html:
    if "</body>" not in html:
        raise SystemExit("Could not find </body> in noVNC vnc.html")
    html = html.replace("</body>", tag + "\\n</body>", 1)
    page.write_text(html)
print(f"TOWER audio button installed in {page}")
