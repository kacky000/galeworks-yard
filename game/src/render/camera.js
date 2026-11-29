// World-to-screen mapping with zoom and impact shake.

export const PX = 40;

export class Camera {
  constructor() {
    this.cx = 16;
    this.cy = 9;
    this.zoom = 1;
    this.trauma = 0;
    this.ox = 0;
    this.oy = 0;
  }

  shake(amount) {
    this.trauma = Math.min(1, Math.max(this.trauma, amount));
  }

  update(dt) {
    this.trauma = Math.max(0, this.trauma - dt * 1.4);
    const t = this.trauma * this.trauma;
    this.ox = (Math.random() - 0.5) * 26 * t;
    this.oy = (Math.random() - 0.5) * 26 * t;
  }

  look(cx, cy, zoom) {
    this.cx = cx;
    this.cy = cy;
    this.zoom = zoom;
  }

  apply(ctx) {
    const s = PX * this.zoom;
    ctx.setTransform(s, 0, 0, s, 640 - this.cx * s + this.ox, 360 - this.cy * s + this.oy);
  }

  toWorld(sx, sy) {
    const s = PX * this.zoom;
    return { x: (sx - 640) / s + this.cx, y: (sy - 360) / s + this.cy };
  }
}
