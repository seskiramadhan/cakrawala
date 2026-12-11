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
                    page.wait_for_function("() => window.__game.scene.isActive('Village')", timeout=5000)
                    page.wait_for_timeout(900)
                    page.screenshot(path=f'{OUT}/{name}-{lang}-village.png')
                    # walk right, jump, flap
                    page.keyboard.down('ArrowRight'); page.wait_for_timeout(500)
                    page.keyboard.press('Space'); page.wait_for_timeout(250)
                    page.keyboard.press('Space'); page.wait_for_timeout(200)
                    page.screenshot(path=f'{OUT}/{name}-{lang}-village-action.png')
                    page.keyboard.up('ArrowRight')
                    try:
                        page.wait_for_function("() => window.__game.scene.getScene('Village').heroes[0].onGround", timeout=4000)
                    except Exception:
                        pass
                    hero = page.evaluate("""() => { const h = window.__game.scene.getScene('Village').heroes[0];
                        return { x: h.x, ground: h.onGround }; }""")
                    if hero['x'] < 520:
                        problems.append(f'{name}: Garuda did not move right ({hero})')
                    # talk to the owl: put Garuda next to it and press X
                    page.evaluate("""() => { const s = window.__game.scene.getScene('Village');
                        s.heroes[0].body.body.reset(1030, 500); }""")
                    try:
                        page.wait_for_function("() => window.__game.registry.get('canTalk')", timeout=6000)
                    except Exception:
                        problems.append(f'{name}: no talk prompt next to the owl')
                    page.keyboard.press('KeyX'); page.wait_for_timeout(400)
                    d = page.evaluate("() => window.__game.registry.get('dialogue')")
                    if not d or not d.get('text'):
                        problems.append(f'{name}: talking to the owl did not open a dialogue')
                    page.screenshot(path=f'{OUT}/{name}-{lang}-village-talk.png')
                    for _ in range(6):
                        if not page.evaluate("() => window.__game.registry.get('dialogue')"):
                            break
                        page.keyboard.press('KeyX'); page.wait_for_timeout(300)
                    if page.evaluate("() => window.__game.registry.get('dialogue')"):
                        problems.append(f'{name}: dialogue did not close')
                    page.keyboard.press('Escape'); page.wait_for_timeout(300)
                    if not scene_active(page, 'Pause'):
                        problems.append(f'{name}: pause did not open')
                    page.screenshot(path=f'{OUT}/{name}-{lang}-pause.png')
                    page.keyboard.press('Escape'); page.wait_for_timeout(300)
                    if scene_active(page, 'Pause'):
                        problems.append(f'{name}: pause did not close')
                    # fly to the island with the sky map
                    def use_perch(scene, x):
                        page.evaluate(f"() => window.__game.scene.getScene('{scene}').heroes[0].body.body.reset({x}, 500)")
                        try:
                            page.wait_for_function("() => window.__game.registry.get('canTalk')", timeout=8000)
                        except Exception:
                            problems.append(f'{name}: no prompt at the sky perch in {scene}')
                        page.keyboard.press('KeyX')
                        try:
                            page.wait_for_function("() => window.__game.scene.isActive('Map')", timeout=8000)
                        except Exception:
                            problems.append(f'{name}: sky map did not open in {scene}')
                        page.wait_for_timeout(700)
                    use_perch('Village', 2490)
                    page.screenshot(path=f'{OUT}/{name}-{lang}-map.png')
                    page.keyboard.press('ArrowRight'); page.wait_for_timeout(200)
                    page.keyboard.press('ArrowRight'); page.wait_for_timeout(200)
                    page.keyboard.press('Space'); page.wait_for_timeout(600)
                    page.screenshot(path=f'{OUT}/{name}-{lang}-map-locked.png')
                    if page.evaluate("() => window.__game.scene.isActive('Island')"):
                        problems.append(f'{name}: could fly to a locked island')
                    page.keyboard.press('ArrowLeft'); page.wait_for_timeout(200)
                    page.keyboard.press('Space'); page.wait_for_timeout(500)
                    page.screenshot(path=f'{OUT}/{name}-{lang}-map-fly.png')
                    try:
                        page.wait_for_function("() => window.__game.scene.isActive('Island') && window.__game.scene.getScene('Island').heroes && window.__game.scene.getScene('Island').heroes[0].body.body && !window.__game.scene.getScene('Island').leaving", timeout=20000)
                    except Exception:
                        problems.append(f'{name}: flying to the Cloud Kingdom did not work')
                    page.wait_for_timeout(1200)
                    page.keyboard.press('KeyX'); page.wait_for_timeout(120)
                    page.screenshot(path=f'{OUT}/{name}-{lang}-island.png')
                    # rune loop: pop the first Storm Puff, take its Wind rune, drop it again
                    I = "window.__game.scene.getScene('Island')"
                    page.evaluate(f"() => {{ const h = {I}.heroes[0]; h.hurtT = 1e9; }}")
                    for _ in range(12):
                        if not page.evaluate(f"() => {I}.enemies[0].alive"):
                            break
                        page.evaluate(f"() => {{ const s = {I}; const e = s.enemies[0]; s.heroes[0].body.body.reset(e.x - 70, 540); s.heroes[0].facing = 1; }}")
                        page.keyboard.press('KeyX'); page.wait_for_timeout(450)
                    if page.evaluate(f"() => {I}.enemies[0].alive"):
                        problems.append(f'{name}: could not pop the Storm Puff')
                    page.wait_for_timeout(300)
                    page.evaluate(f"() => {{ const s = {I}; const o = s.orbs.find((o) => o.rune === 'wind'); if (o) s.heroes[0].body.body.reset(o.x, o.y); }}")
                    try:
                        page.wait_for_function("() => window.__game.registry.get('actionIcon') === 'rune'", timeout=8000)
                    except Exception:
                        problems.append(f'{name}: no take-rune prompt next to the orb')
                    page.keyboard.press('KeyX'); page.wait_for_timeout(500)
                    if page.evaluate(f"() => {I}.heroes[0].rune") != 'wind':
                        problems.append(f'{name}: taking the Wind rune did not work')
                    page.screenshot(path=f'{OUT}/{name}-{lang}-rune.png')
                    page.keyboard.press('KeyV'); page.wait_for_timeout(300)
                    if page.evaluate(f"() => {I}.heroes[0].rune") != 'base':
                        problems.append(f'{name}: dropping the rune did not work')
                    # boss arena (Castle Gate area): walking in starts Grumble Nimbus and shows the boss bar
                    page.evaluate(f"() => {I}.scene.start('Island', {{ place: 'island-cloud-kingdom', area: 'gate', entry: 'fromBridges' }})")
                    page.wait_for_function(f"() => {I}.areaId === 'gate' && {I}.heroes && {I}.heroes[0].body.body && !{I}.leaving", timeout=20000)
                    page.evaluate(f"() => {{ const h = {I}.heroes[0]; h.body.body.reset({I}.place.boss.arenaX + 200, 520); }}")
                    try:
                        page.wait_for_function("() => window.__game.registry.get('boss')", timeout=8000)
                        page.wait_for_timeout(1800)
                        page.screenshot(path=f'{OUT}/{name}-{lang}-boss.png')
                    except Exception:
                        problems.append(f'{name}: the boss fight did not start')
                    page.evaluate(f"() => {{ const s = {I}; s.endFight(false); }}")
                    # back to the first area (where the island's perch is)
                    page.evaluate(f"() => {I}.scene.start('Island', {{ place: 'island-cloud-kingdom', entry: 'map' }})")
                    page.wait_for_function(f"() => {I}.areaId === 'fields' && {I}.heroes && {I}.heroes[0].body.body && !{I}.leaving", timeout=20000)
                    page.wait_for_timeout(600)
                    # and fly home from the island perch
                    use_perch('Island', 110)
                    page.keyboard.press('ArrowLeft'); page.wait_for_timeout(200)
                    page.keyboard.press('Space')
                    try:
                        page.wait_for_function("() => window.__game.scene.isActive('Village') && window.__game.scene.getScene('Village').heroes && window.__game.scene.getScene('Village').heroes[0].body.body && !window.__game.scene.getScene('Village').leaving", timeout=20000)
                    except Exception:
                        problems.append(f'{name}: flying home did not work')
                    page.wait_for_timeout(800)
                    # close the map without flying
                    use_perch('Village', 2490)
                    page.keyboard.press('Escape'); page.wait_for_timeout(500)
                    if page.evaluate("() => window.__game.scene.isActive('Map')") or not page.evaluate("() => window.__game.scene.isActive('Village')"):
                        problems.append(f'{name}: closing the map did not go back to the village')
                    page.keyboard.down('ArrowLeft'); page.wait_for_timeout(500); page.keyboard.up('ArrowLeft')
                    if page.evaluate("() => window.__game.scene.getScene('Village').heroes[0].frozen"):
                        problems.append(f'{name}: Garuda stayed frozen after closing the map')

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
