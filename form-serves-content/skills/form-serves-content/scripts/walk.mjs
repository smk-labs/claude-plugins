// Reads a page like a person: loads it, waits for data, scrolls step by step, screenshots every step.
// Saves contact sheets (sheet*.jpg), visible text, the page's controls, and the code it loaded (code/).
// Usage: node walk.mjs <url> <outDir> [maxShots=45]   (needs only Node 22+ and a Chromium)
//   PHONE=1            a 390x844 touch screen instead of 1440x900
//   START=1300 STEP=60 begin at y=1300 and move 60px a time: a film strip of one transition
//   LIMIT=60           seconds of scrolling (loading takes about 10 more) before it saves what it has; resumeAt says where to START the rest
//   CHROMIUM=google-chrome   another browser
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';

const [url, outArg, maxArg = '45'] = process.argv.slice(2);
if (!url || !outArg) throw new Error('usage: node walk.mjs <url> <outDir> [maxShots]');
const out = resolve(outArg);
const maxShots = Number(maxArg);
mkdirSync(out, { recursive: true });

const phone = !!process.env.PHONE;
const [W, H] = phone ? [390, 844] : [1440, 900];
const STEP = Number(process.env.STEP || (phone ? 600 : 650)), START = Number(process.env.START || 0);
const SETTLE = STEP < 200 ? 200 : 1000; // small steps catch motion in between, big ones wait for it to finish
const sleep = ms => new Promise(r => setTimeout(r, ms));
const profile = join(out, '.profile');
rmSync(profile, { recursive: true, force: true }); // a killed run's port file would point at a dead browser
const chrome = spawn(process.env.CHROMIUM || 'chromium', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, `--window-size=${W},${H}`, 'about:blank'],
  { stdio: 'ignore', detached: true }); // its own process group, so its helpers can be stopped with it
const stop = () => { try { process.kill(-chrome.pid, 'SIGKILL'); } catch { /* already gone */ } };
let spawnError; chrome.on('error', e => { spawnError = e; });
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { stop(); process.exit(1); }); // no orphan browser

