// Disasters: gusting wind, ground quakes and falling meteors.
import { ballBody } from '../parts/factory.js';

export function newDisasters() {
  return { gale: 0, quake: 0, offset: 0, phase: 0 };
}

export function startStorm(state, seconds) {
  state.gale = seconds;
  state.quake = seconds;
}

export function meteor(game, x) {
  const rock = ballBody('meteor', x - 4, -1, 0.7, { density: 3.5 });
  rock.vx = 7;
  rock.vy = 13;
  game.world.add(rock);
}

export function tickDisasters(game, dt) {
  const s = game.disasters;
  const world = game.world;
  world.wind = 0;
  if (s.gale > 0) {
    s.gale -= dt;
    const gust = 7 + 4 * Math.sin(game.clock * 2.1) + 2 * Math.sin(game.clock * 5.3);
    world.wind = gust * Math.min(1, game.clock / 1.5);
    game.effects.windStreak(world.wind);
  }
  let target = 0;
  if (s.quake > 0) {
    s.quake -= dt;
    s.phase += dt * 15;
    s.phase -= dt * 4;
    target = Math.sin(s.phase) * 0.045 * Math.min(1, game.clock / 2);
    game.camera.shake(0.07);
    if (Math.random() < 0.4) game.effects.dust(Math.random() * 32, 13.5, 2);
  }
  const shift = target - s.offset;
  s.offset = target;
  for (const body of world.bodies) {
    if (body.part.kind === 'terrain') body.vx = shift / dt;
    const speed = Math.hypot(body.vx, body.vy);
    if (body.part.kind === 'meteor' && speed > 7) game.effects.flame(body.x, body.y, -body.vx / speed, -body.vy / speed);
  }
}

// Terrain is moved by the world integrator; stop it again after the step.
export function settleGround(game) {
  for (const body of game.world.bodies) if (body.part.kind === 'terrain') body.vx = 0;
}
