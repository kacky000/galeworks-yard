// The placement preview: what will be built, how long it is and what it costs.
import { PARTS, itemCost, spanLength } from '../parts/catalog.js';

function label(ctx, x, y, text, color) {
  ctx.font = 'bold 0.42px "Trebuchet MS"';
  ctx.textAlign = 'center';
  ctx.lineWidth = 0.1;
  ctx.strokeStyle = '#241018';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

export function drawGhost(ctx, game, editor) {
  const item = editor && editor.preview();
  if (!item) return;
  if (item.kind === 'erase') {
    ctx.strokeStyle = '#ff7a6a';
    ctx.lineWidth = 0.1;
    ctx.beginPath();
    ctx.arc(item.x, item.y, 0.35, 0, Math.PI * 2);
    ctx.moveTo(item.x - 0.22, item.y - 0.22);
    ctx.lineTo(item.x + 0.22, item.y + 0.22);
    ctx.stroke();
    return;
  }
  const def = PARTS[item.kind];
  const over = game.spent + itemCost(item) > game.level.budget;
  const color = over ? '#ff7a6a' : '#fff2b0';
  ctx.save();
  ctx.globalAlpha = 0.75;
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.07;
  if (def.place === 'span') {
    ctx.lineCap = 'round';
    ctx.lineWidth = def.thick;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(item.x1, item.y1);
    ctx.lineTo(item.x2, item.y2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    const deg = Math.round((-Math.atan2(item.y2 - item.y1, item.x2 - item.x1) * 180) / Math.PI);
    label(ctx, (item.x1 + item.x2) / 2, (item.y1 + item.y2) / 2 - 0.5, `${spanLength(item).toFixed(1)} m  ${deg}°  $${itemCost(item)}`, color);
  } else {
    ctx.translate(item.x, item.y);
    ctx.rotate(item.angle || 0);
    ctx.beginPath();
    if (def.r) ctx.arc(0, item.kind === 'balloon' ? -1.5 : 0, def.r, 0, Math.PI * 2);
    else ctx.rect(-def.w / 2, -def.h / 2, def.w, def.h);
    if (item.kind === 'balloon') { ctx.moveTo(0, 0); ctx.lineTo(0, -0.95); }
    if (item.kind === 'rocket') { ctx.moveTo(0.6, 0); ctx.lineTo(1.2, 0); ctx.lineTo(1, -0.15); ctx.moveTo(1.2, 0); ctx.lineTo(1, 0.15); }
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(item.x ?? item.x2, item.y ?? item.y2, 0.09, 0, Math.PI * 2);
  ctx.fill();
}
