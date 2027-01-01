// Mobile viewport smoke tests run against the checked-out homepage source using emulated iPhone and Pixel viewports.
const { chromium, devices } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const relative = pathname === '/' ? 'index.html' : (pathname.startsWith('/') ? pathname.slice(1) : pathname);
  const file = path.resolve(root, relative);
  if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  fs.readFile(file, (error, data) => {
    if (error) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173/';
const deviceNames = ['iPhone 13', 'Pixel 7'];
const failures = [];

(async () => {
  await new Promise(resolve => server.listen(4173, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true });
  for (const deviceName of deviceNames) {
    const device = devices[deviceName];
    const context = await browser.newContext({ ...device });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    let response;
    for (let attempt = 0; attempt < 20; attempt++) {
      response = await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout: 120000 });
      const ready = await page.locator('a.tool-link').count().catch(() => 0);
      if (response && response.ok() && ready === 10) break;
      await page.waitForTimeout(15000);
    }

    if (!response || !response.ok()) failures.push(`${deviceName}: homepage did not return HTTP 2xx`);
    const title = await page.title();
    // The gallery uses lazy-loaded SVG portraits; request all of them before measuring.
    await page.locator('#community .community-card img').evaluateAll(images => images.forEach(image => { image.loading = 'eager'; }));
    await page.waitForFunction(() => {
      const images = [...document.querySelectorAll('#community .community-card img')];
      return images.length === 18 && images.every(image => image.complete && image.naturalWidth > 0);
    }, null, { timeout: 30000 }).catch(() => {});
    if (!title.includes('THEOPHILUS BOATENG TECH LEARNING')) failures.push(`${deviceName}: page title is missing the academy name`);

    const layout = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
      h1: document.querySelector('h1')?.innerText || '',
      toolCards: document.querySelectorAll('a.tool-link').length,
      communityCards: document.querySelectorAll('#community .community-card').length,
      portraitsLoaded: [...document.querySelectorAll('#community .community-card img')].filter(img => img.complete && img.naturalWidth > 0).length,
      toolColumns: getComputedStyle(document.querySelector('.toolgrid')).gridTemplateColumns.split(' ').length,
      tutor: Boolean(document.querySelector('#tutor')),
      tutorModes: document.querySelectorAll('#tutorMode option').length,
      search: Boolean(document.querySelector('#academySearchForm'))
    }));
    if (layout.document > layout.viewport + 1 || layout.body > layout.viewport + 1) {
      failures.push(`${deviceName}: horizontal overflow (${layout.document}px document / ${layout.viewport}px viewport)`);
    }
    if (layout.toolCards !== 10) failures.push(`${deviceName}: expected 10 clickable security resource cards, found ${layout.toolCards}`);
    if (layout.communityCards !== 18 || layout.portraitsLoaded !== 18) failures.push(`${deviceName}: expected 18 loaded learner portraits, found ${layout.portraitsLoaded}/${layout.communityCards}`);
    if (layout.toolColumns !== 2) failures.push(`${deviceName}: expected a 2-column security card grid on phone, found ${layout.toolColumns}`);
    if (!layout.tutor || !layout.search || !layout.h1) failures.push(`${deviceName}: a key homepage element is missing`);
    if (layout.tutorModes !== 2) failures.push(`${deviceName}: expected General Study and Cybersecurity tutor modes, found ${layout.tutorModes}`);

    const firstTool = page.locator('a.tool-link').first();
    const popupPromise = page.waitForEvent('popup');
    await firstTool.click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
    if (!popup.url().startsWith('https://www.kali.org/')) failures.push(`${deviceName}: first resource card did not open the official Kali site`);
    await popup.close();

    const links = await page.locator('a.tool-link').evaluateAll(nodes => nodes.map(a => ({
      text: a.innerText.trim(),
      href: a.href,
      target: a.target,
      rel: a.rel
    })));
    for (const link of links) {
      if (!link.href.startsWith('https://') || link.target !== '_blank' || !link.rel.includes('noopener')) {
        failures.push(`${deviceName}: unsafe or missing external link settings for ${link.text}`);
      }
    }

    await page.screenshot({ path: `mobile-homepage-${deviceName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`, fullPage: true });
    console.log(JSON.stringify({ device: deviceName, status: response?.status(), title, layout, links: links.length, pageErrors }, null, 2));
    if (pageErrors.length) failures.push(`${deviceName}: browser JavaScript errors: ${pageErrors.join('; ')}`);

    await context.close();
  }
  await browser.close();
  await new Promise(resolve => server.close(resolve));
  if (failures.length) {
    console.error('MOBILE HOMEPAGE TEST FAILURES:\n' + failures.map(x => '- ' + x).join('\n'));
    process.exit(1);
  }
  console.log('PASS: iPhone and Android mobile homepage checks completed.');
})().catch(error => { console.error(error); process.exit(1); });
