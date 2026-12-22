#!/usr/bin/env python3
"""Stills of a skin's worlds, one image pixel per printed dot, for pages where the live picture is not running.

python3 packages/press/stills.py <path to tp-web> [skin ...]

Runs the product site's own renderer (scripts/press-posters/render.py) and writes media/skins/<id>/ here, so nothing
in the product repository changes. Run it again after a skin has changed.
Needs Pillow, Playwright for Python and Chrome (CHROME=/path). Waits for the campaign renderer's lock.
"""
import fcntl, importlib.util, json, os, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
web = pathlib.Path(sys.argv[1]).resolve()
ids = sys.argv[2:] or [s['id'] for s in json.loads((HERE / 'skins.json').read_text())['skins'] if (HERE / 'engine/skins' / f"{s['id']}.js").exists()]
spec = importlib.util.spec_from_file_location('press_posters', web / 'scripts/press-posters/render.py')
tool = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tool)
tool.OUT = HERE / 'media'


class Full(tool.Quiet):
    """Some skins also need the width of the window and the kind of picture; the page there passes only the height."""
    def do_GET(self):
        if not self.path.startswith('/scripts/press-posters/index.html'): return super().do_GET()
        page = (web / 'scripts/press-posters/index.html').read_text()
        if 'vw:' not in page: page = page.replace('vh: h }', "vh: h, vw: w, side: false, still: false, format: 'home' }")
        body = page.encode()
        self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body)


tool.Quiet = Full
for i in ids:
    with open('/tmp/tp-render.lock', 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        sys.argv = ['render.py', '--chrome', os.environ.get('CHROME', '/usr/bin/google-chrome'), '--skin', i]
        tool.main()
