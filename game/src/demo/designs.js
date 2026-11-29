// Worked example builds. The Hint button loads one; the screenshot scenes replay them.

const span = (kind, x1, y1, x2, y2) => ({ kind, x1, y1, x2, y2 });
const at = (kind, x, y, angle = 0) => ({ kind, x, y, angle });

export const DESIGNS = {
  bridge: {
    level: 0,
    items: [
      span('plank', 8.6, 10.65, 12.5, 10.65),
      span('plank', 12.5, 10.65, 16, 10.65),
      span('plank', 16, 10.65, 19.5, 10.65),
      span('plank', 19.5, 10.65, 23.4, 10.65),
      span('plank', 16, 13.5, 16, 10.65),
      span('plank', 16, 13.5, 12.5, 10.65),
      span('plank', 16, 13.5, 19.5, 10.65),
      span('rope', 8.6, 7.6, 12.5, 10.65),
    ],
  },
  tower: {
    level: 1,
    items: [
      span('plank', 13.5, 13.5, 14, 11),
      span('plank', 18.5, 13.5, 18, 11),
      span('plank', 14, 11, 18, 11),
      span('plank', 13.5, 13.5, 18, 11),
      span('plank', 18.5, 13.5, 14, 11),
      span('plank', 14, 11, 14.5, 8.5),
      span('plank', 18, 11, 17.5, 8.5),
      span('plank', 14.5, 8.5, 17.5, 8.5),
      span('plank', 14, 11, 17.5, 8.5),
      span('plank', 18, 11, 14.5, 8.5),
      span('plank', 14.5, 8.5, 16, 5.8),
      span('plank', 17.5, 8.5, 16, 5.8),
      span('rope', 9.5, 13.5, 14.5, 8.5),
      span('rope', 22.5, 13.5, 17.5, 8.5),
    ],
  },
  wobbly: {
    level: 1,
    items: [
      span('plank', 14.5, 13.5, 14.5, 10.6),
      span('plank', 17.5, 13.5, 17.5, 10.6),
      span('plank', 14.2, 10.6, 17.8, 10.6),
      span('plank', 14.8, 10.6, 14.8, 7.8),
      span('plank', 17.2, 10.6, 17.2, 7.8),
      span('plank', 14.5, 7.8, 17.5, 7.8),
      span('plank', 15.2, 7.8, 15.2, 5.4),
      span('plank', 16.8, 7.8, 16.8, 5.4),
      span('plank', 14.9, 5.4, 17.1, 5.4),
      at('stone', 16, 4.85),
      at('stone', 15.6, 10.0),
      at('stone', 16.4, 7.2),
    ],
  },
  // Open Yard: a rocket ram, a powder-packed keep, a balloon raft and a bridge.
  mayhem: {
    level: 4,
    press: 1.25,
    items: [
      span('plank', 7.2, 12.95, 10.4, 12.95),
      at('wheel', 7.4, 12.95),
      at('wheel', 10.2, 12.95),
      at('stone', 8.8, 12.3),
      at('rocket', 7.3, 12.65),
      at('stone', 14.6, 13.1), at('stone', 14.6, 12.35), at('stone', 17.8, 13.1), at('stone', 17.8, 12.35),
      at('keg', 16.2, 13.05),
      span('plank', 14.2, 11.8, 18.2, 11.8),
      at('stone', 14.8, 11.25), at('stone', 14.8, 10.5), at('stone', 17.6, 11.25), at('stone', 17.6, 10.5),
      at('keg', 16.3, 11.25),
      span('plank', 14.4, 9.95, 18, 9.95),
      at('stone', 15.2, 9.4), at('stone', 17.2, 9.4), at('stone', 15.2, 8.65), at('stone', 17.2, 8.65),
      span('plank', 14.7, 8.1, 17.7, 8.1),
      at('boulder', 16.2, 7.2),
      span('plank', 20.4, 9.6, 23.8, 9.6),
      at('balloon', 20.6, 9.6), at('balloon', 23.6, 9.6),
      at('keg', 22.1, 8.95),
    ],
  },
  wagon: {
    level: 2,
    items: [
      span('plank', 3.2, 11.85, 5.8, 11.85),
      at('wheel', 3.3, 11.9),
      at('wheel', 5.7, 11.9),
      at('rocket', 3.0, 11.5, -0.12),
    ],
  },
  blast: {
    level: 3,
    press: 0.5,
    items: [
      at('keg', 19.6, 13.05),
      at('keg', 24.4, 13.05),
      at('keg', 21.3, 11.05),
    ],
  },
  weak: {
    level: 0,
    items: [
      span('plank', 8.6, 10.65, 12.5, 10.65),
      span('plank', 12.5, 10.65, 16, 10.65),
      span('plank', 16, 10.65, 19.5, 10.65),
      span('plank', 19.5, 10.65, 23.4, 10.65),
      span('plank', 8.8, 12.6, 12.5, 10.65),
      span('plank', 23.2, 12.6, 19.5, 10.65),
    ],
  },
};
