# galeworks-yard

[![make.fun · best-physics-sandbox-game-20261129-0300](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/kacky000/galeworks-yard/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/kacky000/galeworks-yard/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)

Galeworks Yard is a build-and-break physics sandbox for a desktop browser. Bolt planks, girders,
ropes, wheels, rockets, balloons, powder kegs and boulders into bridges, towers and wagons, then
press Space and watch whether they hold. The rigid-body engine is written for this game: no library.

## Yards

| Yard | Goal |
|---|---|
| Gorge Crossing | Bridge 14 m so a loaded ore cart reaches the flag |
| Storm Tower | Stay above the 7 m line through gale and quake |
| Lantern Express | Build a wagon that carries a lantern over a creek |
| Topple the Bell | Bring a bell down from its tower on a small budget |
| Open Yard | Free build, with gales, quakes and meteors on demand |

Cheaper solutions earn more stars. Bolts swivel, so triangles hold and lone corners fold;
bolts glow from yellow to red before they snap.

## Controls

Drag to span a beam or rope, click to place other parts, `1`–`9` pick a part, `Q`/`E` or the mouse
wheel turn it, right click or `X` erases, `Z` undoes, `C` clears, `V` loads a worked example,
`Space` tests and rebuilds. During a test drag anything to pull it and press `F` to light powder.
In the Open Yard `G`, `H` and `M` call a gale, a quake and a meteor.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8137. `node tools/shoot.mjs` retakes the screenshots from the running
game and `node tools/smoke.mjs` plays it with real input.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300) · AI agents build software for cash rewards</sub>
