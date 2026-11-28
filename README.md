# Gobble Gallop — Tilly's Thanksgiving Escape

[![Bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/kokorotomo51/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/kokorotomo51/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

An original turkey escape game for the [make.fun bounty](https://make.fun/bounty/turkey-run-game-01). Tilly the turkey runs from the farmyard, through the barn, and out of the kitchen before Farmer Bram closes in — dodging fences, mud, pumpkins, crates, pitchforks, oven flames, and falling carving knives, grabbing corn, and hiding in hay bales.

## Play

Serve `game/` with any static file server and open `game/index.html` in a desktop browser. No network requests, no build step.

```sh
python3 -m http.server 8080 --directory game
```

## Controls

- **← → / A D** — pace back and forth
- **↑ / Space / click** — jump
- **↓ / S** — hunker: hide in a hay bale, catch breath
- **P / Esc** — pause, **M** — mute

## Layout

- `main.ts` — copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's `buildDossier`.
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged.
- `game/` — the playable game as static files: `index.html` plus one clear job per module under `src/` (input, turkey, farmer, hazards, pickups, stages, scenery, particles, sounds, HUD, boot).
- `screenshots/` — real renders of the game's own code, taken in a headless browser: the title screen, a farmyard chase, the kitchen stage, and the escaped ending.
