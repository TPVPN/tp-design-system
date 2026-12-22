#!/usr/bin/env python3
"""Prints the campaign kit of a skin: posters, WeChat pictures and films. Same engine as the home page.

python3 render.py <skin> [--only story,wide] [--films] [--lang zh] [--press ../../../../tp-vpn/tp-web] [--chrome PATH]
python3 render.py <skin> --try dawn,night --sizes 390x780,1440x864 --at 0,2;0.5,4   quick look at scenes -> /tmp/try-<skin>.png
Needs: pip install playwright pillow segno; ffmpeg for films; npm package misans here, or TP_MISANS=<path to its lib/Normal>. One renderer at a time (file lock), it is CPU heavy.
"""
import argparse, base64, fcntl, functools, http.server, io, json, os, pathlib, subprocess, threading
import segno
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
ap = argparse.ArgumentParser()
ap.add_argument('skin'); ap.add_argument('--only'); ap.add_argument('--films', action='store_true'); ap.add_argument('--lang', default='zh')
ap.add_argument('--press', default=os.environ.get('TP_PRESS', HERE.parents[2] / 'tp-vpn/tp-web')); ap.add_argument('--misans', default=os.environ.get('TP_MISANS', HERE / 'node_modules/misans/lib/Normal'))
ap.add_argument('--chrome', default=os.environ.get('CHROME', '/usr/bin/google-chrome')); ap.add_argument('--seconds', type=float, default=8); ap.add_argument('--fps', type=int, default=24)
ap.add_argument('--try', dest='look'); ap.add_argument('--sizes', default='390x780,1440x864'); ap.add_argument('--at', default='0,2'); ap.add_argument('--strip', help='film times in s, comma separated: contact sheet of film-tall')
o = ap.parse_args()
ROOTS = {'/press-root/': pathlib.Path(o.press), '/misans/': pathlib.Path(o.misans)}


