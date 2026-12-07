import fs from 'node:fs';
import path from 'node:path';
import { resolveAuditTarget } from '../lib/http-client.mjs';
import { summarizeSuiteReport } from '../lib/agent-evaluators.mjs';

function findSystemBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome'
  ].filter(Boolean);
  return candidates.find(p => fs.existsSync(p)) || '';
}

async function sendChatQuestionAndWait(page, question, timeoutMs = 85_000) {
  const botSelector = '.public-chat-message.public-chat-bot';
  const beforeCount = await page.locator(botSelector).count();
  await page.fill('#public-chat-input', question);
  await page.click('#public-chat-form button[type="submit"]');
  await page.waitForFunction(
    ({ sel, prev }) => {
      const nodes = document.querySelectorAll(sel);
      if (nodes.length <= prev) return false;
      const last = nodes[nodes.length - 1];
      return !last.classList.contains('is-loading') && !last.textContent?.includes('جاري التفكير');
    },
    { sel: botSelector, prev: beforeCount },
    { timeout: timeoutMs }
  );
  await page.waitForTimeout(1000);
  return page.locator(botSelector).last();
}

export async function runUiResponsiveSuite(targetUrl, screenshotDir) {
  const origin = resolveAuditTarget(targetUrl);
  const pageUrl = `${origin}/T2/index.html`;
  fs.mkdirSync(screenshotDir, { recursive: true });

  const { chromium } = await import('playwright-core');
  const executablePath = findSystemBrowser();
  if (!executablePath) {
    throw new Error('No local Chromium/Chrome/Edge executable found for Playwright UI audit.');
  }

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });

  const results = [];
  const consoleErrors = [];
  const pageErrors = [];

  try {
    // 1. Desktop 1366x900 full end-to-end UI + Image + PDF Modal + TikTok check
    const desktopCtx = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: 'ar-PS' });
    const page = await desktopCtx.newPage();
    page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    page.on('pageerror', err => pageErrors.push(err?.message || String(err)));

    const startedLoad = Date.now();
    await page.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 35_000 });
    await page.waitForSelector('#chatbot-open', { timeout: 15_000 });
    await page.click('#chatbot-open');
    await page.waitForSelector('#jisr-chatbot:not([hidden])', { timeout: 5_000 });
    await page.click('#chatbot-expand');
    await page.waitForTimeout(350);

    const welcomeAlt = await page.locator('.public-chat-message-avatar').first().getAttribute('alt');
    const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    const desktopHomeShot = path.join(screenshotDir, 'ui-desktop-open.png');
    await page.screenshot({ path: desktopHomeShot });
    results.push({
      id: 'ui-desktop-init',
      viewport: '1366x900',
      durationMs: Date.now() - startedLoad,
      screenshot: desktopHomeShot,
      passed: !desktopOverflow && welcomeAlt === '',
      issues: [
        ...(desktopOverflow ? ['DESKTOP_HORIZONTAL_OVERFLOW'] : []),
        ...(welcomeAlt !== '' ? [`AVATAR_ALT_NOT_EMPTY:${welcomeAlt}`] : [])
      ]
    });

    // 1a. Image query -> naturalWidth > 0 + Lightbox
    const tImg = Date.now();
    const imgBot = await sendChatQuestionAndWait(page, 'اعطيني صورة ايلون ماسك');
    await page.waitForTimeout(1500);
    const loadedImgs = await imgBot.evaluate(el => Array.from(el.querySelectorAll('.public-chat-img-card img')).map(im => ({
      src: im.currentSrc || im.src,
      complete: im.complete,
      naturalWidth: im.naturalWidth
    })));
    const firstValidImg = loadedImgs.some(i => i.complete && i.naturalWidth > 0);
    let lightboxOpened = false;
    const imgShot = path.join(screenshotDir, 'ui-desktop-elon-image.png');
    if (await imgBot.locator('.public-chat-img-card').count()) {
      await page.screenshot({ path: imgShot });
      await imgBot.locator('.public-chat-img-card').first().click();
      await page.waitForTimeout(450);
      lightboxOpened = await page.locator('#public-chat-lightbox').isVisible();
      if (lightboxOpened) {
        await page.screenshot({ path: path.join(screenshotDir, 'ui-desktop-elon-lightbox.png') });
        await page.click('.lightbox-close');
      }
    } else {
      await page.screenshot({ path: imgShot });
    }
    const botCopiedText = await imgBot.evaluate(el => (el.innerText || '').trim());
    results.push({
      id: 'ui-desktop-elon-image',
      viewport: '1366x900',
      durationMs: Date.now() - tImg,
      screenshot: imgShot,
      loadedImgs,
      lightboxOpened,
      passed: firstValidImg && !/^شعار جامعة القدس المفتوحة/.test(botCopiedText),
      issues: [
        ...(!firstValidImg ? ['NO_RENDERED_IMAGE_NATURAL_WIDTH'] : []),
        ...(/^شعار جامعة القدس المفتوحة/.test(botCopiedText) ? ['COPIED_TEXT_AVATAR_ALT_LEAK'] : [])
      ]
    });

    // 1b. PDF Zamayl query -> PDF card + inline preview modal
    const tPdf = Date.now();
    const pdfBot = await sendChatQuestionAndWait(page, 'بدي ملف pdf كتاب لي مادة تعلم كيف تتعلم');
    const previewBtn = pdfBot.locator('.public-chat-file-btn', { hasText: 'معاينة PDF' }).first();
    const hasPreviewBtn = (await previewBtn.count()) > 0;
    const hasDlBtn = (await pdfBot.locator('.public-chat-file-btn', { hasText: 'تنزيل مباشر' }).count()) > 0;
    let pdfModalOpened = false;
    const pdfShot = path.join(screenshotDir, 'ui-desktop-pdf-card.png');
    await page.screenshot({ path: pdfShot });
    const pdfModalShot = path.join(screenshotDir, 'ui-desktop-pdf-modal.png');
    if (hasPreviewBtn) {
      await previewBtn.click();
      await page.waitForSelector('#public-chat-pdf-modal iframe', { state: 'visible', timeout: 8000 }).catch(() => null);
      await page.waitForTimeout(5500);
      pdfModalOpened = await page.locator('#public-chat-pdf-modal').isVisible();
      await page.screenshot({ path: pdfModalShot });
      if (pdfModalOpened) await page.click('.pdf-modal-close');
    }
    results.push({
      id: 'ui-desktop-zamayl-pdf',
      viewport: '1366x900',
      durationMs: Date.now() - tPdf,
      screenshot: hasPreviewBtn ? pdfModalShot : pdfShot,
      hasPreviewBtn,
      hasDlBtn,
      pdfModalOpened,
      passed: hasPreviewBtn && hasDlBtn && pdfModalOpened,
      issues: [
        ...(!hasPreviewBtn ? ['MISSING_PDF_PREVIEW_BTN'] : []),
        ...(!hasDlBtn ? ['MISSING_PDF_DOWNLOAD_BTN'] : []),
        ...(!pdfModalOpened ? ['PDF_MODAL_FAILED_OPEN'] : [])
      ]
    });

    // 1c. TikTok direct video link query
    const tSocial = Date.now();
    const ttBot = await sendChatQuestionAndWait(page, 'طيب بدي رابط مسلسل مولانا من تيك توك');
    const ttHrefs = await ttBot.evaluate(el => Array.from(el.querySelectorAll('a[href]')).map(a => a.getAttribute('href') || ''));
    const hasDirectTt = ttHrefs.some(h => /tiktok\.com\/@[^/]+\/(?:video|photo)\/\d+|vm\.tiktok\.com|vt\.tiktok\.com/i.test(h));
    const ttShot = path.join(screenshotDir, 'ui-desktop-tiktok.png');
    await page.screenshot({ path: ttShot });
    results.push({
      id: 'ui-desktop-tiktok',
      viewport: '1366x900',
      durationMs: Date.now() - tSocial,
      screenshot: ttShot,
      ttHrefs,
      passed: hasDirectTt,
      issues: hasDirectTt ? [] : ['NO_DIRECT_TIKTOK_LINK_RENDERED']
    });
    await desktopCtx.close();

    // 2. Tablet 768x1024 responsive check
    const tabletCtx = await browser.newContext({ viewport: { width: 768, height: 1024 }, locale: 'ar-PS' });
    const tPage = await tabletCtx.newPage();
    tPage.on('pageerror', err => pageErrors.push(err?.message || String(err)));
    const tTab = Date.now();
    await tPage.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await tPage.click('#chatbot-open');
    await tPage.waitForSelector('#jisr-chatbot:not([hidden])', { timeout: 5_000 });
    await tPage.waitForTimeout(350);
    const tabletOverflow = await tPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    const tabletShot = path.join(screenshotDir, 'ui-tablet-768.png');
    await tPage.screenshot({ path: tabletShot });
    results.push({
      id: 'ui-tablet-responsive',
      viewport: '768x1024',
      durationMs: Date.now() - tTab,
      screenshot: tabletShot,
      passed: !tabletOverflow,
      issues: tabletOverflow ? ['TABLET_HORIZONTAL_OVERFLOW'] : []
    });
    await tabletCtx.close();

    // 3. Mobile 390x844 responsive check
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-PS', isMobile: true });
    const mPage = await mobileCtx.newPage();
    mPage.on('pageerror', err => pageErrors.push(err?.message || String(err)));
    const tMob = Date.now();
    await mPage.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await mPage.click('#chatbot-open');
    await mPage.waitForSelector('#jisr-chatbot:not([hidden])', { timeout: 5_000 });
    await mPage.waitForTimeout(350);
    const mobileOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    const composerVisible = await mPage.locator('#public-chat-input').isVisible();
    const mobileShot = path.join(screenshotDir, 'ui-mobile-390.png');
    await mPage.screenshot({ path: mobileShot });
    results.push({
      id: 'ui-mobile-responsive',
      viewport: '390x844',
      durationMs: Date.now() - tMob,
      screenshot: mobileShot,
      passed: !mobileOverflow && composerVisible,
      issues: [
        ...(mobileOverflow ? ['MOBILE_HORIZONTAL_OVERFLOW'] : []),
        ...(!composerVisible ? ['MOBILE_COMPOSER_HIDDEN'] : [])
      ]
    });
    await mobileCtx.close();

    results.push({
      id: 'ui-zero-runtime-errors',
      viewport: 'all',
      durationMs: 0,
      passed: consoleErrors.length === 0 && pageErrors.length === 0,
      consoleErrors,
      pageErrors,
      issues: [
        ...consoleErrors.map(e => `CONSOLE_ERROR:${e.slice(0, 120)}`),
        ...pageErrors.map(e => `PAGE_ERROR:${e.slice(0, 120)}`)
      ]
    });
  } finally {
    await browser.close();
  }
  return summarizeSuiteReport('ui-responsive', results, pageUrl);
}
