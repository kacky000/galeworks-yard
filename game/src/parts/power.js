// Powered parts while a test runs: wheel motors and rocket thrust.

export function startEngines(world, driving) {
  for (const j of world.joints) if (j.type === 'axle') j.drive = driving;
}

export function tickRockets(game, dt) {
  for (const body of game.world.bodies) {
    const part = body.part;
    if (part.kind !== 'rocket' || part.fuel <= 0) continue;
    if (game.clock < 0.6) continue;
    part.fuel -= dt;
    part.burning = part.fuel > 0;
    const dir = body.heading();
    body.force(dir.x * part.thrust, dir.y * part.thrust);
    const tail = body.toWorld({ x: -part.w / 2, y: 0 });
    game.effects.flame(tail.x, tail.y, -dir.x, -dir.y);
  }
}
