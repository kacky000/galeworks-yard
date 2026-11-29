// One frame: sky, cliffs, build grid, parts, joints, water, effects and the placement ghost.
import { drawSky, drawTerrain, drawWater, drawGoals } from './scenery.js';
import { drawBodies, drawJoints } from './partsArt.js';
import { drawGhost } from './ghost.js';
import { makeMaterials } from './materials.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const materials = makeMaterials(ctx);
  let time = 0;
  return function render(game, editor, dt) {
    time += dt;
    const level = game.level;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    game.camera.apply(ctx);
    drawSky(ctx, level, time);
    if (game.mode === 'build') grid(ctx);
    drawGoals(ctx, level, time);
    drawTerrain(ctx, game.world, materials);
    drawBodies(ctx, game.world, materials, time);
    drawJoints(ctx, game.world);
    drawWater(ctx, level, time);
    game.effects.draw(ctx);
    if (game.mode === 'build') drawGhost(ctx, game, editor);
  };
}

function grid(ctx) {
  ctx.strokeStyle = 'rgba(255,240,220,0.09)';
  ctx.lineWidth = 0.025;
  ctx.beginPath();
  for (let x = 0; x <= 32; x += 1) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 18);
  }
  for (let y = 0; y <= 18; y += 1) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(32, y + 0.5);
  }
  ctx.stroke();
}
