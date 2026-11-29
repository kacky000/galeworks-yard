// Yard tabs, the goal card, budget and stress meters, the test button and the verdict banner.
import { LEVELS } from '../challenges/levels.js';

function el(tag, className, parent, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  if (parent) parent.append(node);
  return node;
}

export function createHud(root, game) {
  const tabs = el('div', 'levels', root);
  const tabButtons = LEVELS.map((level, i) => {
    const b = el('button', '', tabs, level.tab);
    b.addEventListener('click', () => game.select(i));
    return b;
  });

  const goal = el('div', 'goal', root);
  const goalTitle = el('b', '', goal);
  const goalText = el('span', '', goal);

  const meters = el('div', 'meters', root);
  const meter = (name) => {
    const box = el('div', 'box', meters);
    el('small', '', box, name);
    return el('strong', '', box);
  };
  const budget = meter('BUDGET LEFT');
  const peak = meter('PEAK STRESS');
  const clock = meter('TEST CLOCK');
  const run = el('button', 'go', meters);
  run.addEventListener('click', () => (game.mode === 'build' ? game.start() : game.reset()));

  const banner = el('div', 'banner', root);
  const bannerTitle = el('b', '', banner);
  const bannerText = el('span', '', banner);
  const again = el('button', '', banner, 'Back to the drawing board');
  const next = el('button', '', banner, 'Next yard');
  again.addEventListener('click', () => game.reset());
  next.addEventListener('click', () => game.select((game.index + 1) % LEVELS.length));

  function refresh() {
    const level = game.level;
    tabButtons.forEach((b, i) => {
      const best = game.best[LEVELS[i].id];
      b.textContent = LEVELS[i].tab + (best ? ' ' + '★'.repeat(best.stars) : '');
      b.classList.toggle('on', i === game.index);
    });
    const best = game.best[level.id];
    goalTitle.textContent = level.title;
    goalText.textContent = level.goal + (best ? ` Best: $${best.cost}.` : '');
    run.textContent = game.mode === 'build' ? '▶ TEST' : '■ REBUILD';
    run.className = game.mode === 'build' ? 'go' : 'stop';
    const r = game.result;
    banner.classList.toggle('show', !!r);
    banner.classList.toggle('bad', !!r && r.verdict === 'lose');
    if (r) {
      bannerTitle.textContent = r.verdict === 'win' ? '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) + '  IT HOLDS!' : 'BACK TO THE BENCH';
      bannerText.textContent = r.verdict === 'win' ? `Done for $${r.cost}. Build it cheaper for more stars.` : level.lose;
    }
  }

  function tick() {
    budget.textContent = game.level.budget === Infinity ? 'free' : `$${game.level.budget - game.spent}`;
    let worst = 0;
    for (const j of game.world.joints) worst = Math.max(worst, j.stress);
    const pct = Math.min(100, Math.round(worst * 100));
    peak.textContent = `${pct}%`;
    peak.style.color = pct > 70 ? '#ff7a5a' : pct > 40 ? '#ffc24a' : '#c8f08a';
    clock.textContent = `${game.clock.toFixed(1)} s`;
  }

  return { refresh, tick };
}
