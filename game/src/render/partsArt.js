// Draws bodies and joints: textured beams, stones, wheels, rockets, balloons, kegs and bolts.

function polygon(ctx, body) {
  const v = body.verts;
  ctx.beginPath();
  ctx.moveTo(v[0].x, v[0].y);
  for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x, v[i].y);
  ctx.closePath();
}

// Run `paint` in the body's own frame, so textures turn with it.
function local(ctx, body, paint) {
  ctx.save();
  ctx.translate(body.x, body.y);
  ctx.rotate(body.angle);
  paint(body.part);
  ctx.restore();
}

function slab(ctx, w, h, fill, edge) {
  ctx.fillStyle = fill;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(-w / 2, -h / 2, w, h * 0.18);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(-w / 2, h * 0.28, w, h * 0.22);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 0.055;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
}

function dotAt(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

const PAINTERS = {
  plank(ctx, p, m) {
    slab(ctx, p.w, p.h, m.wood, '#4a240e');
    dotAt(ctx, -p.w / 2 + 0.16, 0, 0.05, '#2e1a10');
    dotAt(ctx, p.w / 2 - 0.16, 0, 0.05, '#2e1a10');
  },
  girder(ctx, p, m) {
    slab(ctx, p.w, p.h, m.steel, '#1c2636');
    ctx.strokeStyle = 'rgba(24,36,56,0.75)';
    ctx.lineWidth = 0.05;
    ctx.beginPath();
    for (let x = -p.w / 2 + 0.1; x < p.w / 2 - 0.3; x += 0.36) {
      ctx.moveTo(x, p.h * 0.3);
      ctx.lineTo(x + 0.18, -p.h * 0.3);
      ctx.lineTo(x + 0.36, p.h * 0.3);
    }
    ctx.stroke();
  },
  stone(ctx, p, m) {
    slab(ctx, p.w, p.h, m.stone, '#3d3432');
    ctx.strokeStyle = 'rgba(50,40,38,0.6)';
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.moveTo(-p.w * 0.25, -p.h / 2);
    ctx.lineTo(-p.w * 0.12, -p.h * 0.1);
    ctx.lineTo(-p.w * 0.2, p.h * 0.15);
    ctx.stroke();
  },
  crate(ctx, p, m) {
    slab(ctx, p.w, p.h, p.wagon ? m.wood : m.crate, '#3c1d0a');
    if (p.wagon) return;
    ctx.strokeStyle = '#4a240e';
    ctx.lineWidth = 0.09;
    ctx.beginPath();
    ctx.moveTo(-p.w / 2, -p.h / 2);
    ctx.lineTo(p.w / 2, p.h / 2);
    ctx.moveTo(p.w / 2, -p.h / 2);
    ctx.lineTo(-p.w / 2, p.h / 2);
    ctx.stroke();
    for (let i = 0; i < 7; i++) dotAt(ctx, -0.42 + i * 0.14, -p.h / 2 - 0.08 - (i % 3) * 0.05, 0.13, i % 2 ? '#ffb53a' : '#d77a28');
  },
  keg(ctx, p) {
    const g = ctx.createLinearGradient(-p.w / 2, 0, p.w / 2, 0);
    g.addColorStop(0, '#6d1b14');
    g.addColorStop(0.4, '#e0472c');
    g.addColorStop(1, '#5a140f');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 0.18);
    ctx.fill();
    ctx.fillStyle = '#2b2422';
    ctx.fillRect(-p.w / 2, -p.h * 0.32, p.w, 0.09);
    ctx.fillRect(-p.w / 2, p.h * 0.22, p.w, 0.09);
    ctx.fillStyle = '#ffe36a';
    ctx.beginPath();
    ctx.moveTo(0.04, -0.2);
    ctx.lineTo(-0.17, 0.06);
    ctx.lineTo(-0.01, 0.06);
    ctx.lineTo(-0.08, 0.26);
    ctx.lineTo(0.18, -0.03);
    ctx.lineTo(0.01, -0.03);
    ctx.fill();
  },
  lantern(ctx, p) {
    const glow = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1.8);
    glow.addColorStop(0, 'rgba(255,220,120,0.75)');
    glow.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-1.8, -1.8, 3.6, 3.6);
    ctx.fillStyle = '#ffd25a';
    ctx.beginPath();
    ctx.roundRect(-p.w / 2 + 0.06, -p.h / 2 + 0.14, p.w - 0.12, p.h - 0.26, 0.14);
    ctx.fill();
    ctx.fillStyle = '#4a2c16';
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, 0.16);
    ctx.fillRect(-p.w / 2, p.h / 2 - 0.13, p.w, 0.13);
    ctx.fillRect(-0.03, -p.h / 2, 0.06, p.h);
  },
  rocket(ctx, p) {
    ctx.fillStyle = '#e9e2d0';
    ctx.beginPath();
    ctx.roundRect(-p.w / 2, -p.h / 2, p.w * 0.75, p.h, 0.05);
    ctx.fill();
    ctx.fillStyle = '#d8432f';
    ctx.beginPath();
    ctx.moveTo(p.w / 4, -p.h / 2);
    ctx.quadraticCurveTo(p.w / 2 + 0.12, 0, p.w / 4, p.h / 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-p.w / 2, -p.h / 2);
    ctx.lineTo(-p.w / 2 - 0.08, -p.h);
    ctx.lineTo(-p.w / 4, -p.h / 2);
    ctx.moveTo(-p.w / 2, p.h / 2);
    ctx.lineTo(-p.w / 2 - 0.08, p.h);
    ctx.lineTo(-p.w / 4, p.h / 2);
    ctx.fill();
    ctx.fillRect(-0.12, -p.h / 2, 0.14, p.h);
    ctx.strokeStyle = '#3a2620';
    ctx.lineWidth = 0.04;
    ctx.strokeRect(-p.w / 2, -p.h / 2, p.w * 0.75, p.h);
  },
};

