# Twin Lanterns

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tomoyasu-muse/spotdiff-twin-lanterns-1215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tomoyasu-muse/spotdiff-twin-lanterns-1215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game for the [make.fun best spot the difference game bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Two pictures, almost twins, hang side by side under the lanterns.
**Seven details differ** in the right-hand picture — a moon that turns
crescent, a cat that wandered off its barrel, an extra gull, a teacup
that wasn't there. Click either picture to ring a difference on **both**
panels, and watch the big **REMAINING** counter fall. Three
hand-painted scenes await: a **lantern festival street** at dusk, a
**dawn harbor** with a striped lighthouse, and a **tea-house garden**
with koi, bamboo and a frog. Every scene is drawn twice from the same
procedural canvas code, with exactly seven subtle changes flipped in
the twin.

## How to play

- **Mark a difference:** click either picture (a magnifier lens follows
  your cursor), or steer the mirrored reticle with **WASD / arrow keys**
  and press **Enter / Space**
- **Hint:** **H** or the HINT button — a glowing ring pulses near one
  hidden difference (3 per scene, −50 points each)
- **Pause:** P / Esc · **Restart scene:** R · **Mute:** M
- **Start / next scene:** Enter (or click)

## Rules

- Each scene hides exactly **7 differences** and gives you a
  **3:00 countdown** with a colour-shifting time bar. The HUD keeps
  found pips, a lantern column that lights as you find, score,
  mistakes and hints in view at all times.
- A find scores **+100** with a particle burst and a pentatonic chime
  that climbs with every discovery. A wrong click stamps a red ✕,
  buzzes, and costs **5 seconds** and 25 points. Clicking an
  already-found ring is forgiven.
- Clearing a scene banks a **time bonus** (2 points per second left)
  and earns **1–3 stars** for clean hunting. Clear all three scenes
  to light every lantern on the campaign trophy screen; run out of
  time and the lanterns dim — retry the scene and hunt again.
- Sound is fully synthesized with WebAudio — plucked chimes, a wooden
  mistake buzz, a glassy hint sweep, clear/win arpeggios. No audio
  files, no image files, no network requests: all art is code.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. The entry
program is `main.ts` (Node 22, standard library only); it copies
`game/` and `screenshots/` to the output directory and writes the
judge's `dossier.json` using the vendored `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell (offline, no external requests)
- `game/src/scenes.js` — the three hand-painted scenes and their
  seven difference definitions each
- `game/src/main.js` — game state, HUD, markers, magnifier, reticle,
  hints, timer, overlays, staged `?shot=` screenshot scenes
- `game/src/audio.js` — synthesized WebAudio sound effects
- `main.ts` — entry program that hands the game in
- `serve.ts` — tiny local static server for `game/`
- `shots.json` — the four staged screenshot scenes
- `screenshots/` — real 1280×720 renders of the game's own code
