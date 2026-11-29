// Turns a blueprint (level fixtures plus the player's items) into a live world.
import { Body, boxVertices } from '../physics/body.js';
import { World } from '../physics/world.js';
import { weld, pin, axle, rope } from '../physics/joints.js';
import { PARTS, spanLength } from './catalog.js';

export function terrainBody(points) {
  let cx = 0;
  let cy = 0;
  for (const [x, y] of points) { cx += x / points.length; cy += y / points.length; }
  return new Body({
    x: cx, y: cy, fixed: true, friction: 0.9,
    vertices: points.map(([x, y]) => ({ x: x - cx, y: y - cy })),
    part: { kind: 'terrain' },
  });
}

export function boxBody(kind, x, y, w, h, angle, extra = {}) {
  const def = PARTS[kind] || {};
  return new Body({
    x, y, angle, vertices: boxVertices(w, h),
    density: extra.density ?? def.density ?? 1,
    friction: extra.friction ?? def.friction ?? 0.7,
    part: { kind, w, h, ...extra },
  });
}

export function ballBody(kind, x, y, r, extra = {}) {
  const def = PARTS[kind] || {};
  return new Body({
    x, y, radius: r,
    density: extra.density ?? def.density ?? 1,
    friction: extra.friction ?? def.friction ?? 0.7,
    gravityScale: extra.gravityScale ?? 1,
    layer: extra.layer,
    part: { kind, r, ...extra },
  });
}

// Is a point inside a body, or within `margin` of its surface?
export function touches(body, p, margin) {
  if (body.radius) return Math.hypot(p.x - body.x, p.y - body.y) <= body.radius + margin;
  for (let i = 0; i < body.verts.length; i++) {
    const v = body.verts[i];
    const n = body.normals[i];
    if ((p.x - v.x) * n.x + (p.y - v.y) * n.y > margin) return false;
  }
  return true;
}

const STRUCTURAL = new Set(['terrain', 'plank', 'girder', 'stone', 'crate']);

function boltStrength(a, b) {
  const sa = PARTS[a.part.kind]?.strength;
  const sb = PARTS[b.part.kind]?.strength;
  return Math.min(sa ?? 900, sb ?? 900);
}

// Bolt a new beam to the structural bodies it overlaps. Each meeting point gets one
// swivelling bolt per new beam (so triangles hold their shape and lone corners fold);
// beams that meet at that point stop colliding with one another.
function boltSpan(world, beam, item) {
  const len = spanLength(item);
  const steps = Math.max(2, Math.ceil(len / 0.08));
  const bolted = [];
  const pinAt = (other, at, strength) => {
    if (bolted.some((p) => Math.hypot(p.x - at.x, p.y - at.y) < 0.45)) {
      other.noCollide.add(beam.id);
      beam.noCollide.add(other.id);
      return;
    }
    bolted.push(at);
    world.addJoint(pin(other, beam, at, strength));
  };
  // The ground comes first in the list, so a node on a cliff is always anchored to it.
  for (const other of world.bodies.slice()) {
    if (other === beam || !STRUCTURAL.has(other.part.kind) || other.part.kind === 'stone') continue;
    const hits = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = { x: item.x1 + (item.x2 - item.x1) * t, y: item.y1 + (item.y2 - item.y1) * t };
      const margin = i === 0 || i === steps ? 0.16 : 0.04;
      if (touches(other, p, margin)) hits.push(p);
    }
    if (!hits.length) continue;
    const first = hits[0];
    const last = hits[hits.length - 1];
    const strength = boltStrength(beam, other);
    if (Math.hypot(last.x - first.x, last.y - first.y) > 1) {
      pinAt(other, first, strength);
      pinAt(other, last, strength);
    } else {
      // Snap to the beam's own end when the overlap is at its tip.
      const ends = [{ x: item.x1, y: item.y1 }, { x: item.x2, y: item.y2 }];
      const end = ends.find((e) => Math.hypot(e.x - first.x, e.y - first.y) < 0.01 || Math.hypot(e.x - last.x, e.y - last.y) < 0.01);
      pinAt(other, end || { x: (first.x + last.x) / 2, y: (first.y + last.y) / 2 }, strength);
    }
  }
}

function partUnder(world, p, kinds) {
  for (let i = world.bodies.length - 1; i >= 0; i--) {
    const b = world.bodies[i];
    if (kinds.includes(b.part.kind) && touches(b, p, 0.22)) return b;
  }
  return null;
}

