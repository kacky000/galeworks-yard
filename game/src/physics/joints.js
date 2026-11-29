// Joints: breakable welds, motorised axles, ropes and the mouse grab.
import { rotate } from './vec.js';

// Point-to-point solve shared by welds, axles and the grab.
function pinPrepare(j, h) {
  const { a, b } = j;
  const ra = rotate(j.anchorA, a.angle);
  const rb = rotate(j.anchorB, b.angle);
  j.ra = ra; j.rb = rb;
  const k11 = a.invMass + b.invMass + a.invInertia * ra.y * ra.y + b.invInertia * rb.y * rb.y;
  const k12 = -a.invInertia * ra.x * ra.y - b.invInertia * rb.x * rb.y;
  const k22 = a.invMass + b.invMass + a.invInertia * ra.x * ra.x + b.invInertia * rb.x * rb.x;
  const det = k11 * k22 - k12 * k12;
  const inv = det !== 0 ? 1 / det : 0;
  j.m11 = k22 * inv; j.m12 = -k12 * inv; j.m22 = k11 * inv;
  const ex = b.x + rb.x - a.x - ra.x;
  const ey = b.y + rb.y - a.y - ra.y;
  j.bx = (0.22 / h) * ex;
  j.by = (0.22 / h) * ey;
  pinApply(j, j.px, j.py);
}

function pinApply(j, px, py) {
  j.a.impulse(-px, -py, j.ra.x, j.ra.y);
  j.b.impulse(px, py, j.rb.x, j.rb.y);
}

function pinSolve(j) {
  const { a, b, ra, rb } = j;
  const cx = b.vx - b.w * rb.y - a.vx + a.w * ra.y + j.bx;
  const cy = b.vy + b.w * rb.x - a.vy - a.w * ra.x + j.by;
  const px = -(j.m11 * cx + j.m12 * cy);
  const py = -(j.m12 * cx + j.m22 * cy);
  j.px += px; j.py += py;
  pinApply(j, px, py);
}

function base(a, b, worldA, worldB) {
  return { a, b, anchorA: a.toLocal(worldA), anchorB: b.toLocal(worldB), px: 0, py: 0, stress: 0, broken: false };
}

export function weld(a, b, at, strength) {
  return {
    ...base(a, b, at, at),
    type: 'weld',
    ref: b.angle - a.angle,
    spin: 0,
    strength,
    prepare(h) {
      pinPrepare(this, h);
      const k = this.a.invInertia + this.b.invInertia;
      this.angleMass = k > 0 ? 1 / k : 0;
      this.angleBias = (0.2 / h) * (this.b.angle - this.a.angle - this.ref);
      this.a.w -= this.spin * this.a.invInertia;
      this.b.w += this.spin * this.b.invInertia;
    },
    solve() {
      const p = -(this.b.w - this.a.w + this.angleBias) * this.angleMass;
      this.spin += p;
      this.a.w -= p * this.a.invInertia;
      this.b.w += p * this.b.invInertia;
      pinSolve(this);
    },
    load(h) {
      return Math.hypot(this.px, this.py) / h + Math.abs(this.spin) / h * 0.55;
    },
  };
}

// A bolt holds two bodies together at one point and lets them swivel about it.
export function pin(a, b, at, strength) {
  return {
    ...base(a, b, at, at),
    type: 'bolt',
    strength,
    prepare(h) {
      pinPrepare(this, h);
    },
    solve() {
      pinSolve(this);
    },
    load(h) {
      return Math.hypot(this.px, this.py) / h;
    },
  };
}

export function axle(a, b, at, speed, torque, strength) {
  return {
    ...base(a, b, at, at),
    type: 'axle',
    speed,
    torque,
    drive: false,
    turn: 0,
    strength,
    prepare(h) {
      pinPrepare(this, h);
      const k = this.a.invInertia + this.b.invInertia;
      this.angleMass = k > 0 ? 1 / k : 0;
      this.maxTurn = this.torque * h;
      this.turn = 0;
    },
    solve() {
      if (this.drive) {
        let p = -(this.b.w - this.a.w - this.speed) * this.angleMass;
        const total = Math.max(-this.maxTurn, Math.min(this.maxTurn, this.turn + p));
        p = total - this.turn;
        this.turn = total;
        this.a.w -= p * this.a.invInertia;
        this.b.w += p * this.b.invInertia;
      }
      pinSolve(this);
    },
    load(h) {
      return Math.hypot(this.px, this.py) / h;
    },
  };
}

export function rope(a, b, worldA, worldB, strength) {
  return {
    ...base(a, b, worldA, worldB),
    type: 'rope',
    length: Math.hypot(worldB.x - worldA.x, worldB.y - worldA.y),
    tension: 0,
    strength,
    // A stiff, damped elastic line: it pulls when stretched and goes slack otherwise.
    prepare(h) {
      const { a, b } = this;
      const ra = rotate(this.anchorA, a.angle);
      const rb = rotate(this.anchorB, b.angle);
      const dx = b.x + rb.x - a.x - ra.x;
      const dy = b.y + rb.y - a.y - ra.y;
      const d = Math.hypot(dx, dy) || 1e-6;
      const nx = dx / d;
      const ny = dy / d;
      const stretch = d - this.length;
      this.tension = 0;
      if (stretch <= 0) return;
      const ca = ra.x * ny - ra.y * nx;
      const cb = rb.x * ny - rb.y * nx;
      const inv = a.invMass + b.invMass + ca * ca * a.invInertia + cb * cb * b.invInertia;
      const mass = inv > 0 ? 1 / inv : 0;
      const stiffness = Math.min(900, (mass * 0.08) / (h * h));
      const closing = (b.vx - b.w * rb.y - a.vx + a.w * ra.y) * nx + (b.vy + b.w * rb.x - a.vy - a.w * ra.x) * ny;
      const damping = 1.4 * Math.sqrt(stiffness * mass);
      this.tension = Math.max(0, stiffness * stretch + damping * closing);
      const p = this.tension * h;
      a.impulse(nx * p, ny * p, ra.x, ra.y);
      b.impulse(-nx * p, -ny * p, rb.x, rb.y);
    },
    solve() {},
    load() {
      return this.tension;
    },
  };
}

// A soft pull toward the mouse, used to grab bodies while the simulation runs.
export function grab(body, at) {
  return {
    body,
    anchor: body.toLocal(at),
    target: { x: at.x, y: at.y },
    apply(h) {
      const r = rotate(this.anchor, this.body.angle);
      const px = this.body.x + r.x;
      const py = this.body.y + r.y;
      const b = this.body;
      const vx = b.vx - b.w * r.y;
      const vy = b.vy + b.w * r.x;
      const gain = b.mass * 90;
      const damp = b.mass * 12;
      b.impulse(((this.target.x - px) * gain - vx * damp) * h, ((this.target.y - py) * gain - vy * damp) * h, r.x, r.y);
    },
  };
}
