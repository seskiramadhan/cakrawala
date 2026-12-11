# Desain — Cakrawala: Sang Garuda

Working design document. Change it when a decision changes; open questions live in `NEXT.md`.

## Pitch
A cute side-scrolling beat 'em up in an open sky world with no hard ending. You play Garuda, a round fluffy bird who can **take runes** from beaten enemies and copy their power. Explore floating islands, help four bird clans, grow your nest village, and push back the Storm, or just keep exploring.

## Story
- **The world:** Cakrawala, a sky of floating islands above an endless sea of clouds.
- **The threat:** a spreading **Storm** turns islands grey and wild; storm-puff creatures roam.
- **The hero:** Garuda hatches with a gift the sky had lost: he can take a rune from a beaten foe and use its power. The clans call him **Sang Garuda Cakrawala**.
- **Main quest (optional pace):** gather **Storm Shards** from the islands to reach the **Storm King**. At the end you choose: **heal** him (he becomes an ally and the storm calms) or **defeat** him (islands change differently). Neither choice ends the game.
- **After the main quest:** new regions open, such as the **Night Sky** and the **Sunken Isles**, plus ongoing events and dungeons.

## Core loop
1. Leave the nest village, pick an island.
2. Side-scroll through screens: fight, jump, find secrets.
3. Beat an enemy → **take its rune** → new attacks and movement.
4. Bring back materials and help → clans grow → village grows → new quests.
5. Repeat with new islands, events and harder dungeons.

## Controls (side view)
Left/right, jump, attack, **take rune**, **drop rune**. Up/down only for doors and ladders. Touch buttons (iPad first, iPhone supported), Bluetooth gamepad, keyboard.

## Players
Solo. Later, optional co-op: other players join as small companion birds (co-op only, no versus).

## Runes (first set)
| Rune | Look | Power idea |
|---|---|---|
| Base | Red cape, feather crest | Peck combo, flap jump |
| Frost | Blue cape, ice crest | Frost blade, freeze enemies into platforms |
| Fire | Red-orange cape, flame crest | Burning dash, light torches |
| Wind | Green cape, leaf crest | Gust flaps, float longer, push objects |

More runes come from new enemies and regions. Only one rune at a time; dropping it returns to base.

**Built (Dec 2026):** a beaten enemy that carries a rune drops a floating **rune orb** (it fades after ~9 s). Take it with the action button; if Garuda already has a rune, the old one **fades away** (Ayah's choice: no orb drops, so nothing clutters the stage; flowers and enemies always give runes again). Letting go of a rune also makes it fade. Later the Rune Shrine may give a second rune slot with a switch button. **Wind:** peck shoots a gust (range ~400), hold jump while falling to glide. **Frost:** wide ice slash that freezes an enemy for ~3 s into an ice block Garuda can stand on; hitting a frozen enemy with anything else shatters it for double damage. **Fire:** a short burning dash through enemies (Sticky Taffy and the Glitter Market flower give it). In the Cloud Kingdom the Drizzle Drop carries Frost so both runes can be tried on the first island (Windcrest Peak's Frost boss stays as planned).

## Health (built)
Garuda has **3 hearts**. Bumping an enemy costs one heart (short blinking safe time after). Beaten enemies sometimes drop a heart. At 0 hearts Garuda "needs a little rest": he comes back at the island start with full hearts but without his rune. No game over.

## Clans
Clans are factions in the world, like Skyrim's guilds, not character classes. Garuda can help all four; each has its own home island, quest line, rewards and village building.

| Clan | Role | Gives |
|---|---|---|
| Wangsa Celepuk (owl) | Lore, puzzles, rune research | Rune upgrades, map secrets |
| Wangsa Elang (hawk) | Combat, bounties | Fight quests, arena |
| Wangsa Murai (magpie) | Shops, treasure, stealth | Rare items, hidden routes |
| Wangsa Bangau (crane) | Restoring storm-hit islands | Healing, village growth |

Clan reputation unlocks quests and village buildings. No clan locks you out of another.

## Nest village (hub)
Starts as one nest. Helping clans adds buildings: rune shrine, shop, quest board, healer, arena, decorations. The village is where new events start.

First version (built): Garuda's home is the **big eggshell he hatched from**, sitting in a twig nest, next to the quest board. Four plots wait for clan buildings, each with its clan bird standing nearby:
| Plot | Clan | Building |
|---|---|---|
| 1 | Wangsa Celepuk (owl) | Rune Shrine: stone arch with a floating rune crystal |
| 2 | Wangsa Murai (magpie) | Shop: blue-and-white striped stall |
| 3 | Wangsa Bangau (crane) | Healer's Tent: round white tent with a red top |
| 4 | Wangsa Elang (hawk) | Arena: sand ring with gold flags |

