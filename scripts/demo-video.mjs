/**
 * Generates a demo video of the Pestle Foods wholesale portal.
 * Navigates through pages, clicks features, captures frames, renders to mp4.
 */
import puppeteer from 'puppeteer';
import { execSync } from 'child_process';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'fs';
import { join } from 'path';

const BASE_URL = 'http://localhost:3000';
const FRAMES_DIR = '/tmp/pestle_frames';
const OUT_VIDEO  = '/tmp/pestle_demo.mp4';

if (existsSync(FRAMES_DIR)) rmSync(FRAMES_DIR, { recursive: true });
mkdirSync(FRAMES_DIR, { recursive: true });

let frameIndex = 0;

async function shot(page, holdFrames = 30) {
  const buf = await page.screenshot({ type: 'png' });
  for (let i = 0; i < holdFrames; i++) {
    const fname = join(FRAMES_DIR, `frame_${String(frameIndex++).padStart(6,'0')}.png`);
    writeFileSync(fname, buf);
  }
}

async function wait(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function smoothScroll(page, to, steps = 20) {
  const start = await page.evaluate(() => window.scrollY);
  for (let i = 1; i <= steps; i++) {
    const y = start + (to - start) * (i / steps);
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await shot(page, 2);
  }
}

async function clickNav(page, navText) {
  const btns = await page.$$('nav button');
  for (const btn of btns) {
    const text = await btn.evaluate(el => el.textContent?.trim() ?? '');
    if (text.toLowerCase().includes(navText.toLowerCase())) {
      await btn.click();
      await wait(400);
      return;
    }
  }
}

async function clickByText(page, text) {
  const els = await page.$$('button');
  for (const el of els) {
    const t = await el.evaluate(e => e.textContent?.trim() ?? '');
    if (t.toLowerCase().includes(text.toLowerCase())) {
      await el.click();
      await wait(300);
      return true;
    }
  }
  return false;
}

(async () => {
  console.log('Launching browser…');
  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: { width: 1440, height: 860, deviceScaleFactor: 2 },
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'],
  });

  const page = await browser.newPage();

  // ── 1. Dashboard ─────────────────────────────────────────────────
  console.log('  Dashboard…');
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await wait(800);

  // Hold on dashboard
  for (let i = 0; i < 60; i++) await shot(page, 1);

  // ── 2. Price list modal ───────────────────────────────────────────
  console.log('  Price list modal…');
  await clickByText(page, 'Price list updates');
  await wait(400);
  for (let i = 0; i < 90; i++) await shot(page, 1);
  // Close modal
  await clickByText(page, 'Got it');
  await wait(300);
  for (let i = 0; i < 20; i++) await shot(page, 1);

  // ── 3. Products ──────────────────────────────────────────────────
  console.log('  Products…');
  await clickNav(page, 'Product Catalog');
  await wait(500);
  for (let i = 0; i < 45; i++) await shot(page, 1);
  await smoothScroll(page, 600, 30);
  for (let i = 0; i < 30; i++) await shot(page, 1);

  // Add a product to cart
  console.log('  Add to cart…');
  const addBtns = await page.$$('button');
  for (const btn of addBtns) {
    const t = await btn.evaluate(e => e.textContent?.trim() ?? '');
    if (t.includes('Add to Cart')) {
      await btn.click();
      await wait(400);
      for (let i = 0; i < 20; i++) await shot(page, 1);
      break;
    }
  }

  // ── 4. Cart ──────────────────────────────────────────────────────
  console.log('  Cart…');
  await clickNav(page, 'My Cart');
  await wait(500);
  for (let i = 0; i < 60; i++) await shot(page, 1);

  // ── 5. Orders ────────────────────────────────────────────────────
  console.log('  Orders…');
  await clickNav(page, 'Order History');
  await wait(500);
  for (let i = 0; i < 40; i++) await shot(page, 1);

  // Expand first order
  const orderRows = await page.$$('[class*="cursor-pointer"]');
  if (orderRows.length > 0) {
    await orderRows[0].click();
    await wait(400);
    for (let i = 0; i < 60; i++) await shot(page, 1);
  }

  // ── 6. Invoices ──────────────────────────────────────────────────
  console.log('  Invoices…');
  await clickNav(page, 'Invoices');
  await wait(500);
  for (let i = 0; i < 50; i++) await shot(page, 1);

  // ── 7. Back to Dashboard ─────────────────────────────────────────
  console.log('  Back to Dashboard…');
  await clickNav(page, 'Dashboard');
  await wait(500);
  for (let i = 0; i < 40; i++) await shot(page, 1);

  await browser.close();

  // ── Render video ─────────────────────────────────────────────────
  console.log(`Rendering ${frameIndex} frames → ${OUT_VIDEO}…`);
  execSync(
    `/opt/homebrew/bin/ffmpeg -y -framerate 30 -i "${FRAMES_DIR}/frame_%06d.png" ` +
    `-c:v libx264 -pix_fmt yuv420p -crf 20 -preset slow "${OUT_VIDEO}"`,
    { stdio: 'inherit' }
  );

  console.log(`\n✅  Video saved: ${OUT_VIDEO}`);
  console.log(`   Duration: ~${Math.round(frameIndex / 30)}s at 30fps`);
})();
