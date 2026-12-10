# NEXT — Pending work

## ❓ Open decisions (Ayah)
- [ ] **Name check:** search "Cakrawala" in PDKI, Steam, App Store, itch.io before announcing

## 🔨 Next up
- [ ] **Ayah:** review the nest village and the sky map (look, island names, what the clans say, building spots)
- [ ] **Ayah:** play the prototype on the real iPad and iPhone (Safari + Add to Home Screen, touch and gamepad) and note what feels off (size, speed, jump height, button spots)
- [ ] Rune copy loop: beat a frost enemy → take its rune → Frost form attack → drop rune
- [ ] Tune Garuda's waddle with Ayah (wing/feet amounts live at the top of each pose in `src/entities/GarudaRig.js`)
- [ ] Web Audio: first music loop (Ragnarok-like town feel, original) + hit/jump/rune sounds
- [ ] Settings screen (language switch in-game, not only on the title)
- [ ] Logic tests (`tests/`) for damage and rune rules, once runes exist

## 🗂 Later
- [ ] Village growth: clan reputation from quests/bounties builds the plots (save already tracks `clans` and `village.built`)
- [ ] Clan home islands on the sky map (Lantern Library, Glitter Market, Lotus Lagoon, Windcrest Peak): unlock when a clan is helped; each needs its own place JSON + scene entry
- [ ] Flying stage between islands (short side-scrolling flight: dodge storm clouds, grab feathers), later a hawk ride for fast travel
- [ ] Actually write the save (`writeSave()` is never called yet; state lives only in memory)
- [ ] Quest board with real jobs from the clans
- [ ] First island map with 2–3 screens and a mini dungeon
- [ ] Storm Shards main quest + Storm King choice (heal or defeat)

## ✅ Done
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