The village sky has no storm puffs: it is the safe place.

## Travel: Sky Map (decided)
Every place has a **Sky Perch** (wooden launch post with a windsock and a map scroll). Using it opens the **Sky Map**: floating islands joined by dotted flight paths. Tap an open island and Garuda flies there along the path. Islands still under the Storm are covered by a grey cloud with "???" and can't be visited; helping clans and finding Storm Shards clears them.

Later: a short **flying stage** plays during the trip (dodge storm clouds, grab feathers), and a Wangsa Elang hawk ride for fast travel.

| Island | Clan | Status |
|---|---|---|
| Nest Village | home | open |
| Cloud Kingdom | none (first island, Storm Puffs) | open |
| Lantern Library | Wangsa Celepuk (owl) | storm-covered |
| Glitter Market | Wangsa Murai (magpie) | open after the Cloud Kingdom boss (built) |
| Lotus Lagoon | Wangsa Bangau (crane) | storm-covered |
| Windcrest Peak | Wangsa Elang (hawk) | storm-covered |
| Storm Eye | the Storm King | storm-covered, last |

Map layout, links and names live in `data/map.json`; open islands are stored in the save (`map.unlocked`).

## Replayability (why it has no hard ending)
- Islands with random events and rotating bounties.
- Dungeons with harder tiers.
- Rune combos to discover.
- Village to build and decorate.
- The Storm King choice changes the world.

## Look and sound
- **Art:** smooth toon-shaded characters (rendered from the three.js model in `tools/sprite/`), pastel clouds, round shapes, soft outlines. See `art/concept/`.
- **Mood:** cute and friendly like Kirby games; world and music flavour like Ragnarok Online (warm town themes, adventurous fields). **Original work only.**
- **Audio:** all music and sound effects generated with Web Audio in JavaScript.

## Language
English and Bahasa Indonesia from day one: text files `lang/en.json`, `lang/id.json`, device language by default, switch in Settings. Proper names (Cakrawala, Wangsa …) are the same in both.

## Tech
- Phaser 4, plain JavaScript, no build step (see `docs/arsitektur.md`).
- Hosted on GitHub Pages from `master`.
- Save in localStorage.

