// 이력서 내용. 포트폴리오의 프로젝트별 자료(화면·도식·코드)는 portfolio-content.mjs에 둔다.
// 문장 규칙: 불릿은 한 줄에 한 가지, 가운뎃점(·)은 나열에만 쓴다.
// 문장 안의 '. ' 뒤에서 줄이 바뀐다 (components.jsx의 proseHtml).

export const profile = {
  name: '김수혁', role: '게임 클라이언트 프로그래머',
  email: 'rlatngur624@gmail.com', phone: '010-5507-3175', tel: '+821055073175',
  github: 'https://github.com/ladon22', githubLabel: 'github.com/ladon22',
  // 소개: 첫 줄은 큰 글씨 한 문장, 나머지는 본문
  headline: ['엔진 없이 WinAPI로 만든 게임부터 Unity, Unreal까지', '네 개의 프로젝트를 완성한 신입 클라이언트 프로그래머입니다.'],
  introduction: '턴제 생존 퍼즐 게임 Crown Rush를 기획부터 구글 플레이 출시까지 혼자 완성했고,\n14인 언리얼 팀 프로젝트에서 멀티플레이 루트박스 아이템 동기화 문제를 추적해 해결했습니다. AI와 개발할 때는 구현 계획을 먼저 검토해 승인하고, 결과 보고를 받아 직접 판단합니다. 기능이 돌아가는 데서 멈추지 않고, 왜 그렇게 동작하는지 이해할 때까지 파고드는 것이 강점입니다.'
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

// 자기소개서: 이력서 맨 아래, 새 쪽에서 시작한다. 문단은 줄을 나누지 않고 그대로 흐른다.
// 주제마다 '○○하는 사람' 제목 → 한 문장 선언 → 일화 → 일하는 방식으로 맺는다.
export const coverLetter = [
  {
    title: '원리를 이해할 때까지 파고드는 사람',
    paragraphs: [
      '저는 기능이 동작하는 데서 멈추지 않고, 왜 그렇게 동작하는지 이해할 때까지 파고드는 사람입니다.',
      '게임 개발을 배우며 C++ 기초부터 다시 공부했고, 상용 엔진 없이 WinAPI만으로 DownWell을 모작했습니다. 중력과 마찰, 공기 저항을 벡터 연산으로 직접 구현하고, 빠르게 낙하하는 플레이어가 얇은 지형을 뚫지 않도록 Ray-AABB 스윕 충돌을 만들며 엔진이 대신 해 주던 일의 원리를 이해했습니다.',
      '이 태도는 문제를 만났을 때 더 분명해집니다. Crown Rush에서 동의가 필요한 지역의 흐름을 테스트 옵션으로 확인하던 중, 동의 절차를 마쳐도 리워드 광고 버튼이 나타나지 않는 문제를 발견했습니다. 로그를 추적해 보니 광고 동의 SDK가 완료 콜백을 유니티 메인 스레드가 아닌 스레드에서 호출하고 있었고, 그 안에서 바로 광고 SDK를 초기화하면서 예외가 발생하고 있었습니다. 시작 시점에 메인 스레드의 SynchronizationContext를 저장해 두고, 콜백이 오면 메인 스레드로 넘겨 실행하도록 고쳤습니다. 같은 문제가 다른 곳에도 있을 수 있다고 판단해 광고 로드 실패와 광고 닫힘 콜백도 같은 방식으로 맞췄습니다.',
      '증상만 고치지 않고, 원리를 이해해 같은 문제가 다시 생기지 않게 만드는 것이 제가 일하는 방식입니다.'
    ]
  },
  {
    title: '만든 것을 끝까지 완성해 내놓는 사람',
    paragraphs: [
      '저는 만들기 시작한 것을 플레이어의 손에 닿을 때까지 완성하는 사람입니다.',
      '고등학교 시절 게임 개발 동아리에서 3단 점프로 위로 올라가며 라운드를 클리어하는 게임을 혼자 완성해 학교 축제에 전시했습니다. 친구들이 제가 만든 게임에 몰입해 즐거워하는 모습을 보며 큰 희열을 느꼈고, 제가 만든 게임이 누군가에게 즐거움을 준다는 사실이 게임 프로그래머가 되겠다는 확신으로 이어졌습니다.',
      '그 확신은 턴제 생존 퍼즐 게임 Crown Rush로 이어졌습니다. 나만의 게임을 만들어 출시까지 직접 해 보고 싶어, 기획부터 구글 플레이 출시와 운영까지 혼자 진행했습니다. 체스 기물의 이동 규칙을 적 AI로 옮기고 온라인 랭킹과 리워드 광고를 연동했고, 출시 후에도 발견한 버그를 고쳐 업데이트하고 있습니다. 오프라인 환경에서 로그인 콜백이 오지 않아 부팅이 멈추는 문제를 발견했을 때는, 오프라인을 먼저 감지하고 대기에 시간 제한을 두어 네트워크 상태와 관계없이 게임에 들어갈 수 있게 고쳤습니다.',
      '동작하는 것과 내놓을 수 있는 것은 다르다는 것을 출시 과정에서 배웠고, 그 차이를 끝까지 메우는 것이 제가 일하는 방식입니다.'
    ]
  },
  {
    title: '동료의 시간을 아껴 주는 사람',
    paragraphs: [
      '저는 맡은 기능을 구현하는 것만큼, 함께 일하는 사람이 편하게 일할 수 있는 환경을 만드는 일을 중요하게 생각합니다.',
      '기획·아트·개발 14인이 협업한 언리얼 프로젝트에서 인벤토리와 아이템·제작·상점 시스템을 맡았습니다. 가방마다 칸 모양을 다르게 하고 싶다는 기획이 있었고, 가방 시스템을 설계하는 단계부터 기획자가 직접 설정할 수 있어야 한다고 판단했습니다. 그래서 코드 없이 에디터에서 체크박스로 가방 모양을 그릴 수 있는 커스텀 툴을 시스템과 함께 만들었습니다. 또 아이템 종류별 입력 시트 틀을 설계해, 기획자가 채운 값을 CSV로 데이터 테이블에 임포트하면 아이템·제작·상점에 바로 반영되게 했습니다. 그래서 기획자가 테스트하며 수치를 직접 고칠 수 있었습니다.',
      '일하는 방식도 팀에 맞춰 다듬었습니다. 프로젝트 초반에는 인벤토리 구조를 다듬는 데 시간을 많이 썼고, 이후로는 핵심 기능의 우선순위를 먼저 정하고 동작하는 최소 기능을 빠르게 만든 뒤 단계적으로 구조를 개선하는 방식으로 바꾸었습니다. 그 결과 제작·상점·장비 시스템은 정해진 일정 안에 구현했습니다.',
      '앞으로도 반복되는 수작업을 자동화하고, 기획자와 아티스트가 코드를 거치지 않고 콘텐츠를 수정해 결과를 확인할 수 있는 툴과 파이프라인을 만드는 프로그래머가 되겠습니다.'
    ]
  }
];
