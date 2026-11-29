// The build toolbar: one card per part allowed in this yard, plus the eraser.
import { PARTS } from '../parts/catalog.js';
import { partIcon } from './icons.js';

export function createToolbar(root, game) {
  const bar = document.createElement('div');
  bar.className = 'toolbar';
  const hint = document.createElement('div');
  hint.className = 'hint';
  root.append(hint, bar);
  let shownLevel = -1;
  let cards = [];

  function card(kind, key, name, price) {
    const button = document.createElement('button');
    button.append(partIcon(kind));
    const label = document.createElement('span');
    label.textContent = name;
    const cost = document.createElement('i');
    cost.textContent = price;
    const shortcut = document.createElement('em');
    shortcut.textContent = key;
    button.append(label, cost, shortcut);
    button.addEventListener('click', () => {
      game.tool = kind;
      game.changed();
    });
    bar.append(button);
    return { kind, button };
  }

  return function refresh() {
    if (shownLevel !== game.index) {
      shownLevel = game.index;
      bar.replaceChildren();
      cards = game.level.parts.map((kind) => {
        const def = PARTS[kind];
        return card(kind, def.key, def.name, def.perMetre ? `$${def.cost} / 2 m` : `$${def.cost}`);
      });
      cards.push(card('erase', 'X', 'Erase', 'right click'));
    }
    for (const c of cards) {
      c.button.classList.toggle('on', c.kind === game.tool);
      c.button.disabled = game.mode !== 'build';
    }
    if (game.mode === 'test') {
      hint.textContent = 'TESTING — drag anything to pull it · F lights the powder · Space or R returns to the drawing board';
    } else {
      const def = PARTS[game.tool];
      const tip = def ? `${def.name}: ${def.help}` : 'Erase: click a part to remove it';
      hint.textContent = `${tip}   ·   Z undo · C clear · V example build · Space test`;
    }
  };
}
