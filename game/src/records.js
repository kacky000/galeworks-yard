// Best results per yard, kept in this browser.

const KEY = 'galeworks-yard-records';

export function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

export function saveBest(best, id, cost, stars) {
  const old = best[id];
  if (old && old.cost <= cost) return;
  best[id] = { cost, stars: Math.max(stars, old ? old.stars : 0) };
  try {
    localStorage.setItem(KEY, JSON.stringify(best));
  } catch {
    // Storage can be blocked; the record then lasts for this visit only.
  }
}
