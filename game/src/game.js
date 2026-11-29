// Game state: which yard, the blueprint, build mode against test mode, and the verdict.
import { LEVELS } from './challenges/levels.js';
import { newDisasters, startStorm, tickDisasters, settleGround } from './challenges/disasters.js';
import { buildWorld, releaseCollision, canAttach } from './parts/factory.js';
import { itemCost, totalCost } from './parts/catalog.js';
import { armKegs, tickKegs } from './parts/explosion.js';
import { startEngines, tickRockets } from './parts/power.js';
import { loadBest, saveBest } from './records.js';

export const STEP = 1 / 60;

export class Game {
  constructor(effects, camera, sound) {
    this.effects = effects;
    this.camera = camera;
    this.sound = sound;
    this.blueprints = LEVELS.map(() => []);
    this.listeners = [];
    this.best = loadBest();
    this.select(0);
  }

  get level() { return LEVELS[this.index]; }
  get items() { return this.blueprints[this.index]; }
  get spent() { return totalCost(this.items); }

  onChange(fn) { this.listeners.push(fn); }
  changed() { for (const fn of this.listeners) fn(); }

  select(index) {
    this.index = index;
    this.tool = this.level.parts[0];
    this.angle = 0;
    this.reset();
  }

  // Back to the drawing board: rebuild the world from the blueprint.
  reset() {
    this.mode = 'build';
    this.result = null;
    this.clock = 0;
    this.grace = 0;
    this.disasters = newDisasters();
    this.world = buildWorld(this.level, this.items);
    this.effects.clear();
    this.changed();
  }

  start() {
    if (this.mode === 'test') return;
    this.reset();
    this.mode = 'test';
    const world = this.world;
    world.onImpact = (c, speed) => {
      armKegs(this, c, speed);
      this.effects.impact(c.points[0].x, c.points[0].y, speed);
      this.sound.knock(speed);
    };
    world.onBreak = (joint) => {
      releaseCollision(world, joint);
      const at = joint.a.toWorld(joint.anchorA);
      this.effects.snap(at.x, at.y, joint.b.part.kind);
      this.camera.shake(0.12);
      this.sound.crack();
    };
    world.onSplash = (x, y, force) => {
      this.effects.splash(x, y, force);
      this.sound.splash();
    };
    startEngines(world, true);
    if (this.level.storm) startStorm(this.disasters, this.level.duration);
    this.changed();
  }

  update() {
    this.effects.update(STEP);
    this.camera.update(STEP);
    if (this.mode !== 'test') return;
    this.clock += STEP;
    tickDisasters(this, STEP);
    tickRockets(this, STEP);
    tickKegs(this, STEP);
    this.world.step(STEP);
    settleGround(this);
    if (!this.result) this.judge();
  }

  judge() {
    let verdict = this.level.check(this);
    if (!verdict && this.clock > this.level.limit) verdict = 'lose';
    if (!verdict) return;
    this.grace += STEP;
    if (this.grace < 0.4) return;
    this.result = { verdict, cost: this.spent, stars: 0 };
    if (verdict === 'win') {
      const ratio = this.spent / this.level.budget;
      this.result.stars = ratio <= 0.55 ? 3 : ratio <= 0.8 ? 2 : 1;
      saveBest(this.best, this.level.id, this.spent, this.result.stars);
      this.sound.cheer();
    }
    this.changed();
  }

  add(item) {
    if (this.mode !== 'build') return false;
    if (!canAttach(this.world, item)) {
      this.effects.note(item.x2, item.y2, 'tie both ends to a part');
      return false;
    }
    if (this.spent + itemCost(item) > this.level.budget) {
      this.effects.note(item.x ?? item.x2, item.y ?? item.y2, 'over budget');
      return false;
    }
    this.items.push(item);
    this.world = buildWorld(this.level, this.items);
    this.sound.place();
    this.changed();
    return true;
  }

  removeAt(index) {
    this.items.splice(index, 1);
    this.world = buildWorld(this.level, this.items);
    this.changed();
  }

  undo() {
    if (this.mode === 'build' && this.items.length) this.removeAt(this.items.length - 1);
  }

  clear() {
    if (this.mode !== 'build') return;
    this.items.length = 0;
    this.reset();
  }
}
