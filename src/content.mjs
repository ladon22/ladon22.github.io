// 이력서 내용. 포트폴리오의 프로젝트별 자료(화면·도식·코드)는 portfolio-content.mjs에 둔다.
// 문장 규칙: 불릿은 한 줄에 한 가지, 가운뎃점(·)은 나열에만 쓴다.
// 문장 안의 '. ' 뒤에서 줄이 바뀐다 (components.jsx의 proseHtml).

export const profile = {
  name: '김수혁', role: '게임 클라이언트 프로그래머',
  email: 'rlatngur624@gmail.com', phone: '010-5507-3175', tel: '+821055073175',
  github: 'https://github.com/ladon22', githubLabel: 'github.com/ladon22',
  // 소개: 첫 줄은 큰 글씨 한 문장, 나머지는 본문
  headline: ['엔진 없이 WinAPI로 만든 게임부터 Unity, Unreal까지', '네 개의 프로젝트를 완성한 신입 클라이언트 프로그래머입니다.'],
  introduction: '턴제 생존 퍼즐 게임 Crown Rush를 기획부터 구글 플레이 출시까지 혼자 완성했고, 14인 언리얼 팀 프로젝트에서 멀티플레이 루트박스 아이템 동기화 문제를 추적해 해결했습니다. 기능이 돌아가는 데서 멈추지 않고 엔진 내부 동작을 이해할 때까지 파고드는 것이 강점입니다.'
};

export const skills = [
  { label: '언어', items: ['C++', 'C#'] },
  { label: '엔진·API', items: ['Unreal Engine 5', 'Unity 6', 'WinAPI'] },
  { label: 'Unreal', items: ['UMG', 'Replication(Server RPC, ReplicateSubobjects)', '커스텀 에디터 툴', 'DataTable'] },
  { label: 'Unity', items: ['UGUI', '코루틴', '오브젝트 풀링'] },
  { label: '외부 서비스', items: ['Firebase Auth', 'Firebase Realtime Database', 'Google Play Games', 'AdMob(UMP/GDPR)'] },
  { label: '버전 관리', items: ['Git(GitHub)', 'SVN(TortoiseSVN)'] }
];

// 프로젝트 묶음: 이력서에서 묶음 머리줄(이름 + 보조 줄) 아래에 그 묶음의 프로젝트가 놓인다 (project.group으로 연결)
export const projectGroups = [
  { id: 'personal', icon: 'user', name: '개인 프로젝트', line: ['2025.08 – 2026.07', '프로젝트 4개', '구글 플레이 출시 1개'] }
];

