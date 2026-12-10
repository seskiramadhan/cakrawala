#!/usr/bin/env python3
"""Stage concept cards: one 1080x1080 square per stage with its scenery, two small
enemies and the boss. Original designs in the game's style (round, soft outline).

    python3 tools/stage_cards.py            -> art/concept/stages/*.svg  (+ PNGs in tests/out/stages/)

The SVGs are the concept art (committed). PNGs are for review only (not committed).
"""
import math, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_SVG = os.path.join(ROOT, 'art', 'concept', 'stages')
OUT_PNG = os.path.join(ROOT, 'tests', 'out', 'stages')
O = '#4a3f5c'       # outline
NAVY = '#1f2a44'
FONT = "Nunito, 'Arial Rounded MT Bold', 'DejaVu Sans', sans-serif"


# ---------------------------------------------------------------- primitives
def c(cx, cy, r, fill, sw=6, op=1):
    return f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{fill}" stroke="{O}" stroke-width="{sw}" opacity="{op}"/>'

def cf(cx, cy, r, fill, op=1):
    return f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{fill}" opacity="{op}"/>'

def e(cx, cy, rx, ry, fill, sw=6, rot=0, op=1):
    t = f' transform="rotate({rot} {cx:.1f} {cy:.1f})"' if rot else ''
    return f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}" stroke="{O}" stroke-width="{sw}" opacity="{op}"{t}/>'

def ef(cx, cy, rx, ry, fill, rot=0, op=1):
    t = f' transform="rotate({rot} {cx:.1f} {cy:.1f})"' if rot else ''
    return f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}" opacity="{op}"{t}/>'

def p(d, fill, sw=6, op=1, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{O}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" opacity="{op}" {extra}/>'

def pf(d, fill, op=1):
    return f'<path d="{d}" fill="{fill}" opacity="{op}"/>'

def line(x1, y1, x2, y2, color=O, sw=6, op=1):
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" opacity="{op}"/>'

def rr(x, y, w, h, r, fill, sw=6, op=1):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r:.1f}" fill="{fill}" stroke="{O}" stroke-width="{sw}" opacity="{op}"/>'

def poly(pts, fill, sw=6, op=1):
    s = ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    return f'<polygon points="{s}" fill="{fill}" stroke="{O}" stroke-width="{sw}" stroke-linejoin="round" opacity="{op}"/>'

def star_pts(cx, cy, r1, r2, n=5, rot=-90):
    pts = []
    for i in range(n * 2):
        a = math.radians(rot + i * 180 / n)
        r = r1 if i % 2 == 0 else r2
        pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    return pts

def bolt(x, y, s, fill='#ffe066'):
    pts = [(x, y), (x - 0.45 * s, y + 0.55 * s), (x - 0.05 * s, y + 0.55 * s), (x - 0.3 * s, y + 1.1 * s),
           (x + 0.45 * s, y + 0.4 * s), (x + 0.05 * s, y + 0.4 * s), (x + 0.25 * s, y)]
    return poly(pts, fill, sw=5)

def cloud(cx, cy, w, h, fill, outline=True, sw=6, op=1):
    """Puffy cloud made of circles; outline drawn as a fatter copy underneath."""
    puffs = [(-0.34, 0.12, 0.30), (-0.14, -0.12, 0.38), (0.14, -0.18, 0.42), (0.36, 0.06, 0.30), (0.0, 0.18, 0.40)]
    out = []
    if outline:
        out += [cf(cx + dx * w, cy + dy * h, r * h + sw, O, op) for dx, dy, r in puffs]
    out += [cf(cx + dx * w, cy + dy * h, r * h, fill, op) for dx, dy, r in puffs]
    return ''.join(out)

def face(cx, cy, s, mood='happy', eye=NAVY):
    """Cute face. s = eye spacing scale (about the body radius * 0.35)."""
    g = []
    ex, ey, er = s * 0.55, 0, s * 0.22
    if mood in ('sleepy', 'calm'):
        for sx in (-1, 1):
            g.append(f'<path d="M{cx + sx * ex - er:.1f},{cy:.1f} Q{cx + sx * ex:.1f},{cy + er * 0.9:.1f} {cx + sx * ex + er:.1f},{cy:.1f}" fill="none" stroke="{eye}" stroke-width="{max(4, s * 0.09):.1f}" stroke-linecap="round"/>')
    else:
        for sx in (-1, 1):
            g.append(ef(cx + sx * ex, cy + ey, er * 0.85, er * 1.15, eye))
            g.append(cf(cx + sx * ex - er * 0.3, cy - er * 0.45, er * 0.35, '#ffffff'))
            g.append(cf(cx + sx * ex + er * 0.25, cy + er * 0.35, er * 0.15, '#ffffff'))
    w = max(4, s * 0.08)
    if mood in ('grumpy', 'angry'):
        k = 0.55 if mood == 'angry' else 0.35
        for sx in (-1, 1):
            g.append(line(cx + sx * (ex + er * 1.2), cy - er * 1.9, cx + sx * (ex - er * 0.9), cy - er * (1.9 - k * 2), NAVY, w))
    if mood == 'sad':
        for sx in (-1, 1):
            g.append(line(cx + sx * (ex + er * 1.1), cy - er * 1.3, cx + sx * (ex - er * 0.8), cy - er * 1.9, NAVY, w))
    # mouth
    my = cy + s * 0.45
    if mood in ('happy', 'calm', 'sleepy'):
        g.append(f'<path d="M{cx - s * 0.16:.1f},{my:.1f} Q{cx:.1f},{my + s * 0.2:.1f} {cx + s * 0.16:.1f},{my:.1f}" fill="none" stroke="{NAVY}" stroke-width="{w:.1f}" stroke-linecap="round"/>')
    elif mood in ('grumpy', 'sad'):
        g.append(f'<path d="M{cx - s * 0.15:.1f},{my + s * 0.1:.1f} Q{cx:.1f},{my - s * 0.08:.1f} {cx + s * 0.15:.1f},{my + s * 0.1:.1f}" fill="none" stroke="{NAVY}" stroke-width="{w:.1f}" stroke-linecap="round"/>')
    elif mood == 'angry':
        g.append(ef(cx, my + s * 0.06, s * 0.16, s * 0.1, NAVY))
    elif mood == 'sly':
        g.append(f'<path d="M{cx - s * 0.2:.1f},{my:.1f} Q{cx + s * 0.05:.1f},{my + s * 0.16:.1f} {cx + s * 0.22:.1f},{my - s * 0.06:.1f}" fill="none" stroke="{NAVY}" stroke-width="{w:.1f}" stroke-linecap="round"/>')
    # cheeks
    if mood not in ('angry',):
        for sx in (-1, 1):
            g.append(ef(cx + sx * s * 0.95, cy + s * 0.32, s * 0.2, s * 0.11, '#ff9aa2', op=0.85))
    return ''.join(g)

def text(x, y, s, size, fill=NAVY, weight=900, anchor='start', stroke=None, sw=0):
    st = f' stroke="{stroke}" stroke-width="{sw}" paint-order="stroke"' if stroke else ''
    s = s.replace('&', '&amp;')
    return f'<text x="{x:.1f}" y="{y:.1f}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}"{st}>{s}</text>'

