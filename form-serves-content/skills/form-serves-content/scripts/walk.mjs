// Reads a page like a person: loads it, waits for data, scrolls step by step,
// screenshots every step, then saves contact sheets, visible text and the page's controls.
// Usage: node walk.mjs <url> <outDir> [maxShots=45]   (needs only Node 22+ and chromium)
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';

const [url, outArg, maxArg = '45'] = process.argv.slice(2);
if (!url || !outArg) throw new Error('usage: node walk.mjs <url> <outDir> [maxShots]');
const out = resolve(outArg);
const maxShots = Number(maxArg);
mkdirSync(out, { recursive: true });

const W = 1440, H = 900, STEP = 650, port = 9339;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const chrome = spawn('chromium', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  `--remote-debugging-port=${port}`, `--user-data-dir=${join(out, '..', '.prof')}`, `--window-size=${W},${H}`, 'about:blank'],
  { stdio: 'ignore' });
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { chrome.kill('SIGKILL'); process.exit(1); }); // no orphan browser on the port

try {
  let targets;
  for (let i = 0; i < 60 && !targets; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); } catch { await sleep(250); }
  }
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = bad; });
  let n = 0; const waiting = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); waiting.delete(m.id); };
  const send = (method, params = {}) => new Promise((ok, bad) => {
    const id = ++n;
    waiting.set(id, m => (m.error ? bad(new Error(`${method}: ${m.error.message}`)) : ok(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
  const js = async expression =>
    (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
  const shot = async file => {
    const img = Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 72 })).data, 'base64');
    writeFileSync(file, img);
    return createHash('md5').update(img).digest('hex');
  };
  // pages often scroll an inner container, not the window: add up every scrolled box
  const POS = `(() => { let t = scrollY; for (const e of document.querySelectorAll('body *'))
    if (e.scrollTop && /auto|scroll/.test(getComputedStyle(e).overflowY)) t += e.scrollTop; return Math.round(t); })()`;

  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  for (let i = 0; i < 40 && (await js('document.readyState').catch(() => '')) !== 'complete'; i++) await sleep(500);
  await sleep(4000); // let client-side data load
  // Cookie banners cover the view; hide any fixed box that talks about cookies or consent.
  for (let i = 0; i < 6; i++) {
    const hidden = await js(`[...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'fixed'
      && /cookie|consent/i.test(e.textContent + e.id + e.className + (e.title || ''))).map(e => e.style.setProperty('display', 'none', 'important')).length`);
    if (hidden) break;
    await sleep(800);
  }
  await sleep(1500);

  const shots = [];
  for (let i = 0; i < maxShots; i++) {
    const file = join(out, `s${String(i).padStart(2, '0')}.jpg`);
    const hash = await shot(file);
    const y = await js(POS);
    if (shots.length && hash === shots.at(-1).hash && y === shots.at(-1).y) break; // nothing moves any more
    shots.push({ file, y, hash });
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: W / 2, y: H / 2, deltaX: 0, deltaY: STEP });
    await sleep(1300);
    if ((await js(POS)) === y) { await js(`scrollBy(0, ${STEP})`); await sleep(800); }
  }

  writeFileSync(join(out, 'text.txt'), await js('document.body.innerText'));
  writeFileSync(join(out, 'controls.json'), JSON.stringify(await js(`[...document.querySelectorAll(
    'main button, main select, main input, main [role=tab], main [role=slider], main [role=switch], main [role=radio], main summary')]
    .map(e => ({ tag: e.tagName, role: e.getAttribute('role'), text: (e.innerText || e.value || '').trim().slice(0, 80),
      label: e.getAttribute('aria-label') })).filter(c => c.text || c.label)`), null, 1));
  const meta = { url, scrollHeight: await js('document.documentElement.scrollHeight'), shots: shots.map(s => s.y) };
  writeFileSync(join(out, 'meta.json'), JSON.stringify(meta, null, 1));

  // contact sheets: 6 steps per image, labelled with scroll position
  for (let s = 0; s * 6 < shots.length; s++) {
    const tiles = shots.slice(s * 6, s * 6 + 6).map(t =>
      `<figure><img src="file://${t.file}"><figcaption>y=${t.y}</figcaption></figure>`).join('');
    const html = join(out, `sheet${s}.html`);
    writeFileSync(html, `<style>body{margin:0;background:#222;display:grid;grid-template-columns:1fr 1fr;gap:4px}
      figure{margin:0;position:relative}img{width:100%;display:block}
      figcaption{position:absolute;top:4px;left:4px;background:#e00;color:#fff;font:14px monospace;padding:2px 5px}</style>${tiles}`);
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: 1232, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `file://${html}` });
    await sleep(800);
    await shot(join(out, `sheet${s}.jpg`));
  }
  console.log(JSON.stringify(meta));
} finally {
  chrome.kill('SIGKILL');
}
