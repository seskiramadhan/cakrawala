"""Turn raw renders into game sprites.

smooth (default): crop to the character and downscale to --height px (HQ look, shown at half size in game).
pixel: downscale to --size px, hard alpha, one shared palette for all files, 1px dark outline.

Usage: python3 finish.py out/hq/*.png --mode smooth --height 280 --out out/sprites
       python3 finish.py out/hq/*.png --mode pixel --size 112 --colors 48 --out out/pixel
"""
import argparse, os
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("files", nargs="+")
ap.add_argument("--mode", choices=["smooth", "pixel"], default="smooth")
ap.add_argument("--height", type=int, default=280)
ap.add_argument("--size", type=int, default=112)
ap.add_argument("--colors", type=int, default=48)
ap.add_argument("--out", default="out/sprites")
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
name = lambda f: os.path.splitext(os.path.basename(f))[0]

if a.mode == "smooth":
    for f in a.files:
        im = Image.open(f).convert("RGBA")
        im = im.crop(im.getbbox())
        w = round(im.width * a.height / im.height)
        im.resize((w, a.height), Image.LANCZOS).save(os.path.join(a.out, name(f) + ".png"))
else:
    S, OL = a.size, (58, 30, 20, 255)
    ims = []
    for f in a.files:
        im = Image.open(f).convert("RGBA").resize((S, S), Image.LANCZOS)
        px = im.load()
        for y in range(S):
            for x in range(S):
                r, g, b, al = px[x, y]
                px[x, y] = (r, g, b, 255) if al > 110 else (0, 0, 0, 0)
        ims.append(im)
    strip = Image.new("RGB", (S * len(ims), S), (255, 0, 255))
    for i, im in enumerate(ims):
        strip.paste(im.convert("RGB"), (i * S, 0), im)
    pal = strip.quantize(colors=a.colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    for f, im in zip(a.files, ims):
        q = im.convert("RGB").quantize(palette=pal, dither=Image.Dither.NONE).convert("RGBA")
        q.putalpha(im.getchannel("A"))
        p, al = q.load(), im.getchannel("A").load()
        for y in range(S):
            for x in range(S):
                if al[x, y] == 0 and any(0 <= x + dx < S and 0 <= y + dy < S and al[x + dx, y + dy] > 0
                                         for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    p[x, y] = OL
        q.crop(q.getbbox()).save(os.path.join(a.out, name(f) + ".png"))
print("done:", len(a.files), "files ->", a.out)
