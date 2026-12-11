import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { root } from './build.mjs';
import { base } from '../src/site.mjs';
import { projects } from '../src/content.mjs';
import { portfolioDoc } from '../src/portfolio-content.mjs';

const dist = path.join(root, 'dist');
const failures = [];
const pages = [];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const p = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(p); else if (entry.name.endsWith('.html')) pages.push(p);
  }
}
await walk(dist);
for (const file of pages) {
  const html = await readFile(file, 'utf8');
  if ((html.match(/<h1(?:\s|>)/g) || []).length !== 1) failures.push(`${file}: expected one h1`);
  if (!html.includes('lang="ko"') || !html.includes('name="description"')) failures.push(`${file}: missing metadata`);
  if (/localhost:|127\.0\.0\.1:|김수환|shkiimaa/.test(html)) failures.push(`${file}: unpublishable or template text`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  if (new Set(ids).size !== ids.length) failures.push(`${file}: duplicate ids`);
  // 사이트 안 경로: 파일이 실제로 있어야 한다 (base가 붙어 있으면 떼고 찾는다)
  for (const match of html.matchAll(/(?:href|src|data-image)="(\/[^"#]*)(#[^"]*)?"/g)) {
    const local = base && match[1].startsWith(base + '/') ? match[1].slice(base.length) : match[1];
    const target = path.join(dist, local);
    try {
      const s = await stat(target);
      if (s.isDirectory()) {
        const other = await readFile(path.join(target, 'index.html'), 'utf8');
        if (match[2] && !other.includes(`id="${match[2].slice(1)}"`)) failures.push(`${path.relative(dist, file)}: missing ${match[1]}${match[2]}`);
      }
    } catch { failures.push(`${path.relative(dist, file)}: missing ${match[1]}`); }
  }
  for (const match of html.matchAll(/href="#([^"]+)"/g)) if (!ids.includes(match[1])) failures.push(`${file}: missing #${match[1]}`);
}
for (const name of ['resume', 'portfolio']) {
  const pdf = await readFile(path.join(dist, `${name}.pdf`)).catch(() => null);
  if (!pdf || pdf.subarray(0, 4).toString() !== '%PDF') failures.push(`Invalid ${name}.pdf (npm run pdf로 만든다)`);
}
// 이력서의 프로젝트마다 포트폴리오 자료가 있어야 한다
for (const project of projects) if (!portfolioDoc[project.id]) failures.push(`portfolio: ${project.id} 자료 없음`);
// 트러블슈팅: 불릿은 문제 → 원인 → 해결 → 결과 네 줄
for (const [pid, doc] of Object.entries(portfolioDoc)) for (const item of doc.evidence || []) {
  const labels = item.points.map(point => point.split(':')[0]);
  if (labels.join() !== '문제,원인,해결,결과') failures.push(`portfolio ${pid}-${item.id}: bullets must be 문제/원인/해결/결과, got ${labels.join('/')}`);
}
// 가운데 점(·)은 나열에만 쓴다: 그림 설명·코드 이름표에서 구분은 콜론이나 괄호로 한다
const walkStrings = (value, key, visit) => {
  if (typeof value === 'string') visit(key, value);
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) walkStrings(v, Array.isArray(value) ? key : k, visit);
};
walkStrings(portfolioDoc, '', (key, value) => { if (['alt', 'label'].includes(key) && value.includes(' · ')) failures.push(`${key} uses ' · ' as a separator: ${value.slice(0, 50)}`); });
if (pages.length !== 3) failures.push('Expected 2 pages and a 404 page');
if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
else console.log(`Checked ${pages.length} HTML pages, internal links, metadata, ${projects.length} projects and two PDFs.`);
