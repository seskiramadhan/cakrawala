# NEXT — Pending work

## ❓ Open decisions (Ayah)
- [ ] **Name check:** search "Cakrawala" in PDKI, Steam, App Store, itch.io before announcing

## 🔨 Next up
- [ ] **Ayah:** play Glitter Market on the iPad (map → Glitter Market): is the Baron fair? Is the candy wall clear? Does the night look and the song fit?
- [ ] Idea (Ayah liked it for later): when the **Rune Shrine** is built, Garuda gets a **second rune slot** and a button to switch between his two runes
- [ ] Magpie jobs for Glitter Market (e.g. beat Baron Gemguzzler, melt the candy wall) and give the Shop something to do
- [ ] Next island: Lantern Library (owls) or Windcrest Peak (hawks) with the same 3-area template
- [ ] **Ayah:** play the new Cloud Kingdom (3 areas) on the iPad: is the Wind gap glide too hard? Is the Frost step + pillar clear? Is it about 2–3 minutes? (gap width, pillar height and step size live in `data/islands/cloud-kingdom.json` and `src/entities/IceSpout.js`)
- [ ] **Ayah:** try the clan jobs (quest board in the village) and say if they are fun / too easy
- [ ] **Ayah:** fight Grumble Nimbus on the iPad and say if it is too hard/easy (HP, rain speed, lightning count live in `data/bosses.json`)
- [ ] **Ayah:** listen to the music and effects (in game, or the MP3 previews from `tests/sound_preview.py`) and say what to change (tempo, instruments, louder/softer)
- [ ] **Ayah:** review the 8 stage concept cards (`art/concept/stages/`, regenerate with `python3 tools/stage_cards.py`): names, themes, small enemies, bosses, runes. After approval: write the final list into `docs/desain.md` + names into `data/map.json`
- [ ] **Ayah:** review the nest village and the sky map (look, island names, what the clans say, building spots)
- [ ] **Ayah:** play the prototype on the real iPad and iPhone (Safari + Add to Home Screen, touch and gamepad) and note what feels off (size, speed, jump height, button spots)
- [ ] Tune Garuda's waddle with Ayah (wing/feet amounts live at the top of each pose in `src/entities/GarudaRig.js`)
- [ ] Settings screen (language switch in-game, not only on the title)

## 🗂 Later
- [ ] Village growth: clan reputation from quests/bounties builds the plots (save already tracks `clans` and `village.built`)
- [ ] Clan home islands on the sky map (Lantern Library, Glitter Market, Lotus Lagoon, Windcrest Peak): unlock when a clan is helped; each needs its own place JSON + scene entry
- [ ] Flying stage between islands (short side-scrolling flight: dodge storm clouds, grab feathers), later a hawk ride for fast travel
- [ ] Write the save for everything else as it gets built (quests, village, unlocked islands); the rune is already saved
- [ ] Quest board with real jobs from the clans
- [ ] First island map with 2–3 screens and a mini dungeon
- [ ] Storm Shards main quest + Storm King choice (heal or defeat)

