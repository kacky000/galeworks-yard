// Every buildable part: cost, material numbers, placement style and toolbar text.

export const PARTS = {
  plank: { name: 'Plank', key: '1', place: 'span', cost: 30, perMetre: true, thick: 0.3, maxLength: 4.5, density: 0.7, strength: 330, friction: 0.8, help: 'drag end to end; overlaps bolt together' },
  girder: { name: 'Girder', key: '2', place: 'span', cost: 70, perMetre: true, thick: 0.34, maxLength: 6, density: 1.5, strength: 750, friction: 0.6, help: 'heavy steel, three times the strength' },
  rope: { name: 'Rope', key: '3', place: 'span', cost: 12, perMetre: true, thick: 0.1, maxLength: 9, strength: 260, help: 'drag from one part to another; pulls only' },
  stone: { name: 'Stone', key: '4', place: 'point', cost: 25, w: 1.25, h: 0.75, density: 2.2, friction: 0.85, help: 'loose block, Q/E to turn' },
  wheel: { name: 'Wheel', key: '5', place: 'point', cost: 50, r: 0.5, density: 1.1, friction: 1.4, strength: 2200, help: 'place on a plank: becomes a driven axle' },
  rocket: { name: 'Rocket', key: '6', place: 'point', cost: 80, w: 1.0, h: 0.36, density: 0.8, strength: 500, help: 'bolts to a part, Q/E to aim, burns on test' },
  balloon: { name: 'Balloon', key: '7', place: 'point', cost: 45, r: 0.55, density: 0.08, strength: 160, help: 'ties to a part and lifts it' },
  keg: { name: 'Powder', key: '8', place: 'point', cost: 60, w: 0.7, h: 0.85, density: 0.9, friction: 0.7, help: 'blows on a hard knock or press F' },
  boulder: { name: 'Boulder', key: '9', place: 'point', cost: 40, r: 0.75, density: 2.6, friction: 0.7, help: 'a big round rock for breaking things' },
};

export const ORDER = ['plank', 'girder', 'rope', 'stone', 'wheel', 'rocket', 'balloon', 'keg', 'boulder'];

export function spanLength(item) {
  return Math.hypot(item.x2 - item.x1, item.y2 - item.y1);
}

export function itemCost(item) {
  const part = PARTS[item.kind];
  if (part.perMetre) return Math.round(part.cost * spanLength(item) / 2) ;
  return part.cost;
}

export function totalCost(items) {
  return items.reduce((sum, item) => sum + itemCost(item), 0);
}
