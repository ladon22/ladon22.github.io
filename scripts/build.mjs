import { mkdir, writeFile, readFile, cp, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { pages, notFound } from '../src/ui/pages.jsx';
import { origin, base } from '../src/site.mjs';

export const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'dist');
// 저장소 페이지처럼 주소에 경로가 붙으면(site.mjs의 base), 사이트 안의 절대 경로 앞에 그 경로를 붙인다
const withBase = markup => base ? markup.replace(/\b(href|src|data-image)="\/(?!\/)/g, `$1="${base}/`) : markup;
const html = element => `<!doctype html>\n${withBase(renderToStaticMarkup(element))}`;

export async function build() {
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  await cp(path.join(root, 'public'), out, { recursive: true });
  await cp(path.join(root, 'src/app.js'), path.join(out, 'app.js'));
  // 스타일: Tailwind가 src/ui 컴포넌트에서 쓴 클래스만 모아 만든다
  execFileSync(path.join(root, 'node_modules/.bin/tailwindcss'), ['-i', path.join(root, 'src/tailwind.css'), '-o', path.join(out, 'styles.css'), '--minify'], { stdio: 'pipe' });
  if (base) {
    const css = path.join(out, 'styles.css');
    await writeFile(css, (await readFile(css, 'utf8')).replaceAll('url(/fonts/', `url(${base}/fonts/`).replaceAll('url("/fonts/', `url("${base}/fonts/`));
  }
  for (const [route, page] of pages) {
    const directory = path.join(out, route);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, 'index.html'), html(page()));
  }
  await writeFile(path.join(out, '404.html'), html(notFound()));
  // 사이트 주소가 정해졌을 때만 사이트맵을 만든다
  if (origin) {
    await writeFile(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(([route]) => `<url><loc>${origin}${route}</loc></url>`).join('')}</urlset>`);
    await writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  }
  console.log(`Built ${pages.length} pages → dist/`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await build();
