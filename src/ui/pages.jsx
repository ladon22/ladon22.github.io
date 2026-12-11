import { Fragment } from 'react';
// 페이지: 공통 컴포넌트를 조립만 한다. 크기·간격은 components.jsx에서만 정한다.
import { profile, projects, projectGroups, skills, records, coverLetter } from '../content.mjs';
import { portfolioDoc } from '../portfolio-content.mjs';
import { origin } from '../site.mjs';
import { Document } from './layout.jsx';
import {
  Bar, Bullets, CodeExample, DocumentNext, Figures, Gallery, IconLine, IconLinks, Meta, PageIntro, PageTitle,
  Paragraphs, ProjectHeader, Prose, SectionBlock, TechTokens, TextLink, Toolbar, Icon, cx, text
} from './components.jsx';

const portfolioHref = project => `/portfolio/#${project.id}`;

/* ── 이력서 ── */
// 구역 사이 간격은 여기 한 곳에서만 정한다 (모든 구역이 같은 간격)
const ResumeSection = ({ id, title, className, children }) => (
  <section id={id} className={cx('mt-14 mobile:mt-11 print:mt-10', className)}>
    <div className="flex items-baseline gap-3 border-b-2 border-ink pb-3 print:border-b print:border-[#333] print:pb-2 print:break-after-avoid">
      <h2 className={text.heading}>{title}</h2>
    </div>
    {children}
  </section>
);
// 학교·수상·자격 표시: 종류 아이콘. 크기는 이름 줄 글자 윗선부터 보조 줄 글자 아랫선까지의 높이에 맞춘다
const Mark = ({ icon }) => (
  <span className="mt-1 flex aspect-square w-10 shrink-0 items-center justify-center self-start overflow-hidden rounded-sm border border-line bg-wash" aria-hidden="true">
    <Icon name={icon} className="size-6.5 text-secondary [&_svg]:stroke-[1.5]" />
  </span>
);
// 표시 + 이름·보조 줄(구분선으로 나뉜 항목들)·설명. 한 항목은 PDF에서 쪼개지지 않는다
const Record = ({ icon, name, line, note }) => (
  <div className="flex gap-x-4 mobile:gap-x-3 print:break-inside-avoid">
    <Mark icon={icon} />
    <div className="min-w-0 flex-1">
      <h3 className={text.item}>{name}</h3>
      <p className={cx(text.lead, 'flex flex-wrap items-center leading-6 tabular-nums')}>
        {line.map((part, i) => <span key={part} className="inline-flex items-center">{i > 0 && <Bar />}{part}</span>)}
      </p>
      {note && <Prose as="p" text={note} className={cx(text.body, 'mt-1.5 text-secondary')} />}
    </div>
  </div>
);
// 묶음 머리줄: 표시 + 이름·보조 줄, 아래에 구분선. 바로 뒤 첫 프로젝트와 같은 쪽에 둔다
const GroupHead = ({ icon, name, line }) => (
  <header className="flex gap-x-4 mobile:gap-x-3 print:break-inside-avoid print:break-after-avoid">
    <Mark icon={icon} />
    <div className="min-w-0 flex-1 border-b border-line pb-3.5 print:pb-2.5">
      <h3 className={text.item}>{name}</h3>
      <p className={cx(text.lead, 'flex flex-wrap items-center leading-6 tabular-nums')}>
        {line.map((part, i) => <span key={part} className="inline-flex items-center">{i > 0 && <Bar />}{part}</span>)}
      </p>
    </div>
  </header>
);
// 표시 너비 + 간격만큼의 들여쓰기: 프로젝트가 묶음 이름과 같은 세로선에 맞는다
const underMark = 'pl-14 mobile:pl-13';
const Records = ({ id, title, items }) => (
  <ResumeSection id={id} title={title} className="print:break-inside-avoid">
    <div className="grid gap-6 pt-7 mobile:pt-6 print:gap-5 print:pt-5">
      {items.map(item => <Record key={item.name} {...item} />)}
    </div>
  </ResumeSection>
);
const Row = ({ meta, children }) => (
  <div className="grid grid-cols-[10.875rem_minmax(0,1fr)] gap-7.5 border-b border-line py-5 last:border-b-0 tablet:grid-cols-[8.75rem_minmax(0,1fr)] tablet:gap-5.5 mobile:grid-cols-1 mobile:gap-1.5 mobile:py-4 print:break-inside-avoid print:py-2">
    <div>{meta}</div>
    <div className="min-w-0">{children}</div>
  </div>
);

