# Sprite tools — Garuda

Garuda is a small three.js model (toon shading, outline shells). We render it in headless Chromium and turn the result into game sprites.

## Setup (once per session)
```bash
cd tools/sprite
npm install                       # three 0.160.0
pip install playwright            # if missing (add --break-system-packages in the cloud)
python3 -m playwright install chromium
```

## Render
```bash
python3 capture.py                                # all forms, 1024 px, three-quarter view -> out/hq/
python3 capture.py --forms base --ry 0 --size 512 # base form facing the camera
```
`garuda.html?forms=base,frost&ry=0.6&size=1024` also opens in a normal browser.

## Game rig (paper-doll parts)
```bash
python3 parts.py                  # -> ../../assets/sprites/garuda-rig.png, .json, .rig.json
```
Renders every part on its own with the same camera, plus the joint each part turns around (`JOINTS` in `model.js`). The game (`src/entities/GarudaRig.js`) stacks them: cape, crest, far wing, far foot, body, near foot, near wing. Parts are tagged in `build()` by the `tag` variable; a new part needs a tag, a joint and a layer.

## Finish
```bash
python3 finish.py out/hq/*.png --mode smooth --height 280 --out out/sprites   # game sprite (show at half size)
python3 finish.py out/hq/*.png --mode pixel --size 112 --out out/pixel        # pixel-art variant
```

## Change the model
Edit `build()` and the `FORMS` table in `model.js` (shared by `garuda.html` and `parts.html`), then rerun `parts.py`. Keep the rules in `CLAUDE.md` (round chibi bird, not the national emblem).

`out/` and `node_modules/` are not committed.
