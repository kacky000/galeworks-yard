// ?shot=<name> replays a worked build through the real rules and freezes one moment.
import { DESIGNS } from './designs.js';
import { lightAll } from '../parts/explosion.js';
import { meteor } from '../challenges/disasters.js';

const SCENES = {
  mayhem: {
    design: 'mayhem',
    until: 1.56,
    view: [17, 9.6, 1.28],
    keys: [[0.85, (game) => meteor(game, 21.5)], [1.25, (game) => lightAll(game.world)]],
  },
  collapse: { design: 'weak', until: 4.05, view: [16, 11.3, 1.36] },
  blast: { design: 'blast', until: 0.95, view: [21.5, 9.6, 1.22], keys: [[0.5, (game) => lightAll(game.world)]] },
  storm: { design: 'wobbly', until: 1.9, view: [16, 9.9, 1.24] },
  wagon: { design: 'wagon', until: 2.0, view: [15.6, 10.6, 1.4] },
  // The worked bridge run to the end, so the shot holds the verdict the player earns.
  victory: { design: 'bridge', until: 40, view: [17.5, 9.4, 1.18], toVerdict: 0.25 },
  build: { design: 'tower', until: 0, view: [16, 10.2, 1.22], ghost: { tool: 'plank', from: [14.5, 8.5], to: [16.5, 6] } },
};

export function playScene(name, game, editor) {
  const scene = SCENES[name];
  if (!scene) return false;
  const design = DESIGNS[scene.design];
  game.select(design.level);
  for (const item of design.items) game.items.push({ ...item });
  game.reset();
  game.camera.look(scene.view[0], scene.view[1], scene.view[2]);
  if (scene.ghost) {
    game.items.pop();
    game.reset();
    game.tool = scene.ghost.tool;
    editor.from = { x: scene.ghost.from[0], y: scene.ghost.from[1] };
    editor.mouse = { x: scene.ghost.to[0], y: scene.ghost.to[1] };
    game.changed();
    return true;
  }
  game.start();
  const keys = [...(scene.keys || [])];
  while (game.clock < scene.until) {
    if (keys.length && game.clock >= keys[0][0]) keys.shift()[1](game);
    game.update();
    if (scene.toVerdict && game.result) {
      const stop = game.clock + scene.toVerdict;
      while (game.clock < stop) game.update();
      break;
    }
  }
  return true;
}
