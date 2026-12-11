import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { root, build } from './build.mjs';
import { origin, base } from '../src/site.mjs';
import { projects } from '../src/content.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const server = (process.env.SITE_URL || 'http://127.0.0.1:4173') + base;
// PDF 안에서 사이트로 가는 링크의 앞부분 (경로는 페이지에 이미 base가 붙어 있다)
const host = origin ? new URL(origin).origin : '';
// 미리보기 서버는 dist를 그대로 내보내므로, 고친 내용이 PDF에 들어가도록 먼저 다시 빌드한다
await build();
// Linux Chrome은 글꼴 힌팅으로 글자 폭이 macOS보다 넓어져 줄바꿈이 달라지므로 힌팅을 끈다 (macOS에는 영향 없음)
const browser = await chromium.launch({ headless: true, args: ['--font-render-hinting=none'] });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  for (const [name, route] of [['resume', '/'], ['portfolio', '/portfolio/']]) {
    await page.goto(server + route);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(async () => {
      await Promise.all([...document.images].filter(image => image.getAttribute('src')).map(async image => {
        image.loading = 'eager';
        await image.decode();
      }));
    });
    await page.emulateMedia({ media: 'print' });
    if (name === 'portfolio') assert.equal(await page.locator('.portfolio-project').count(), projects.length);
    await page.evaluate(host => {
      // 사이트 안으로 가는 링크: 사이트 주소가 있으면 전체 주소로 바꾸고, 없으면 링크를 뗀다 (PDF에서 죽은 링크가 되지 않게)
      for (const anchor of document.querySelectorAll('a[href^="/"]')) {
        if (host) anchor.href = host + anchor.getAttribute('href');
        else anchor.removeAttribute('href');
      }
    }, host);
    await page.pdf({
      path: path.join(root, 'public', `${name}.pdf`), format: 'A4',
      printBackground: true, preferCSSPageSize: true, tagged: true,
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;font-family:Arial,sans-serif;font-size:8px;color:#777;text-align:right;padding-right:55px"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
      margin: { top: '15mm', bottom: '16mm', left: '15mm', right: '15mm' }
    });
    await page.emulateMedia({ media: 'screen' });
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name}: 화면 폭 ${width}에서 가로로 넘침`);
    }
    console.log(`Exported ${name}.pdf; screen overflow checked`);
  }
} finally {
  await browser.close();
}
await build();
