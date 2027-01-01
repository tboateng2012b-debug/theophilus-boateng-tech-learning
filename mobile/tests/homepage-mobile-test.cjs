const { chromium, devices } = require('playwright');

const baseURL = process.env.BASE_URL || 'https://theophilus-boateng-tech-learning.vercel.app/';
const deviceNames = ['iPhone 13', 'Pixel 7'];
const failures = [];

(async () => {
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
    if (!title.includes('THEOPHILUS BOATENG TECH LEARNING')) failures.push(`${deviceName}: page title is missing the academy name`);

    const layout = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
      h1: document.querySelector('h1')?.innerText || '',
      toolCards: document.querySelectorAll('a.tool-link').length,
      tutor: Boolean(document.querySelector('#tutor')),
      search: Boolean(document.querySelector('#academySearchForm'))
    }));
    if (layout.document > layout.viewport + 1 || layout.body > layout.viewport + 1) {
      failures.push(`${deviceName}: horizontal overflow (${layout.document}px document / ${layout.viewport}px viewport)`);
    }
    if (layout.toolCards !== 10) failures.push(`${deviceName}: expected 10 clickable security resource cards, found ${layout.toolCards}`);
    if (!layout.tutor || !layout.search || !layout.h1) failures.push(`${deviceName}: a key homepage element is missing`);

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
  if (failures.length) {
    console.error('MOBILE HOMEPAGE TEST FAILURES:\n' + failures.map(x => '- ' + x).join('\n'));
    process.exit(1);
  }
  console.log('PASS: iPhone and Android mobile homepage checks completed.');
})().catch(error => { console.error(error); process.exit(1); });
