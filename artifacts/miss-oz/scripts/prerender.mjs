/**
 * Page copies for search engines and AI tools.
 *
 * The website is drawn by JavaScript in the visitor's browser, so a tool that only
 * reads the raw page (most AI bots) used to see an empty page. After each build this
 * script opens every page once in a headless browser, with the menu and wording from
 * Millie's Google Sheet, and saves the finished page as plain HTML:
 *
 *   dist/public/index.html, about/index.html, wholesale/index.html,
 *   events/index.html, contact/index.html, and 404.html (the "page not found" page)
 *
 * People never see these copies: a one-line script in the page hides the copy as soon
 * as JavaScript starts, and the normal site draws itself as before. Tools that do not
 * run JavaScript read the copy.
 *
 * Safety: if anything goes wrong (no browser, Sheet not answering, a page looks
 * empty), that page simply gets the normal empty page, exactly like before, and the
 * build carries on. This script never fails the build.
 */
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = resolve(HERE, '..');
const OUT = join(APP, 'dist', 'public');
const ROUTES = ['/', '/about', '/wholesale', '/events', '/contact'];
const NOT_FOUND_PROBE = '/this-page-does-not-exist';
const MIN_TEXT = 300; // a real page has far more text than this; less means it did not draw

const log = (...a) => console.log('[page copies]', ...a);

// The JS flag and the rule that hides the copy for real visitors.
const HEAD_SNIPPET =
  '<script>document.documentElement.classList.add("js")</script>' +
  '<style>.js [data-prerender]{display:none!important}</style>';

async function sheetUrl() {
  // Use the same Sheet as this site's /api/site (live, Millie's test or our test).
  for (const p of [resolve(APP, '..', '..', 'api', 'site.ts'), join(APP, 'api', 'site.ts')]) {
    try {
      const m = (await readFile(p, 'utf8')).match(/https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/);
      if (m) return m[0];
    } catch { /* try the next place */ }
  }
  return null;
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain', '.xml': 'application/xml',
};

let sheetAnswered = false;

function startServer(template, sheet) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x');
      if (url.pathname === '/api/site') {
        if (!sheet) { res.writeHead(502); return res.end('{"ok":false}'); }
        const r = await fetch(`${sheet}?action=site`, { redirect: 'follow' });
        const body = await r.text();
        try { if (JSON.parse(body).ok === true) sheetAnswered = true; } catch { /* not JSON */ }
        res.writeHead(200, { 'content-type': 'application/json' });
        return res.end(body);
      }
      if (url.pathname.startsWith('/api/')) { res.writeHead(404); return res.end('{}'); }
      const file = normalize(join(OUT, decodeURIComponent(url.pathname)));
      if (file.startsWith(OUT)) {
        const s = await stat(file).catch(() => null);
        if (s && s.isFile()) {
          res.writeHead(200, { 'content-type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream' });
          return res.end(await readFile(file));
        }
      }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(template); // every page address gets the normal empty page, like the live site
    } catch {
      res.writeHead(500); res.end();
    }
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