try {
  // The browser picks a free port and writes it down, so several walks can run side by side.
  const portFile = join(profile, 'DevToolsActivePort');
  let targets;
  for (let i = 0; i < 80 && !targets; i++) {
    if (spawnError) throw spawnError;
    try {
      const port = existsSync(portFile) && readFileSync(portFile, 'utf8').split('\n')[0];
      if (port) targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    } catch { /* not up yet */ }
    if (!targets) await sleep(250);
  }
  if (!targets) throw new Error('the browser did not start');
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
  const wheel = deltaY => send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: W / 2, y: H / 2, deltaX: 0, deltaY });

  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: phone });
  if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await send('Page.enable');
  await send('Page.navigate', { url });
  for (let i = 0; i < 40 && (await js('document.readyState').catch(() => '')) !== 'complete'; i++) await sleep(250);
  await sleep(3000); // let client-side data load
  // Cookie banners and popups cover the view; hide any fixed box about cookies, and any big one that offers to close.
  for (let i = 0; i < 4; i++) {
    const hidden = await js(`[...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'fixed'
      && (/cookie|consent/i.test(e.textContent + e.id + e.className + (e.title || ''))
        || (e.offsetWidth * e.offsetHeight > innerWidth * innerHeight / 2 && e.offsetHeight && !e.querySelector('canvas, nav')
          && /\\bclose\\b|no thanks|subscribe|newsletter/i.test(e.innerText + [...e.querySelectorAll('[aria-label]')].map(x => x.ariaLabel))))).map(e => e.style.setProperty('display', 'none', 'important')).length`);
    if (hidden) break;
    await sleep(500);
  }
  await sleep(500);
  for (let y = 0; y < START; y += 400) { await wheel(Math.min(400, START - y)); await sleep(120); } // wheel there, so scroll effects run on the way
  if (START) await sleep(1300);

  const stopAt = Date.now() + 1000 * Number(process.env.LIMIT || 60);
  const shots = [];
  let resumeAt; // set when time or shots ran out before the page did
  for (let i = 0; i < maxShots; i++) {
    const file = join(out, `s${String(i).padStart(2, '0')}.jpg`);
    const hash = await shot(file);
    const y = await js(POS);
    if (shots.length && hash === shots.at(-1).hash && y === shots.at(-1).y) { resumeAt = undefined; break; } // nothing moves any more
    shots.push({ file, y, hash });
    resumeAt = y + STEP;
    if (Date.now() > stopAt) break;
    await wheel(STEP);
    await sleep(SETTLE);
    if ((await js(POS)) === y) { await js(`scrollBy(0, ${STEP})`); await sleep(Math.min(SETTLE, 800)); }
  }

  writeFileSync(join(out, 'text.txt'), await js('document.body.innerText'));
  writeFileSync(join(out, 'controls.json'), JSON.stringify(await js(`[...document.querySelectorAll(
    'main button, main select, main input, main [role=tab], main [role=slider], main [role=switch], main [role=radio], main summary')]
    .map(e => ({ tag: e.tagName, role: e.getAttribute('role'), text: (e.innerText || e.value || '').trim().slice(0, 80),
      label: e.getAttribute('aria-label') })).filter(c => c.text || c.label)`), null, 1));

  // The scripts and styles the page loaded, to read how an effect is built.
  mkdirSync(join(out, 'code'), { recursive: true });
  const code = [];
  const visit = async tree => {
    for (const r of [{ url: tree.frame.url, type: 'Document' }, ...tree.resources]) {
      if (!['Document', 'Script', 'Stylesheet'].includes(r.type)) continue;
      const body = await send('Page.getResourceContent', { frameId: tree.frame.id, url: r.url }).catch(() => null);
      if (!body?.content) continue;
      const ext = { Document: 'html', Script: 'js', Stylesheet: 'css' }[r.type];
      const file = `${String(code.length).padStart(2, '0')}-${(r.url.split(/[?#]/)[0].split('/').pop() || 'page').replace(/[^\w.-]/g, '_').slice(-50)}`;
      const name = file.endsWith(`.${ext}`) ? file : `${file}.${ext}`;
      writeFileSync(join(out, 'code', name), body.base64Encoded ? Buffer.from(body.content, 'base64') : body.content);
      code.push({ file: name, url: r.url });
    }
    for (const child of tree.childFrames || []) await visit(child);
  };
  await visit((await send('Page.getResourceTree')).frameTree);

  const status = await js(`performance.getEntriesByType('navigation')[0]?.responseStatus`);
  const meta = { url, status, title: await js('document.title'), scrollHeight: await js('document.documentElement.scrollHeight'), shots: shots.map(s => s.y), resumeAt, code };
  writeFileSync(join(out, 'meta.json'), JSON.stringify(meta, null, 1));

  // contact sheets, labelled with scroll position: 6 steps per image, 10 on a phone
  const [per, cols] = phone ? [10, 5] : [6, 2];
  const sheetH = Math.ceil(per / cols) * Math.round((1440 / cols) * (H / W)) + 8;
  for (let s = 0; s * per < shots.length; s++) {
    const tiles = shots.slice(s * per, (s + 1) * per).map(t =>
      `<figure><img src="file://${t.file}"><figcaption>y=${t.y}</figcaption></figure>`).join('');
    const html = join(out, `sheet${s}.html`);
    writeFileSync(html, `<style>body{margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;align-content:start}
      figure{margin:0;position:relative}img{width:100%;display:block}
      figcaption{position:absolute;top:4px;left:4px;background:#e00;color:#fff;font:14px monospace;padding:2px 5px}</style>${tiles}`);
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: sheetH, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `file://${html}` });
    await sleep(800);
    await shot(join(out, `sheet${s}.jpg`));
    rmSync(html);
  }
  console.log(JSON.stringify({ ...meta, code: code.length }));
  if (status >= 400) console.error(`HTTP ${status}: this is an error or block page, not the site. Try another machine or network.`);
} finally {
  stop();
  await sleep(300);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch { /* the next run clears it */ }
}
