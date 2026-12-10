#!/usr/bin/env python3
"""Film a short preview of Garuda moving (title, idle, waddle, jump + flap, peck).
Steps the game clock by hand so the clip is smooth even on a slow machine.

    python3 tests/clip.py            -> tests/out/garuda-preview.mp4 (+ .gif)
"""
import functools, http.server, os, subprocess, sys, threading
CLOSE = '--close' in sys.argv  # zoomed-in camera to judge the animation
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tests', 'out')
FR = os.path.join(OUT, 'frames')
os.makedirs(FR, exist_ok=True)
for f in os.listdir(FR):
    os.remove(os.path.join(FR, f))

http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()

DT = 1000 / 30
# (frames, keys held)
SCRIPT = [
    (75, [], 'title'),
    (1, ['Space'], 'start'), (20, [], None),
    (45, [], 'idle'),
    (60, ['ArrowRight'], 'walk'),
    (8, ['ArrowRight', 'Space'], 'jump'), (14, ['ArrowRight'], None),
    (6, ['ArrowRight', 'Space'], 'flap'), (26, ['ArrowRight'], None),
    (20, [], None),
    (4, ['KeyX'], 'peck'), (8, [], None), (4, ['KeyX'], None), (14, [], None),
    (45, ['ArrowLeft'], 'walk left'),
    (40, [], 'idle'),
]

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 960, 'height': 540})
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
    pg.wait_for_function("() => window.__game && window.__game.scene.isActive('Title')", timeout=20000)
    pg.evaluate("() => { window.__t = performance.now(); window.__game.loop.sleep(); }")
    n, held = 0, set()
    for frames, keys, label in SCRIPT:
        for k in held - set(keys):
            pg.keyboard.up(k)
        for k in set(keys) - held:
            pg.keyboard.down(k)
        held = set(keys)
        for _ in range(frames):
            pg.evaluate(f"() => {{ window.__t += {DT}; window.__game.step(window.__t, {DT}); }}")
            if CLOSE and label != 'title' and pg.evaluate("() => window.__game.scene.isActive('Island')"):
                pg.evaluate("() => { const c = window.__game.scene.getScene('Island').cameras.main; if (!c.__z) { c.__z = 1; c.setZoom(c.zoom * 2.6); c.setLerp(1, 1); c.setFollowOffset(0, 10); } }")
            pg.screenshot(path=os.path.join(FR, f'{n:04d}.jpg'), type='jpeg', quality=88)
            n += 1
    b.close()
srv.shutdown()

suffix = '-close' if CLOSE else ''
mp4 = os.path.join(OUT, f'garuda-preview{suffix}.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(FR, '%04d.jpg'),
                '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', mp4], check=True)
gif = os.path.join(OUT, f'garuda-preview{suffix}.gif')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp4, '-vf',
                'fps=20,scale=640:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer',
                gif], check=True)
print(f'{n} frames -> {mp4}, {gif}')
