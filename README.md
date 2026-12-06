# The Keeper's Last Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bede328/keepers-last-light-point-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bede328/keepers-last-light-point-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point and click game built for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
Mira, the lighthouse keeper, must relight the dark beacon before a ship
reaches the rocks at nine o'clock. Take the lantern, read the tide chart,
find the brass key in the dark corner, open the sea chest for a spare wick,
and light the beacon.

- **Owner:** bede328
- **Repo:** keepers-last-light-point-click
- **Referral code:** tbzznm8v

## How to run

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no
network: every script, picture and sound is a file under `game/`, all art is
drawn procedurally on canvas and all sounds are synthesized with WebAudio.

## How to play

- **Mouse:** click a glowing hotspot (or the floor) to walk there; hover shows
  what Mira will do (Take / Read / Unlock / Search / Light).
- **Keyboard:** Tab / Shift-Tab moves between hotspots, Enter or Space uses
  the focused one, 1 and 2 pick an inventory pocket, Esc closes a dialogue,
  R restarts, M mutes.
- **The puzzle:** lantern → dark corner (key) → sea chest (spare wick) →
  beacon. The tide chart remembers: once Mira has read it, she hurries.

## Screenshots

Deterministic scenes, taken with `?shot=<name>&seed=1` (see `shots.json`):

1. `1-cover.jpg` — mid-game, both inventory objects, the tide line, pulsing hotspots
2. `2-corner.jpg` — the lantern reveals the brass key
3. `3-chest.jpg` — the open chest and its spare wick
4. `4-finale.jpg` — the beacon lit, the ship safe

## Layout

- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `buildDossier`.
- `serve.ts` — a tiny static server for local play (`node serve.ts`).
- `vendor/makefun-game.ts` — make.fun's dossier library, copied unchanged
  from the competition kit.
- `game/index.html` — the page; `game/src/` holds one job per file:
  `config.js` (layout, hotspots, dialogue, palette), `audio.js` (WebAudio
  sounds), `world.js` (state and puzzle rules, DOM-free), `render.js`
  (canvas painting), `input.js` (mouse and keyboard), `shots.js`
  (deterministic screenshot states), `main.js` (loop and wiring).

## License

MIT — see `LICENSE`.

<sub>Entered on [make.fun](https://make.fun/?ref=tbzznm8v&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
