// Narrow phase: separating-axis tests with edge clipping, producing contact points.
// Every result is { nx, ny, points: [{ x, y, depth, key }] } with the normal pointing from a to b.

function maxSeparation(a, b) {
  let best = -Infinity;
  let face = 0;
  for (let i = 0; i < a.verts.length; i++) {
    const n = a.normals[i];
    const v = a.verts[i];
    let min = Infinity;
    for (let j = 0; j < b.verts.length; j++) {
      const p = b.verts[j];
      const d = (p.x - v.x) * n.x + (p.y - v.y) * n.y;
      if (d < min) min = d;
    }
    if (min > best) { best = min; face = i; }
    if (best > 0) break;
  }
  return { sep: best, face };
}

function clip(points, nx, ny, offset, tag) {
  const out = [];
  const [p, q] = points;
  const dp = nx * p.x + ny * p.y - offset;
  const dq = nx * q.x + ny * q.y - offset;
  if (dp <= 0) out.push(p);
  if (dq <= 0) out.push(q);
  if (dp * dq < 0) {
    const t = dp / (dp - dq);
    out.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, key: tag });
  }
  return out;
}

function polygons(a, b) {
  const sa = maxSeparation(a, b);
  if (sa.sep > 0) return null;
  const sb = maxSeparation(b, a);
  if (sb.sep > 0) return null;
  let ref = a;
  let inc = b;
  let face = sa.face;
  let flip = false;
  if (sb.sep > sa.sep + 0.004) {
    ref = b; inc = a; face = sb.face; flip = true;
  }
  const n = ref.normals[face];
  let incFace = 0;
  let lowest = Infinity;
  for (let i = 0; i < inc.normals.length; i++) {
    const d = inc.normals[i].x * n.x + inc.normals[i].y * n.y;
    if (d < lowest) { lowest = d; incFace = i; }
  }
  const v1 = ref.verts[face];
  const v2 = ref.verts[(face + 1) % ref.verts.length];
  let tx = v2.x - v1.x;
  let ty = v2.y - v1.y;
  const tl = Math.hypot(tx, ty) || 1;
  tx /= tl; ty /= tl;
  const i2 = (incFace + 1) % inc.verts.length;
  let seg = [
    { x: inc.verts[incFace].x, y: inc.verts[incFace].y, key: incFace },
    { x: inc.verts[i2].x, y: inc.verts[i2].y, key: i2 },
  ];
  seg = clip(seg, -tx, -ty, -(tx * v1.x + ty * v1.y), 8 + face);
  if (seg.length < 2) return null;
  seg = clip(seg, tx, ty, tx * v2.x + ty * v2.y, 16 + face);
  if (seg.length < 2) return null;
  const points = [];
  for (const p of seg) {
    const d = (p.x - v1.x) * n.x + (p.y - v1.y) * n.y;
    if (d <= 0) points.push({ x: p.x, y: p.y, depth: -d, key: (flip ? 1000 : 0) + face * 32 + p.key });
  }
  if (!points.length) return null;
  return { nx: flip ? -n.x : n.x, ny: flip ? -n.y : n.y, points };
}

function circles(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  const r = a.radius + b.radius;
  if (d >= r) return null;
  const nx = d > 1e-6 ? dx / d : 0;
  const ny = d > 1e-6 ? dy / d : -1;
  return { nx, ny, points: [{ x: a.x + nx * a.radius, y: a.y + ny * a.radius, depth: r - d, key: 0 }] };
}

// Polygon against circle; the returned normal points from the polygon to the circle.
function polygonCircle(poly, ball) {
  let best = -Infinity;
  let face = 0;
  for (let i = 0; i < poly.verts.length; i++) {
    const n = poly.normals[i];
    const v = poly.verts[i];
    const d = (ball.x - v.x) * n.x + (ball.y - v.y) * n.y;
    if (d > ball.radius) return null;
    if (d > best) { best = d; face = i; }
  }
  const v1 = poly.verts[face];
  const v2 = poly.verts[(face + 1) % poly.verts.length];
  if (best > 0) {
    const ex = v2.x - v1.x;
    const ey = v2.y - v1.y;
    let t = ((ball.x - v1.x) * ex + (ball.y - v1.y) * ey) / (ex * ex + ey * ey);
    t = Math.max(0, Math.min(1, t));
    const cx = v1.x + ex * t;
    const cy = v1.y + ey * t;
    const dx = ball.x - cx;
    const dy = ball.y - cy;
    const d = Math.hypot(dx, dy);
    if (d >= ball.radius || d < 1e-6) return null;
    return { nx: dx / d, ny: dy / d, points: [{ x: cx, y: cy, depth: ball.radius - d, key: face }] };
  }
  const n = poly.normals[face];
  return {
    nx: n.x, ny: n.y,
    points: [{ x: ball.x - n.x * ball.radius, y: ball.y - n.y * ball.radius, depth: ball.radius - best, key: face }],
  };
}

export function collide(a, b) {
  if (a.radius && b.radius) return circles(a, b);
  if (!a.radius && !b.radius) return polygons(a, b);
  if (!a.radius) return polygonCircle(a, b);
  const hit = polygonCircle(b, a);
  if (hit) { hit.nx = -hit.nx; hit.ny = -hit.ny; }
  return hit;
}
