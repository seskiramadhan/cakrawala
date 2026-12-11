# Arsitektur — how the code is built and grows

Main idea: keep the **engine** (code that rarely changes) apart from the **content** (islands, enemies, runes, quests, text). The game grows by adding data files, not by rewriting code.

## Engine
- **Phaser 4** (pinned **4.2.1**, MIT), plain JavaScript ES modules, **no build step**.
- A copy lives in `lib/phaser.min.js` with its `LICENSE` (no CDN: works offline and from the home screen). Upgrade on purpose, one version at a time, and test on iPad and iPhone.
- Phaser handles rendering, physics (Arcade), camera, tilemaps (from **Tiled**), touch, gamepad and keyboard input. Music and sound effects are our own Web Audio code.

## Folder structure
```
index.html, manifest.webmanifest     entry + Add to Home Screen
lib/         phaser.min.js + LICENSE
src/
  core/      boot, scene flow, input (touch/gamepad/keys → actions), save, i18n, audio
  world/     map loading, collision, camera, parallax clouds
  entities/  Garuda, enemies, NPCs, projectiles
  systems/   combat, runes, enemy AI, quests, events, village growth
  ui/        HUD, touch buttons, menus, dialogue box
  scenes/    title, village, island, dungeon
data/        runes.json, enemies.json, clans.json, quests/, islands/ (Tiled maps)
lang/        en.json, id.json
assets/      sprites (from tools/sprite), backgrounds, icons
tools/       sprite renderer, data checker
tests/       automatic checks
```

## How the game is wired today (Dec 2026)
Scenes (`src/scenes/`), in order of the `scene` list in `src/main.js`:
| Scene | Job |
|---|---|
| `Boot` | Loads atlas, backdrops, JSON data; makes code-drawn textures |
| `Sky` | Backdrop behind everything; `setBackground(key)` per place, drifts with the camera |
| `Title` | Logo, Garuda hopping, EN/ID switch → starts `Village` |
| `WorldScene` (base class) | Shared by every walkable place: heroes, ground/platforms from data, camera, effects, pause, **talk system** (`talkables`, prompt bubble, dialogue), **Sky Perch** → `openMap()` |
| `Village` | Nest village: buildings or plots (from save), clan birds |
| `Island` | Islands (Cloud Kingdom now): enemies, puzzle pieces, combat, boss arena |
| `Hud` | Touch buttons (peck turns into talk near someone), pause button, place banner, dialogue panel. Relaunched by each world scene |
| `Pause` | Overlay; resumes the world scene it came from |
| `Map` | Sky map; hides the scenes behind it while open; flies to another place with `scene.start(target, { place, entry: 'map' })` |

Runes: `data/runes.json` (attack type melee / projectile / dash), rules in `src/systems/rules.js` (no Phaser, tested by `tests/logic.mjs`), combat in `src/systems/combat.js`, orbs/hearts/gusts in `src/entities/Pickups.js`, rune/heart handling in `WorldScene` (`setupRunes`, `updatePickups`, `takeOrb`, `dropRune`). HUD reads the registry keys `hearts`, `rune`, `toast`, `actionIcon`. Enemies extend `src/entities/Enemy.js`; a frozen enemy is immovable with gravity off (immovable bodies skip ground collisions).

Places are JSON (`data/village.json`, `data/islands/*.json`): size, ground, platforms, perch, `mapId`, plus buildings/npcs or enemies.

**Areas:** an island has top-level shared fields (`name`, `background`, `music`, `mapId`, `height`, `groundY`, `firstArea`) and `areas: { id: {...} }`. `WorldScene.createWorld` merges the chosen area over the top level (`data.area`, else `firstArea`). Each area has its own `width`, `ground` segments (`[[x0,x1],…]`; gaps are holes), `pillars`, `platforms`, `enemies`, `blooms` (rune flowers), `spouts` (Ice Spouts), `hearts` (placed, never fade), `signs`, `perch` (also a checkpoint), `boss`, and `exits` with `toArea` + `toEntry` (arrival door id), `doorX` (where the cloud arch is drawn) and `spawnX` (where Garuda arrives). One area is loaded at a time (light on phones).
**Falling:** `checkFall` (below `groundY + 260`) costs a heart and puts Garuda at `safeSpot` (last solid ground). Anything falling from above uses `surfaceBelow(x, y)`.
**Enemies:** map enemies are `fromMap` (no timed respawn; back when the scene starts again: revisit, area change, or rest at 0 hearts). Boss-split puffs are `fromBoss` and removed when the fight ends. Puzzle pieces sit in `enemies` with `isPuzzle`/`harmless` (combat hits them, contact never hurts): `spouts` (IceSpout, Frost) and `walls` (TaffyWall, Fire dash).
**Island look:** `theme` picks the ground/platform/door drawing in `src/world/island.js` (`cloud` default, `market`). `sky: { wash, alpha }` tints the backdrop (`SkyScene.setBackground`); default is a white wash for day skies.
**Bosses:** one class per boss in `BOSS_TYPES` (`IslandScene`), stats in `data/bosses.json` with `hint` (toast at the start), `tiredTexture` (the napping picture for rematches), `puffsAtHp` + `splitType` (helpers it splits off), `shard`, `unlocks`. Garuda is a paper-doll rig (`src/entities/GarudaRig.js`, atlas from `tools/sprite/parts.py`) driven by `src/entities/Garuda.js` (physics on an invisible body).

