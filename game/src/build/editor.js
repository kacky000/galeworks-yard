// Building with the mouse: snapping, drag-to-span beams, point parts, rotation and erasing.
import { PARTS } from '../parts/catalog.js';
import { touches } from '../parts/factory.js';

const GRID = 0.25;
const snapGrid = (v) => Math.round(v / GRID) * GRID;

export class Editor {
  constructor(game) {
    this.game = game;
    this.mouse = null;
    this.from = null;
  }

  // Beam ends stick to existing beam ends first, then to the quarter-metre grid.
  snap(p, kind) {
    for (const item of this.game.items) {
      if (item.x1 === undefined) continue;
      for (const [x, y] of [[item.x1, item.y1], [item.x2, item.y2]]) {
        if (Math.hypot(p.x - x, p.y - y) < 0.4) return { x, y };
      }
    }
    if (kind === 'rope') return { x: p.x, y: p.y };
    return { x: snapGrid(p.x), y: snapGrid(p.y) };
  }

  spanTo(p) {
    const kind = this.game.tool;
    const def = PARTS[kind];
    let end = this.snap(p, kind);
    const dx = end.x - this.from.x;
    const dy = end.y - this.from.y;
    const len = Math.hypot(dx, dy);
    if (len > def.maxLength) {
      end = { x: this.from.x + (dx / len) * def.maxLength, y: this.from.y + (dy / len) * def.maxLength };
    }
    return { kind, x1: this.from.x, y1: this.from.y, x2: end.x, y2: end.y };
  }

  pointItem(p) {
    const kind = this.game.tool;
    // Mounted parts follow the pointer exactly; free parts sit on the grid.
    const mounted = kind === 'wheel' || kind === 'rocket' || kind === 'balloon';
    const at = mounted ? this.snap(p, 'rope') : this.snap(p, kind);
    return { kind, x: at.x, y: at.y, angle: this.game.angle };
  }

  preview() {
    if (!this.mouse || this.game.mode !== 'build') return null;
    const tool = this.game.tool;
    if (tool === 'erase') return { kind: 'erase', ...this.mouse };
    if (PARTS[tool].place === 'span') {
      if (this.from) return this.spanTo(this.mouse);
      const at = this.snap(this.mouse, tool);
      return { kind: tool, x1: at.x, y1: at.y, x2: at.x, y2: at.y };
    }
    return this.pointItem(this.mouse);
  }

  press(p) {
    this.mouse = p;
    const tool = this.game.tool;
    if (tool === 'erase') return this.erase(p);
    if (PARTS[tool].place === 'span') {
      this.from = this.snap(p, tool);
      return;
    }
    this.game.add(this.pointItem(p));
  }

  release(p) {
    if (!this.from) return;
    const item = this.spanTo(p);
    this.from = null;
    if (Math.hypot(item.x2 - item.x1, item.y2 - item.y1) >= 0.5) this.game.add(item);
  }

  cancel() {
    this.from = null;
  }

  turn(direction) {
    this.game.angle += (direction * Math.PI) / 12;
  }

  erase(p) {
    const items = this.game.items;
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i];
      if (item.x1 !== undefined) {
        const dx = item.x2 - item.x1;
        const dy = item.y2 - item.y1;
        const t = Math.max(0, Math.min(1, ((p.x - item.x1) * dx + (p.y - item.y1) * dy) / (dx * dx + dy * dy)));
        if (Math.hypot(p.x - item.x1 - dx * t, p.y - item.y1 - dy * t) < 0.3) return this.game.removeAt(i);
      } else {
        const body = this.game.world.bodies.find((b) => b.part.kind === item.kind && touches(b, p, 0.15));
        if (body || Math.hypot(p.x - item.x, p.y - item.y) < 0.5) return this.game.removeAt(i);
      }
    }
  }
}