// 프로젝트: 최근 것부터. 이력서와 포트폴리오가 같은 순서를 쓴다.
// team: 인원, role: 담당 — 이름 아래 '기간 | 인원 | 담당' 한 줄로 보인다
export const projects = [
  {
    id: 'crown-rush', group: 'personal', name: 'Crown Rush', kind: '모바일 턴제 생존 퍼즐 (구글 플레이 출시)',
    period: '2026.04 – 2026.07', team: '1인 개발', role: '기획부터 운영까지 전 과정',
    description: '체스 기물의 이동 규칙을 적 AI로 가져온 모바일 턴제 생존 퍼즐입니다. 스토어 출시 후 광고 수익화와 온라인 랭킹까지 운영하고 있습니다.',
    summary: [
      '코루틴 기반 턴 루프로 플레이어·적 행동을 직렬화하고, 중첩 UI 입력은 카운터 방식 잠금으로 처리해 판정 꼬임을 차단',
      '적 AI를 추상 클래스 상속 구조로 설계, 슬라이딩 기물(룩·비숍·퀸)은 이동 벡터만 오버라이드해 재사용',
      'Firebase Auth와 Google Play Games를 연동한 온라인 랭킹, 조회 빈도에 따라 노드를 분리해 정렬 쿼리가 점수만 내려받도록 설계',
      'GPGS 오프라인에서 로그인 콜백이 호출되지 않아 부팅이 멈추는 문제를 오프라인 선감지와 10초 타임아웃, 로컬 폴백으로 해결',
      'AdMob UMP 동의 콜백의 비 메인 스레드 호출 예외를 SynchronizationContext 마샬링으로 수정'
    ],
    tech: ['Unity 6', 'C#', 'Android'],
    links: [
      { label: 'Google Play', icon: 'googleplay', url: 'https://play.google.com/store/apps/details?id=com.bearhand.projectchess' },
      { label: 'GitHub', icon: 'brand-github', url: 'https://github.com/ladon22/CrownRush' },
      { label: '플레이 영상', icon: 'brand-youtube', url: 'https://youtu.be/IHdLX39VNvg' }
    ]
  },
  {
    id: 'ashzero', group: 'personal', name: 'AshZero', kind: '멀티플레이 익스트랙션 슈터 (수료 프로젝트 최우수상)',
    period: '2025.11 – 2026.01', team: '14인 팀 (개발 3인)', role: '인벤토리·아이템·제작·상점·장비 담당',
    description: '기획·아트와 협업한 멀티플레이 익스트랙션 슈터입니다. 타르코프 스타일 그리드 인벤토리와 아이템·제작·상점 시스템을 구현했습니다.',
    summary: [
      '아이템 열기·이동·장비 교체·구매 요청을 각 클라이언트가 소유한 PlayerController의 Server RPC로 모으고, 서버에서 검증한 뒤 OnRep으로 UI를 갱신하는 구조로 일관 적용',
      '루트박스 아이템이 서버·클라이언트에서 따로 생성되고 복제되지 않던 문제를 추적, 생성을 서버로 한정(HasAuthority)하고 상자·PlayerController의 ReplicateSubobjects에서 아이템을 함께 기록해 해결',
      '기획자가 코드 수정 없이 가방 모양을 정의하도록 체크박스 그리드 커스텀 에디터 툴을 IPropertyTypeCustomization으로 제작',
      '기획 시트를 그대로 임포트할 수 없어 아이템 종류별 입력 시트 틀을 설계, 기획자가 채운 값을 CSV로 DataTable에 임포트해 아이템·제작·상점에 바로 반영되는 파이프라인 구축'
    ],
    tech: ['Unreal 5.5', 'C++', 'Windows'],
    links: [
      { label: 'GitHub', icon: 'brand-github', url: 'https://github.com/ladon22/AshZero-Inventory-Item-Crafting' },
      { label: '플레이 영상', icon: 'brand-youtube', url: 'https://youtube.com/watch?v=-YPkLUmVxZU' },
      { label: '인벤토리 영상', icon: 'brand-youtube', url: 'https://youtu.be/9ZnosTK6mdQ' }
    ]
  },
  {
    id: 'project-lup', group: 'personal', name: 'projectLUP', kind: '모바일 익스트랙션 슈터',
    period: '2025.10 – 2025.11', team: '2인 (전체 13인)', role: '플레이어·적 AI·전투·인벤토리 담당',
    description: '모바일 익스트랙션 슈터입니다. 기존 에셋 없이 핵심 시스템을 직접 설계해 구현했습니다.',
    summary: [
      'Selector·Sequence·Parallel 노드로 행동 트리를 직접 구현, 플레이어와 적 AI에 공통 적용',
      'Sequence는 실행 중인 자식 위치를 기억해 이어서 실행하고, Selector는 매 틱 우선순위를 다시 평가해 행동이 바뀌면 이전 노드를 Reset하도록 설계',
      'UI 의존을 끊기 위해 이벤트 브로커 패턴 도입, 게임 로직은 발행만 하고 UI는 구독만 하도록 분리',
      '총알·VFX를 오브젝트 풀로 재사용해 반복 생성·파괴를 줄이고, VFX는 이름을 StringToHash 키로 바꿔 종류별 풀로 관리'
    ],
    tech: ['Unity 6', 'C#', 'Android'],
    links: [
      { label: 'GitHub', icon: 'brand-github', url: 'https://github.com/ladon22/projectLUP-ES' },
      { label: '플레이 영상', icon: 'brand-youtube', url: 'https://youtu.be/Okse0KCrgcQ' }
    ]
  },
  {
    id: 'downwell', group: 'personal', name: 'DownWell 모작', kind: '상용 엔진 없이 만든 수직 낙하 액션',
    period: '2025.08', team: '1인 개발', role: '게임 루프부터 직접 구현',
    description: '물리 연산이 핵심인 수직 낙하 액션을 상용 엔진 없이 모작하며 엔진 내부 원리를 학습했습니다.',
    summary: [
      '액터마다 중력 벡터를 두고 속도를 투영 분해해, 같은 물리 계산식으로 벽이나 천장을 타는 몬스터까지 처리',
      '고속 낙하 시 얇은 지형을 뚫는 터널링을 Ray-AABB 스윕으로 방지, 정적 AABB 오버랩과 역할 분리',
      '타일을 그림 그리듯 배치하는 타일맵 에디터를 직접 제작, 저장된 섹션을 무작위 조합해 매판 다른 스테이지 생성'
    ],
    tech: ['WinAPI', 'C++', 'Windows'],
    links: [
      { label: 'GitHub', icon: 'brand-github', url: 'https://github.com/ladon22/WinAPI_Downwell' },
      { label: '플레이 영상', icon: 'brand-youtube', url: 'https://youtu.be/IoJFSHvfEvI' }
    ]
  }
];

// 교육·수상·학력·기타: 이름 한 줄 + 보조 줄(구분선으로 나뉜 항목들) + 필요하면 설명 한 줄
export const records = {
  training: [
    {
      icon: 'school', name: '인하대학교 미래인재개발원',
      line: ['2025.05 – 2026.03 (10개월)', '인공지능 실감형콘텐츠 게임프로그램 개발 과정'],
      note: 'C/C++, 게임 수학·물리, 엔진 응용프로그래밍, 실시간 그래픽 프로그래밍을 배우고 WinAPI, Unity, Unreal 프로젝트를 수행했습니다.'
    },
    {
      icon: 'award', name: '최우수상 (팀)',
      line: ['2026.03', '인하대학교 미래인재개발원 수료 프로젝트 Return Alive (게임명 AshZero)']
    }
  ],
  background: [
    { icon: 'school', name: '가톨릭대학교', line: ['2019.03 – 2025.02', '졸업', '컴퓨터정보공학 학사'] },
    { icon: 'certificate', name: '정보처리기사', line: ['2024.06', '한국산업인력공단'] },
    { icon: 'shield-check', name: '병역', line: ['2020.01 – 2021.07', '육군 병장 만기전역'] }
  ]
};