**Scenes are reused:** Phaser keeps the same scene object when a scene starts again, so every flag (`leaving`, `closing`, `flying`, …) must be reset in `create()`.

**Save** (`src/core/save.js`): version 5 = `{ village.built, clans, map.unlocked, rune, shards, bosses, quests }` with upgrades from every older version. Written when the rune changes, a job moves, a boss is beaten or a building is built.

**Quests:** `WorldScene.questEvent(type, target)` is called on enemy defeated (`defeat`), rune taken (`rune`), heart picked up (`heart`), freeze / shatter hits (`freeze`, `shatter`) and boss beaten (`boss`). Talkables can have `getLines()` (built at talk time) and `onDone()`; the village restarts itself (`scene.restart({ at, toast })`) when a building is finished. Review helper: `?village=full` shows every building.

**Sound:** `src/core/audio.js` builds one AudioContext on the first tap (Safari rule), with buses master → sfx / music (+ small echo). Instruments are tiny synth functions; `sfx(name)` plays an effect through its measured level (`LEVEL` table); `music.play(name)` schedules a song from `src/core/songs.js` 0.25 s ahead and loops it. Each place JSON names its `music`. `renderOffline()` renders songs/effects for `tests/sound_preview.py`.

**Updates:** `tools/stamp.mjs` writes `version.json` + `src/version.js`; `src/core/updates.js` shows the orange "New version!" button when they differ, refreshes cached files and reloads. Run the stamp before every push (the checker fails otherwise).

## Rules that keep it growable
- **Data-driven content.** A new enemy or rune = a JSON entry + a sprite, no new code. Quests and dialogue are data too.
- **Input as actions.** Game code only knows actions (`left`, `right`, `jump`, `attack`, `takeRune`, `dropRune`, `pause`), never keys or buttons. Touch, gamepad and keyboard map to the same actions.
- **Players list from day one**, even with one player, so co-op (companion birds) needs no rewrite.
- **Versioned saves** in localStorage: each save stores its version; old saves are upgraded, never broken.
- **No hard-coded text.** Everything from `lang/en.json` and `lang/id.json`, same keys in both.
- **Screen shapes:** design for iPad 4:3 and iPhone wide landscape; the camera shows more world on wide screens instead of stretching. Touch buttons scale with screen size.
- **Touch must always be fully playable** (gamepad is a bonus: app shells on iOS have had Gamepad API bugs).

## Automatic checks (run before every push)
- **Data checker:** references are valid (enemy → rune, quest → reward, map → enemy), `en.json` and `id.json` have the same keys.
- **Logic tests:** damage math, rune rules, quest steps, save upgrades.
- **Screenshot test:** load the game headless at iPad and iPhone sizes; catch errors and overlapping UI.
- `master` is the live game on GitHub Pages, so it must never be broken.

## Growth stages
| Stage | Content |
|---|---|
| 0. Prototype | One screen: Garuda moves, jumps, attacks; touch buttons; EN/ID |
| 1. Vertical slice | Nest village, one island, one dungeon, 3 runes, saving. Proves it's fun |
| 2. Content scale-up | Tiled maps, quest system, 4 clans, events. Mostly data work |
| 3. Main quest | Storm Shards, Storm King choice, Night Sky, Sunken Isles |
| 4. Beyond the browser | Offline (service worker), then maybe App Store (Capacitor) or Steam (Electron/Tauri) |

## Team (later)
Like Matematika SD, add agents (level design, art, music) only when there is enough repeat work. Not before.

## Performance rule
Never leave big `Graphics` drawings live: Phaser rebuilds their shapes every frame, which is slow on phones. Draw static scenery once, then bake it with `bakeGraphics()` (`src/world/bake.js`) into picture strips. Small UI graphics that change rarely are fine.
