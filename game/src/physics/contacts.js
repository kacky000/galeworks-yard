// Contact constraints solved with warm-started sequential impulses and Coulomb friction.

const SLOP = 0.008;
const BIAS = 0.18;

export function prepareContact(c, previous, h) {
  const { a, b, nx, ny } = c;
  const tx = -ny;
  const ty = nx;
  c.friction = Math.sqrt(a.friction * b.friction);
  const bounce = Math.max(a.bounce, b.bounce);
  for (const p of c.points) {
    p.rax = p.x - a.x; p.ray = p.y - a.y;
    p.rbx = p.x - b.x; p.rby = p.y - b.y;
    const rnA = p.rax * ny - p.ray * nx;
    const rnB = p.rbx * ny - p.rby * nx;
    const kn = a.invMass + b.invMass + rnA * rnA * a.invInertia + rnB * rnB * b.invInertia;
    p.massN = kn > 0 ? 1 / kn : 0;
    const rtA = p.rax * ty - p.ray * tx;
    const rtB = p.rbx * ty - p.rby * tx;
    const kt = a.invMass + b.invMass + rtA * rtA * a.invInertia + rtB * rtB * b.invInertia;
    p.massT = kt > 0 ? 1 / kt : 0;
    const vn = relative(c, p, nx, ny);
    p.closing = -vn;
    p.target = Math.min(2.2, (BIAS / h) * Math.max(0, p.depth - SLOP));
    if (vn < -1.5) p.target = Math.max(p.target, -bounce * vn);
    const old = previous && previous.points.find((q) => q.key === p.key);
    p.jn = old ? old.jn : 0;
    p.jt = old ? old.jt : 0;
  }
}

function relative(c, p, dx, dy) {
  const { a, b } = c;
  const vx = b.vx - b.w * p.rby - a.vx + a.w * p.ray;
  const vy = b.vy + b.w * p.rbx - a.vy - a.w * p.rax;
  return vx * dx + vy * dy;
}

function apply(c, p, px, py) {
  c.a.impulse(-px, -py, p.rax, p.ray);
  c.b.impulse(px, py, p.rbx, p.rby);
}

export function warmStart(c) {
  const { nx, ny } = c;
  for (const p of c.points) apply(c, p, nx * p.jn - ny * p.jt, ny * p.jn + nx * p.jt);
}

export function solveContact(c) {
  const { nx, ny } = c;
  const tx = -ny;
  const ty = nx;
  for (const p of c.points) {
    const limit = c.friction * p.jn;
    let dt = -relative(c, p, tx, ty) * p.massT;
    const jt = Math.max(-limit, Math.min(limit, p.jt + dt));
    dt = jt - p.jt;
    p.jt = jt;
    apply(c, p, tx * dt, ty * dt);

    let dn = (p.target - relative(c, p, nx, ny)) * p.massN;
    const jn = Math.max(0, p.jn + dn);
    dn = jn - p.jn;
    p.jn = jn;
    apply(c, p, nx * dn, ny * dn);
  }
}