// PDF 머리의 연락처: 아이콘, 주소, 보이는 글, 읽어 주는 이름.
// 포트폴리오 링크는 사이트 주소(site.mjs)가 정해졌을 때만 넣는다
const pdfContacts = [
  ['device-mobile', `tel:${profile.tel}`, profile.phone, '전화번호'],
  ['at', `mailto:${profile.email}`, profile.email, '이메일'],
  ['brand-github', profile.github, profile.githubLabel],
  ...(origin ? [['link', `${origin}/portfolio/`, '포트폴리오']] : [])
];

const ProfileHead = () => (
  <>
    <div className="mb-5 mobile:mb-4 print:mb-8">
      {/* 화면: 연락처는 이름 줄 오른쪽에 둔다 (모바일은 이름 아래로 줄바꿈) */}
      <div className="flex flex-wrap items-baseline gap-x-5.5 gap-y-2 mobile:gap-x-4">
        <PageTitle>{profile.name}</PageTitle><span className={cx(text.lead, 'font-semibold text-secondary')}>{profile.role}</span>
        <div className={cx(text.meta, 'ml-auto flex flex-wrap gap-x-5.5 gap-y-1.5 text-secondary mobile:ml-0 mobile:basis-full print:hidden')}>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={`tel:${profile.tel}`}>{profile.phone}</a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">{profile.githubLabel}</a>
        </div>
      </div>
      {/* PDF: 연락처를 이름 아래 한 줄에 아이콘과 함께 둔다 */}
      <IconLine items={pdfContacts} className="mt-3" />
    </div>
    <p className="mb-4 text-2xl leading-snug font-semibold tracking-tight mobile:text-xl print:mb-3 print:text-lg">{profile.headline.map((line, n) => <Fragment key={line}>{n > 0 && <><br className="mobile:hidden" />{' '}</>}{line}</Fragment>)}</p>
    <Paragraphs items={[profile.introduction]} muted={false} />
  </>
);

