// Mouse and keyboard: building on the drawing board, grabbing and disasters during a test.
import { PARTS } from './parts/catalog.js';
import { grab } from './physics/joints.js';
import { lightAll } from './parts/explosion.js';
import { meteor } from './challenges/disasters.js';
import { DESIGNS } from './demo/designs.js';

export function bindInput(canvas, game, editor) {
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    return game.camera.toWorld(((e.clientX - r.left) / r.width) * 1280, ((e.clientY - r.top) / r.height) * 720);
  };

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('mousedown', (e) => {
    game.sound.unlock();
    const p = point(e);
    if (game.mode === 'test') {
      const body = game.world.bodyAt(p);
      if (body && body.invMass > 0) game.world.hand = grab(body, p);
      return;
    }
    if (e.button === 2) {
      if (editor.from) editor.cancel();
      else editor.erase(p);
      return;
    }
    editor.press(p);
  });

  window.addEventListener('mousemove', (e) => {
    const p = point(e);
    editor.mouse = p;
    if (game.world.hand) game.world.hand.target = p;
  });

  window.addEventListener('mouseup', (e) => {
    game.world.hand = null;
    if (game.mode === 'build' && e.button === 0) editor.release(point(e));
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    editor.turn(Math.sign(e.deltaY));
  }, { passive: false });

  // V loads the worked example for the current yard, ready to test or alter.
  const loadExample = () => {
    const design = Object.values(DESIGNS).find((d) => d.level === game.index);
    if (!design || game.mode !== 'build') return;
    game.items.length = 0;
    for (const item of design.items) game.items.push({ ...item });
    game.reset();
  };

  window.addEventListener('keydown', (e) => {
    game.sound.unlock();
    const key = e.key.toLowerCase();
    if (key === ' ') {
      e.preventDefault();
      if (game.mode === 'build') game.start();
      else game.reset();
    } else if (key === 'r') game.reset();
    else if (key === 'z') game.undo();
    else if (key === 'c') game.clear();
    else if (key === 'v') loadExample();
    else if (key === 'q') editor.turn(-1);
    else if (key === 'e') editor.turn(1);
    else if (key === 'x') { game.tool = 'erase'; game.changed(); }
    else if (key === 'escape') editor.cancel();
    else if (key === 'f' && game.mode === 'test') lightAll(game.world);
    else if (game.mode === 'test' && game.level.id === 'open' && key === 'g') game.disasters.gale = 6;
    else if (game.mode === 'test' && game.level.id === 'open' && key === 'h') game.disasters.quake = 5;
    else if (game.mode === 'test' && game.level.id === 'open' && key === 'm') meteor(game, editor.mouse ? editor.mouse.x : 16);
    else {
      const kind = game.level.parts.find((k) => PARTS[k].key === key);
      if (kind) {
        game.tool = kind;
        editor.cancel();
        game.changed();
      }
    }
  });
}
