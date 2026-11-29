// Skies, mountain ranges, clouds, cliffs with turf, river water and goal markers.
import { seeded } from '../physics/vec.js';

const SKIES = {
  dusk: { top: '#2c2450', mid: '#b3536a', low: '#ffb466', sun: '#ffe6a8', far: '#6b3f62', near: '#45294a' },
  storm: { top: '#151a2c', mid: '#37445c', low: '#7c8794', sun: '#c8d2e0', far: '#2c3548', near: '#1e2534' },
  night: { top: '#070b22', mid: '#1c2552', low: '#4a4c86', sun: '#f4f0d8', far: '#20264c', near: '#151a38' },
  dawn: { top: '#3a5c98', mid: '#d98a8a', low: '#ffd79a', sun: '#fff2c4', far: '#7c5c80', near: '#52405e' },
};

function ridge(ctx, seed, base, rough, color) {
  const rnd = seeded(seed);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-6, 20);
  for (let x = -6; x <= 38; x += 2.2) ctx.lineTo(x, base - rnd() * rough);
  ctx.lineTo(38, 20);
  ctx.closePath();
  ctx.fill();
}

export function drawSky(ctx, level, time) {
  const s = SKIES[level.sky];
  const g = ctx.createLinearGradient(0, -1, 0, 14);
  g.addColorStop(0, s.top);
  g.addColorStop(0.55, s.mid);
  g.addColorStop(1, s.low);
  ctx.fillStyle = g;
  ctx.fillRect(-8, -4, 48, 28);
  if (level.sky === 'night' || level.sky === 'storm') {
    const rnd = seeded(91);
    ctx.fillStyle = level.sky === 'night' ? '#e8ecff' : 'rgba(220,230,255,0.25)';
    for (let i = 0; i < 90; i++) ctx.fillRect(rnd() * 32, rnd() * 8, 0.04 + rnd() * 0.04, 0.04);
  }
  const halo = ctx.createRadialGradient(25.5, 5.2, 0.2, 25.5, 5.2, 5);
  halo.addColorStop(0, s.sun);
  halo.addColorStop(0.2, s.sun);
  halo.addColorStop(0.24, 'rgba(255,220,160,0.35)');
  halo.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(20, 0, 11, 11);
  ridge(ctx, 3, 11.4, 4.2, s.far);
  ridge(ctx, 8, 13.2, 3.4, s.near);
  const rnd = seeded(14);
  ctx.fillStyle = level.sky === 'storm' ? 'rgba(20,24,40,0.55)' : 'rgba(255,226,210,0.22)';
  for (let i = 0; i < 9; i++) {
    const speed = level.sky === 'storm' ? 1.6 : 0.18;
    const x = ((rnd() * 40 + time * speed * (0.5 + rnd())) % 42) - 5;
    const y = 1.2 + rnd() * 5;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) ctx.ellipse(x + k * 0.75, y + Math.sin(k * 2.3) * 0.22, 0.95, 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawTerrain(ctx, world, materials) {
  for (const body of world.bodies) {
    if (body.part.kind !== 'terrain') continue;
    const v = body.verts;
    ctx.beginPath();
    ctx.moveTo(v[0].x, v[0].y);
    for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x, v[i].y);
    ctx.closePath();
    ctx.fillStyle = materials.rock;
    ctx.fill();
    ctx.lineWidth = 0.09;
    ctx.strokeStyle = '#2a1512';
    ctx.stroke();
    for (let i = 0; i < v.length; i++) {
      const n = body.normals[i];
      if (n.y > -0.7) continue;
      const a = v[i];
      const b = v[(i + 1) % v.length];
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#4f7a34';
      ctx.lineWidth = 0.32;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y + 0.12);
      ctx.lineTo(b.x, b.y + 0.12);
      ctx.stroke();
      ctx.strokeStyle = '#a9cf52';
      ctx.lineWidth = 0.08;
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      ctx.beginPath();
      for (let d = 0.1; d < len; d += 0.23) {
        const x = a.x + ((b.x - a.x) * d) / len;
        const y = a.y + ((b.y - a.y) * d) / len;
        ctx.moveTo(x, y + 0.05);
        ctx.lineTo(x + Math.sin(d * 9) * 0.1, y - 0.12 - Math.abs(Math.sin(d * 5)) * 0.08);
      }
      ctx.stroke();
    }
  }
}

export function drawWater(ctx, level, time) {
  if (level.water === undefined) return;
  const y = level.water;
  const g = ctx.createLinearGradient(0, y, 0, y + 3);
  g.addColorStop(0, 'rgba(86,190,220,0.72)');
  g.addColorStop(1, 'rgba(14,52,100,0.95)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-6, 22);
  for (let x = -6; x <= 38; x += 0.5) ctx.lineTo(x, y + Math.sin(x * 1.7 + time * 2.4) * 0.09);
  ctx.lineTo(38, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,250,255,0.6)';
  ctx.lineWidth = 0.06;
  ctx.beginPath();
  for (let i = 0; i < 34; i++) {
    const x = ((i * 1.9 + time * 0.7) % 36) - 2;
    const wy = y + 0.25 + ((i * 7) % 5) * 0.32;
    ctx.moveTo(x, wy);
    ctx.lineTo(x + 0.6, wy);
  }
  ctx.stroke();
}

export function drawGoals(ctx, level, time) {
  if (level.flag) {
    const { x, y } = level.flag;
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 0.14;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 3);
    ctx.stroke();
    ctx.fillStyle = '#ffcc33';
    ctx.beginPath();
    ctx.moveTo(x, y - 3);
    for (let i = 1; i <= 8; i++) ctx.lineTo(x + i * 0.18, y - 3 + i * 0.035 + Math.sin(time * 6 - i * 0.8) * 0.09);
    for (let i = 8; i >= 0; i--) ctx.lineTo(x + i * 0.18, y - 2.1 - i * 0.035 + Math.sin(time * 6 - i * 0.8) * 0.09);
    ctx.fill();
  }
  if (level.line !== undefined) {
    ctx.setLineDash([0.45, 0.3]);
    ctx.strokeStyle = '#ffdf6a';
    ctx.lineWidth = 0.09;
    ctx.beginPath();
    ctx.moveTo(-2, level.line);
    ctx.lineTo(34, level.line);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffdf6a';
    ctx.font = 'bold 0.55px "Trebuchet MS"';
    ctx.fillText('HEIGHT LINE — 7 m', 21.5, level.line - 0.25);
  }
}