function Resume() {
  return (
    <Document title="이력서" description={profile.headline.join(' ')} route="/" active="resume" pageLabel="이력서" pdf="resume" htmlClass="resume-doc" toc={[['about', '소개'], ['skills', '기술'], ['projects', '프로젝트'], ['training', '교육·수상'], ['background', '학력·자격·병역'], ['cover-letter', '자기소개서']]}>
      <section id="about"><ProfileHead /></section>
      <ResumeSection id="skills" title="기술" className="print:break-inside-avoid">
        <dl className="print:pt-1.5">
          {skills.map(group => (
            <Row key={group.label} meta={<dt className={cx(text.body, 'font-semibold')}>{group.label}</dt>}>
              <dd className={cx(text.body, 'text-secondary')}><TechTokens items={group.items} /></dd>
            </Row>
          ))}
        </dl>
      </ResumeSection>
      {/* 프로젝트는 위에서 아래로 쌓는다. 사이는 선 없이 간격으로만 나눈다 */}
      <ResumeSection id="projects" title="프로젝트">
        {/* 묶음 사이는 프로젝트 사이보다 넓게 띄워, 묶음이 먼저 눈에 들어오게 한다 */}
        {projectGroups.map((group, g) => (
          <section key={group.id} className={g > 0 ? 'pt-16 mobile:pt-13 print:pt-12' : 'pt-7 mobile:pt-6 print:pt-5'}>
            <GroupHead {...group} />
            <div className={underMark}>
            {projects.filter(project => project.group === group.id).map((project, n) => (
          <article key={project.id} id={`resume-${project.id}`} className={cx('resume-project print:break-inside-avoid', n > 0 ? 'pt-11 mobile:pt-9 print:pt-9' : 'pt-6 print:pt-4')}>
            {/* 이름만 굵게, 종류는 보조 글씨로 — 굵은 글씨가 둘이면 어디가 제목인지 늦게 읽힌다 */}
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className={text.item}><a href={portfolioHref(project)}>{project.name}</a></h3>
              <p className={cx(text.body, 'text-secondary')}>{project.kind}</p>
            </div>
            <p className={cx(text.detail, 'mt-0.5 mb-3 flex flex-wrap items-center gap-y-0.5 print:mb-2.5')}>
              <span className="tabular-nums whitespace-nowrap">{project.period}</span><Bar /><span>{project.team}</span><Bar /><span>{project.role}</span>
            </p>
            <Prose as="p" text={project.description} className={cx(text.body, 'mb-2')} />
            {/* 이름·기간·소개 줄은 본문색, 내용과 기술 줄은 한 단계 옅게 */}
            <div className="text-secondary"><Bullets items={project.summary} /></div>
            <p className={cx(text.meta, 'mt-4 text-secondary')}><TechTokens items={project.tech} /></p>
            <IconLinks links={project.links} className="mt-3" />
          </article>
        ))}
            </div>
          </section>
        ))}
      </ResumeSection>
      <Records id="training" title="교육·수상" items={records.training} />
      <Records id="background" title="학력·자격·병역" items={records.background} />
      {/* 자기소개서: 인쇄에서는 새 쪽에서 시작한다 */}
      <ResumeSection id="cover-letter" title="자기소개서" className="print:mt-0 print:break-before-page">
        {coverLetter.map(part => (
          <article key={part.title} className="pt-7 mobile:pt-6 print:pt-6">
            <h3 className={cx(text.item, 'print:break-after-avoid')}>{part.title}</h3>
            {part.paragraphs.map(paragraph => <p key={paragraph} className={cx(text.body, 'mt-2.5 text-secondary')}>{paragraph}</p>)}
          </article>
        ))}
      </ResumeSection>
      <DocumentNext label="구현 구조와 문제 해결 과정을 더 자세히" href="/portfolio/">포트폴리오 보기</DocumentNext>
    </Document>
  );
}