async function launchBrowser() {
  const puppeteer = (await import('puppeteer-core')).default;
  if (process.env.CHROME_PATH) {
    return puppeteer.launch({ executablePath: process.env.CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  }
  const chromium = (await import('@sparticuz/chromium')).default;
  return puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: 'shell' });
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function setMeta(html, attr, key, value) {
  const re = new RegExp(`(<meta[^>]*${attr}="${key}"[^>]*content=")[^"]*(")`, 'i');
  return re.test(html) ? html.replace(re, `$1${esc(value)}$2`) : html;
}

/** Fill the empty page with the copy of one page and that page's title and links. */
function buildPage(template, snap, isNotFound) {
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(snap.title)}</title>`);
  html = setMeta(html, 'name', 'description', snap.description);
  html = setMeta(html, 'property', 'og:title', snap.title);
  html = setMeta(html, 'property', 'og:description', snap.description);
  html = setMeta(html, 'name', 'twitter:title', snap.title);
  html = setMeta(html, 'name', 'twitter:description', snap.description);
  html = setMeta(html, 'property', 'og:url', snap.url);
  if (isNotFound) {
    html = html.replace(/\s*<link rel="canonical"[^>]*>/i, '');
    html = setMeta(html, 'name', 'robots', 'noindex');
    if (!/<meta name="robots"/i.test(html)) html = html.replace('</head>', '<meta name="robots" content="noindex" />\n</head>');
  } else {
    html = html.replace(/(<link rel="canonical" href=")[^"]*(")/i, `$1${esc(snap.url)}$2`);
  }
  if (!snap.isHome) html = html.replace(/\s*<script id="local-business-schema"[\s\S]*?<\/script>/i, '');
  html = html.replace('</head>', `${HEAD_SNIPPET}\n</head>`);
  html = html.replace('<div id="root"></div>', `<div id="root"><div data-prerender>${snap.root}</div></div>`);
  return html;
}

async function capture(browser, origin, route) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1280, height: 900 });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.setRequestInterception(true);
    page.on('request', (r) => {
      const u = r.url();
      // Only our own files and the Sheet. Analytics and other outside calls are blocked,
      // so building the copies never counts as a visit in Miss Oz's Analytics.
      if (u.startsWith(origin) || /^https:\/\/script\.google(usercontent)?\.com\//.test(u) || u.startsWith('data:')) r.continue();
      else r.abort();
    });
    await page.goto(origin + route + '?season=off', { waitUntil: 'networkidle0', timeout: 45000 });
    await new Promise((ok) => setTimeout(ok, 1200));
    return await page.evaluate(() => {
      const root = document.getElementById('root');
      root.querySelectorAll('script, noscript, [role="status"][aria-label="Loading page"]').forEach((n) => n.remove());
      const meta = (sel) => document.querySelector(sel)?.getAttribute('content') || '';
      return {
        root: root.innerHTML,
        text: (root.innerText || '').replace(/\s+/g, ' ').trim(),
        title: document.title,
        description: meta('meta[name="description"]'),
        url: meta('meta[property="og:url"]'),
      };
    });
  } finally {
    await page.close().catch(() => {});
  }
}

async function main() {
  const template = await readFile(join(OUT, 'index.html'), 'utf8');
  if (!template.includes('<div id="root"></div>')) { log('index.html is not the plain page; skipping'); return; }

  // First, every page address gets the normal empty page, so the site works whatever happens next.
  const write = async (route, html) => {
    const file = route === '/' ? join(OUT, 'index.html') : route === '404' ? join(OUT, '404.html') : join(OUT, route.slice(1), 'index.html');
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, html);
  };
  for (const r of ROUTES) if (r !== '/') await write(r, template);
  await write('404', template);

  const sheet = await sheetUrl();
  log('Sheet:', sheet ? sheet.slice(0, 60) + '…' : 'not found (pages will use the built-in wording)');
  const server = await startServer(template, sheet);
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await launchBrowser();
    for (const route of [...ROUTES, NOT_FOUND_PROBE]) {
      const isNotFound = route === NOT_FOUND_PROBE;
      try {
        const snap = await capture(browser, origin, route);
        if (!isNotFound && !sheetAnswered && !process.env.PRERENDER_WITHOUT_SHEET) {
          log(route, "the Sheet did not answer, so the menu could be out of date: keeping the normal page");
          continue;
        }
        const okText = isNotFound ? /page not found/i.test(snap.text) : snap.text.length >= MIN_TEXT;
        if (!okText) { log(route, 'looked empty, keeping the normal page'); continue; }
        snap.isHome = route === '/';
        await write(isNotFound ? '404' : route, buildPage(template, snap, isNotFound));
        log(isNotFound ? '404' : route, `saved (${snap.text.length} characters of text)`);
      } catch (e) {
        log(route, 'failed, keeping the normal page:', e.message);
      }
    }
  } catch (e) {
    log('could not start the browser, keeping the normal pages:', e.message);
  } finally {
    await browser?.close().catch(() => {});
    server.close();
  }
}

// Never hold up the build for long.
setTimeout(() => { log('took too long, stopping here'); process.exit(0); }, 240000).unref();
main().catch((e) => log('skipped:', e.message));
