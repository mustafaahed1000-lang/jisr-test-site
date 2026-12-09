"""
Headless Chromium Playwright Vector PDF Exporter for Jisr Resume Studio.
Renders exact HTML/CSS (fonts, colors, photos, multi-column, Arabic RTL, SVG/Flex) into vector selectable-text A4 PDF.
Uses locally cached Playwright Chromium binary (ZERO external CDN network dependency if offline!).
"""
import asyncio
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', os.path.join(ROOT, '.cache', 'playwright'))

from playwright.async_api import async_playwright

_BROWSER = None


async def render_pdf(html_content, out_pdf_path):
    async with async_playwright() as p:
        # Use local Chromium bundled in .cache/playwright, with system Chrome/Edge fallback
        launch_args = ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none']
        browser = None
        try:
            browser = await p.chromium.launch(headless=True, args=launch_args)
        except Exception:
            for ch in ('chrome', 'msedge'):
                try:
                    browser = await p.chromium.launch(channel=ch, headless=True, args=launch_args)
                    break
                except Exception:
                    continue
        if browser is None:
            raise RuntimeError('Chromium executable unavailable for vector PDF export')
        try:
            page = await browser.new_page(viewport={'width': 794, 'height': 1123}, device_scale_factor=2)
            # Use domcontentloaded so slow external Google Fonts CDN never crashes PDF export with 15s timeout
            await page.set_content(html_content, wait_until='domcontentloaded', timeout=25000)
            # Wait briefly for webfonts / images to settle
            await page.evaluate("""async () => {
                if (document.fonts && document.fonts.ready) {
                    await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2200))]);
                }
                const imgs = [...document.images];
                await Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; setTimeout(r, 1200); })));
            }""")
            # ATS-safe text layer: swap woff2 webfonts for local static TTFs so Skia
            # embeds subsetted Type0 fonts (clean extraction) instead of Type 3 outlines.
            try:
                css_path = os.path.join(ROOT, "T2", "fonts", "export-fonts.css")
                if os.path.exists(css_path):
                    with open(css_path, "r", encoding="utf-8") as fh:
                        await page.add_style_tag(content=fh.read())
                    await page.evaluate("""async () => {
                        if (document.fonts && document.fonts.ready) {
                            await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]);
                        }
                    }""")
            except Exception:
                pass
            os.makedirs(os.path.dirname(os.path.abspath(out_pdf_path)), exist_ok=True)
            await page.pdf(
                path=out_pdf_path,
                format='A4',
                print_background=True,
                prefer_css_page_size=True,
                margin={'top': '0mm', 'right': '0mm', 'bottom': '0mm', 'left': '0mm'},
            )
        finally:
            await browser.close()


if __name__ == '__main__':
    if len(sys.argv) < 3:
        print(json.dumps({'success': False, 'error': 'Usage: export_resume_pdf.py <html_json_path> <out_pdf_path>'}))
        sys.exit(1)
    with open(sys.argv[1], encoding='utf-8') as f:
        payload = json.load(f)
    html_str = payload.get('html') or ''
    asyncio.run(render_pdf(html_str, sys.argv[2]))
    print(json.dumps({'success': True, 'outPath': sys.argv[2]}))