/* ── 포트폴리오 ── */
// 프로젝트마다 기본 정보 → 화면 → 구현 구조와 설계 → 트러블슈팅. PDF에서는 프로젝트마다 새 쪽에서 시작한다
const PortfolioProject = ({ index, children }) => (
  <div className={cx('portfolio-project', index > 0 ? 'mt-27.5 border-t-2 border-ink mobile:mt-18 print:mt-0 print:break-before-page print:border-t-0' : 'print:border-t print:border-[#333]')}>
    <article className="pt-8 mobile:pt-6 print:pt-3">{children}</article>
  </div>
);
const FactRows = ({ rows }) => (
  <dl className="mt-6 grid gap-2.5 print:mt-4 print:gap-1.5">
    {rows.map(([label, value]) => (
      <div key={label} className={cx(text.body, 'grid grid-cols-[5.75rem_minmax(0,1fr)] items-baseline gap-x-5 mobile:block print:break-inside-avoid')}>
        <dt className="font-semibold whitespace-nowrap text-ink mobile:mb-1">{label}</dt>
        <dd className="text-secondary">{value}</dd>
      </div>
    ))}
  </dl>
);
// pair: 짝인 코드 두 개를 좌우로 나란히 (모바일은 위아래)
const Examples = ({ items }) => items?.map(item => item.pair ? (
  <div key={item.pair[0].label} className="flex items-start gap-x-4 mobile:block print:gap-x-3">
    {item.pair.map(code => <div key={code.label} className="min-w-0 flex-1"><CodeExample label={code.label} code={code.code} lang={code.lang} /></div>)}
  </div>
) : <CodeExample key={item.label} label={item.label} code={item.code} lang={item.lang} />);
// 사례 불릿의 '문제:'·'원인:' 같은 단계 이름은 굵게 써서 본문과 구분한다
const stepLabel = /^(문제|원인|해결|결과): /;
const LabeledBullets = ({ items }) => (
  <ul className={cx(text.body, 'list-disc pl-4 marker:text-secondary')}>
    {items.map((item, i) => {
      const label = item.match(stepLabel);
      return (
        <li key={i} className="my-0.5 pl-px">
          {label && <strong className="font-semibold text-ink">{label[1]}: </strong>}
          <Prose text={label ? item.slice(label[0].length) : item} />
        </li>
      );
    })}
  </ul>
);
// 한 덩어리: 굵은 제목 + 불릿, 그 아래 도식·코드·화면 캡처.
// 제목은 불릿 첫머리와 같은 쪽에 둔다. 불릿 묶음은 쪽 사이에서 나뉘어도 된다 — 통째로 묶으면 긴 항목이 다음 쪽으로 밀려 큰 빈칸이 생긴다
const PortfolioItem = ({ id, item }) => (
  <section id={id} className="mt-10 first-of-type:mt-0 print:mt-6">
    <h3 className={cx(text.item, 'mb-1.5 print:break-after-avoid')}>{item.title}</h3>
    <div className="text-secondary"><LabeledBullets items={item.points} /></div>
    <Figures rows={item.figures} />
    <Examples items={item.examples} />
    {item.gallery && <Gallery images={item.gallery} className="mt-4" />}
  </section>
);
const PortfolioSection = ({ project, title, items }) => items.length > 0 && (
  <SectionBlock title={title} rule>
    {items.map(item => <PortfolioItem key={item.id} id={`case-${project.id}-${item.id}`} item={item} />)}
  </SectionBlock>
);

function Portfolio() {
  return (
    <Document title="포트폴리오" description={`${profile.name}의 프로젝트별 화면, 구현 구조, 코드와 트러블슈팅입니다.`} route="/portfolio/" active="portfolio" pageLabel="포트폴리오" pdf="portfolio" toc={projects.map(p => [p.id, p.name])}>
      <div className="portfolio-document">
        <PageIntro title={`${profile.name} 포트폴리오`} links={origin ? [[`${origin}/`, '이력서'], [`${origin}/portfolio/`, '포트폴리오']] : [[profile.github, profile.githubLabel]]}>
          {profile.role} · 프로젝트별 화면, 구현 구조와 코드를 정리했습니다.<br className="mobile:hidden" /> 트러블슈팅은 문제 → 원인 → 해결 → 결과 순서로 적었습니다.
        </PageIntro>
        <Toolbar count={`${projects.length}개 프로젝트`} links={[['/', '이력서 보기']]} />
        {projects.map((project, i) => {
          const doc = portfolioDoc[project.id];
          return (
            <PortfolioProject key={project.id} index={i}>
              <div id={project.id}><ProjectHeader project={project} /></div>
              <FactRows rows={doc.facts} />
              <SectionBlock title="화면" rule><Gallery images={doc.screens} printCompact /></SectionBlock>
              <PortfolioSection project={project} title="구현 구조와 설계" items={doc.design} />
              <PortfolioSection project={project} title="트러블슈팅" items={doc.evidence} />
            </PortfolioProject>
          );
        })}
      </div>
    </Document>
  );
}

function NotFound() {
  return (
    <Document title="페이지를 찾을 수 없습니다" description={`${profile.name}의 이력서로 돌아갑니다.`} route="/404.html" active="" pageLabel="페이지 안내">
      <Meta className="mb-3">404</Meta>
      <PageIntro title="페이지를 찾을 수 없습니다">주소를 확인하거나 이력서로 돌아가 주세요.</PageIntro>
      <TextLink href="/">이력서로 돌아가기</TextLink>
    </Document>
  );
}

// 경로 → 페이지
export const pages = [
  ['/', () => <Resume />],
  ['/portfolio/', () => <Portfolio />]
];
export const notFound = () => <NotFound />;
