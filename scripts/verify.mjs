/**
 * Playwright verification script for the ImovelIA cinematic landing.
 * Run: node scripts/verify.mjs
 * Requires: dev server on http://localhost:5180
 */

import { chromium } from 'playwright';
import { mkdir } from 'fs/promises';

const BASE_URL = 'http://localhost:5180';
const OUT_DIR = '/tmp/imovelia-verify';
await mkdir(OUT_DIR, { recursive: true });

/** Simple assertion tracker */
const results = [];
function assert(name, pass, detail = '') {
  results.push({ name, pass, detail });
  const sym = pass ? 'PASS' : 'FAIL';
  console.log(`  [${sym}] ${name}${detail ? ' — ' + detail : ''}`);
}

/** Wait ms */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ─────────────────────────────────────────────────────────────────────────────
// Scenario A: Desktop 1440×900
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n=== Scenario A: Desktop 1440×900 ===');
{
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      // Ignore expected: fonts.gstatic CORS, API fetch failures
      if (
        text.includes('fonts.gstatic') ||
        text.includes('fonts.googleapis') ||
        text.includes('Failed to fetch') ||
        text.includes('fetch failed') ||
        text.includes('NetworkError') ||
        text.includes('net::ERR_') ||
        text.includes('imovelia-backend') ||
        text.includes('railway.app')
      ) {
        return;
      }
      consoleErrors.push(text);
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  // Load page
  await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
  await wait(1000);

  // Screenshot at scroll 0
  await page.screenshot({ path: `${OUT_DIR}/desktop-01-hero-top.png` });

  // A01: Scroll a tiny bit (5% of pinned range = 180px) so the first headline
  // animates in (fromTo starts at 0.04 progress). GSAP scrub 0.6 lag means we
  // also need a short wait.
  await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'instant' }));
  await wait(1000);

  // Check hero line 1 is visible
  const line1Visible = await page.evaluate(() => {
    const el = document.querySelector('.hero-linha[data-etapa="0"]');
    if (!el) return false;
    const style = window.getComputedStyle(el);
    // GSAP autoAlpha sets both opacity and visibility inline
    return style.visibility === 'visible' && parseFloat(style.opacity) > 0.5;
  });
  assert('A01 – Hero line 1 visible (after tiny scroll to trigger animation)', line1Visible);

  // Check aria-hidden on video
  const videoAriaHidden = await page.evaluate(() => {
    const v = document.getElementById('hero-video');
    return v?.getAttribute('aria-hidden') === 'true';
  });
  assert('A02 – video#hero-video has aria-hidden="true"', videoAriaHidden);

  // Scroll to ~35% of pinned range (4 * 900 = 3600px → 35% = ~1260px)
  await page.evaluate(() => window.scrollTo({ top: 1260, behavior: 'instant' }));
  await wait(1000);
  await page.screenshot({ path: `${OUT_DIR}/desktop-02-hero-35pct.png` });

  // Check video.currentTime > 0 after partial scrub
  const videoTimeAfterPartialScroll = await page.evaluate(() => {
    const v = document.getElementById('hero-video');
    return v ? v.currentTime : -1;
  });
  assert(
    'A03 – video.currentTime > 0 after 35% scroll',
    videoTimeAfterPartialScroll > 0,
    `currentTime=${videoTimeAfterPartialScroll.toFixed(3)}`
  );

  // Scroll to ~75% of pinned range (~2700px)
  await page.evaluate(() => window.scrollTo({ top: 2700, behavior: 'instant' }));
  await wait(1000);
  await page.screenshot({ path: `${OUT_DIR}/desktop-03-hero-75pct.png` });

  // Scroll past the hero into the stats section (pinned range ends at ~3600px, go to 4500px)
  await page.evaluate(() => window.scrollTo({ top: 4500, behavior: 'instant' }));
  // Counter animation takes 1.6s; wait generously (2.5s) for it to complete
  await wait(2500);
  await page.screenshot({ path: `${OUT_DIR}/desktop-04-stats.png` });

  // Check #stat-total textContent === '86' after counters animate
  const statTotal = await page.evaluate(() => {
    const el = document.getElementById('stat-total');
    return el ? el.textContent?.trim() : null;
  });
  assert('A04 – #stat-total === "86" after scroll', statTotal === '86', `got "${statTotal}"`);

  // Scroll further to metodologia section
  await page.evaluate(() => window.scrollTo({ top: 6000, behavior: 'instant' }));
  await wait(1000);
  await page.screenshot({ path: `${OUT_DIR}/desktop-05-metodologia.png` });

  // Check dimension bars have width > 0
  const barsHaveWidth = await page.evaluate(() => {
    const fills = document.querySelectorAll('.dim-barra-fill');
    if (fills.length === 0) return false;
    return Array.from(fills).some((el) => {
      const w = window.getComputedStyle(el).width;
      return parseFloat(w) > 0;
    });
  });
  assert('A05 – dimension bars width > 0', barsHaveWidth);

  // Scroll to destaques section
  await page.evaluate(() => window.scrollTo({ top: 8000, behavior: 'instant' }));
  await wait(1000);
  await page.screenshot({ path: `${OUT_DIR}/desktop-06-destaques.png` });

  // Check 3 .card-destaque present
  const cardCount = await page.evaluate(() =>
    document.querySelectorAll('.card-destaque').length
  );
  assert('A06 – 3 .card-destaque cards present', cardCount === 3, `found ${cardCount}`);

  // Check first card name is 'Vizcaya Itaim'
  const firstCardName = await page.evaluate(() => {
    const el = document.querySelector('.card-destaque .card-nome');
    return el ? el.textContent?.trim() : null;
  });
  assert(
    'A07 – first card name is "Vizcaya Itaim"',
    firstCardName === 'Vizcaya Itaim',
    `got "${firstCardName}"`
  );

  // Scroll to footer
  await page.evaluate(() => window.scrollTo({ top: 99999, behavior: 'instant' }));
  await wait(800);
  await page.screenshot({ path: `${OUT_DIR}/desktop-07-footer.png` });

  // Check #fonte-dados contains 'referência'
  const fonteText = await page.evaluate(() => {
    const el = document.getElementById('fonte-dados');
    return el ? el.textContent : null;
  });
  assert(
    'A08 – #fonte-dados text contains "referência"',
    fonteText?.includes('referência') ?? false,
    `got "${fonteText}"`
  );

  // Check for uncaught page errors
  assert('A09 – no uncaught page errors', pageErrors.length === 0, pageErrors.join('; ') || 'none');
  assert(
    'A10 – no unexpected console errors',
    consoleErrors.length === 0,
    consoleErrors.slice(0, 3).join('; ') || 'none'
  );

  await browser.close();
}