class Files(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        path = path.split('?')[0]
        for k, root in ROOTS.items():
            if path.startswith(k): return str(root / path[len(k):])
        return str(HERE / path.lstrip('/'))
    def log_message(self, *_): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()


Files.extensions_map.update({'.js': 'text/javascript'})
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Files); threading.Thread(target=srv.serve_forever, daemon=True).start()
lock = open('/tmp/tp-render.lock', 'w'); fcntl.flock(lock, fcntl.LOCK_EX)
OUT = HERE / 'dist' / (o.skin if o.lang == 'zh' else f'{o.skin}-{o.lang}'); OUT.mkdir(parents=True, exist_ok=True)
png = lambda d: Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=o.chrome, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    def page(w=1200, h=1200):
        g = b.new_page(viewport={'width': w, 'height': h}); g.on('console', lambda m: print('CONSOLE', m.text[:900]) if m.type in ('error', 'warning') and 'GPU stall' not in m.text and '404' not in m.text else None); g.on('pageerror', lambda e: print('ERROR', str(e)[:600]))
        qr = segno.make('https://tpvpn.com', error='m').svg_inline(border=0, dark='#0b0820', omitsize=True)
        g.add_init_script(f'window.QR={json.dumps(qr)}'); g.goto(f'http://127.0.0.1:{srv.server_port}/studio.html?skin={o.skin}&lang={o.lang}')
        g.wait_for_function("document.title==='ready'", timeout=60000); return g
    g = page()
    if o.look:
        ims = []
        for s in o.look.split(','):
            for z in o.sizes.split(','):
                w, h = map(int, z.split('x'))
                for a in o.at.split(';'):
                    pr, t = map(float, a.split(','))
                    g.evaluate(f"setup('wide',{{w:{w},h:{h},dot:{2 if w<700 else 3},bar:'none',logo:'none',side:{'true' if w>=h and s=='dawn' else 'false'},title:{{size:{.40 if w<h else .145 if s=='dawn' else .14},y:{.315 if w<h else .40 if s=='dawn' else .37},lines:{2 if w<h or s=='dawn' else 1},align:'{'left' if w>=h and s=='dawn' else 'center'}',x:.04}}}}); draw({{shot:'{s}',p:{pr},t:{t}}})")
                    ims.append(png(g.evaluate("document.getElementById('gl').toDataURL('image/png')")))
        H = 780; ims = [i.resize((round(i.width * H / i.height), H)) for i in ims]; W = sum(i.width + 10 for i in ims); s = Image.new('RGB', (W, H), '#888'); x = 0
        for i in ims: s.paste(i, (x, 0)); x += i.width + 10
        if W > 2600: s = s.resize((2600, H * 2600 // W))
        s.save(f'/tmp/try-{o.skin}.png'); print(f'/tmp/try-{o.skin}.png', s.size)
    elif o.strip:
        g.evaluate("setup('film-tall')"); g.add_style_tag(content='.x{}'); ims = [png(g.evaluate(f'frame({t},{o.seconds})')).resize((360, 640)) for t in o.strip.split(',')]
        s = Image.new('RGB', (370 * len(ims), 640), '#888')
        for i, m in enumerate(ims): s.paste(m, (370 * i, 0))
        s.save(f'/tmp/strip-{o.skin}.png'); print(f'/tmp/strip-{o.skin}.png')
    else:
        names = o.only.split(',') if o.only else g.evaluate("import('./formats.js').then(m=>Object.keys(m.FORMATS))")
        for n in names if not (o.films and not o.only) else []:
            if n.startswith('film'): continue
            g.evaluate(f"still('{n}')"); w, h = g.evaluate("[document.getElementById('stage').offsetWidth,document.getElementById('stage').offsetHeight]")
            g.set_viewport_size({'width': w, 'height': h}); im = Image.open(io.BytesIO(g.screenshot(clip={'x': 0, 'y': 0, 'width': w, 'height': h}))).convert('RGB')
            f = OUT / f'{n}.png'; im.save(f, dpi=(300, 300) if n == 'print' else (72, 72)); print(f.relative_to(HERE), im.size, f.stat().st_size // 1024, 'KB')
        films = [n for n in names if n.startswith('film')] or (['film-tall', 'film-wide'] if o.films else [])
        for n in films:
            w, h = g.evaluate(f"(()=>{{const r=setup('{n}');return [r.w,r.h]}})()"); g.set_viewport_size({'width': w, 'height': h})
            g.evaluate("document.body.classList.add('overlay-only')"); g.screenshot(path='/tmp/overlay.png', omit_background=True, clip={'x': 0, 'y': 0, 'width': w, 'height': h}); g.evaluate("document.body.classList.remove('overlay-only')")
            T = o.seconds; N = int(T * o.fps); f = OUT / f'{n}.mp4'
            ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(o.fps), '-c:v', 'mjpeg', '-i', '-', '-loop', '1', '-framerate', str(o.fps), '-i', '/tmp/overlay.png', '-filter_complex',
                f"[0]scale=in_range=pc:out_range=pc,format=gbrp[b];[1]format=rgba,fade=in:st=2.2:d=0.5:alpha=1[o];[b][o]overlay=shortest=1:format=gbrp,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", '-c:v', 'libx264', '-crf', '20', '-preset', 'fast', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-t', str(T), str(f)], stdin=subprocess.PIPE)
            for i in range(N): ff.stdin.write(base64.b64decode(g.evaluate(f'frame({i / o.fps},{T})').split(',')[1]))
            ff.stdin.close(); ff.wait(); print(f.relative_to(HERE), (w, h), f.stat().st_size // 1024, 'KB')
            if n == 'film-wide':
                a = OUT / 'wechat-motion.gif'
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(f), '-vf', 'fps=10,scale=640:-1:flags=neighbor,split[a][b];[a]palettegen=max_colors=96:stats_mode=full[p];[b][p]paletteuse=dither=none', str(a)], check=True); print(a.name, a.stat().st_size // 1024, 'KB')
    b.close()
srv.shutdown()
