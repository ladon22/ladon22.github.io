# 김수혁 이력서 · 포트폴리오

이력서(`/`)와 포트폴리오(`/portfolio/`) 두 문서를 웹 페이지와 PDF로 만든다.

## 고치는 곳

| 무엇을 | 어디서 |
| --- | --- |
| 이력서 내용 (소개, 기술, 프로젝트, 교육·학력) | `src/content.mjs` |
| 포트폴리오 내용 (화면, 설명, 그림, 코드, 트러블슈팅) | `src/portfolio-content.mjs` |
| 화면 캡처 | `public/assets/` |
| 다이어그램 (도형과 글자로 그린 SVG) | `scripts/draw-diagrams.mjs` |
| 사이트 주소 | `src/site.mjs` |

## 명령

```sh
npm ci
npx playwright install chromium   # 처음 한 번 (PDF를 만드는 브라우저)

npm run dev     # http://127.0.0.1:4173 미리보기 (내용을 고치면 npm run build 후 새로고침)
npm run pdf     # 미리보기 서버가 켜진 상태에서 public/resume.pdf, public/portfolio.pdf 생성
npm run check   # 링크, 문서 형식 검사

node scripts/draw-diagrams.mjs   # 다이어그램을 고쳤을 때: public/assets/diagrams/*.svg 다시 그리기
```

## 배포

`main`에 푸시하면 GitHub Actions(`.github/workflows/deploy.yml`)가 빌드해 GitHub Pages에 올린다.
저장소 Settings → Pages → Source를 **GitHub Actions**로 둔다.

배포할 주소가 정해지면 `src/site.mjs`의 `origin`에 적는다.
저장소 페이지(`https://아이디.github.io/저장소이름`)처럼 주소에 경로가 붙어도 그대로 적으면 된다.
비워 두면 PDF 안의 포트폴리오 링크와 사이트맵을 만들지 않는다.
