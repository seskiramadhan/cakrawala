#!/usr/bin/env python3
"""Screenshot test: load the game headless at iPad, iPhone and desktop sizes.
Fails on any page error. Screenshots go to tests/out/ (not committed).

    python3 tests/screens.py
"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tests', 'out')
os.makedirs(OUT, exist_ok=True)

DEVICES = [
    ('ipad', dict(viewport={'width': 1024, 'height': 768}, device_scale_factor=2, is_mobile=True, has_touch=True)),
    ('iphone', dict(viewport={'width': 844, 'height': 390}, device_scale_factor=3, is_mobile=True, has_touch=True)),
    ('desktop', dict(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)),
]


def serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def scene_active(page, key):
    return page.evaluate(f"() => !!(window.__game && window.__game.scene.isActive('{key}'))")


def main():
    srv = serve()
    url = f'http://127.0.0.1:{srv.server_port}/index.html'
    problems = []
    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for name, opts in DEVICES:
            for lang in ('en', 'id'):
                ctx = browser.new_context(locale='id-ID' if lang == 'id' else 'en-US', **opts)
                page = ctx.new_page()
                errs = []
                page.on('pageerror', lambda e: errs.append(str(e)))
                page.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'favicon' not in m.text else None)
                page.goto(url)
                page.wait_for_function("() => window.__game && window.__game.scene.isActive('Title')", timeout=15000)
                page.wait_for_timeout(600)
                page.screenshot(path=f'{OUT}/{name}-{lang}-title.png')

                if lang == 'en':
                    page.keyboard.press('Space')
                    page.wait_for_function("() => window.__game.scene.isActive('Island')", timeout=5000)
                    page.wait_for_timeout(900)
                    # walk right, jump, flap, peck
                    page.keyboard.down('ArrowRight'); page.wait_for_timeout(700)
                    page.keyboard.press('Space'); page.wait_for_timeout(250)
                    page.keyboard.press('Space'); page.wait_for_timeout(200)
                    page.keyboard.press('KeyX'); page.wait_for_timeout(120)
                    page.screenshot(path=f'{OUT}/{name}-{lang}-island-action.png')
                    page.keyboard.up('ArrowRight')
                    try:
                        page.wait_for_function("() => window.__game.scene.getScene('Island').heroes[0].onGround", timeout=4000)
                    except Exception:
                        pass
                    page.wait_for_timeout(300)
                    page.screenshot(path=f'{OUT}/{name}-{lang}-island.png')
                    hero = page.evaluate("""() => { const s = window.__game.scene.getScene('Island');
                        const h = s.heroes[0]; return { x: h.x, y: h.y, ground: h.onGround }; }""")
                    if hero['x'] < 300:
                        problems.append(f'{name}: Garuda did not move right ({hero})')
                    if not hero['ground']:
                        problems.append(f'{name}: Garuda not standing on ground after landing ({hero})')
                    page.keyboard.press('Escape'); page.wait_for_timeout(300)
                    if not scene_active(page, 'Pause'):
                        problems.append(f'{name}: pause did not open')
                    page.screenshot(path=f'{OUT}/{name}-{lang}-pause.png')
                    page.keyboard.press('Escape'); page.wait_for_timeout(300)
                    if scene_active(page, 'Pause'):
                        problems.append(f'{name}: pause did not close')

                for e in errs:
                    problems.append(f'{name}/{lang}: {e}')
                ctx.close()
        browser.close()
    srv.shutdown()
    if problems:
        print('✗ screenshot test problems:')
        for pr in problems:
            print('  -', pr)
        sys.exit(1)
    print(f'✓ screenshot test passed; images in {OUT}')


if __name__ == '__main__':
    main()
