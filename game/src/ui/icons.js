// Small toolbar pictures of each part, painted with the same textures as the yard.

export function partIcon(kind) {
  const c = document.createElement('canvas');
  c.width = 74;
  c.height = 40;
  const g = c.getContext('2d');
  g.translate(37, 20);
  const disc = (x, y, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  const bar = (color, edge, h) => {
    g.rotate(-0.3);
    g.fillStyle = color;
    g.fillRect(-30, -h / 2, 60, h);
    g.strokeStyle = edge;
    g.lineWidth = 2;
    g.strokeRect(-30, -h / 2, 60, h);
    disc(-24, 0, 2.5, edge);
    disc(24, 0, 2.5, edge);
  };
  if (kind === 'plank') bar('#d09450', '#4a240e', 11);
  if (kind === 'girder') {
    bar('#8ea4bc', '#1c2636', 13);
    g.beginPath();
    for (let x = -28; x < 22; x += 12) { g.moveTo(x, 4); g.lineTo(x + 6, -4); g.lineTo(x + 12, 4); }
    g.stroke();
  }
  if (kind === 'rope') {
    g.strokeStyle = '#ecd8a4';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(-28, -10);
    g.bezierCurveTo(-8, 22, 8, 22, 28, -10);
    g.stroke();
    disc(-28, -10, 4, '#7a5030');
    disc(28, -10, 4, '#7a5030');
  }
  if (kind === 'stone') {
    g.fillStyle = '#ada5a0';
    g.fillRect(-20, -13, 40, 26);
    g.strokeStyle = '#3d3432';
    g.lineWidth = 2;
    g.strokeRect(-20, -13, 40, 26);
    disc(-8, -4, 3, '#8a817c');
    disc(9, 5, 2, '#8a817c');
  }
  if (kind === 'wheel') {
    disc(0, 0, 18, '#2b2224');
    disc(0, 0, 13, '#c98a48');
    disc(0, 0, 9, '#5c331b');
    disc(0, 0, 4, '#cdd8e4');
  }
  if (kind === 'rocket') {
    g.rotate(-0.4);
    g.fillStyle = '#efe7d4';
    g.fillRect(-22, -8, 32, 16);
    g.fillStyle = '#e04b34';
    g.beginPath();
    g.moveTo(10, -8);
    g.quadraticCurveTo(32, 0, 10, 8);
    g.fill();
    g.fillRect(-26, -13, 9, 26);
    disc(-31, 0, 5, '#ffa62a');
  }
  if (kind === 'balloon') {
    disc(0, -5, 13, '#ff5a78');
    disc(-4, -9, 3, '#ffd0d8');
    g.strokeStyle = '#ecd8a4';
    g.beginPath();
    g.moveTo(0, 8);
    g.quadraticCurveTo(7, 14, 0, 19);
    g.stroke();
  }
  if (kind === 'keg') {
    g.fillStyle = '#d4412a';
    g.beginPath();
    g.roundRect(-14, -18, 28, 36, 6);
    g.fill();
    g.fillStyle = '#2b2422';
    g.fillRect(-14, -11, 28, 3);
    g.fillRect(-14, 8, 28, 3);
    disc(0, 0, 5, '#ffe36a');
  }
  if (kind === 'boulder') {
    disc(0, 0, 18, '#9b928c');
    disc(-6, -6, 5, '#c4bcb4');
    disc(7, 6, 3, '#6e6560');
  }
  if (kind === 'erase') {
    g.strokeStyle = '#ff8a7a';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(-12, -12);
    g.lineTo(12, 12);
    g.moveTo(12, -12);
    g.lineTo(-12, 12);
    g.stroke();
  }
  return c;
}
