// Rigid bodies: convex polygons and circles with mass, inertia and velocity.
import { rotate, worldPoint, localPoint } from './vec.js';

let nextId = 1;

export class Body {
  constructor(options) {
    const o = options;
    this.id = nextId++;
    this.x = o.x;
    this.y = o.y;
    this.angle = o.angle || 0;
    this.vx = 0;
    this.vy = 0;
    this.w = 0;
    this.fx = 0;
    this.fy = 0;
    this.torque = 0;
    this.radius = o.radius || 0;
    this.local = o.vertices || null;
    this.friction = o.friction ?? 0.7;
    this.bounce = o.bounce ?? 0.05;
    this.gravityScale = o.gravityScale ?? 1;
    this.layer = o.layer || 'solid';
    this.part = o.part || null;
    this.fixed = !!o.fixed;
    this.noCollide = new Set();
    this.verts = [];
    this.normals = [];
    this.minX = 0; this.maxX = 0; this.minY = 0; this.maxY = 0;
    this.setMass(o.density ?? 1);
    this.sync();
  }

  setMass(density) {
    let area = 0;
    let inertia = 0;
    if (this.radius) {
      area = Math.PI * this.radius * this.radius;
      inertia = 0.5 * this.radius * this.radius;
    } else {
      const v = this.local;
      let num = 0;
      let den = 0;
      for (let i = 0; i < v.length; i++) {
        const a = v[i];
        const b = v[(i + 1) % v.length];
        const c = Math.abs(a.x * b.y - a.y * b.x);
        area += c / 2;
        num += c * (a.x * a.x + a.x * b.x + b.x * b.x + a.y * a.y + a.y * b.y + b.y * b.y);
        den += c;
      }
      inertia = num / (6 * den);
    }
    this.area = area;
    this.mass = area * density;
    this.invMass = this.fixed || this.mass === 0 ? 0 : 1 / this.mass;
    this.invInertia = this.fixed || this.mass === 0 ? 0 : 1 / (this.mass * inertia);
  }

  // Refresh world-space vertices, face normals and the bounding box.
  sync() {
    if (this.radius) {
      this.minX = this.x - this.radius; this.maxX = this.x + this.radius;
      this.minY = this.y - this.radius; this.maxY = this.y + this.radius;
      return;
    }
    const c = Math.cos(this.angle);
    const s = Math.sin(this.angle);
    const n = this.local.length;
    this.minX = Infinity; this.minY = Infinity; this.maxX = -Infinity; this.maxY = -Infinity;
    for (let i = 0; i < n; i++) {
      const p = this.local[i];
      const v = this.verts[i] || (this.verts[i] = { x: 0, y: 0 });
      v.x = this.x + p.x * c - p.y * s;
      v.y = this.y + p.x * s + p.y * c;
      if (v.x < this.minX) this.minX = v.x;
      if (v.x > this.maxX) this.maxX = v.x;
      if (v.y < this.minY) this.minY = v.y;
      if (v.y > this.maxY) this.maxY = v.y;
    }
    for (let i = 0; i < n; i++) {
      const a = this.verts[i];
      const b = this.verts[(i + 1) % n];
      const ex = b.x - a.x;
      const ey = b.y - a.y;
      const l = Math.hypot(ex, ey) || 1;
      const m = this.normals[i] || (this.normals[i] = { x: 0, y: 0 });
      m.x = ey / l;
      m.y = -ex / l;
    }
  }

  impulse(px, py, rx, ry) {
    this.vx += px * this.invMass;
    this.vy += py * this.invMass;
    this.w += (rx * py - ry * px) * this.invInertia;
  }

  force(fx, fy, at) {
    this.fx += fx;
    this.fy += fy;
    if (at) this.torque += (at.x - this.x) * fy - (at.y - this.y) * fx;
  }

  contains(point) {
    if (this.radius) return Math.hypot(point.x - this.x, point.y - this.y) <= this.radius;
    for (let i = 0; i < this.verts.length; i++) {
      const v = this.verts[i];
      const n = this.normals[i];
      if ((point.x - v.x) * n.x + (point.y - v.y) * n.y > 0) return false;
    }
    return true;
  }

  toWorld(local) { return worldPoint(this, local); }
  toLocal(world) { return localPoint(this, world); }
  heading() { return rotate({ x: 1, y: 0 }, this.angle); }
}

export function boxVertices(width, height) {
  const w = width / 2;
  const h = height / 2;
  return [{ x: -w, y: -h }, { x: w, y: -h }, { x: w, y: h }, { x: -w, y: h }];
}