## Sound (built Dec 2026)
Style **A: music-box / soft chiptune with a warm touch**: soft bells, plucked notes and a flute-like lead, all made in code (Web Audio), original melodies.
- **Sound effects first:** jump, flap, peck, land, hit, pop, bump, talk chirps (each clan bird its own voice), map open, flying, arrival, button taps.
- **Themes per place:** Nest Village = cosy 3/4 waltz town tune; Cloud Kingdom = bouncy adventure; Sky Map = dreamy and floaty; Title = happy Garuda theme. New islands get their own theme.
- A 🔊 on/off button. Safari plays sound only after the first tap (the title tap).
- The iPhone silent switch is respected (Ayah's choice).
- Each clan bird has its own talk chirp (owl low and slow, magpie quick and high, crane soft, hawk sharp).

## Stage ideas (draft, waiting for Ayah's review)
Concept cards: `art/concept/stages/*.svg` (made by `tools/stage_cards.py`).
| Island | Clan | Theme | Small enemies | Boss | Rune |
|---|---|---|---|---|---|
| Cloud Kingdom | none | pastel castles, rainbows | Storm Puff, Drizzle Drop | Grumble Nimbus (splits into puffs) | Wind |
| Lantern Library | Celepuk | floating bookshelves, lanterns | Ink Blot, Paper Moth | The Runaway Codex | Light |
| Glitter Market | Murai | sky night market, kites, sweets | Sticky Taffy, Bandit Beetle | Baron Gemguzzler (toad on a balloon) | Fire |
| Lotus Lagoon | Bangau | misty sky lake, lotus, waterfalls | Mud Puddle, Buzzling | Murky Koi (you heal it) | Bubble |
| Windcrest Peak | Elang | windy cliffs, snow, banners | Snowball Pika, Gust Imp | Old Frostfang (ice goat) | Frost |
| Storm Eye | none | inside the Storm | Thunder Imp, Dark Puff | The Storm King (heal or defeat) | Thunder |
| Night Sky | after main quest | stars, friendly moon | Star Sprite, Shadow Bat | Gloomwing (star-eating moth) | Star |
| Sunken Isles | after main quest | sunken ruins in the cloud sea | Cloud Jelly, Rust Crab | Lighthouse Golem | Tide |
Beating a boss gives a Storm Shard and clears the next island on the map.

## Boss: Grumble Nimbus (built Dec 2026)
In the Castle Gate area (last area of the Cloud Kingdom). Walking in closes the arena. Pattern: float above Garuda → **rain** (dodge the drops) → **tired**: sinks to the ground with dizzy eyes, safe to touch, hits count double → rises → float → **lightning** ×3 (a blinking circle shows where it strikes; rain and lightning land on the first cloud below, so hiding under a cloud platform is safe) → tired → … At 16 and 8 HP he grumbles and splits off two Storm Puffs (they drop Wind, so Garuda can shoot gusts up at him, and often a heart). Win: he puffs away and drops a **Storm Shard**; taking it clears the storm from Lantern Library and Glitter Market on the Sky Map. Losing all hearts in the fight: Garuda rests outside the arena and the boss resets. Once beaten he naps in the arena; walking up to him wakes him for a rematch (no second shard, he drops a heart).

## Clan jobs and village growth (built Dec 2026)
Each clan bird has a short chain of jobs. The first talk is a hello plus the first job; later talks show progress. While playing, a short message counts progress ("Pop 5 Storm Puffs 3/5"), and "Job done! Talk to Wangsa …" when ready. Turning in raises that clan's reputation and starts the next job; finishing the last one builds the clan's building on its plot (fanfare, the village redraws with it).
| Clan | Job 1 | Job 2 | Builds |
|---|---|---|---|
| Wangsa Elang (hawk) | Pop 5 Storm Puffs | Beat Grumble Nimbus | Arena |
| Wangsa Celepuk (owl) | Take the Wind Rune | Take the Frost Rune | Rune Shrine |
| Wangsa Bangau (crane) | Pick up 3 hearts | Freeze 3 enemies (to calm them) | Healer's Tent |
| Wangsa Murai (magpie) | Pop 4 Drizzle Drops | Shatter 3 ice blocks | Shop |
The quest board shows every clan's current job and progress. A boss beaten before its job started counts at once.

## Enemy respawn (built)
Small enemies **stay defeated while Garuda is on the island**. They come back when he **revisits** (flies away and back) or after he **rests** at 0 hearts. Each island holds enough enemies for its clan jobs in one visit. Enemies split off by a boss never come back.

## Stage length and puzzles (decided)
- **2–3 minutes per island** on a first visit: about 8–12 screens, split into 2–3 **areas** joined by cloud doors (each area loads on its own, light on phones), a **mid Sky Perch** that doubles as a checkpoint, then the **boss arena**.
- **Rune puzzles** are welcome: paths that need a rune (Wind glide over a wide gap, Frost: freeze an enemy and stand on it to reach a ledge, Fire: burn brambles). The rune needed is always available nearby.
- Small secrets (hidden heart, bonus orb) reward exploring.
- **Built in the Cloud Kingdom (Dec 2026):** Cloud Fields (warm-up, one hole, a heart on a high cloud) → Rainbow Bridges (mid Sky Perch/checkpoint; a **rune flower** offers Wind before an 850-wide gap you must glide over; a Frost flower before an **Ice Spout**: freeze it into an ice step to climb a tall pillar) → Castle Gate (Grumble Nimbus, then a Sky Perch to fly home; every stage ends with a perch so you never walk back). Rune flowers regrow their orb, so a puzzle can never get stuck. Signs give short hints. Falling into a hole costs 1 heart and puts Garuda back on the last solid ground.

## Glitter Market (built, Dec 2026)
Night market of Wangsa Murai: string lights, kites, floating lanterns, wooden boardwalk, stall roofs as platforms.
- **Lantern Lane:** warm-up, one hole, Sticky Taffies and Bandit Beetles, a heart on a high stall roof.
- **Kite Rooftops:** Sky Perch (checkpoint); Fire flower + a tall **candy wall** (too tall to jump; the Fire dash melts it); Wind flower + a 700-wide gap to glide over.
- **Treasure Plaza:** **Baron Gemguzzler**, a greedy toad in a top hat on a balloon with a basket of stolen gems. Coin shower → aims (shadow blinks on the ground) → slams down (the landing hurts nearby) → tired on the ground, balloon popped (safe to touch, hits double; Fire dash does 4) → balloon refills → throws 3 gems in arcs → … Splits off 2 Sticky Taffies (Fire, often a heart) at 18 and 9 HP. Win → shard → Windcrest Peak opens on the map. Then a Sky Perch to fly home; he naps for rematches.
- Enemies: **Sticky Taffy** oozes slowly in little surges (Fire). **Bandit Beetle** wanders, stops and wiggles when Garuda is close, then dashes at him and scurries off (Wind).
