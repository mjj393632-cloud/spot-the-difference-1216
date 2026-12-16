# The Glasshouse Atlas — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/mjj393632-cloud/spot-the-difference-1216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/mjj393632-cloud/spot-the-difference-1216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game set in a sunlit alpine glasshouse. Two near-identical
procedural paintings sit side by side — orchids, ferns, cacti, a brass orrery, a
telescope, butterflies, seed packets, hanging planters and snowy peaks beyond the
glass — and a handful of quiet changes hide between them: a colour swapped, a
butterfly vanished, a watering can nudged, a pattern altered, a count changed.

## How to play

- Click a difference on **either** picture. Found differences are ringed on both
  panels, and the counter at the top tracks how many remain.
- Six seeded levels, from *Spring Morning* (5 differences) to *Starlit
  Glasshouse* (10), each with its own palette, timer and subtler changes.
- Chain finds without a mistake for streak bonuses. A wrong click costs 5
  seconds and resets your streak.
- Hints are limited, cool down between uses, cost 75 points, and pulse a ring
  around one unfound difference.
- Finish with time to spare, few mistakes and no hints for three stars. Best
  scores and stars per level are kept in `localStorage`.
- If the timer runs out, the differences you missed are revealed in red.
- Keys: `1`–`6` pick a level, `H` hint, `P` pause, `R` restart, `Esc` menu,
  `M` mute. Mouse and touch work throughout.

## Run it

The game is static files with no build step and no network requests — every
pixel is painted procedurally on a 1280×720 canvas and every sound is
synthesized with WebAudio.

```sh
node serve.ts          # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

Deterministic screenshot states are available via query parameters, e.g.
`?shot=cover&level=4` (mid-game), `?shot=hint&level=6`, `?shot=menu`,
`?shot=win&level=3`. See `shots.json`.

## Layout

- `game/index.html`, `game/style.css` — page shell
- `game/src/main.js` — game state, HUD, input, scoring, overlays
- `game/src/scene.js` — seeded scene generation and all procedural painting
- `game/src/audio.js` — procedural WebAudio chimes
- `screenshots/` — four real browser renders of the game, stored as
  single-line base64 text (`*.jpg.b64`) and decoded back to `.jpg` by `main.ts`
- `main.ts` — make.fun hand-in: copies `game/` to the output directory,
  decodes the base64 screenshots into `screenshots/` there, and writes
  `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — tiny static server for local play (Node standard library only)

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed; see `LICENSE`.