## ✅ Done
- [x] Garuda without his cape (Ayah: cuter). Rune form now shows by the crest only; if that is too small to notice, a coloured glow or wing tint could help (11 Dec 2026)
- [x] Swapping runes: the old rune fades away instead of dropping as an orb; letting go (V / badge) fades it too (Ayah chose option A, 11 Dec 2026)
- [x] **Glitter Market** built (11 Dec 2026): 3 areas (Lantern Lane → Kite Rooftops → Treasure Plaza), night-market look (boardwalk, stall roofs, lantern gates, own background and song), Sticky Taffy (Fire) + Bandit Beetle (Wind), Fire puzzle (candy wall), boss Baron Gemguzzler (rematch nap too), shard opens Windcrest Peak
- [x] Sky Perch after the boss in Castle Gate, so you can fly home without walking back (locked during the fight) (11 Dec 2026)
- [x] Fix (Ayah: "no boss"): a beaten Grumble Nimbus now naps in the Castle Gate arena; walk up to him for a rematch (11 Dec 2026)
- [x] Cloud Kingdom rebuilt as a 2–3 min stage in 3 areas (Cloud Fields → Rainbow Bridges → Castle Gate) joined by cloud doors; holes in the ground (falling costs 1 heart and puts Garuda back at the last safe spot); signs with hints; mid Sky Perch = checkpoint; rune flowers that regrow their orb; puzzles: Wind glide over an 850-wide gap, Frost an Ice Spout into a step to climb a tall pillar; hidden hearts. Small enemies no longer respawn while on the island (back on revisit or after resting). Boss moved to the Castle Gate area (11 Dec 2026)
- [x] Fix (Ayah): boss rain and lightning passed through cloud platforms; they now land on the first cloud below (`WorldScene.surfaceBelow`). Outside enemies can't follow into the arena (10 Dec 2026)
- [x] Quest board + village growth: 2 jobs per clan (`data/quests.json`), progress toasts, board lists all jobs, turn in with the clan bird, last job builds the building and the village redraws; save v5; quest rules tested; checker covers quest data and text keys used in code (10 Dec 2026)
- [x] Cloud Kingdom boss **Grumble Nimbus**: arena at the island's right end (camera + wall lock), rain, lightning with warning, tired phase (double damage), splits off Storm Puffs, HUD boss bar, boss music; Storm Shard unlocks Lantern Library + Glitter Market on the map; save v4 (`shards`, `bosses`). Fainting in the fight resets it (10 Dec 2026)
- [x] Sound (style A): 25 sound effects with evened-out levels, songs for village (3/4 waltz), Cloud Kingdom, Sky Map, title; 🔊 button; respects the iPhone silent switch (decided: respect it); MP3 preview renderer `tests/sound_preview.py` (10 Dec 2026)
- [x] Rune loop + health: Storm Puff → Wind (gusts, glide), new Drizzle Drop → Frost (freeze enemies into ice blocks to stand on, shatter for double damage), Fire ready in data; rune orbs, take/drop, form swap, hearts with pickups, rest-and-return at 0 hearts, rune saved (save v3). Logic tests `tests/logic.mjs` (10 Dec 2026)
- [x] Stage concept cards (draft for review): 8 square cards, each with scenery, 2 small enemies, the boss and its rune (10 Dec 2026)
- [x] Decided: sound style A (music-box / soft chiptune, warm touch), sound effects first (10 Dec 2026)
- [x] Sky map travel (decided with Ayah: option A now, flying stage later). Sky Perch in the village (right end) and on the Cloud Kingdom (left end) opens `MapScene`: tap an island (or ← → and Space) and Garuda flies there along a dotted path. 7 islands in `data/map.json`; only Nest Village + Cloud Kingdom open, the rest are storm-covered "???" (10 Dec 2026)
- [x] Fixed: reused scenes kept old flags (second map trip and second pause got stuck); iPad scenery baked at half size (10 Dec 2026)
- [x] Fix lag on iPhone: ground, clouds and buildings are drawn once into pictures (`src/world/bake.js`) instead of rebuilt every frame (frame cost 10.2 ms → 1.8 ms) (10 Dec 2026)
- [x] Nest village (first version): Garuda's eggshell nest + quest board, 4 clan plots (Rune Shrine/Celepuk, Shop/Murai, Healer/Bangau, Arena/Elang), 4 clan birds to talk to, signpost and walk-through exits (later replaced by the Sky Perch), talk button on touch, versioned save. Preview with every building: `?village=full` (10 Dec 2026)
- [x] "Update ready" button: shows when a new version is live, tap to refresh (version stamp `tools/stamp.mjs`) (10 Dec 2026)
- [x] Garuda paper-doll rig: body, wings, feet, cape, crest rendered as parts (`tools/sprite/parts.py`), animated in code: floppy waddle, wing flaps, peck lean, blinking, springy crest and cape; rune forms swap cape + crest (10 Dec 2026)
- [x] Playable prototype: Garuda walks, jumps, flap-jumps, pecks Storm Puffs on the Cloud Kingdom; touch buttons, gamepad, keyboard; pause; EN/ID with switch on the title; rotate screen; Add to Home Screen manifest (10 Dec 2026)
- [x] Project skeleton: `index.html`, manifest, Phaser 4.2.1 in `lib/`, `src/` folders, `lang/`, `data/`, data checker (`tools/check.mjs`), screenshot test (`tests/screens.py`) (10 Dec 2026)
- [x] Decided: free, for fun, all rights reserved (`LICENSE`) (10 Dec 2026)
- [x] Decided: Phaser 4 (4.2.1), architecture in `docs/arsitektur.md` (10 Dec 2026)
- [x] Decided: English + Indonesian from day one, Wangsa clan names (10 Dec 2026)
- [x] Decided: solo first (co-op later as companion birds), no math, iPad first + iPhone supported (10 Dec 2026)
- [x] Name chosen: **Cakrawala: Sang Garuda** (10 Dec 2026)
- [x] Repo created, `CLAUDE.md`, `NEXT.md`, design doc, Garuda sprite tools, concept art (10 Dec 2026)
