// 사이트 주소: 배포할 주소가 정해지면 여기 한 곳만 바꾼다 (끝에 / 없이).
//   사용자 페이지나 자체 도메인:  'https://example.com'
//   저장소 페이지:              'https://ladon22.github.io/portfolio'
// 비워 두면 주소가 필요한 것(PDF 안의 포트폴리오 링크, canonical, sitemap)을 만들지 않는다.
// 환경 변수 SITE_ORIGIN으로도 줄 수 있다.
export const origin = (process.env.SITE_ORIGIN ?? 'https://ladon22.github.io').replace(/\/+$/, '');
// 저장소 페이지처럼 주소에 경로가 붙으면, 사이트 안의 모든 경로 앞에 그 경로를 붙인다 (build.mjs)
export const base = origin ? new URL(origin).pathname.replace(/\/+$/, '') : '';
