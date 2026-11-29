// The five yards: terrain, fixtures, budget, allowed parts and the win rule.
import { boxBody, ballBody } from '../parts/factory.js';
import { weld, axle } from '../physics/joints.js';
import { ORDER } from '../parts/catalog.js';

const ground = (x1, x2, top, bottom = 22) => [[x1, top], [x2, top], [x2, bottom], [x1, bottom]];

// The test cart that crosses the bridge: deck, two driven wheels and a heavy crate.
function cart(world, x, y) {
  const deck = world.add(boxBody('crate', x, y, 2.6, 0.3, 0, { density: 2.2, wagon: true }));
  const load = world.add(boxBody('crate', x - 0.2, y - 0.65, 1.2, 1.0, 0, { density: 2.4 }));
  world.addJoint(weld(deck, load, { x: x - 0.2, y: y - 0.15 }, 2500));
  for (const dx of [-0.95, 0.95]) {
    const wheel = world.add(ballBody('wheel', x + dx, y + 0.25, 0.45, { density: 1.6 }));
    const j = axle(deck, wheel, { x: x + dx, y: y + 0.25 }, 4.2, 70, 4000);
    world.addJoint(j);
    load.noCollide.add(wheel.id);
    wheel.noCollide.add(load.id);
  }
  return deck;
}

function keep(world) {
  const stone = (x, y, w, h) => world.add(boxBody('stone', x, y, w, h, 0, { density: 1.8 }));
  const beam = (x, y, w) => world.add(boxBody('plank', x, y, w, 0.3, 0));
  let base = 13.5;
  for (let floor = 0; floor < 3; floor++) {
    for (let row = 0; row < 2; row++) {
      stone(20.6, base - 0.45 - row * 0.9, 0.8, 0.9);
      stone(23.4, base - 0.45 - row * 0.9, 0.8, 0.9);
      if (floor === 0) stone(22, base - 0.45 - row * 0.9, 0.7, 0.9);
    }
    beam(22, base - 1.95, 3.9);
    base -= 2.1;
  }
  stone(20.9, base - 0.35, 0.6, 0.7);
  stone(23.1, base - 0.35, 0.6, 0.7);
  world.add(ballBody('bell', 22, base - 0.6, 0.6, { density: 1.2 }));
}

export const LEVELS = [
  {
    id: 'gorge', tab: 'Gorge Crossing', title: 'Gorge Crossing',
    goal: 'Bridge the 14 m gorge so the loaded ore cart reaches the far flag.',
    budget: 700, parts: ['plank', 'girder', 'rope', 'stone', 'balloon'],
    water: 15.2, limit: 22,
    terrain: [ground(-2, 9, 10.5), ground(23, 34, 10.5), [[15.3, 13.4], [16.7, 13.4], [17.4, 22], [14.6, 22]]],
    props: (world) => cart(world, 4.2, 9.75),
    sky: 'dusk', flag: { x: 27.5, y: 10.5 },
    check(game) {
      const deck = game.world.bodies.find((b) => b.part.wagon);
      if (!deck || deck.y > 13.8) return 'lose';
      return deck.x > 27.2 ? 'win' : null;
    },
    lose: 'The cart went into the river.',
  },
  {
    id: 'storm', tab: 'Storm Tower', title: 'Storm Tower',
    goal: 'Raise a tower past the 7 m line and keep it there through 10 s of gale and quake.',
    budget: 800, parts: ['plank', 'girder', 'rope', 'stone', 'balloon'],
    limit: 14, line: 6.5, duration: 10,
    terrain: [ground(-2, 34, 13.5)],
    sky: 'storm', storm: true,
    check(game) {
      if (game.clock < this.duration + 1) return null;
      const high = game.world.bodies.some((b) => b.part.kind !== 'terrain' && b.part.kind !== 'balloon' && b.minY < this.line && Math.abs(b.vy) < 2);
      return high ? 'win' : 'lose';
    },
    lose: 'The storm flattened it below the line.',
  },
  {
    id: 'lantern', tab: 'Lantern Express', title: 'Lantern Express',
    goal: 'Build a wagon under the lantern and carry it over the creek to the beacon.',
    budget: 700, parts: ['plank', 'girder', 'wheel', 'rocket', 'balloon', 'stone'],
    water: 15, limit: 20,
    terrain: [ground(-2, 12, 12.5), [[9, 12.5], [13.4, 11.2], [13.4, 12.6], [12, 22], [9, 22]], ground(18, 34, 12.5)],
    props: (world) => world.add(boxBody('lantern', 4.5, 11.05, 0.7, 0.9, 0, { density: 0.8, friction: 1.1 })),
    sky: 'night', flag: { x: 27, y: 12.5 },
    check(game) {
      const lamp = game.world.bodies.find((b) => b.part.kind === 'lantern');
      if (!lamp || lamp.y > 14.2) return 'lose';
      return lamp.x > 26.5 ? 'win' : null;
    },
    lose: 'The lantern was doused.',
  },
  {
    id: 'keep', tab: 'Topple the Bell', title: 'Topple the Bell',
    goal: 'Knock the old bell off its tower with powder, boulders, rockets and balloons.',
    budget: 320, parts: ['keg', 'boulder', 'rocket', 'balloon', 'plank', 'stone'],
    limit: 15, terrain: [ground(-2, 34, 13.5)], props: keep,
    sky: 'dawn',
    check(game) {
      const bell = game.world.bodies.find((b) => b.part.kind === 'bell');
      return !bell || bell.y > 11 ? 'win' : null;
    },
    lose: 'The bell still hangs over the yard.',
  },
  {
    id: 'open', tab: 'Open Yard', title: 'Open Yard',
    goal: 'No budget, no rules. G sends a gale, H shakes the ground, M drops a meteor.',
    budget: Infinity, parts: ORDER,
    water: 15.4, limit: Infinity,
    terrain: [ground(-2, 20, 13.5), ground(25, 34, 13.5), [[2, 13.5], [6, 12], [6, 13.5]]],
    sky: 'dawn',
    check: () => null,
  },
];
