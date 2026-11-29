// Particles that show force: dust, splinters, sparks, flame, smoke, splashes and blast rings.

export class Effects {
  constructor() {
    this.list = [];
  }

  clear() {
    this.list.length = 0;
  }

  spawn(type, x, y, vx, vy, life, size, color, extra = {}) {
    if (this.list.length > 900) this.list.shift();
    this.list.push({ type, x, y, vx, vy, life, max: life, size, color, angle: Math.random() * 6, ...extra });
  }

  burst(type, x, y, count, speed, life, size, color, lift = 0) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.3 + Math.random() * 0.7);
      this.spawn(type, x, y, Math.cos(a) * v, Math.sin(a) * v - lift, life * (0.5 + Math.random() * 0.5), size * (0.5 + Math.random()), color);
    }
  }

  dust(x, y, n) {
    this.burst('puff', x, y, n, 1.4, 0.9, 0.2, '215,190,160', 0.4);
  }

  impact(x, y, speed) {
    this.dust(x, y, Math.min(8, Math.floor(speed)));
    if (speed > 5) this.burst('spark', x, y, 6, speed * 0.7, 0.35, 0.05, '#ffe9a0');
  }

  snap(x, y, kind) {
    this.burst('chip', x, y, 16, 6, 1.1, 0.13, kind === 'girder' ? '#b8c8da' : '#e0a055', 1.5);
    this.dust(x, y, 6);
    this.spawn('ring', x, y, 0, 0, 0.3, 1.1, '255,240,200');
    this.spawn('word', x, y - 0.3, 0, -1, 0.8, 0.55, '#fff1c0', { text: 'SNAP!' });
  }

  blast(x, y, radius) {
    this.spawn('flash', x, y, 0, 0, 0.45, radius * 0.8, '255,190,70');
    this.spawn('ring', x, y, 0, 0, 0.55, radius, '255,230,170');
    this.burst('fire', x, y, 46, 7, 0.75, 0.36, '#ff8a20', 1);
    this.burst('puff', x, y, 30, 4, 1.8, 0.5, '90,76,80', 1);
    this.burst('chip', x, y, 34, 13, 1.4, 0.12, '#3a2018', 3);
    this.burst('spark', x, y, 30, 15, 0.6, 0.06, '#fff3b0');
    this.spawn('word', x, y - 1.2, 0, -0.8, 0.9, 1.0, '#ffe27a', { text: 'BOOM!' });
  }

  flame(x, y, dx, dy) {
    for (let i = 0; i < 2; i++) {
      this.spawn('fire', x, y, dx * (5 + Math.random() * 4) + (Math.random() - 0.5), dy * (5 + Math.random() * 4) + (Math.random() - 0.5), 0.28, 0.2, i ? '#ffd23a' : '#ff6a20');
    }
    if (Math.random() < 0.5) this.spawn('puff', x + dx * 0.5, y + dy * 0.5, dx * 2, dy * 2, 1.1, 0.2, '200,190,200');
  }

  splash(x, y, force) {
    const n = Math.min(40, 10 + Math.floor(force * 2));
    for (let i = 0; i < n; i++) {
      this.spawn('drop', x + (Math.random() - 0.5), y, (Math.random() - 0.5) * 5, -2 - Math.random() * 6, 0.9, 0.07 + Math.random() * 0.07, '#d6f4ff');
    }
    this.spawn('ring', x, y, 0, 0, 0.5, 1.6, '220,248,255');
  }

  windStreak(wind) {
    if (Math.random() > 0.5) return;
    this.spawn('streak', -1 + Math.random() * 30, 1 + Math.random() * 12, wind * 1.6, 0, 0.5, 0.04, '220,232,255');
  }

  note(x, y, text) {
    this.spawn('word', x, y, 0, -0.9, 1.1, 0.5, '#ff9a7a', { text });
  }

  update(dt) {
    for (const p of this.list) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'chip' || p.type === 'drop') { p.vy += 11 * dt; p.angle += dt * 9; }
      if (p.type === 'puff') { p.vx *= 1 - 2.2 * dt; p.vy *= 1 - 2.2 * dt; }
      if (p.type === 'fire') { p.vx *= 1 - 2.5 * dt; p.vy *= 1 - 2.5 * dt; }
    }
    this.list = this.list.filter((p) => p.life > 0);
  }

  draw(ctx) {
    for (const p of this.list) {
      const t = p.life / p.max;
      ctx.globalAlpha = Math.min(1, t * 1.6);
      if (p.type === 'puff') {
        ctx.fillStyle = `rgba(${p.color},${0.55 * t})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (2 - t), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'chip') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size, -p.size * 0.3, p.size * 2.2, p.size * 0.6);
        ctx.restore();
      } else if (p.type === 'spark' || p.type === 'streak') {
        ctx.strokeStyle = p.type === 'streak' ? `rgba(${p.color},0.45)` : p.color;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * (p.type === 'streak' ? 0.11 : 0.05), p.y - p.vy * 0.05);
        ctx.stroke();
      } else if (p.type === 'fire' || p.type === 'drop') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (p.type === 'fire' ? 0.4 + t : 1), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'flash') {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * (1.4 - t * 0.5));
        g.addColorStop(0, `rgba(255,255,230,${t})`);
        g.addColorStop(0.35, `rgba(${p.color},${t * 0.9})`);
        g.addColorStop(1, `rgba(${p.color},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(p.x - p.size * 1.5, p.y - p.size * 1.5, p.size * 3, p.size * 3);
      } else if (p.type === 'ring') {
        ctx.strokeStyle = `rgba(${p.color},${t})`;
        ctx.lineWidth = 0.08 + t * 0.12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.05 - t), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.font = `bold ${p.size}px "Trebuchet MS"`;
        ctx.textAlign = 'center';
        ctx.lineWidth = p.size * 0.18;
        ctx.strokeStyle = '#3a1408';
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
        ctx.textAlign = 'left';
      }
    }
    ctx.globalAlpha = 1;
  }
}
