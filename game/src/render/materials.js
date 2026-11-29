// Procedural textures: wood grain, riveted steel, speckled stone, rock strata and turf.
import { seeded } from '../physics/vec.js';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function wood() {
  const c = canvas(256, 32);
  const g = c.getContext('2d');
  const rnd = seeded(7);
  g.fillStyle = '#c98a48';
  g.fillRect(0, 0, 256, 32);
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = rnd() < 0.5 ? 'rgba(96,52,20,0.45)' : 'rgba(255,214,150,0.35)';
    g.lineWidth = 0.6 + rnd() * 1.6;
    const y = rnd() * 32;
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 2.2);
    g.stroke();
  }
  for (let i = 0; i < 4; i++) {
    g.fillStyle = 'rgba(80,40,14,0.6)';
    g.beginPath();
    g.ellipse(rnd() * 256, 6 + rnd() * 20, 5, 2.4, 0, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

function speckle(base, dark, light, seed, size = 96) {
  const c = canvas(size, size);
  const g = c.getContext('2d');
  const rnd = seeded(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < size * 6; i++) {
    g.fillStyle = rnd() < 0.55 ? dark : light;
    const r = rnd() * 2.2 + 0.4;
    g.fillRect(rnd() * size, rnd() * size, r, r);
  }
  return c;
}

function strata() {
  const c = canvas(240, 240);
  const g = c.getContext('2d');
  const rnd = seeded(31);
  const tones = ['#7a4a3a', '#8b5640', '#6a3f36', '#9a6446', '#5c3833'];
  let y = 0;
  while (y < 240) {
    const h = 14 + rnd() * 26;
    g.fillStyle = tones[Math.floor(rnd() * tones.length)];
    g.fillRect(0, y, 240, h + 2);
    y += h;
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(30,12,10,0.3)' : 'rgba(255,200,160,0.14)';
    g.beginPath();
    g.ellipse(rnd() * 240, rnd() * 240, 1 + rnd() * 5, 1 + rnd() * 2, 0, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

export function makeMaterials(ctx) {
  const pattern = (source, metresWide) => {
    const p = ctx.createPattern(source, 'repeat');
    const k = metresWide / source.width;
    p.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0]));
    return p;
  };
  return {
    wood: pattern(wood(), 3.2),
    steel: pattern(speckle('#7f93a8', 'rgba(40,52,70,0.4)', 'rgba(220,236,255,0.35)', 5), 1.6),
    stone: pattern(speckle('#a8a09a', 'rgba(60,52,50,0.5)', 'rgba(240,232,220,0.4)', 11), 1.8),
    rock: pattern(strata(), 6),
    crate: pattern(speckle('#a5612f', 'rgba(70,30,10,0.45)', 'rgba(240,180,110,0.3)', 23), 1.4),
  };
}
