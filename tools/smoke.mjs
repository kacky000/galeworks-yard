// Plays the live game with real mouse and key events and reports any exception.
// Usage: node tools/smoke.mjs <base-url>
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const base = process.argv[2] ?? 'http://localhost:8137';
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9338;
const browser = spawn(chrome, [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${join(tmpdir(), 'galeworks-smoke')}`,
  '--no-first-run', '--window-size=1280,900', 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let url;
for (let i = 0; i < 80 && !url; i++) {
  try {
    url = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl;
  } catch {}
  await sleep(250);
}
const socket = new WebSocket(url);
await new Promise((r) => socket.addEventListener('open', r, { once: true }));
let id = 0;
let errors = 0;
const waiting = new Map();
socket.addEventListener('message', (event) => {
  const m = JSON.parse(event.data);
  if (m.method === 'Runtime.exceptionThrown') {
    errors++;
    console.log('EXCEPTION', m.params.exceptionDetails.exception?.description);
  }
  if (waiting.has(m.id)) waiting.get(m.id)(m.result);
});
const send = (method, params = {}) => new Promise((resolve) => {
  id++;
  waiting.set(id, resolve);
  socket.send(JSON.stringify({ id, method, params }));
});
const read = async (expression) => (await send('Runtime.evaluate', { expression })).result?.value;
const mouse = (type, x, y, button = 'left') => send('Input.dispatchMouseEvent', { type, x, y, button, clickCount: 1 });
const key = async (k) => {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, text: k.length === 1 ? k : undefined });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k });
};
const drag = async (a, b) => {
  await mouse('mouseMoved', ...a);
  await mouse('mousePressed', ...a);
  await mouse('mouseMoved', ...b);
  await mouse('mouseReleased', ...b);
};
const meters = () => read("document.querySelector('.meters').innerText.replace(/\\n/g, ' ')");
const banner = () => read("document.querySelector('.banner.show')?.innerText.replace(/\\n/g, ' ') ?? '-'");

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${base}/index.html` });
await sleep(1500);
console.log('start  ', await meters());
await drag([344, 486], [500, 486]);
console.log('plank  ', await meters());
await key('z');
console.log('undo   ', await meters());
await key('v');
console.log('example', await meters());
await key(' ');
await sleep(5000);
console.log('testing', await meters());
await key('r');
const tabs = await read("document.querySelectorAll('.levels button').length");
for (let i = 1; i < tabs; i++) {
  await read(`document.querySelectorAll('.levels button')[${i}].click()`);
  for (const k of ['1', '5', '8']) await key(k);
  await mouse('mouseMoved', 520, 400);
  await mouse('mousePressed', 520, 400);
  await mouse('mouseReleased', 520, 400);
  await key('v');
  await key(' ');
  await sleep(300);
  await key('f');
  await drag([700, 400], [600, 300]);
  if (i === 4) for (const k of ['g', 'h', 'm']) await key(k);
  await sleep(i === 3 ? 7000 : 3500);
  console.log('yard', i, await meters(), '|', await banner());
  await key('r');
}
console.log('exceptions', errors);
socket.close();
browser.kill();
