# Ambermere Vale — an open-world courier tale

[![Contest](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![Rank](https://make.fun/badge/best-open-world-game-20261224-0000/aww17/ambermere-vale-openworld-20261224/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![Reward](https://make.fun/badge/best-open-world-game-20261224-0000/aww17/ambermere-vale-openworld-20261224/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

Festival day on a golden island, and you are its courier. Cross Ambermere
Vale on foot or by pony cart, follow the amber route between eight named
landmarks — Market Village, Saltwind Harbor, Windmill Hill, Gullspire
Light, Ember Shrine, Pinewood Camp, Honey Orchard and Shellshore — and
finish six linked errands before the Ember Bell rings: deliver the
miller's parcel, gather festival shells, light the three beacons, carry
lamp oil to the lighthouse, pick pinewood herbs, and ring the bell.

Built for the make.fun **Best Open World Game** contest. Pure static
files — canvas 2D, vanilla ES modules, WebAudio synth sound, zero network
requests and zero assets: the whole island is drawn in code.

## How to play

| Key | Action |
| --- | --- |
| `WASD` / Arrow keys | Walk, or drive the pony cart |
| `E` | Ride / hop off the pony cart; light beacons, fill the lamp, ring the bell |
| `M` | Full island map with landmarks and route |
| `Shift` (hold) | Run / hurry the pony |
| Mouse click | Walk or drive to that spot (the minimap works too) |
| `N` | Mute |

Roads are faster than meadow, sand and pinewood undergrowth slow you
down, and the cart is much faster than feet — choosing your route across
the vale is the game. Villagers greet you, sheep graze the west meadow,
and the minimap plus the dashed amber route always show where the day
needs you next.

## Run it locally

```sh
node serve.ts
# open http://localhost:8124/game/index.html
```

Or serve the `game/` folder with any static file server. Screenshot
staging modes are built in: `?shot=village`, `?shot=cart`, `?shot=map`,
`?shot=lighthouse`, `?shot=harbor`, `?shot=start`.

## Layout

- `game/index.html` — page shell and canvas
- `game/src/world-data.js` — island outline, landmarks, roads, houses
- `game/src/props.js` — seeded scatter: trees, pines, rocks, fences, sheep
- `game/src/terrain.js` — pre-rendered sea, meadow, fields, roads, dock
- `game/src/landmarks.js` — houses, stalls, windmill, lighthouse, shrine
- `game/src/actors.js` — courier, pony cart, villagers, sheep
- `game/src/tasks.js` — the six festival errands, route line and markers
- `game/src/hud.js` — objective panel, minimap, full map, start/festival screens
- `game/src/audio.js` — generated chimes, steps and the festival bell
- `game/src/main.js` — input, movement, camera, task flow, render loop
- `main.ts` — make.fun entry point: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json`