def tag(x, y, label, color, size=30, anchor='middle', sub=None):
    w = len(label) * size * 0.64 + size * 1.6
    h = size * 1.75
    x0 = x - w / 2 if anchor == 'middle' else x
    out = rr(x0, y - h / 2, w, h, h / 2, '#ffffff', sw=5)
    out += text(x0 + w / 2, y + size * 0.36, label, size, color, 900, 'middle')
    if sub:
        sw_ = len(sub) * size * 0.48 + size
        out += rr(x0 + w / 2 - sw_ / 2, y - h / 2 - size * 1.05, sw_, size * 1.1, size * 0.55, color, sw=4)
        out += text(x0 + w / 2, y - h / 2 - size * 0.25, sub, int(size * 0.62), '#ffffff', 900, 'middle')
    return out


# ---------------------------------------------------------------- shared layout
def card(stage):
    W = 1080
    s = stage
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{W}" viewBox="0 0 {W} {W}">']
    parts.append('<defs>' + s['defs'] + '</defs>')
    parts.append(s['scenery']())
    parts.append(s['boss']())
    parts.append(s['enemy1']())
    parts.append(s['enemy2']())
    # name tags
    parts.append(tag(*s['boss_tag'], s['boss_name'], s['accent'], 32, sub='BOSS'))
    parts.append(tag(*s['e1_tag'], s['e1_name'], NAVY, 26))
    parts.append(tag(*s['e2_tag'], s['e2_name'], NAVY, 26))
    # title
    sub = s['name_id'] + (f'  ·  {s["clan"]}' if s.get('clan') else '')
    tw = max(len(s['name']) * 40, len(sub) * 16.5) + 76
    parts.append(rr(36, 34, tw, 124, 34, '#ffffff', sw=6, op=0.94))
    parts.append(text(70, 102, s['name'], 60, s['accent'], 900))
    parts.append(text(72, 142, sub, 28, '#6a5f80', 800))
    # rune chip
    rx, ry = W - 54, W - 60
    label = f'Rune: {s["rune"]}'
    w = len(label) * 19 + 120
    parts.append(rr(rx - w, ry - 38, w, 76, 38, '#ffffff', sw=6, op=0.96))
    parts.append(c(rx - w + 40, ry, 26, s['rune_color'], sw=5))
    parts.append(s['rune_icon'](rx - w + 40, ry))
    parts.append(text(rx - w + 80, ry + 11, label, 30, NAVY, 900))
    parts.append('</svg>')
    return '\n'.join(parts)


def grad(id_, top, bottom, vertical=True):
    a = 'x1="0" y1="0" x2="0" y2="1"' if vertical else 'x1="0" y1="0" x2="1" y2="0"'
    return f'<linearGradient id="{id_}" {a}><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient>'

def sky(id_):
    return f'<rect width="1080" height="1080" fill="url(#{id_})"/>'

def sparkles(pts, color='#ffffff', op=0.9):
    return ''.join(pf(f'M{x},{y - r} L{x + r * 0.3},{y - r * 0.3} L{x + r},{y} L{x + r * 0.3},{y + r * 0.3} L{x},{y + r} L{x - r * 0.3},{y + r * 0.3} L{x - r},{y} L{x - r * 0.3},{y - r * 0.3}Z', color, op) for x, y, r in pts)

def cloud_floor(y, fill='#ffffff', shade='#e4e6fb'):
    out = [f'<rect x="0" y="{y + 40}" width="1080" height="{1080 - y}" fill="{shade}"/>']
    for i in range(12):
        x = i * 100 - 20
        out.append(cf(x, y + 30 + (i % 3) * 8, 78 + (i % 2) * 14, O))
    for i in range(12):
        x = i * 100 - 20
        out.append(cf(x, y + 30 + (i % 3) * 8, 72 + (i % 2) * 14, fill))
    out.append(f'<rect x="0" y="{y + 70}" width="1080" height="{1080 - y}" fill="{shade}"/>')
    return ''.join(out)