// ─────────────────────────────────────────────────────────────────────────────
// Scenario B: Mobile 390×844
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n=== Scenario B: Mobile 390×844 ===');
{
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();

  await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
  await wait(1000);

  await page.screenshot({ path: `${OUT_DIR}/mobile-01-hero.png` });

  // Check video src ends with hero-720.mp4
  const videoSrc = await page.evaluate(() => {
    const v = document.getElementById('hero-video');
    return v ? v.getAttribute('src') || (v).src || '' : '';
  });
  assert(
    'B01 – video src ends with hero-720.mp4',
    videoSrc.endsWith('hero-720.mp4'),
    `src="${videoSrc}"`
  );

  // Check destaques grid is single column
  await page.evaluate(() => window.scrollTo({ top: 8000, behavior: 'instant' }));
  await wait(800);
  await page.screenshot({ path: `${OUT_DIR}/mobile-02-destaques.png` });

  const gridCols = await page.evaluate(() => {
    const grid = document.querySelector('.destaques-grid');
    if (!grid) return null;
    return window.getComputedStyle(grid).gridTemplateColumns;
  });
  // Single column = one value (no spaces between fractions)
  const isSingleCol =
    gridCols !== null &&
    !gridCols.includes(' ') || // single value like "390px"
    (gridCols ?? '').split(' ').length === 1;
  // More robust: count how many column tracks there are
  const columnCount = await page.evaluate(() => {
    const grid = document.querySelector('.destaques-grid');
    if (!grid) return -1;
    const cols = window.getComputedStyle(grid).gridTemplateColumns;
    // Each column track is separated by spaces (but can have calc() with spaces)
    // Use a simpler approach: measure how many px values
    return cols.trim().split(/\s+(?=\d)/).length;
  });
  assert('B02 – destaques grid is single column on mobile', columnCount === 1, `columns=${columnCount}, gridTemplateColumns="${gridCols}"`);

  await page.evaluate(() => window.scrollTo({ top: 99999, behavior: 'instant' }));
  await wait(500);
  await page.screenshot({ path: `${OUT_DIR}/mobile-03-footer.png` });

  await browser.close();
}

// ─────────────────────────────────────────────────────────────────────────────
// Scenario C: Reduced Motion
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n=== Scenario C: Reduced Motion ===');
{
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();

  await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
  await wait(1500);

  await page.screenshot({ path: `${OUT_DIR}/reduced-motion-01-hero.png` });

  // Check video.loop === true
  const videoLoop = await page.evaluate(() => {
    const v = document.getElementById('hero-video');
    return v ? v.loop : null;
  });
  assert('C01 – video.loop === true in reduced motion', videoLoop === true, `loop=${videoLoop}`);

  // Check first hero line is visible
  const line1Visible = await page.evaluate(() => {
    const el = document.querySelector('.hero-linha[data-etapa="0"]');
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return style.visibility === 'visible';
  });
  assert('C02 – first hero line visible in reduced motion', line1Visible);

  // Check #stat-total shows final value immediately (reduced motion skips animation)
  const statTotal = await page.evaluate(() => {
    const el = document.getElementById('stat-total');
    return el ? el.textContent?.trim() : null;
  });
  assert(
    'C03 – counters show final values immediately (#stat-total === "86")',
    statTotal === '86',
    `got "${statTotal}"`
  );

  // Check bars have width set
  const barsHaveWidth = await page.evaluate(() => {
    const fills = document.querySelectorAll('.dim-barra-fill');
    if (fills.length === 0) return false;
    return Array.from(fills).every((el) => {
      const w = window.getComputedStyle(el).width;
      return parseFloat(w) > 0;
    });
  });
  assert('C04 – dimension bars have width set in reduced motion', barsHaveWidth);

  await browser.close();
}

// ─────────────────────────────────────────────────────────────────────────────
// Summary
// ─────────────────────────────────────────────────────────────────────────────
const passed = results.filter((r) => r.pass).length;
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${'='.repeat(60)}`);
console.log(`VERIFICATION SUMMARY: ${passed} PASS / ${failed} FAIL`);
console.log('='.repeat(60));
results.forEach((r) => {
  const sym = r.pass ? 'PASS' : 'FAIL';
  console.log(`  [${sym}] ${r.name}${r.detail ? ' — ' + r.detail : ''}`);
});

if (failed > 0) {
  console.log(`\nSome assertions FAILED. Screenshots in ${OUT_DIR}/`);
  process.exit(1);
} else {
  console.log(`\nAll assertions PASSED. Screenshots in ${OUT_DIR}/`);
}
