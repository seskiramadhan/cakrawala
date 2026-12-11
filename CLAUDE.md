# CLAUDE.md — Cakrawala: Sang Garuda

Public repo for **Cakrawala: Sang Garuda**, an open-world side-scrolling sky adventure that runs in the browser.
Owner: **Ayah** (seski.ramadhan). Builder: **Claude**. Branch: **`master`** (never `main`).

## Start a session
1. Read `NEXT.md` (pending work and open decisions).
2. Read `docs/desain.md` when the task touches story, world or mechanics, and `docs/arsitektur.md` before writing code.
3. Show what's pending, then wait for Ayah to pick a task.

## The game in one paragraph
Garuda, a round fluffy bird, roams **Cakrawala**: sky islands threatened by a spreading Storm. He beats enemies and **takes their rune** to copy their power (Frost, Fire, Wind…). Four bird clans, a nest village that grows, endless events and dungeons. There is a main quest, but **no hard ending**: the world keeps going after it (Skyrim-style). Full design: `docs/desain.md`.

## Where the game is now (update this when it changes)
Playable at https://seskiramadhan.github.io/cakrawala/ (GitHub Pages from `master`; Ayah tests on iPad and iPhone).
- **Title** → **Nest Village** (home base): Garuda's eggshell nest, quest board, 4 clan plots with clan birds you can talk to, a **Sky Perch**.
- **Sky Perch → Sky Map**: tap an island to fly there. Open: Nest Village, Cloud Kingdom, and Glitter Market after the Cloud Kingdom boss. The other clan islands and Storm Eye are storm-covered "???".
- **Cloud Kingdom** (about 2–3 min, 3 areas joined by cloud doors): **Cloud Fields** (a hole to jump) → **Rainbow Bridges** (mid Sky Perch/checkpoint; Wind flower + 850-wide gap to glide over; Frost flower + Ice Spout to freeze into a step and climb a tall pillar) → **Castle Gate** (boss, then a Sky Perch at the far right to fly home; it does nothing during the fight). Falling in a hole costs 1 heart and returns Garuda to the last safe spot. Small enemies stay beaten until you revisit or rest. Storm Puffs (give **Wind**) and Drizzle Drops (give **Frost**). Beat one → a rune orb drops → take it (action button) → Garuda changes form. Wind: peck shoots gusts, hold jump to glide. Frost: big ice slash freezes enemies into ice blocks you can stand on (hit a frozen one with anything else to shatter it). Taking a new rune replaces the old one, which **fades away** (no orb drops). Let go of a rune with V / LB / tapping the rune badge (it fades too). A second rune slot may come later from the Rune Shrine.
- **Glitter Market** (Wangsa Murai's night market, own song, wooden boardwalk look, theme `market`): **Lantern Lane** (hole, stall-roof platforms) → **Kite Rooftops** (mid perch; **Fire flower + candy wall**: dash into it with Fire to melt it; Wind flower + 700-wide gap) → **Treasure Plaza** (boss + perch). Sticky Taffy (slow caramel blob, gives **Fire**), Bandit Beetle (stops, wiggles, dashes at you, gives **Wind**). Boss **Baron Gemguzzler** (26 HP, toad on a balloon): coin shower → aims (his shadow blinks) → slams down → tired on the ground with a popped balloon (hits double) → rises → throws gems in arcs → … splits off 2 Sticky Taffies at 18 and 9 HP. Win → shard opens Windcrest Peak ("opens soon"). Data `data/islands/glitter-market.json`, code `src/entities/BaronGemguzzler.js`, `StickyTaffy.js`, `BanditBeetle.js`, `TaffyWall.js`, textures `marketTextures.js`.
- **Hearts:** 3; bumping an enemy costs 1; enemies sometimes drop a heart; at 0 Garuda rests and comes back at the island start without his rune. The current rune is saved.
- **Sound:** all sound effects plus 4 original songs (village waltz, Cloud Kingdom, Sky Map, title), made in code (`src/core/audio.js`, songs as note lists in `src/core/songs.js`). 🔊 button next to pause and on the title. Respects the iPhone silent switch. Listen without the game: `python3 tests/sound_preview.py` → `tests/out/sound/*.mp3`.
- **Boss:** walk into the Castle Gate area → arena locks → **Grumble Nimbus** (24 HP): floats over you, rains, gets tired and sinks low (hits count double, touching is safe), lightning with a warning circle, splits off 2 Storm Puffs at 16 and 8 HP. Boss music. Once beaten he **naps** in the arena (Z z); walk up to him for a **rematch** (no second shard, drops a heart). First win → **Storm Shard** → Lantern Library + Glitter Market open on the map (they say "opens soon": no place built yet). Saved (`bosses`, `shards`). Data: `data/bosses.json`, code: `src/entities/GrumbleNimbus.js`.
- **Quests + village growth:** each clan bird gives 2 jobs (`data/quests.json`): hawks = pop 5 Storm Puffs, beat Grumble Nimbus → Arena; owls = take Wind, take Frost → Rune Shrine; cranes = pick up 3 hearts, freeze 3 enemies → Healer's Tent; magpies = pop 4 Drizzle Drops, shatter 3 ice blocks → Shop. Progress toasts while playing; the **quest board** lists all jobs; talk to the bird to turn in; the last job builds their building (village redraws). Rules in `src/systems/quests.js` (tested). Save v5 (`quests`).
- **Not built yet:** Settings screen, places for the clan islands, what the new buildings do inside.
- Review helper: `?rune=frost` (or wind/fire) starts with that rune; `?village=full` shows every building.
- Garuda is a **paper-doll rig** (floppy, waddly). An orange **"New version!"** button appears when a new version is pushed.
- How it is wired (scenes, data, save, update button): `docs/arsitektur.md` › "How the game is wired today".

## Decisions (locked)
| Topic | Decision |
|---|---|
| Purpose | **A free game, made for fun.** No ads, no payments. License: all rights reserved (`LICENSE`) |
| Title | **Cakrawala: Sang Garuda**. "Sang Garuda Cakrawala" is the hero's in-game title |
| Genre | 2D side-scroller beat 'em up (left/right, jump, attack), open world, no hard ending |
| Players | **Solo first**: one hero, Garuda. Code keeps players in a list so co-op can come later (kids join as small companion birds, co-op only, never versus) |
| Learning | **None.** It's the Matematika SD mascot, but this is a pure game: no math or quizzes |
| Platform | **iPad Safari landscape first, iPhone supported.** Touch buttons + Bluetooth gamepad + keyboard. Full screen via *Add to Home Screen* (web app manifest); avoid relying on the Fullscreen API (iPhone has none; on iPad it drops gamepad buttons). Portrait shows a "rotate" screen. Layout adapts to iPad (4:3) and iPhone (wide) shapes |
| Feel | Cute and round like Kirby games, music and world flavour like Ragnarok Online. **Inspiration only** |
| Art | Smooth toon-shaded sprites rendered from a three.js model (`tools/sprite/`), pastel cloud backgrounds (`art/concept/`) |
| Tech | Browser only. **Phaser 4** (pinned 4.2.1, MIT, copy in `lib/`, no CDN), plain JavaScript ES modules, **no build step**. Music and sound made with Web Audio in code. Host: GitHub Pages from `master`. Architecture: `docs/arsitektur.md` |
| Language | **English + Bahasa Indonesia, both from day one.** Every game text lives in `lang/en.json` and `lang/id.json` (never hard-coded); starts in the device language, switch in Settings. Keep text short and simple, with icons. Indonesian/Sanskrit proper names stay in both languages (Cakrawala, Sang Garuda Cakrawala, Wangsa …) |
| Clans | **Wangsa Celepuk** (owl, scholars), **Wangsa Elang** (hawk, rangers), **Wangsa Murai** (magpie, traders and thieves), **Wangsa Bangau** (crane, healers). English text explains them ("Wangsa Elang, the Hawk Clan"). Factions to help, like Skyrim guilds, not classes |
| Garuda animation | **Paper-doll rig**, animated in code, style **floppy and waddly** (Ayah's choice). Wing = his "hand". **No cape in game** (Ayah: cuter without it; hidden by `SHOW_CAPE` in `GarudaRig.js`, the pictures stay). Easy to change later (`model.js` + `parts.py`) |
| Travel | **Sky Map** opened from a **Sky Perch** in each place (Ayah agreed). A flying stage between islands comes later |
| Sound style | **A: music-box / soft chiptune with a warm touch** (soft bells, plucked notes, flute-like lead), all made in code with Web Audio, original melodies. Order: sound effects first, then the village theme (cosy 3/4 waltz town feel), then Cloud Kingdom, Sky Map, Title themes. Add a 🔊 on/off button. Safari needs one tap before sound (the title tap) |
| Home base | **Nest Village** grows as clans are helped: Rune Shrine (Celepuk), Shop (Murai), Healer's Tent (Bangau), Arena (Elang). Garuda's home is the eggshell he hatched from |

## Rules
- **Original work only.** Never copy or draw Kirby, Ragnarok or any other existing character, sprite, logo, music or map. Reference the *feel*, not the assets.
- **Garuda is not the national emblem** (UU 24/2009, Pasal 57). No shield on the chest, no ribbon or motto, no stiff front-facing spread-wing pose, no emblem feather counts. Keep him a round chibi bird, orange-gold, with a 3-feather crest.
- Don't call him "Garu" (name used by Pucca).
- **Public repo:** no personal data, names of family members, emails, tokens or Drive IDs in any file or commit.
- Number format follows the language: Indonesian 10.000 / 0,5, English 10,000 / 0.5.

## Garuda spec (from `tools/sprite/garuda.html`)
Body sphere orange `#f5a93a`, cream belly `#ffe9bf`, small wings `#e0891f`, feet `#d9622b`, big navy eyes `#1f2a44` with white highlights, pink cheeks, small yellow beak and 3-feather crest (the model still has a short cape, hidden in game).
Rune forms change the crest: **base** feather crest, **frost** ice crest, **fire** flame crest, **wind** leaf crest (the hidden cape colours: red, blue, red-orange, green).

## Sprites
See `tools/sprite/README.md`. The model lives in `tools/sprite/model.js`. In game, Garuda is a **paper-doll rig**: `python3 parts.py` renders each part (body, blink, wings, feet, cape and crest per form) into `assets/sprites/garuda-rig.*`, and `src/entities/GarudaRig.js` animates them in code (floppy, waddly). Concept stills: `capture.py` → `finish.py`.

## Repo map
| Path | What |
|---|---|
| `NEXT.md` | Pending work and open decisions (always update when finishing work) |
| `docs/desain.md` | Game design: story, world, mechanics, clans, hub |
| `docs/arsitektur.md` | Code architecture, folder structure, checks, growth stages |
| `art/concept/` | Concept art: Garuda forms, Cloud Kingdom background (SVG), stage cards in `stages/` (`tools/stage_cards.py`) |
| `tools/sprite/` | Garuda three.js model and render scripts |
| `index.html`, `src/` | The game (Phaser 4, ES modules, no build). Structure in `docs/arsitektur.md` |
| `data/`, `lang/` | Enemies, islands, village (JSON) and all game text (EN/ID) |
| `tools/backdrops.py` | Makes game backdrops from the concept SVG (village sky without storm puffs) |
| `data/map.json` | Sky map: islands, positions, links, which scene/place each opens |
| `src/scenes/WorldScene.js` | Base for every walkable place (heroes, camera, talk system, Sky Perch) |
| `data/islands/*.json` | Island places split into `areas` (ground segments with holes, pillars, signs, blooms, spouts, exits with `toArea`/`toEntry`/`doorX`). Template for new islands |
| `src/entities/TaffyWall.js` | Fire puzzle piece (candy wall, melted by the fire dash) |
| `src/entities/IceSpout.js` | Frost puzzle piece (freezes into an ice step); rune flowers are `RuneBloom` in `Pickups.js` |
| `src/world/bake.js` | Draws static scenery once into pictures (phone performance rule) |
| `tools/stamp.mjs`, `src/core/updates.js` | Version stamp + "New version!" button |
| `data/runes.json`, `src/systems/rules.js` | Runes and their attacks; game rules as plain functions (tested by `tests/logic.mjs`) |
| `src/entities/Enemy.js` | Base for small enemies (hit, freeze into ice, pop, drops, respawn); `StormPuff`, `DrizzleDrop` add movement |
| `data/bosses.json`, `src/entities/GrumbleNimbus.js` | Boss stats and the Cloud Kingdom boss (arena logic in `IslandScene`: `startFight`, `endFight`, shard) |
| `data/quests.json`, `src/systems/quests.js` | Clan jobs and village growth (record, turnIn, catchUp); talk lines built in `VillageScene` (`clanLines`, `boardLines`) |
| `src/core/audio.js`, `src/core/songs.js` | Web Audio synth (bell, pluck, flute, bass), sound effects with measured levels, music player; songs as note lists |
| `tools/check.mjs`, `tests/screens.py` | Checks to run before every push (screens test plays village → talk → map → island → rune → boss → home) |

## Run and check
- Play locally: `python3 -m http.server 8000` in the repo, open `http://localhost:8000`.
- Before every push: `node tools/stamp.mjs` (version for the "Update ready" button), then `node tools/check.mjs`, `node tests/logic.mjs` (game rules) and `python3 tests/screens.py` (needs Playwright Chromium; screenshots in `tests/out/`, not committed). The checker fails if the stamp is out of date.
- Preview clip of Garuda moving: `python3 tests/clip.py --close` → `tests/out/garuda-preview-close.mp4`.

## Rules learned while building
- **Phones:** never leave big `Graphics` drawings live (Phaser rebuilds them every frame); bake static scenery with `bakeGraphics()`. Hide scenes that are fully covered (the map does this).
- **Scenes are reused:** reset every flag in `create()`.
- **Anything falling or striking from above** (rain, lightning, later rocks) must stop on cloud platforms too: use `surfaceBelow(x, y)`, not `groundY`.
- **Every island area is checked by `tools/check.mjs`:** enemies and blooms not over holes, doors lead to a real area and arrival door. Give enemies `fromMap`/`fromBoss` meaning: map enemies come back on revisit, boss-split ones never.
- **New island = data + look:** copy an island JSON (3 areas, perch at the start, middle and after the boss), give it `background` (SVG in `assets/backgrounds/`, loaded in `BootScene`), `sky` wash for dark backdrops, `theme` (ground/platform/door look in `src/world/island.js` THEMES), `music` (song in `songs.js`). Bosses need `hint`, `tiredTexture` (used for the napping rematch) and `splitType`.
- **Low Power Mode** on iPhone caps the game at 30 fps: that is expected, not a bug.
- After pushing, Ayah gets the update via the orange button (stamp first).

## Git
- Commit small, on `master`. When a piece of work is done: update `NEXT.md`, commit, push.