# ---------------------------------------------------------------- rune icons
def icon_wind(x, y):
    return (f'<path d="M{x - 15},{y - 6} H{x + 6} a7,7 0 1 0 -7,-7" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M{x - 15},{y + 6} H{x + 10} a7,7 0 1 1 -7,7" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
def icon_light(x, y):
    return cf(x, y, 9, '#fff') + ''.join(line(x + math.cos(a) * 13, y + math.sin(a) * 13, x + math.cos(a) * 19, y + math.sin(a) * 19, '#fff', 4) for a in [i * math.pi / 4 for i in range(8)])
def icon_fire(x, y):
    return pf(f'M{x},{y - 17} C{x + 14},{y - 4} {x + 13},{y + 15} {x},{y + 15} C{x - 13},{y + 15} {x - 14},{y - 2} {x - 4},{y - 8} C{x - 3},{y} {x + 2},{y + 1} {x},{y - 17}Z', '#fff')
def icon_bubble(x, y):
    return f'<circle cx="{x - 4}" cy="{y + 3}" r="10" fill="none" stroke="#fff" stroke-width="4"/><circle cx="{x + 9}" cy="{y - 9}" r="5" fill="none" stroke="#fff" stroke-width="3"/>'
def icon_frost(x, y):
    return ''.join(line(x, y, x + math.cos(a) * 16, y + math.sin(a) * 16, '#fff', 4) for a in [i * math.pi / 3 for i in range(6)])
def icon_thunder(x, y):
    return pf(f'M{x + 3},{y - 17} L{x - 10},{y + 2} L{x - 1},{y + 2} L{x - 5},{y + 17} L{x + 10},{y - 3} L{x + 1},{y - 3}Z', '#fff')
def icon_star(x, y):
    s = ' '.join(f'{a:.1f},{b:.1f}' for a, b in star_pts(x, y, 16, 7))
    return f'<polygon points="{s}" fill="#fff"/>'
def icon_tide(x, y):
    return f'<path d="M{x - 16},{y + 2} q8,-12 16,0 t16,0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M{x - 16},{y + 11} q8,-12 16,0 t16,0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>'


# ---------------------------------------------------------------- 1. Cloud Kingdom
def ck_scenery():
    g = [sky('ck')]
    # rainbow
    for i, col in enumerate(['#ffb3c7', '#ffd8a8', '#fff3a8', '#c8f0c0', '#b8dcff', '#d8c8ff']):
        r = 420 - i * 22
        g.append(f'<path d="M{80},{620} A{r},{r} 0 0 1 {80 + 2 * r},{620}" fill="none" stroke="{col}" stroke-width="22" opacity="0.8" transform="translate({-r + 300},0)"/>')
    # castle
    cx, base = 860, 600
    g.append(rr(cx - 90, base - 160, 180, 160, 10, '#fdf3fb'))
    for dx in (-110, 110):
        g.append(rr(cx + dx - 32, base - 220, 64, 220, 10, '#fdf3fb'))
        g.append(poly([(cx + dx - 44, base - 216), (cx + dx + 44, base - 216), (cx + dx, base - 290)], '#ffb3cf'))
    g.append(poly([(cx - 70, base - 158), (cx + 70, base - 158), (cx, base - 250)], '#ff9ec4'))
    g.append(rr(cx - 26, base - 80, 52, 80, 26, '#c6bdf3'))
    g.append(cloud(870, 610, 420, 110, '#ffffff'))
    g.append(cloud(170, 300, 220, 70, '#ffffff', op=0.9))
    g.append(sparkles([(150, 200, 14), (520, 150, 10), (980, 220, 12), (640, 260, 8)], '#fff8c8'))
    g.append(cloud_floor(840))
    return ''.join(g)

def ck_boss():
    cx, cy = 640, 470
    g = []
    # rain
    for i in range(9):
        x = cx - 200 + i * 50
        g.append(line(x, cy + 170, x - 14, cy + 250 + (i % 3) * 20, '#7cb8ff', 7, 0.8))
    g.append(cloud(cx, cy, 480, 260, '#7d78a6', sw=8))
    g.append(cf(cx - 90, cy - 90, 50, '#9a95c4'))
    g.append(face(cx, cy + 10, 120, 'angry', '#1f2a44'))
    g.append(bolt(cx - 260, cy - 120, 90))
    g.append(bolt(cx + 250, cy - 40, 80))
    # little puffs splitting off
    for (x, y, s) in [(cx + 230, cy + 160, 70), (cx - 250, cy + 120, 60)]:
        g.append(cloud(x, y, s * 1.3, s * 0.8, '#9c97c2', sw=5))
        g.append(face(x, y + 4, s * 0.32, 'grumpy'))
    return ''.join(g)

def ck_e1():  # Storm Puff
    x, y = 200, 820
    return cloud(x, y, 150, 100, '#9c97c2') + bolt(x + 4, y - 92, 34) + face(x, y + 6, 38, 'grumpy')

def ck_e2():  # Drizzle Drop
    x, y = 400, 860
    d = f'M{x},{y - 95} C{x + 30},{y - 50} {x + 62},{y - 10} {x + 62},{y + 22} C{x + 62},{y + 60} {x + 32},{y + 80} {x},{y + 80} C{x - 32},{y + 80} {x - 62},{y + 60} {x - 62},{y + 22} C{x - 62},{y - 10} {x - 30},{y - 50} {x},{y - 95}Z'
    return p(d, '#8fc8ff') + ef(x - 22, y - 10, 12, 22, '#ffffff', op=0.7) + face(x, y + 22, 40, 'happy')


# ---------------------------------------------------------------- 2. Lantern Library
def ll_scenery():
    g = [sky('ll')]
    g.append(sparkles([(100, 220, 8), (300, 180, 6), (700, 160, 9), (960, 260, 7), (840, 120, 6)], '#fff3c8'))
    # floating bookshelves
    for (x, y, w, h) in [(60, 330, 220, 300), (820, 300, 210, 330)]:
        g.append(rr(x, y, w, h, 14, '#8a6a52'))
        for row in range(3):
            yy = y + 24 + row * (h - 30) / 3
            bx = x + 16
            for k in range(6):
                bw = 22 + (k * 7) % 14
                col = ['#e0705a', '#5b8ff0', '#f2c84b', '#6fd38a', '#c08ae8', '#ff9ec4'][(k + row) % 6]
                g.append(rr(bx, yy, bw, (h - 30) / 3 - 22, 4, col, sw=3))
                bx += bw + 6
                if bx > x + w - 30: break
            g.append(rr(x + 8, yy + (h - 30) / 3 - 22, w - 16, 10, 4, '#6a4a36', sw=3))
    # lanterns on strings
    for (x, y) in [(330, 210), (520, 180), (740, 220)]:
        g.append(line(x, 0, x, y - 40, '#c9b8e8', 3))
        g.append(cf(x, y, 64, '#ffe680', 0.25))
        g.append(rr(x - 28, y - 42, 56, 84, 22, '#ffd34d', sw=5))
        g.append(rr(x - 18, y - 52, 36, 14, 5, '#a35f3a', sw=4))
        g.append(rr(x - 18, y + 38, 36, 14, 5, '#a35f3a', sw=4))
    # drifting pages
    for (x, y, r) in [(250, 520, -15), (880, 700, 20), (180, 700, 10)]:
        g.append(f'<g transform="rotate({r} {x} {y})">' + rr(x - 26, y - 34, 52, 68, 6, '#fff8ea', sw=4) + line(x - 14, y - 14, x + 14, y - 14, '#b8a8d8', 4) + line(x - 14, y, x + 10, y, '#b8a8d8', 4) + '</g>')
    g.append(cloud_floor(850, '#e9e2ff', '#cfc4f2'))
    return ''.join(g)

def ll_boss():
    cx, cy = 650, 500
    g = []
    # flying letters
    for (x, y, ch, r) in [(420, 300, 'A', -20), (880, 330, 'Z', 15), (900, 600, 'Q', -10), (440, 660, 'K', 18)]:
        g.append(f'<g transform="rotate({r} {x} {y})">' + text(x, y, ch, 72, '#2f2a50', 900, 'middle', '#ffffff', 10) + '</g>')
    # open book: two pages tilted like wings
    g.append(p(f'M{cx},{cy + 140} L{cx - 250},{cy + 60} L{cx - 230},{cy - 180} L{cx},{cy - 110}Z', '#fff8ea', 8))
    g.append(p(f'M{cx},{cy + 140} L{cx + 250},{cy + 60} L{cx + 230},{cy - 180} L{cx},{cy - 110}Z', '#fff3df', 8))
    for k in range(4):
        y = cy - 120 + k * 50
        g.append(line(cx - 200, y + k * 4, cx - 40, y + 26 + k * 4, '#b8a8d8', 6))
        g.append(line(cx + 40, y + 26 + k * 4, cx + 200, y + k * 4, '#b8a8d8', 6))
    # cover / body with face
    g.append(rr(cx - 120, cy - 40, 240, 230, 30, '#7a5fc4', 8))
    g.append(rr(cx - 100, cy - 20, 200, 190, 22, '#8f74da', 0))
    g.append(c(cx, cy + 20, 26, '#ffd34d', 5))
    g.append(face(cx, cy + 90, 80, 'angry'))
    # bookmark ribbon tail
    g.append(p(f'M{cx + 70},{cy + 188} L{cx + 70},{cy + 260} L{cx + 85},{cy + 245} L{cx + 100},{cy + 260} L{cx + 100},{cy + 188}', '#e0505a', 5))
    return ''.join(g)

def ll_e1():  # Ink Blot
    x, y = 200, 840
    d = (f'M{x - 80},{y + 40} C{x - 100},{y - 10} {x - 60},{y - 70} {x - 20},{y - 60} C{x - 10},{y - 100} {x + 40},{y - 95} {x + 45},{y - 55} '
         f'C{x + 95},{y - 60} {x + 105},{y + 10} {x + 80},{y + 40} C{x + 50},{y + 60} {x - 50},{y + 60} {x - 80},{y + 40}Z')
    return ef(x, y + 58, 110, 16, '#2a2440', op=0.5) + p(d, '#2f2a50') + face(x, y, 40, 'sly', '#ffffff')

def ll_e2():  # Paper Moth
    x, y = 410, 870
    g = poly([(x, y), (x - 110, y - 70), (x - 70, y + 30)], '#fff8ea', 5)
    g += poly([(x, y), (x + 110, y - 70), (x + 70, y + 30)], '#f3ead4', 5)
    g += e(x, y + 6, 32, 46, '#d9c7a8', 5)
    g += line(x - 8, y - 38, x - 24, y - 70, O, 4) + line(x + 8, y - 38, x + 24, y - 70, O, 4)
    g += face(x, y + 4, 26, 'happy')
    return g


# ---------------------------------------------------------------- 3. Glitter Market
def gm_scenery():
    g = [sky('gm')]
    g.append(sparkles([(90, 150, 9), (360, 110, 7), (620, 90, 8), (990, 150, 10)], '#fff3c8'))
    # string lights
    for (y0, sag) in [(170, 60), (250, 50)]:
        g.append(f'<path d="M0,{y0} Q540,{y0 + sag * 2} 1080,{y0}" fill="none" stroke="#5a4f7a" stroke-width="4"/>')
        for i in range(1, 14):
            t = i / 14
            x = 1080 * t
            y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t ** 2 * y0
            col = ['#ffd34d', '#ff8fb0', '#8fd0ff', '#a8f0a0'][i % 4]
            g.append(cf(x, y + 10, 16, col, 0.35) + cf(x, y + 10, 8, col))
    # kites (layang-layang)
    for (x, y, col, r) in [(170, 330, '#ff7a6b', -12), (930, 380, '#5b8ff0', 14)]:
        g.append(f'<g transform="rotate({r} {x} {y})">' + poly([(x, y - 60), (x + 44, y), (x, y + 70), (x - 44, y)], col, 5) +
                 line(x, y - 60, x, y + 70, '#ffffff', 3) + line(x - 44, y, x + 44, y, '#ffffff', 3) +
                 f'<path d="M{x},{y + 70} q-20,30 0,55 t0,55" fill="none" stroke="{O}" stroke-width="3"/></g>')
    # stalls
    for (x, col) in [(60, '#5b8ff0'), (800, '#ff8fb0')]:
        g.append(rr(x, 600, 220, 160, 10, '#d9b27c'))
        for k in range(5):
            g.append(f'<rect x="{x - 10 + k * 48}" y="560" width="48" height="50" fill="{col if k % 2 == 0 else "#ffffff"}"/>')
        g.append(f'<rect x="{x - 10}" y="560" width="240" height="50" fill="none" stroke="{O}" stroke-width="6"/>')
        for k in range(3):
            g.append(c(x + 50 + k * 60, 640, 18, ['#ffd34d', '#ff9ec4', '#a8f0a0'][k], 4))
    g.append(f'<rect x="0" y="840" width="1080" height="240" fill="#a07850"/>')
    for i in range(0, 1080, 90):
        g.append(rr(i + 4, 846, 82, 40, 8, '#c9965f', 4))
    g.append(f'<rect x="0" y="900" width="1080" height="180" fill="#8a6440"/>')
    return ''.join(g)

def gm_boss():
    cx, cy = 650, 470
    g = []
    # balloon
    g.append(e(cx, cy - 210, 170, 150, '#f2c84b', 8))
    for k in (-1, 0, 1):
        g.append(f'<path d="M{cx + k * 70},{cy - 355} Q{cx + k * 120},{cy - 210} {cx + k * 70},{cy - 70}" fill="none" stroke="#e0891f" stroke-width="10"/>')
    g.append(line(cx - 120, cy - 110, cx - 90, cy + 30, O, 5) + line(cx + 120, cy - 110, cx + 90, cy + 30, O, 5))
    # toad
    g.append(e(cx, cy + 40, 160, 120, '#7cc46a', 8))
    g.append(e(cx, cy + 80, 110, 70, '#d8f0b0', 0))
    for sx in (-1, 1):
        g.append(c(cx + sx * 85, cy - 60, 44, '#7cc46a', 7))
        g.append(c(cx + sx * 85, cy - 62, 28, '#ffffff', 5))
        g.append(cf(cx + sx * 88, cy - 58, 14, NAVY) + cf(cx + sx * 83, cy - 64, 5, '#ffffff'))
    g.append(f'<path d="M{cx - 70},{cy + 20} Q{cx},{cy + 70} {cx + 70},{cy + 20}" fill="none" stroke="{NAVY}" stroke-width="8" stroke-linecap="round"/>')
    for sx in (-1, 1):
        g.append(ef(cx + sx * 110, cy + 20, 26, 14, '#ff9aa2', op=0.85))
    # tiny top hat and monocle chain
    g.append(rr(cx - 50, cy - 150, 100, 70, 10, '#3a2f52', 6) + rr(cx - 75, cy - 90, 150, 18, 9, '#3a2f52', 6) + rr(cx - 50, cy - 120, 100, 14, 4, '#e0505a', 0))
    # basket
    g.append(rr(cx - 120, cy + 120, 240, 110, 18, '#b8784a', 8))
    for k in range(5):
        g.append(line(cx - 100 + k * 50, cy + 128, cx - 100 + k * 50, cy + 222, '#8a5a30', 5))
    # coins
    for (x, y) in [(cx - 260, cy + 140), (cx + 250, cy + 60), (cx + 200, cy + 220), (cx - 220, cy - 40)]:
        g.append(e(x, y, 30, 30, '#ffd34d', 5) + text(x, y + 11, '¤', 30, '#c48a1a', 900, 'middle'))
    return ''.join(g)

def gm_e1():  # Sticky Taffy
    x, y = 210, 800
    g = poly([(x - 95, y), (x - 140, y - 35), (x - 140, y + 35)], '#ff9ec4', 5) + poly([(x + 95, y), (x + 140, y - 35), (x + 140, y + 35)], '#ff9ec4', 5)
    g += e(x, y, 100, 70, '#ffb3d1', 6)
    for k in range(3):
        g += line(x - 60 + k * 50, y - 60, x - 30 + k * 50, y + 60, '#ffffff', 10, 0.7)
    g += face(x, y, 36, 'happy')
    g += ef(x - 30, y + 80, 18, 10, '#ffb3d1') + ef(x + 40, y + 76, 12, 8, '#ffb3d1')
    return g

def gm_e2():  # Bandit Beetle
    x, y = 420, 870
    g = ''
    for k in (-1, 0, 1):
        g += line(x + k * 40, y + 40, x + k * 55, y + 75, O, 6)
    g += e(x, y, 78, 62, '#3f6bd8', 6) + line(x, y - 60, x, y + 60, O, 4)
    g += e(x, y - 66, 44, 32, '#2f3350', 5)
    g += f'<rect x="{x - 42}" y="{y - 80}" width="84" height="22" rx="10" fill="#1a1a2a"/>'
    g += cf(x - 18, y - 69, 7, '#ffffff') + cf(x + 18, y - 69, 7, '#ffffff')
    g += f'<path d="M{x - 12},{y - 48} Q{x},{y - 40} {x + 14},{y - 50}" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>'
    # stolen feather
    g += p(f'M{x + 70},{y - 30} Q{x + 140},{y - 110} {x + 110},{y - 150} Q{x + 80},{y - 90} {x + 70},{y - 30}Z', '#f5a93a', 4)
    return g


# ---------------------------------------------------------------- 4. Lotus Lagoon
def lg_scenery():
    g = [sky('lg')]
    # waterfall from a floating rock
    g.append(p('M60,250 Q160,200 280,250 L230,330 Q160,360 100,330Z', '#b7a6e0'))
    g.append(f'<rect x="140" y="320" width="70" height="560" fill="#bfe8ff" opacity="0.85"/>')
    for k in range(5):
        g.append(line(150 + k * 13, 340 + k * 40, 150 + k * 13, 420 + k * 60, '#ffffff', 4, 0.8))
    g.append(cloud(175, 860, 220, 70, '#ffffff', op=0.9))
    # mist
    for (x, y, w) in [(600, 300, 500), (900, 520, 360)]:
        g.append(ef(x, y, w / 2, 40, '#ffffff', op=0.35))
    # lagoon water
    g.append(f'<path d="M0,800 Q540,760 1080,800 L1080,1080 L0,1080Z" fill="#8fd0e8" stroke="{O}" stroke-width="6"/>')
    g.append(f'<path d="M0,860 Q540,830 1080,860 L1080,1080 L0,1080Z" fill="#7cc0dc"/>')
    for (x, y) in [(120, 960), (520, 1000), (880, 950)]:
        g.append(f'<path d="M{x - 40},{y} q20,-12 40,0 t40,0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.8"/>')
    # lotus pads and flowers
    for (x, y, s) in [(700, 820, 1), (960, 860, 0.8), (90, 900, 0.7)]:
        g.append(e(x, y, 90 * s, 26 * s, '#6fd38a', 5))
        for (dx, h, col) in [(-24, 50, '#ffd6e6'), (24, 50, '#ffd6e6'), (0, 70, '#ffb3cf')]:
            g.append(poly([(x + dx * s - 18 * s, y - 10 * s), (x + dx * s + 18 * s, y - 10 * s), (x + dx * s, y - h * s)], col, 4))
    return ''.join(g)

def lg_boss():
    cx, cy = 640, 520
    g = []
    g.append(cf(cx, cy, 300, '#ffffff', 0.18))
    # tail
    g.append(p(f'M{cx - 230},{cy + 10} L{cx - 380},{cy - 110} Q{cx - 330},{cy + 10} {cx - 380},{cy + 140}Z', '#f3f0f8', 7))
    # body
    g.append(e(cx, cy, 250, 150, '#f6f2fa', 8))
    # koi patches, some storm-sick grey-purple
    g.append(ef(cx - 70, cy - 70, 70, 45, '#ff8a5c'))
    g.append(ef(cx + 60, cy + 60, 60, 38, '#ff8a5c'))
    g.append(ef(cx - 120, cy + 50, 60, 40, '#8f8bb3', op=0.9))
    g.append(ef(cx + 20, cy - 10, 45, 30, '#8f8bb3', op=0.8))
    # fins
    g.append(p(f'M{cx - 20},{cy - 140} Q{cx + 40},{cy - 230} {cx + 110},{cy - 135}', '#ffd0bb', 6))
    g.append(p(f'M{cx + 40},{cy + 140} Q{cx + 60},{cy + 220} {cx + 130},{cy + 130}', '#ffd0bb', 6))
    # head and face (sad: needs healing)
    g.append(face(cx + 150, cy - 10, 70, 'sad'))
    # whiskers
    g.append(f'<path d="M{cx + 230},{cy + 30} q40,10 60,60" fill="none" stroke="{O}" stroke-width="5" stroke-linecap="round"/>')
    g.append(f'<path d="M{cx + 220},{cy + 40} q20,30 10,80" fill="none" stroke="{O}" stroke-width="5" stroke-linecap="round"/>')
    # storm cloud over its head + heal sparkles
    g.append(cloud(cx + 40, cy - 220, 200, 70, '#8f8bb3', sw=5))
    g.append(sparkles([(cx - 260, cy - 180, 18), (cx + 300, cy - 150, 14), (cx - 200, cy + 190, 12)], '#b8f0c8'))
    return ''.join(g)

def lg_e1():  # Mud Puddle
    x, y = 220, 840
    g = ef(x, y + 50, 130, 24, '#7cc0dc')
    g += p(f'M{x - 90},{y + 50} C{x - 90},{y - 40} {x - 40},{y - 70} {x},{y - 70} C{x + 40},{y - 70} {x + 90},{y - 40} {x + 90},{y + 50}Z', '#9a7650')
    g += cf(x + 40, y - 40, 14, '#b89670')
    g += face(x, y - 5, 38, 'sly')
    return g

def lg_e2():  # Buzzling
    x, y = 420, 820
    g = e(x - 40, y - 50, 40, 26, '#dff4ff', 4, -30, 0.9) + e(x + 40, y - 50, 40, 26, '#dff4ff', 4, 30, 0.9)
    g += c(x, y, 50, '#c08ae8', 6)
    g += line(x, y + 30, x, y + 30, O, 1)
    g += p(f'M{x - 6},{y + 22} L{x},{y + 90} L{x + 6},{y + 22}Z', '#3a2f52', 4)
    g += face(x, y - 6, 30, 'grumpy')
    return g


# ---------------------------------------------------------------- 5. Windcrest Peak
def wp_scenery():
    g = [sky('wp')]
    g.append(poly([(-40, 840), (300, 330), (560, 840)], '#c9b8a8'))
    g.append(poly([(210, 470), (300, 330), (380, 460), (330, 440), (290, 480), (250, 450)], '#ffffff', 5))
    g.append(poly([(480, 840), (860, 260), (1140, 840)], '#b59a86'))
    g.append(poly([(760, 420), (860, 260), (960, 410), (900, 390), (860, 430), (810, 395)], '#ffffff', 5))
    # banners
    for (x, col) in [(120, '#f2c84b'), (980, '#e0705a')]:
        g.append(rr(x - 6, 560, 12, 280, 5, '#8a5a30', 5))
        g.append(p(f'M{x + 6},{570} L{x + 90},{590} L{x + 70},{625} L{x + 90},{660} L{x + 6},{650}Z', col, 5))
    # wind swirls
    for (x, y, s) in [(420, 230, 1), (640, 560, 0.8), (980, 470, 0.7)]:
        g.append(f'<path d="M{x - 90 * s},{y} H{x + 30 * s} a{26 * s},{26 * s} 0 1 0 -{26 * s},-{26 * s}" fill="none" stroke="#ffffff" stroke-width="{9 * s}" stroke-linecap="round" opacity="0.85"/>')
    # snowflakes
    g.append(sparkles([(80, 200, 10), (560, 140, 8), (720, 210, 9), (1020, 120, 10), (200, 600, 7)], '#ffffff'))
    # snowy ground
    g.append(f'<path d="M0,830 Q270,800 540,830 T1080,830 L1080,1080 L0,1080Z" fill="#ffffff" stroke="{O}" stroke-width="6"/>')
    g.append(f'<path d="M0,880 Q270,860 540,880 T1080,880 L1080,1080 L0,1080Z" fill="#e8f2ff"/>')
    return ''.join(g)

def wp_boss():
    cx, cy = 660, 520
    g = []
    # legs
    for dx in (-110, -40, 50, 120):
        g.append(rr(cx + dx - 20, cy + 110, 40, 120, 14, '#b9a690', 6))
        g.append(rr(cx + dx - 24, cy + 210, 48, 30, 10, '#5a4a40', 5))
    # body (shaggy) + ice armour
    g.append(e(cx, cy + 60, 220, 120, '#efe6da', 8))
    for k in range(6):
        g.append(cf(cx - 180 + k * 72, cy + 150, 30, '#efe6da'))
    g.append(p(f'M{cx - 150},{cy - 10} L{cx - 60},{cy - 70} L{cx + 40},{cy - 60} L{cx + 140},{cy - 10} L{cx + 100},{cy + 70} L{cx - 110},{cy + 70}Z', '#bfe8ff', 6, 0.95))
    g.append(line(cx - 60, cy - 50, cx - 30, cy + 50, '#ffffff', 6, 0.8) + line(cx + 40, cy - 45, cx + 60, cy + 40, '#ffffff', 6, 0.8))
    # head
    hx, hy = cx + 200, cy - 60
    g.append(e(hx, hy, 85, 95, '#efe6da', 8))
    # ice horns curling
    for sx in (-1, 1):
        g.append(p(f'M{hx + sx * 40},{hy - 70} C{hx + sx * 140},{hy - 150} {hx + sx * 170},{hy - 30} {hx + sx * 100},{hy - 10} C{hx + sx * 140},{hy - 60} {hx + sx * 100},{hy - 100} {hx + sx * 50},{hy - 40}Z', '#a8dcff', 6))
    g.append(face(hx, hy, 60, 'grumpy'))
    # beard
    g.append(p(f'M{hx - 30},{hy + 70} Q{hx},{hy + 140} {hx + 30},{hy + 70}Z', '#ffffff', 5))
    # avalanche snowballs
    for (x, y, r) in [(cx - 280, cy + 210, 40), (cx - 340, cy + 150, 26)]:
        g.append(c(x, y, r, '#ffffff', 6))
    return ''.join(g)

def wp_e1():  # Snowball Pika
    x, y = 210, 830
    g = c(x, y, 85, '#ffffff', 6)
    g += cf(x - 30, y - 40, 20, '#e8f2ff')
    for sx in (-1, 1):
        g += e(x + sx * 34, y - 46, 18, 22, '#c9a882', 5)
    g += e(x, y - 8, 46, 38, '#d8b892', 5)
    g += face(x, y - 10, 26, 'happy')
    return g

def wp_e2():  # Gust Imp
    x, y = 420, 820
    g = f'<path d="M{x - 70},{y + 60} Q{x - 20},{y + 40} {x - 40},{y + 80} Q{x + 10},{y + 70} {x},{y + 100}" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.9"/>'
    g += c(x, y, 58, '#b8f0d8', 6)
    g += f'<path d="M{x - 30},{y - 50} q30,-60 70,-20" fill="none" stroke="{O}" stroke-width="6" stroke-linecap="round"/>'
    g += p(f'M{x - 40},{y - 48} L{x - 54},{y - 86} L{x - 20},{y - 56}Z', '#b8f0d8', 5)
    g += face(x, y, 32, 'sly')
    g += f'<path d="M{x + 60},{y - 10} q30,-8 50,10" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
    return g


# ---------------------------------------------------------------- 6. Storm Eye
def se_scenery():
    g = [sky('se')]
    # swirl rings
    for k in range(5):
        r = 120 + k * 110
        g.append(f'<circle cx="640" cy="440" r="{r}" fill="none" stroke="#6f5aa8" stroke-width="{26 - k * 3}" stroke-dasharray="{r * 0.9} {r * 0.5}" opacity="{0.5 - k * 0.06}" transform="rotate({k * 25} 640 440)"/>')
    # floating rubble
    for (x, y, s, r) in [(120, 260, 50, 15), (960, 180, 40, -20), (180, 620, 36, 30), (1000, 640, 46, 10)]:
        g.append(poly([(x - s, y), (x - s * 0.3, y - s * 0.8), (x + s * 0.9, y - s * 0.4), (x + s * 0.7, y + s * 0.6), (x - s * 0.5, y + s * 0.7)], '#5d5476', 5))
    g.append(bolt(90, 70, 110) + bolt(1000, 330, 80))
    # dark cloud floor
    g.append(cloud_floor(850, '#4e4870', '#3b3558'))
    return ''.join(g)

def se_boss():
    cx, cy = 650, 470
    g = []
    g.append(cf(cx, cy - 20, 260, '#ffe066', 0.12))
    g.append(cloud(cx, cy + 40, 520, 300, '#3e3860', sw=8))
    g.append(cf(cx - 120, cy - 70, 60, '#565080'))
    # crown of lightning
    g.append(poly([(cx - 150, cy - 140), (cx - 110, cy - 250), (cx - 60, cy - 160), (cx, cy - 280), (cx + 60, cy - 160), (cx + 110, cy - 250), (cx + 150, cy - 140)], '#ffe066', 7))
    g.append(cf(cx, cy - 190, 16, '#ff8fb0') + cf(cx - 100, cy - 175, 10, '#8fd0ff') + cf(cx + 100, cy - 175, 10, '#8fd0ff'))
    # glowing eyes, a little sad underneath the anger
    for sx in (-1, 1):
        g.append(ef(cx + sx * 90, cy + 20, 40, 52, '#ffe680'))
        g.append(ef(cx + sx * 90, cy + 26, 20, 28, '#fff8d8'))
        g.append(line(cx + sx * 150, cy - 50, cx + sx * 40, cy - 30, '#ffe680', 10))
    g.append(f'<path d="M{cx - 60},{cy + 120} Q{cx},{cy + 90} {cx + 60},{cy + 120}" fill="none" stroke="#ffe680" stroke-width="10" stroke-linecap="round"/>')
    # storm arms
    g.append(f'<path d="M{cx - 290},{cy + 60} q-80,-40 -60,-140" fill="none" stroke="#3e3860" stroke-width="40" stroke-linecap="round"/>')
    g.append(f'<path d="M{cx + 290},{cy + 60} q80,-40 60,-140" fill="none" stroke="#3e3860" stroke-width="40" stroke-linecap="round"/>')
    g.append(bolt(cx - 360, cy - 140, 70) + bolt(cx + 360, cy - 150, 70))
    g.append(text(cx, cy + 230, 'heal  or  defeat?', 34, '#ffe680', 900, 'middle', '#3e3860', 8))
    return ''.join(g)

def se_e1():  # Thunder Imp
    x, y = 210, 820
    g = poly(star_pts(x, y, 95, 62, 8, -90), '#ffe066', 6)
    g += c(x, y, 56, '#ffd034', 0)
    g += face(x, y, 34, 'angry')
    g += bolt(x + 70, y + 60, 40)
    return g

def se_e2():  # Dark Puff
    x, y = 420, 870
    return cloud(x, y, 160, 100, '#4e4870', sw=6) + face(x, y + 4, 40, 'angry', '#ffe680') + bolt(x - 10, y - 100, 34)


# ---------------------------------------------------------------- 7. Night Sky
def ns_scenery():
    g = [sky('ns')]
    import random
    rnd = random.Random(7)
    for _ in range(70):
        g.append(cf(rnd.randint(0, 1080), rnd.randint(160, 800), rnd.choice([2, 2, 3, 4]), '#ffffff', rnd.choice([0.5, 0.8, 1])))
    # friendly moon
    g.append(cf(880, 230, 150, '#fff8d8', 0.15))
    g.append(c(880, 230, 105, '#fff3c0', 6))
    g.append(cf(850, 190, 18, '#f2e2a0') + cf(910, 270, 12, '#f2e2a0'))
    g.append(face(880, 240, 40, 'sleepy'))
    # walkable constellation
    pts = [(80, 520), (220, 470), (330, 560), (460, 500)]
    for a, b in zip(pts, pts[1:]):
        g.append(line(a[0], a[1], b[0], b[1], '#bfe2ff', 4, 0.7))
    for x, y in pts:
        g.append(poly(star_pts(x, y, 16, 7), '#fff3a8', 3))
    g.append(cloud_floor(860, '#3e4a8a', '#2f3870'))
    return ''.join(g)

def ns_boss():
    cx, cy = 640, 540
    g = []
    # big dark wings with star holes
    for sx in (-1, 1):
        g.append(p(f'M{cx},{cy - 20} C{cx + sx * 160},{cy - 280} {cx + sx * 380},{cy - 260} {cx + sx * 360},{cy - 60} C{cx + sx * 350},{cy + 40} {cx + sx * 200},{cy + 40} {cx},{cy + 20}Z', '#3a2f6a', 8))
        g.append(p(f'M{cx},{cy + 20} C{cx + sx * 180},{cy + 40} {cx + sx * 300},{cy + 120} {cx + sx * 240},{cy + 220} C{cx + sx * 160},{cy + 260} {cx + sx * 60},{cy + 140} {cx},{cy + 60}Z', '#2f2758', 8))
        for (dx, dy, r) in [(200, -150, 26), (290, -90, 16), (150, -60, 12), (200, 140, 18)]:
            g.append(poly(star_pts(cx + sx * dx, cy + dy, r, r * 0.45), '#ffe9a8', 3))
    # fluffy body
    g.append(e(cx, cy + 40, 80, 150, '#8a7fc0', 8))
    for k in range(4):
        g.append(line(cx - 60, cy - 10 + k * 50, cx + 60, cy - 10 + k * 50, '#6f64a8', 8))
    g.append(c(cx, cy - 120, 85, '#a89ed8', 8))
    # feathery antennae
    for sx in (-1, 1):
        g.append(f'<path d="M{cx + sx * 30},{cy - 195} q{sx * 40},-90 {sx * 110},-100" fill="none" stroke="{O}" stroke-width="6" stroke-linecap="round"/>')
        g.append(e(cx + sx * 140, cy - 296, 26, 14, '#d8d0ff', 5))
    g.append(face(cx, cy - 115, 62, 'grumpy', '#2a1e4e'))
    return ''.join(g)

def ns_e1():  # Star Sprite
    x, y = 210, 830
    g = cf(x, y, 110, '#fff3a8', 0.15)
    g += poly(star_pts(x, y, 95, 48, 5), '#fff3a8', 6)
    g += face(x, y + 8, 30, 'happy')
    return g

def ns_e2():  # Shadow Bat
    x, y = 430, 850
    g = p(f'M{x},{y} C{x - 60},{y - 60} {x - 130},{y - 40} {x - 150},{y - 10} C{x - 120},{y - 10} {x - 110},{y + 20} {x - 90},{y + 30} C{x - 70},{y + 10} {x - 50},{y + 30} {x},{y + 20}Z', '#3a2f6a', 5)
    g += p(f'M{x},{y} C{x + 60},{y - 60} {x + 130},{y - 40} {x + 150},{y - 10} C{x + 120},{y - 10} {x + 110},{y + 20} {x + 90},{y + 30} C{x + 70},{y + 10} {x + 50},{y + 30} {x},{y + 20}Z', '#3a2f6a', 5)
    g += c(x, y, 52, '#4a3f7a', 6)
    for sx in (-1, 1):
        g += poly([(x + sx * 20, y - 44), (x + sx * 40, y - 90), (x + sx * 46, y - 36)], '#4a3f7a', 5)
    g += face(x, y, 28, 'sly', '#ffe680')
    return g


# ---------------------------------------------------------------- 8. Sunken Isles
def si_scenery():
    g = [sky('si')]
    # light rays from above
    for k in range(5):
        x = 150 + k * 210
        g.append(pf(f'M{x},0 L{x + 60},0 L{x + 160},700 L{x + 40},700Z', '#ffffff', 0.12))
    # ruins: broken arch and columns
    g.append(rr(90, 470, 70, 330, 8, '#cfc8b8') + rr(80, 450, 90, 30, 8, '#bfb6a2'))
    g.append(rr(260, 560, 70, 240, 8, '#cfc8b8') + rr(250, 540, 90, 30, 8, '#bfb6a2'))
    g.append('<path d="M110,470 Q210,380 310,470" fill="none" stroke="#4a3f5c" stroke-width="40" stroke-linecap="round"/>')
    g.append('<path d="M110,470 Q210,380 310,470" fill="none" stroke="#cfc8b8" stroke-width="28" stroke-linecap="round"/>')
    g.append(rr(296, 456, 50, 24, 6, '#bfb6a2', 5))
    # cloud coral
    for (x, y, col) in [(900, 800, '#ffb3cf'), (1010, 760, '#ffd8a8'), (720, 820, '#c8b8ff')]:
        for k in range(3):
            g.append(c(x - 30 + k * 30, y - k * 40, 24 - k * 3, col, 4))
    # bubbles
    for (x, y, r) in [(560, 300, 14), (590, 240, 9), (420, 200, 11), (980, 380, 12), (1000, 330, 7)]:
        g.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" fill-opacity="0.25" stroke="#ffffff" stroke-width="3"/>')
    # cloud-sea floor
    g.append(cloud_floor(850, '#d8f0ff', '#b8dcf0'))
    return ''.join(g)

def si_boss():
    cx, base = 680, 820
    g = []
    # light beam
    g.append(pf(f'M{cx},{base - 520} L{cx - 560},{base - 760} L{cx - 600},{base - 420}Z', '#fff3a8', 0.45))
    # tower
    g.append(p(f'M{cx - 130},{base} L{cx - 90},{base - 440} L{cx + 90},{base - 440} L{cx + 130},{base}Z', '#efe8dc', 8))
    for k in range(3):
        y = base - 120 - k * 120
        g.append(f'<path d="M{cx - 125 + k * 12},{y} L{cx + 125 - k * 12},{y} L{cx + 121 - k * 12},{y - 40} L{cx - 121 + k * 12},{y - 40}Z" fill="#e0705a" stroke="{O}" stroke-width="5"/>')
    # lamp room
    g.append(rr(cx - 100, base - 540, 200, 110, 20, '#fff3a8', 8))
    g.append(c(cx, base - 485, 34, '#ffe066', 5))
    g.append(p(f'M{cx - 120},{base - 540} L{cx},{base - 640} L{cx + 120},{base - 540}Z', '#5b8ff0', 8))
    # face on the tower
    g.append(face(cx, base - 300, 80, 'grumpy'))
    # stony arms
    for sx in (-1, 1):
        g.append(e(cx + sx * 200, base - 200, 60, 90, '#cfc8b8', 7, sx * 20))
        g.append(c(cx + sx * 220, base - 100, 50, '#bfb6a2', 7))
    # seaweed and barnacles
    g.append(f'<path d="M{cx - 60},{base} q-30,-60 0,-110 t0,-100" fill="none" stroke="#6fd38a" stroke-width="12" stroke-linecap="round"/>')
    g.append(c(cx + 60, base - 60, 14, '#d9c7a8', 4) + c(cx + 84, base - 40, 10, '#d9c7a8', 4))
    return ''.join(g)

def si_e1():  # Cloud Jelly
    x, y = 210, 800
    g = ''
    for k in range(5):
        xx = x - 60 + k * 30
        g += f'<path d="M{xx},{y + 20} q-14,40 0,70 t0,60" fill="none" stroke="#c8b8ff" stroke-width="8" stroke-linecap="round"/>'
    g += p(f'M{x - 90},{y + 30} C{x - 90},{y - 80} {x + 90},{y - 80} {x + 90},{y + 30} Q{x},{y + 60} {x - 90},{y + 30}Z', '#e6dcff', 6)
    g += ef(x - 30, y - 30, 24, 14, '#ffffff', op=0.7)
    g += face(x, y, 34, 'calm')
    return g

def si_e2():  # Rust Crab
    x, y = 420, 880
    g = ''
    for sx in (-1, 1):
        for k in range(3):
            g += line(x + sx * 40, y + 10 + k * 10, x + sx * (90 + k * 12), y + 50 + k * 12, O, 6)
        g += e(x + sx * 105, y - 60, 34, 26, '#d07a4a', 5)
        g += poly([(x + sx * 120, y - 80), (x + sx * 150, y - 100), (x + sx * 140, y - 60)], '#d07a4a', 4)
        g += line(x + sx * 60, y - 30, x + sx * 90, y - 50, O, 7)
    g += e(x, y, 76, 54, '#c86a3c', 6)
    g += cf(x - 34, y + 12, 9, '#a85a30') + cf(x + 30, y + 20, 7, '#a85a30') + cf(x + 10, y - 30, 6, '#a85a30')
    for sx in (-1, 1):
        g += line(x + sx * 20, y - 50, x + sx * 26, y - 80, O, 5) + c(x + sx * 26, y - 88, 12, '#ffffff', 4) + cf(x + sx * 27, y - 86, 6, NAVY)
    g += f'<path d="M{x - 16},{y - 10} Q{x},{y + 2} {x + 16},{y - 10}" fill="none" stroke="{NAVY}" stroke-width="5" stroke-linecap="round"/>'
    return g


# ---------------------------------------------------------------- stage table
STAGES = [
    dict(id='01-cloud-kingdom', name='Cloud Kingdom', name_id='Kerajaan Awan', clan=None, accent='#e0608f',
         defs=grad('ck', '#9fd4ff', '#ffe6f2'), scenery=ck_scenery, boss=ck_boss, enemy1=ck_e1, enemy2=ck_e2,
         boss_name='Grumble Nimbus', e1_name='Storm Puff', e2_name='Drizzle Drop',
         boss_tag=(640, 820), e1_tag=(200, 960), e2_tag=(410, 1000),
         rune='Wind', rune_color='#4fb36a', rune_icon=icon_wind),
    dict(id='02-lantern-library', name='Lantern Library', name_id='Pustaka Lentera', clan='Wangsa Celepuk', accent='#6a5fae',
         defs=grad('ll', '#4a3f8a', '#c8a8e8'), scenery=ll_scenery, boss=ll_boss, enemy1=ll_e1, enemy2=ll_e2,
         boss_name='The Runaway Codex', e1_name='Ink Blot', e2_name='Paper Moth',
         boss_tag=(650, 820), e1_tag=(200, 960), e2_tag=(420, 1000),
         rune='Light', rune_color='#f2c84b', rune_icon=icon_light),
    dict(id='03-glitter-market', name='Glitter Market', name_id='Pasar Kilau', clan='Wangsa Murai', accent='#3f6bd8',
         defs=grad('gm', '#22285a', '#6a4f9a'), scenery=gm_scenery, boss=gm_boss, enemy1=gm_e1, enemy2=gm_e2,
         boss_name='Baron Gemguzzler', e1_name='Sticky Taffy', e2_name='Bandit Beetle',
         boss_tag=(650, 790), e1_tag=(210, 930), e2_tag=(430, 1000),
         rune='Fire', rune_color='#e0482f', rune_icon=icon_fire),
    dict(id='04-lotus-lagoon', name='Lotus Lagoon', name_id='Laguna Teratai', clan='Wangsa Bangau', accent='#2f9a8a',
         defs=grad('lg', '#a8e6e0', '#f0fff4'), scenery=lg_scenery, boss=lg_boss, enemy1=lg_e1, enemy2=lg_e2,
         boss_name='Murky Koi  (heal it!)', e1_name='Mud Puddle', e2_name='Buzzling',
         boss_tag=(640, 760), e1_tag=(220, 960), e2_tag=(430, 1000),
         rune='Bubble', rune_color='#5bb8e0', rune_icon=icon_bubble),
    dict(id='05-windcrest-peak', name='Windcrest Peak', name_id='Puncak Angin', clan='Wangsa Elang', accent='#c46a2a',
         defs=grad('wp', '#8fc0ff', '#e8f4ff'), scenery=wp_scenery, boss=wp_boss, enemy1=wp_e1, enemy2=wp_e2,
         boss_name='Old Frostfang', e1_name='Snowball Pika', e2_name='Gust Imp',
         boss_tag=(660, 800), e1_tag=(210, 960), e2_tag=(430, 1000),
         rune='Frost', rune_color='#4f9be0', rune_icon=icon_frost),
    dict(id='06-storm-eye', name='Storm Eye', name_id='Mata Badai', clan=None, accent='#5a3fa8',
         defs=grad('se', '#2a2448', '#5a4a8a'), scenery=se_scenery, boss=se_boss, enemy1=se_e1, enemy2=se_e2,
         boss_name='The Storm King', e1_name='Thunder Imp', e2_name='Dark Puff',
         boss_tag=(650, 790), e1_tag=(210, 960), e2_tag=(420, 1000),
         rune='Thunder', rune_color='#e0b020', rune_icon=icon_thunder),
    dict(id='07-night-sky', name='Night Sky', name_id='Langit Malam', clan='after the main quest', accent='#3a4aa8',
         defs=grad('ns', '#141a40', '#3a3f80'), scenery=ns_scenery, boss=ns_boss, enemy1=ns_e1, enemy2=ns_e2,
         boss_name='Gloomwing', e1_name='Star Sprite', e2_name='Shadow Bat',
         boss_tag=(640, 820), e1_tag=(210, 960), e2_tag=(430, 1000),
         rune='Star', rune_color='#f2c84b', rune_icon=icon_star),
    dict(id='08-sunken-isles', name='Sunken Isles', name_id='Pulau Tenggelam', clan='after the main quest', accent='#2a7ab0',
         defs=grad('si', '#6ab8e0', '#dff4ff'), scenery=si_scenery, boss=si_boss, enemy1=si_e1, enemy2=si_e2,
         boss_name='Lighthouse Golem', e1_name='Cloud Jelly', e2_name='Rust Crab',
         boss_tag=(680, 860), e1_tag=(210, 960), e2_tag=(430, 1000),
         rune='Tide', rune_color='#2a8ac8', rune_icon=icon_tide),
]


def render_pngs(paths):
    """Render SVGs to PNG with headless Chromium (uses the Nunito font if found)."""
    from playwright.sync_api import sync_playwright
    os.makedirs(OUT_PNG, exist_ok=True)
    font = '/tmp/fonts/package/files/nunito-latin-900-normal.woff2'
    font800 = '/tmp/fonts/package/files/nunito-latin-800-normal.woff2'
    css = ''
    if os.path.exists(font):
        css = (f"@font-face{{font-family:Nunito;font-weight:900;src:url(file://{font})}}"
               f"@font-face{{font-family:Nunito;font-weight:800;src:url(file://{font800})}}")
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page(viewport={'width': 1080, 'height': 1080})
        for svg in paths:
            html = f'<html><head><style>{css} body{{margin:0}}</style></head><body>{open(svg).read()}</body></html>'
            pg.set_content(html)
            pg.wait_for_timeout(150)
            out = os.path.join(OUT_PNG, os.path.basename(svg).replace('.svg', '.png'))
            pg.screenshot(path=out)
        b.close()


def main():
    os.makedirs(OUT_SVG, exist_ok=True)
    paths = []
    only = sys.argv[1:]
    for s in STAGES:
        if only and not any(o in s['id'] for o in only):
            continue
        path = os.path.join(OUT_SVG, s['id'] + '.svg')
        open(path, 'w').write(card(s))
        paths.append(path)
    render_pngs(paths)
    print(f'{len(paths)} stage cards -> {os.path.relpath(OUT_SVG, ROOT)} (PNG previews in {os.path.relpath(OUT_PNG, ROOT)})')


if __name__ == '__main__':
    main()
