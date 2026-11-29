// Boot: wire the game to its renderer, interface and input, then run a fixed-step loop.
import { Game, STEP } from './game.js';
import { Effects } from './render/effects.js';
import { Camera } from './render/camera.js';
import { createRenderer } from './render/scene.js';
import { createSound } from './audio/sfx.js';
import { createHud } from './ui/hud.js';
import { createToolbar } from './ui/toolbar.js';
import { Editor } from './build/editor.js';
import { bindInput } from './input.js';
import { playScene } from './demo/scenes.js';

const stage = document.getElementById('stage');
const canvas = document.getElementById('view');
const ui = document.getElementById('ui');

const game = new Game(new Effects(), new Camera(), createSound());
const editor = new Editor(game);
const hud = createHud(ui, game);
const toolbar = createToolbar(ui, game);
const render = createRenderer(canvas);

game.onChange(hud.refresh);
game.onChange(toolbar);
game.changed();
bindInput(canvas, game, editor);

function fit() {
  const k = Math.min(window.innerWidth / 1280, window.innerHeight / 720) || 1;
  stage.style.transform = `scale(${k})`;
  stage.style.left = `${Math.max(0, (window.innerWidth - 1280 * k) / 2)}px`;
  stage.style.top = `${Math.max(0, (window.innerHeight - 720 * k) / 2)}px`;
}
window.addEventListener('resize', fit);
fit();

const shot = new URLSearchParams(location.search).get('shot');

if (shot && playScene(shot, game, editor)) {
  render(game, editor, 0);
  hud.tick();
  document.title = 'shot-ready';
} else {
  let previous = performance.now();
  let owed = 0;
  const frame = (now) => {
    const dt = Math.min(0.1, Math.max(0, (now - previous) / 1000));
    previous = now;
    owed += dt;
    while (owed >= STEP) {
      game.update();
      owed -= STEP;
    }
    render(game, editor, dt);
    hud.tick();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
