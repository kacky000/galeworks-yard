// The simulation step: forces, broad phase, contacts, joints, integration and water.
import { collide } from './collide.js';
import { prepareContact, warmStart, solveContact } from './contacts.js';

export const GRAVITY = 9.8;
const SUBSTEPS = 5;
const ITERATIONS = 8;

export class World {
  constructor() {
    this.bodies = [];
    this.joints = [];
    this.contacts = new Map();
    this.hand = null;
    this.waterLine = null;
    this.wind = 0;
    this.time = 0;
    this.onImpact = null;
    this.onBreak = null;
    this.onSplash = null;
  }

  add(body) {
    this.bodies.push(body);
    return body;
  }

  addJoint(joint) {
    this.joints.push(joint);
    joint.a.noCollide.add(joint.b.id);
    joint.b.noCollide.add(joint.a.id);
    return joint;
  }

  remove(body) {
    this.bodies = this.bodies.filter((b) => b !== body);
    this.joints = this.joints.filter((j) => j.a !== body && j.b !== body);
  }

  breakJoint(joint) {
    if (joint.broken) return;
    joint.broken = true;
    if (this.onBreak) this.onBreak(joint);
  }

  step(dt) {
    const h = dt / SUBSTEPS;
    for (let s = 0; s < SUBSTEPS; s++) this.substep(h);
    for (const b of this.bodies) { b.fx = 0; b.fy = 0; b.torque = 0; }
    this.time += dt;
  }

  substep(h) {
    for (const b of this.bodies) {
      if (b.invMass === 0) continue;
      b.vy += (GRAVITY * b.gravityScale + b.fy * b.invMass) * h;
      b.vx += b.fx * b.invMass * h;
      b.w += b.torque * b.invInertia * h;
      this.air(b, h);
      if (this.waterLine !== null && b.maxY > this.waterLine) this.water(b, h);
    }
    const found = this.findContacts();
    for (const c of found.values()) {
      const old = this.contacts.get(c.id);
      prepareContact(c, old, h);
      if (!old && this.onImpact) {
        let speed = 0;
        for (const p of c.points) speed = Math.max(speed, p.closing);
        if (speed > 2) this.onImpact(c, speed);
      }
    }
    this.contacts = found;
    for (const c of found.values()) warmStart(c);
    this.joints = this.joints.filter((j) => !j.broken);
    for (const j of this.joints) j.prepare(h);
    if (this.hand) this.hand.apply(h);
    for (let i = 0; i < ITERATIONS; i++) {
      for (const j of this.joints) j.solve();
      for (const c of found.values()) solveContact(c);
    }
    for (const j of this.joints) {
      const now = j.load(h) / j.strength;
      j.stress += (now - j.stress) * 0.06;
      if (j.stress > 1) this.breakJoint(j);
    }
    for (const b of this.bodies) {
      if (b.invMass === 0 && b.vx === 0 && b.vy === 0) continue;
      const speed = Math.hypot(b.vx, b.vy);
      if (speed > 45) { b.vx *= 45 / speed; b.vy *= 45 / speed; }
      b.x += b.vx * h;
      b.y += b.vy * h;
      b.angle += b.w * h;
      b.sync();
    }
  }

  air(b, h) {
    const drag = b.layer === 'balloon' ? 1.4 : 0.03;
    const rel = this.wind - b.vx;
    if (this.wind !== 0) {
      const exposed = b.maxY - b.minY;
      b.vx += rel * Math.abs(rel) * exposed * 0.012 * b.invMass * h;
    }
    b.vx *= 1 - drag * h;
    b.vy *= 1 - drag * h;
    b.w *= 1 - 0.12 * h;
  }

  water(b, h) {
    const depth = Math.min(1, (b.maxY - this.waterLine) / Math.max(0.1, b.maxY - b.minY));
    if (!b.wet) {
      b.wet = true;
      if (this.onSplash && b.vy > 1) this.onSplash(b.x, this.waterLine, b.vy * Math.min(3, b.mass));
    }
    const lift = depth * b.area * 1.15 * GRAVITY;
    b.vy -= lift * b.invMass * h;
    b.vx *= 1 - 2.4 * depth * h;
    b.vy *= 1 - 2.4 * depth * h;
    b.w *= 1 - 2 * depth * h;
  }

  findContacts() {
    const found = new Map();
    const sorted = this.bodies.slice().sort((p, q) => p.minX - q.minX);
    for (let i = 0; i < sorted.length; i++) {
      const p = sorted[i];
      for (let k = i + 1; k < sorted.length; k++) {
        const q = sorted[k];
        if (q.minX > p.maxX) break;
        if (p.invMass === 0 && q.invMass === 0) continue;
        if (q.minY > p.maxY || q.maxY < p.minY) continue;
        if (p.noCollide.has(q.id)) continue;
        if (p.layer === 'ghost' || q.layer === 'ghost') continue;
        const a = p.id < q.id ? p : q;
        const b = a === p ? q : p;
        const hit = collide(a, b);
        if (!hit) continue;
        hit.a = a;
        hit.b = b;
        hit.id = a.id * 100000 + b.id;
        found.set(hit.id, hit);
      }
    }
    return found;
  }

  bodyAt(point) {
    for (let i = this.bodies.length - 1; i >= 0; i--) {
      if (this.bodies[i].contains(point)) return this.bodies[i];
    }
    return null;
  }
}
