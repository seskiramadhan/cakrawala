#!/usr/bin/env python3
"""Render the game's music and sound effects to audio files for listening (no game needed).

    python3 tests/sound_preview.py   -> tests/out/sound/*.mp3
"""
import functools, http.server, os, subprocess, threading, wave, struct
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tests', 'out', 'sound')
os.makedirs(OUT, exist_ok=True)
http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
SR = 32000

def save(name, chans):
    path = os.path.join(OUT, name + '.wav')
    peak = max(1e-6, max(max(abs(x) for x in chans[0]), max(abs(x) for x in chans[1])))
    gain = min(1.0, 0.95 / peak)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        frames = bytearray()
        for l, r in zip(chans[0], chans[1]):
            frames += struct.pack('<hh', int(max(-1, min(1, l * gain)) * 32767), int(max(-1, min(1, r * gain)) * 32767))
        w.writeframes(bytes(frames))
    mp3 = path.replace('.wav', '.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-b:a', '128k', mp3], check=True)
    os.remove(path)
    return mp3

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.goto(f'http://127.0.0.1:{srv.server_port}/tests/blank.html')
    names = pg.evaluate("async () => (await import('/src/core/audio.js')).SFX_NAMES")
    out = []
    for song, secs in (('village', 30), ('cloud', 20), ('map', 22), ('title', 12)):
        ch = pg.evaluate(f"async () => (await import('/src/core/audio.js')).renderOffline('{song}', {secs}, {SR})")
        out.append(save(f'music-{song}', ch))
    ch = pg.evaluate(f"async () => (await import('/src/core/audio.js')).renderOffline({names}, {len(names) * 0.7 + 1}, {SR})")
    out.append(save('sound-effects', ch))
    b.close()
srv.shutdown()
print('order of effects:', ', '.join(names))
print('\n'.join(os.path.relpath(o, ROOT) for o in out))
