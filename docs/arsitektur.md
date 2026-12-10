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