function wheel(ctx, p) {
  dotAt(ctx, 0, 0, p.r, '#2b2224');
  dotAt(ctx, 0, 0, p.r * 0.78, '#c98a48');
  dotAt(ctx, 0, 0, p.r * 0.62, '#5c331b');
  ctx.strokeStyle = '#e9b774';
  ctx.lineWidth = 0.07;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * p.r * 0.75, Math.sin(a) * p.r * 0.75);
  }
  ctx.stroke();
  dotAt(ctx, 0, 0, p.r * 0.2, '#b9c6d4');
}

function ball(ctx, body, m) {
  const p = body.part;
  local(ctx, body, () => {
    if (p.kind === 'wheel') return wheel(ctx, p);
    if (p.kind === 'balloon') {
      ctx.rotate(-body.angle);
      const g = ctx.createRadialGradient(-p.r * 0.35, -p.r * 0.4, 0.05, 0, 0, p.r * 1.2);
      g.addColorStop(0, '#ffd0d8');
      g.addColorStop(0.3, '#ff5a78');
      g.addColorStop(1, '#a3163c');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, -0.06, p.r, p.r * 1.14, 0, 0, Math.PI * 2);
      ctx.fill();
      dotAt(ctx, 0, p.r * 1.08, 0.09, '#a3163c');
      return;
    }
    if (p.kind === 'bell') {
      ctx.rotate(-body.angle);
      ctx.fillStyle = '#ffc93c';
      ctx.beginPath();
      ctx.moveTo(-p.r, p.r * 0.75);
      ctx.quadraticCurveTo(-p.r * 0.62, p.r * 0.5, -p.r * 0.56, -p.r * 0.2);
      ctx.quadraticCurveTo(0, -p.r * 1.5, p.r * 0.56, -p.r * 0.2);
      ctx.quadraticCurveTo(p.r * 0.62, p.r * 0.5, p.r, p.r * 0.75);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7a4a10';
      ctx.lineWidth = 0.07;
      ctx.stroke();
      dotAt(ctx, 0, p.r * 0.88, 0.13, '#8a5a18');
      dotAt(ctx, -p.r * 0.22, -p.r * 0.3, 0.11, '#fff0b0');
      return;
    }
    dotAt(ctx, 0, 0, p.r, p.kind === 'meteor' ? '#4b2a24' : m.stone);
    ctx.strokeStyle = p.kind === 'meteor' ? '#ff8a2a' : '#3d3432';
    ctx.lineWidth = 0.08;
    ctx.beginPath();
    ctx.arc(0, 0, p.r - 0.04, 0, Math.PI * 2);
    ctx.moveTo(-p.r * 0.5, -p.r * 0.2);
    ctx.lineTo(0, p.r * 0.1);
    ctx.lineTo(p.r * 0.2, p.r * 0.6);
    ctx.stroke();
    dotAt(ctx, -p.r * 0.32, -p.r * 0.36, p.r * 0.22, 'rgba(255,255,255,0.22)');
  });
}

export function drawBodies(ctx, world, materials, time) {
  const order = { balloon: 3, wheel: 2, rocket: 1 };
  const bodies = world.bodies.filter((b) => b.part.kind !== 'terrain').sort((a, b) => (order[a.part.kind] || 0) - (order[b.part.kind] || 0));
  for (const body of bodies) {
    if (body.radius) ball(ctx, body, materials);
    else local(ctx, body, (p) => (PAINTERS[p.kind] || PAINTERS.stone)(ctx, p, materials));
    if (body.part.lit) {
      dotAt(ctx, body.x, body.y - 0.55, 0.12 + Math.sin(time * 40) * 0.04, '#fff3a0');
    }
  }
}

// Bolts and ropes glow from straw through orange to red as they near breaking.
export function stressColor(stress) {
  const s = Math.min(1, stress * 1.25);
  if (s < 0.25) return null;
  const hue = 60 - s * 60;
  return `hsl(${hue}, 100%, ${62 - s * 10}%)`;
}

export function drawJoints(ctx, world) {
  for (const j of world.joints) {
    const a = j.a.toWorld(j.anchorA);
    if (j.type === 'rope') {
      const b = j.b.toWorld(j.anchorB);
      const slack = Math.max(0, j.length - Math.hypot(b.x - a.x, b.y - a.y));
      ctx.strokeStyle = stressColor(j.stress) || '#e8d3a0';
      ctx.lineWidth = 0.075;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + slack * 1.4, b.x, b.y);
      ctx.stroke();
      dotAt(ctx, a.x, a.y, 0.09, '#5a3a20');
      dotAt(ctx, b.x, b.y, 0.09, '#5a3a20');
      continue;
    }
    if (j.type === 'axle') continue;
    const hot = stressColor(j.stress);
    if (hot) {
      const g = ctx.createRadialGradient(a.x, a.y, 0.05, a.x, a.y, 0.55);
      g.addColorStop(0, hot);
      g.addColorStop(1, 'rgba(255,80,30,0)');
      ctx.fillStyle = g;
      ctx.fillRect(a.x - 0.55, a.y - 0.55, 1.1, 1.1);
    }
    dotAt(ctx, a.x, a.y, 0.15, '#2a2026');
    dotAt(ctx, a.x, a.y, 0.09, hot || '#d7e2ee');
  }
}
