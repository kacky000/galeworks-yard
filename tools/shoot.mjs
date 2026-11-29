// Takes the screenshots from the running game with headless Chrome over the DevTools protocol.
// Usage: node tools/shoot.mjs <base-url> <out-dir>
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const [base = 'http://localhost:8137', out = 'screenshots'] = process.argv.slice(2);
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9337;
// The first name is the cover. Extra scenes are kept here for comparing covers.
const shots = [['1-mayhem', 'mayhem'], ['2-victory', 'victory'], ['3-collapse', 'collapse'], ['4-build', 'build']];

const browser = spawn(chrome, [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${join(tmpdir(), 'galeworks-shoot')}`,
  '--hide-scrollbars', '--no-first-run', '--window-size=1280,900', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function target() {
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error('Chrome did not start');
}

const socket = new WebSocket(await target());
await new Promise((r) => socket.addEventListener('open', r, { once: true }));
let id = 0;
const waiting = new Map();
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') console.log('EXCEPTION', message.params.exceptionDetails.exception?.description);
  if (waiting.has(message.id)) {
    waiting.get(message.id)(message.result);
    waiting.delete(message.id);
  }
});
const send = (method, params = {}) => new Promise((resolve) => {
  id++;
  waiting.set(id, resolve);
  socket.send(JSON.stringify({ id, method, params }));
});

mkdirSync(out, { recursive: true });
await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
const only = process.env.ONLY?.split(',');
for (const [file, scene] of shots) {
  if (only && !only.includes(scene)) continue;
  await send('Page.navigate', { url: `${base}/index.html?shot=${scene}` });
  let ready = false;
  for (let i = 0; i < 120 && !ready; i++) {
    await sleep(250);
    const r = await send('Runtime.evaluate', { expression: 'document.title' });
    ready = r?.result?.value === 'shot-ready';
  }
  await sleep(300);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 84 });
  const bytes = Buffer.from(shot.data, 'base64');
  writeFileSync(join(out, `${file}.jpg`), bytes);
  console.log(file, ready ? 'ready' : 'TIMEOUT', bytes.length);
}
socket.close();
browser.kill();
