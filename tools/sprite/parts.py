"""Render Garuda's rig parts and pack them for the game.

Usage: python3 parts.py [--height 300] [--ry 0.6] [--out ../../assets/sprites]
Writes garuda-rig.png (atlas), garuda-rig.json (Phaser atlas) and garuda-rig.rig.json
(pivot and place of every part, in atlas pixels, relative to the ground point between the feet).
Needs: npm install (three), pip install playwright, playwright install chromium.
"""
import argparse, asyncio, base64, io, json, os, subprocess, time
from PIL import Image
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument("--size", type=int, default=1024)
ap.add_argument("--height", type=int, default=300, help="height of the whole bird in the atlas (px)")
ap.add_argument("--ry", type=float, default=0.6)
ap.add_argument("--out", default=os.path.join(HERE, "..", "..", "assets", "sprites"))
ap.add_argument("--port", type=int, default=8128)
a = ap.parse_args()

# which joint each part turns around
PIVOT = {"body": "body", "bodyBlink": "body", "wingNear": "wingNear", "wingFar": "wingFar",
         "footNear": "footNear", "footFar": "footFar"}


async def grab():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": a.size + 50, "height": a.size + 50})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"http://localhost:{a.port}/parts.html?size={a.size}&ry={a.ry}")
        await pg.wait_for_function("window.DONE===true", timeout=120000)
        out = await pg.evaluate("window.OUT")
        await b.close()
        if errs:
            raise SystemExit(f"page errors: {errs[:3]}")
        return out


def main():
    srv = subprocess.Popen(["python3", "-m", "http.server", str(a.port)], cwd=HERE,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        out = asyncio.run(grab())
    finally:
        srv.terminate()

    imgs = {k: Image.open(io.BytesIO(base64.b64decode(v.split(",")[1]))).convert("RGBA") for k, v in out["images"].items()}
    joints = out["joints"]

    # scale so the whole base bird is --height px tall
    union = None
    for k in ("body", "wingNear", "wingFar", "footNear", "footFar", "cape_base", "crest_base"):
        bb = imgs[k].getbbox()
        union = bb if union is None else (min(union[0], bb[0]), min(union[1], bb[1]), max(union[2], bb[2]), max(union[3], bb[3]))
    s = a.height / (union[3] - union[1])
    ax, ay = joints["anchor"]

    pieces = {}
    for k, im in imgs.items():
        bb = im.getbbox()
        if not bb:
            continue
        pad = 2
        bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad))
        crop = im.crop(bb)
        w, h = max(1, round(crop.width * s)), max(1, round(crop.height * s))
        small = crop.resize((w, h), Image.LANCZOS)
        jname = PIVOT.get(k) or k.split("_")[0]
        jx, jy = joints[jname]
        pieces[k] = {
            "img": small,
            # pivot inside the frame, in px
            "pivot": [round((jx - bb[0]) * s, 2), round((jy - bb[1]) * s, 2)],
            # where the pivot sits relative to the ground point, in px
            "at": [round((jx - ax) * s, 2), round((jy - ay) * s, 2)],
        }

    # simple shelf packing
    order = sorted(pieces, key=lambda k: -pieces[k]["img"].height)
    W, x, y, row, gap = 512, 0, 0, 0, 2
    pos = {}
    for k in order:
        im = pieces[k]["img"]
        if x + im.width > W:
            x, y, row = 0, y + row + gap, 0
        pos[k] = (x, y)
        x += im.width + gap
        row = max(row, im.height)
    H = y + row
    atlas = Image.new("RGBA", (W, H))
    frames = {}
    for k, (px, py) in pos.items():
        im = pieces[k]["img"]
        atlas.paste(im, (px, py))
        frames[k] = {"frame": {"x": px, "y": py, "w": im.width, "h": im.height}, "rotated": False, "trimmed": False,
                     "spriteSourceSize": {"x": 0, "y": 0, "w": im.width, "h": im.height},
                     "sourceSize": {"w": im.width, "h": im.height}}

    os.makedirs(a.out, exist_ok=True)
    atlas.save(os.path.join(a.out, "garuda-rig.png"))
    json.dump({"frames": frames, "meta": {"image": "garuda-rig.png", "size": {"w": W, "h": H}, "scale": "1"}},
              open(os.path.join(a.out, "garuda-rig.json"), "w"), indent=1)
    rig = {"height": a.height, "ry": a.ry,
           "parts": {k: {"pivot": v["pivot"], "at": v["at"]} for k, v in sorted(pieces.items())}}
    json.dump(rig, open(os.path.join(a.out, "garuda-rig.rig.json"), "w"), indent=1)
    print(f"atlas {W}x{H}, {len(frames)} parts -> {os.path.relpath(a.out)}")


if __name__ == "__main__":
    main()
