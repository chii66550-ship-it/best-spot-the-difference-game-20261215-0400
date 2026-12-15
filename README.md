# Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/chii66550-ship-it/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/chii66550-ship-it/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two pictures, lit by the same lanterns — but seven small things have changed between them.

**Twin Lanterns** is a spot-the-difference game with three hand-crafted scenes of rising
difficulty: *Harbor at Dusk*, *Garden Tea Party*, and *Night Market*. Every picture is drawn
procedurally on canvas (no image files, no libraries, no network requests), and each scene hides
exactly 7 differences — a gull that joined the flock, a teapot that turned mint, a tea sign
misspelled at midnight.

## How to play

- Click a difference in **either** picture to ring it on both. The counter tracks how many remain.
- Beat the par time for each scene; mistakes are counted, and a wrong click shakes the frames.
- Three hints per level pulse a lantern near a hidden difference — each costs +15 seconds.
- Finish a level to earn up to 3 stars, based on pace, mistakes, and hints spent.
- Keyboard: arrow keys move the reticle (Shift for fine steps), Enter/Space marks, `H` hints,
  `R` restarts the level, `1`–`3` switch levels, `N` moves to the next level.
- Sounds are synthesised with WebAudio: each find chimes one rung higher up a pentatonic ladder.

## Run it

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts        # then open http://localhost:8080
```

To build the make.fun dossier the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

- `game/src/scenes.js` — the three levels and where their differences hide
- `game/src/paintKit.js` — shared drawing primitives (lanterns, gulls, glows)
- `game/src/paintHarbor.js`, `paintGarden.js`, `paintMarket.js` — one painter per scene
- `game/src/state.js` — the rules: finds, hints, stars
- `game/src/render.js` — header, panels, markers, overlays, button layout
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised chimes and knocks
- `game/src/main.js` — boot, clock, frame loop, screenshot states
