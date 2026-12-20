// Compact task checks in a real browser. Uses an existing development Playwright installation.
const assert = require('node:assert/strict');
const fs = require('node:fs');

const { chromium, webkit } = require(process.env.OTP_PLAYWRIGHT || 'playwright');
const base = process.argv[2] || 'http://127.0.0.1:4921';
const output = process.argv[3];
const viewports = [[320,568], [390,844], [768,1024], [1024,768], [1280,720], [1440,900], [1920,1080]];
const languages = ['th', 'en', 'ja'];
const results = [];

async function bounds(page, label) {
  await page.evaluate(async () => { await document.fonts.ready; });
  const geometry = await page.evaluate(() => {
    const root = document.documentElement;
    const panel = document.querySelector('[data-active], .slide.is-active');
    if (!panel) return { missing: true };
    const r = panel.getBoundingClientRect();
    return {
      height: root.scrollHeight, width: root.scrollWidth,
      panelBottom: Math.round(r.bottom), fold: innerHeight, viewportWidth: innerWidth,
      hiddenHeading: ![...panel.querySelectorAll('h1,h2,summary')].some(heading => heading.getClientRects().length),
    };
  });
  results.push({ label, ...geometry });
  return geometry;
}

async function open(page, path, language) {
  const url = new URL(path, base);
  url.searchParams.set('lang', language);
  const response = await page.goto(url.href, { waitUntil: 'domcontentloaded' });
  assert.ok(response.ok(), url.href);
  await page.waitForSelector('body.edition-ready', { state: 'attached' });
  assert.equal(await page.locator('html').getAttribute('lang'), language);
}

async function readViews(page, path, language, ids) {
  await open(page, path, language);
  for (const id of ids) {
    await page.evaluate(next => { location.hash = next; }, id);
    await page.waitForFunction(next => document.getElementById(next)?.hasAttribute('data-active'), id);
    await bounds(page, `${language} ${path}#${id} ${page.viewportSize().width}`);
  }
}

async function main() {
  const browser = await (process.env.OTP_ENGINE === 'webkit' ? webkit : chromium).launch({
    executablePath: process.env.OTP_CHROME || undefined,
  });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await open(page, '/report.html', 'th');
    const report = await page.locator('.edition-report [data-edition-panel]').evaluateAll(panels => panels.map(panel => panel.id));
    for (const [width,height] of viewports) {
      await page.setViewportSize({ width, height });
      for (const language of languages) {
        await readViews(page, '/', language, ['start','answer','h-cost','h-path','h-q','h-q-operations']);
        await readViews(page, '/report.html', language, report);
        await readViews(page, '/ride.html', language, ['ride']);
        await open(page, '/deck.html', language);
        for (let slide = 1; slide <= 5; slide++) {
          await page.locator('#slide-number').selectOption(String(slide));
          await bounds(page, `${language} /deck.html#${slide} ${width}`);
        }
      }
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, '/report.html#media', 'th');
    await page.locator('#edition-language').selectOption('ja');
    assert.equal(new URL(page.url()).hash, '#media');
    assert.equal(await page.locator('[data-active] h2').innerText(), 'カードの中には何がある？');
    await page.locator('[data-active] [data-animate]').click();
    assert.equal(await page.locator('[data-active] .mechanism').getAttribute('data-step'), '1');
    assert.equal(await page.locator('[data-active] .mechanism').evaluate(element => element.getAnimations({ subtree:true }).length), 0);
    const normal = await bounds(page, 'reduced motion baseline');
    await page.locator('[data-active] h2').evaluate(heading => { heading.style.paddingTop = '900px'; });
    const mutation = await bounds(page, 'intentional oversized heading');
    assert.ok(normal.panelBottom <= normal.fold && mutation.panelBottom > mutation.fold);
    results.pop();

    await open(page, '/report.html#comparisons', 'en');
    await page.locator('#place-query').fill('Suica');
    assert.equal(await page.locator('#place-result option').count(), 1);
    await page.locator('[data-place-search] button').click();
    await page.waitForFunction(() => location.hash === '#place-japan');
    await page.goBack();
    await page.waitForFunction(() => document.querySelector('#comparisons[data-active]'));

    await open(page, '/ride.html?p=student&outcome=review&step=5', 'ja');
    assert.equal(await page.locator('#net').innerText(), '20');
    await page.locator('#edition-language').selectOption('en');
    assert.equal(await page.locator('#net').innerText(), '20');
    await page.reload();
    assert.equal(await page.locator('#net').innerText(), '20');

    const failures = results.filter(row => row.missing || row.hiddenHeading || row.width > row.viewportWidth + 1 || row.height > row.fold + 1);
    if (output) fs.writeFileSync(output, JSON.stringify({ results, failures }, null, 2) + '\n');
    for (const failure of failures.slice(0, 30)) console.error(failure.label, failure.width, failure.height, failure.fold);
    console.log(`${results.length} measured views, ${failures.length} fit findings. Navigation and failing mutation verified.`);
    if (failures.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