const HOLDERS = ['plank', 'girder', 'stone', 'crate', 'boulder', 'keg', 'lantern', 'bell'];

function place(world, item) {
  const def = PARTS[item.kind];
  if (item.kind === 'plank' || item.kind === 'girder') {
    const len = spanLength(item);
    const angle = Math.atan2(item.y2 - item.y1, item.x2 - item.x1);
    // Ends barely overhang the bolt, so a sagging deck has no lip for wheels to hit.
    const beam = boxBody(item.kind, (item.x1 + item.x2) / 2, (item.y1 + item.y2) / 2, len + 0.08, def.thick, angle);
    world.add(beam);
    boltSpan(world, beam, item);
    return beam;
  }
  if (item.kind === 'rope') {
    if (!canAttach(world, item)) return null;
    const a = partUnder(world, { x: item.x1, y: item.y1 }, ROPEABLE);
    const b = partUnder(world, { x: item.x2, y: item.y2 }, ROPEABLE);
    const line = rope(a, b, { x: item.x1, y: item.y1 }, { x: item.x2, y: item.y2 }, def.strength);
    world.joints.push(line);
    return a;
  }
  if (item.kind === 'stone') return world.add(boxBody('stone', item.x, item.y, def.w, def.h, item.angle || 0));
  if (item.kind === 'keg') return world.add(boxBody('keg', item.x, item.y, def.w, def.h, item.angle || 0));
  if (item.kind === 'boulder') return world.add(ballBody('boulder', item.x, item.y, def.r));
  if (item.kind === 'wheel') {
    const holder = partUnder(world, item, HOLDERS);
    const wheel = world.add(ballBody('wheel', item.x, item.y, def.r));
    if (holder) {
      world.addJoint(axle(holder, wheel, item, 9.5, 34, def.strength));
      for (const j of world.joints) {
        if (j.type === 'axle' && j.a === holder && j.b !== wheel) {
          j.b.noCollide.add(wheel.id);
          wheel.noCollide.add(j.b.id);
        }
      }
      // Wheels ignore every beam bolted to their holder so axles can sit at a joint.
      for (const j of world.joints) {
        const other = j.a === holder ? j.b : j.b === holder ? j.a : null;
        if (other && j.type === 'weld') { other.noCollide.add(wheel.id); wheel.noCollide.add(other.id); }
      }
    }
    return wheel;
  }
  if (item.kind === 'rocket') {
    const holder = partUnder(world, item, HOLDERS);
    const rocket = world.add(boxBody('rocket', item.x, item.y, def.w, def.h, item.angle || 0, { fuel: 2.6, thrust: 46 }));
    if (holder) {
      // A rocket strapped beside a wheel must not fight it.
      for (const j of world.joints) {
        const other = j.a === holder ? j.b : j.b === holder ? j.a : null;
        if (other) { other.noCollide.add(rocket.id); rocket.noCollide.add(other.id); }
      }
      world.addJoint(weld(holder, rocket, item, def.strength));
    }
    return rocket;
  }
  if (item.kind === 'balloon') {
    const holder = partUnder(world, item, HOLDERS);
    const top = { x: item.x, y: item.y - 1.5 };
    const balloon = world.add(ballBody('balloon', top.x, top.y, def.r, { gravityScale: -11, layer: 'balloon' }));
    if (holder) world.joints.push(rope(holder, balloon, item, { x: top.x, y: top.y + def.r }, def.strength));
    return balloon;
  }
  return null;
}

const ROPEABLE = [...HOLDERS, 'terrain', 'wheel'];

// A rope needs a different part under each end; without that it must not be charged for.
export function canAttach(world, item) {
  if (item.kind !== 'rope') return true;
  const a = partUnder(world, { x: item.x1, y: item.y1 }, ROPEABLE);
  const b = partUnder(world, { x: item.x2, y: item.y2 }, ROPEABLE);
  return !!a && !!b && a !== b;
}

export function buildWorld(level, items) {
  const world = new World();
  world.waterLine = level.water ?? null;
  for (const shape of level.terrain) world.add(terrainBody(shape));
  if (level.props) level.props(world);
  for (const item of items) place(world, item);
  return world;
}

// When a bolt gives way the two bodies must start colliding again.
export function releaseCollision(world, joint) {
  const { a, b } = joint;
  const still = world.joints.some((j) => j !== joint && !j.broken && ((j.a === a && j.b === b) || (j.a === b && j.b === a)));
  if (!still) { a.noCollide.delete(b.id); b.noCollide.delete(a.id); }
}
