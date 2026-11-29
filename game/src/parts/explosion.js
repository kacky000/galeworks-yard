// Powder kegs: knock-sensitive charges that shove bodies, snap bolts and set off neighbours.

const RADIUS = 4.2;
const POWER = 13;

export function armKegs(game, contact, speed) {
  if (speed < 5.5) return;
  for (const body of [contact.a, contact.b]) {
    if (body.part.kind === 'keg' && !body.part.lit) body.part.lit = 0.05;
  }
}

export function lightAll(world) {
  let n = 0;
  for (const body of world.bodies) {
    if (body.part.kind === 'keg' && !body.part.lit) {
      body.part.lit = 0.05 + n * 0.12;
      n++;
    }
  }
  return n;
}

export function tickKegs(game, dt) {
  const due = [];
  for (const body of game.world.bodies) {
    if (body.part.kind !== 'keg' || !body.part.lit) continue;
    body.part.lit -= dt;
    if (body.part.lit <= 0) due.push(body);
  }
  for (const keg of due) explode(game, keg);
}

export function explode(game, keg) {
  const world = game.world;
  const { x, y } = keg;
  world.remove(keg);
  for (const body of world.bodies) {
    const dx = body.x - x;
    const dy = body.y - y;
    const d = Math.hypot(dx, dy) || 0.1;
    if (d > RADIUS) continue;
    const falloff = 1 - d / RADIUS;
    const size = Math.min(3, Math.max(0.4, body.area));
    const push = POWER * falloff * Math.sqrt(size);
    body.impulse((dx / d) * push, (dy / d) * push - push * 0.35, (Math.random() - 0.5) * 0.4, 0);
    if (body.part.kind === 'keg' && !body.part.lit) body.part.lit = 0.12 + d * 0.03;
  }
  for (const joint of world.joints) {
    const px = joint.a.toWorld(joint.anchorA);
    if (Math.hypot(px.x - x, px.y - y) < RADIUS * 0.45) world.breakJoint(joint);
  }
  game.effects.blast(x, y, RADIUS);
  game.camera.shake(0.55);
  game.sound.boom();
}
