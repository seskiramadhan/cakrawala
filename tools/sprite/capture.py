"""Render Garuda forms from garuda.html in headless Chromium and save PNGs.

Usage: python3 capture.py [--size 1024] [--ry 0.6] [--forms base,frost,fire,wind] [--out out/hq]
Needs: npm install (three), pip install playwright, playwright install chromium.
"""
import argparse, asyncio, base64, os, subprocess, time
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument("--size", type=int, default=1024)
ap.add_argument("--ry", type=float, default=0.6)
ap.add_argument("--forms", default="base,frost,fire,wind")
ap.add_argument("--out", default="out/hq")
ap.add_argument("--port", type=int, default=8127)
a = ap.parse_args()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width": a.size + 50, "height": a.size + 50})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"http://localhost:{a.port}/garuda.html?size={a.size}&ry={a.ry}&forms={a.forms}")
        await pg.wait_for_function("window.DONE===true", timeout=90000)
        out = await pg.evaluate("window.OUT")
        os.makedirs(os.path.join(HERE, a.out), exist_ok=True)
        for name, data in out.items():
            open(os.path.join(HERE, a.out, f"{name}.png"), "wb").write(base64.b64decode(data.split(",")[1]))
        print("saved", list(out), "to", a.out, "errors:", errs[:5])
        await b.close()

srv = subprocess.Popen(["python3", "-m", "http.server", str(a.port)], cwd=HERE,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    asyncio.run(main())
finally:
    srv.terminate()
