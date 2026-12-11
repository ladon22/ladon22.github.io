// 포트폴리오 자료: 프로젝트마다 기본 정보(facts) → 화면(screens) → 구현 구조와 설계(design) → 트러블슈팅(evidence).
//
// 항목 하나의 모양:
//   id, title, points(불릿), figures(도식·캡처), gallery(화면 캡처 묶음), examples(코드)
// figures: 줄 단위 목록. 한 줄에 그림을 여러 개 두면 나란히 놓인다. width는 본문 폭에 대한 비율(%)
// examples: { label, lang('csharp' | 'cpp'), code }
// 트러블슈팅 불릿은 반드시 '문제: / 원인: / 해결: / 결과:' 네 줄 (scripts/check.mjs가 확인한다)
// 가운뎃점(·)은 나열에만 쓴다. 그림 설명(alt)과 코드 이름표(label)에서 구분은 콜론이나 괄호로 한다.

const cs = (label, code) => ({ label, lang: 'csharp', code: code.trim() });
const cpp = (label, code) => ({ label, lang: 'cpp', code: code.trim() });

export const portfolioDoc = {
  'crown-rush': {
    facts: [
      ['소개', '체스 기물의 이동 규칙을 적 AI로 가져온 모바일 턴제 생존 퍼즐 (구글 플레이 출시작)'],
      ['개발 인원', '1명 (기획, 개발, 출시, 운영 전 과정)'],
      ['플랫폼', 'Android'],
      ['엔진·언어', 'Unity 6000.3.9f1, C#'],
      ['툴', 'Visual Studio 2022, Git(GitHub Desktop)']
    ],
    screens: [
      { src: 'cr-play.jpg', alt: '게임 플레이 화면', phone: true },
      { src: 'cr-lobby.jpg', alt: '로비 화면', phone: true }
    ],
    design: [
      {
        id: 'ranking', title: 'Firebase와 Google Play Games 온라인 랭킹',
        points: [
          '별도 서버 없이 인증과 실시간 데이터 저장을 처리하기 위해 Google Play Games 로그인을 Firebase Auth와 연동하고, Realtime Database에 랭킹 구현',
          '조회 빈도가 다른 데이터를 순위 계산용 노드(`Leaderboard`)와 표시용 노드(`Users`)로 분리해, 정렬 쿼리가 프로필 없이 점수만 내려받도록 설계',
          '랭킹 화면은 `Leaderboard`를 `OrderByValue` + `LimitToLast`로 정렬 조회한 뒤, 뽑힌 uid의 이름과 사진만 `Users`에서 병렬로 요청하고 `Task.WhenAll`로 모아 한 번에 표시'
        ],
        figures: [[{ src: 'cr-ranking-flow.png', alt: '로그인부터 랭킹 저장, 조회까지의 흐름', width: 100 }]]
      },
      {
        id: 'admob', title: 'Google AdMob 리워드 광고 시스템',
        points: [
          '플레이어 사망 시 광고 시청으로 부활하는 리워드 광고 연동, 동의가 필요한 지역(EEA·영국 등)에서는 GDPR 동의 절차(UMP)를 먼저 거치도록 구성',
          '동의 상태 캐시로 초기화 앞당기기: 앱 실행마다 동의 정보를 갱신하되, 이전에 받은 동의가 유효하면 갱신 응답을 기다리지 않고 광고 SDK 초기화 시작',
          '보상은 광고가 닫힌 뒤 지급: 보상 콜백에서는 플래그만 세우고 광고가 닫히는 시점에 플래그를 확인해 부활 실행 (중간에 닫으면 부활하지 않고, 부활은 광고 화면이 완전히 사라진 뒤에 실행)',
          '광고 복귀 시 일시정지 오작동 방지: 광고가 열리면 앱이 백그라운드로 간 것으로 처리돼 일시정지 메뉴가 뜰 수 있어, 광고 전환 중 플래그 `IsAdTransitioning`과 1초 유예를 두어 광고에서 돌아올 때는 일시정지를 띄우지 않음'
        ],
        gallery: [
          { src: 'cr-ump.jpg', alt: '동의(UMP) 팝업', phone: true },
          { src: 'cr-gameover.png', alt: '게임 오버 패널: 광고 보고 부활', phone: true },
          { src: 'cr-ad.jpg', alt: '광고 재생 화면', phone: true }
        ]
      },
      {
        id: 'turn-loop', title: '코루틴 기반 상태 전이 순환을 활용한 턴제 게임 루프',
        points: [
          '매 프레임 입력과 이동을 동시에 처리하면 적이 이동하는 도중 플레이어가 다시 스와이프해 판정이 꼬일 수 있음',
          '`TurnManager`가 PlayerTurn에서 EnemyTurn으로 이어지는 순환을 코루틴으로 직렬화하고, 전환 시점마다 `GameState`를 명시적으로 바꿔 입력과 이동, 적 행동이 겹치지 않도록 구성',
          'Enemy → Player 전환은 `TurnManager`가 스스로 이어가고, Player → Enemy 전환은 `PlayerController`가 이동 애니메이션을 마친 뒤에만 시작',
          '`GameManager.ChangeState`로 상태를 바꾸면 다른 코드는 `CurrentState`를 참조해 동작 여부를 판단, 적 행동 중 게임오버가 되면 루프를 멈춰 게임오버 상태가 PlayerTurn으로 덮어써지지 않도록 처리'
        ],
        figures: [[{ src: 'cr-turn-loop.png', alt: 'PlayerTurnRoutine과 EnemyTurnRoutine의 순환', width: 52 }]],
        examples: [cs('턴 전환 코루틴 (TurnManager.cs)', String.raw`
private IEnumerator EnemyTurnRoutine()
{
    GameManager.Instance.ChangeState(GameState.EnemyTurn);
    GameManager.Instance.InputController.SetTurnInputBlocked(true);

    if (EnemyManager != null) EnemyManager.ClearAllIntents();
    yield return new WaitForSeconds(TurnDelay);

    yield return StartCoroutine(EnemyManager.ProcessEnemiesTurnRoutine());

    if (GameManager.Instance.CurrentState == GameState.GameOver) yield break;
    // ... 튜토리얼 힌트 생략
    StartPlayerTurn();
}

private IEnumerator PlayerTurnRoutine()
{
    GameManager.Instance.ChangeState(GameState.PlayerTurn);
    GameManager.Instance.InputController.SetTurnInputBlocked(false);

    if (EnemyManager != null) EnemyManager.UpdateEnemyIntents();

    yield return new WaitForSeconds(TurnDelay);
    // ... 튜토리얼 힌트 생략
}`)]
      },
      {
        id: 'input', title: '프리뷰 확정 분리와 카운터 기반 입력 잠금',
        points: [
          '드래그 방향을 8방향 그리드 이동으로 변환, 턴제 게임은 한 번의 입력이 되돌릴 수 없는 결과로 이어지므로 손을 떼기 전에 목적지를 미리 보여줄 필요가 있었음',
          '프리뷰 → 확정 2단계 입력: 드래그 중(`OnSwipeUpdate`)에는 이동 예정 타일을 하이라이트해 목적지를 보여주고, 손을 뗀 순간(`OnSwipeEnd`)에만 실제 좌표 확정',
          '카운터 기반 입력 잠금: 겹쳐 열리는 UI를 bool 하나로 막으면 하나만 닫혀도 입력이 풀리므로, `InputLockCount`를 `PushInputLock`/`PopInputLock`으로 증감시켜 몇 개가 열려 있는지로 잠금 관리',
          '잠금 예시: 패널 A 열림(count 1) → 패널 B 열림(count 2) → 패널 B 닫힘(count 1, 잠금 유지) → 패널 A 닫힘(count 0, 잠금 해제)',
          '턴 진행 중 스와이프 감지는 그대로 두고, 별도 플래그로 프리뷰와 이동만 차단'
        ],
        figures: [[{ src: 'cr-preview.png', alt: '드래그 중 도착 칸 하이라이트(왼쪽)와 손을 뗀 뒤 확정된 이동(오른쪽)', width: 42 }]],
        examples: [cs('카운터 방식 입력 잠금 (InputController.cs)', String.raw`
private int InputLockCount = 0;
private bool IsTurnInputBlocked = true;

public bool IsInputLocked => InputLockCount > 0 || IsTurnInputBlocked;
private bool IsPanelInputLocked => InputLockCount > 0;
public void PushInputLock() { InputLockCount++; }
public void PopInputLock() { InputLockCount = Mathf.Max(0, InputLockCount - 1); }
public void SetTurnInputBlocked(bool IsBlocked) { IsTurnInputBlocked = IsBlocked; }`)]
      },
      {
        id: 'spawn', title: 'Fisher-Yates 셔플 가방 분배를 활용한 적 스폰',
        points: [
          '매 스폰마다 `Random.Range`로 종류를 뽑으면 특정 기물이 몰리거나 오래 안 나올 수 있음',
          '폰 3, 룩 2, 나이트 2, 비숍 2를 가방 하나에 채워 Fisher-Yates로 섞고 하나씩 꺼내 쓰다가, 가방이 비면 다시 채우고 섞는 방식 적용 (테트리스의 Random Generator, 7-bag에서 착안)',
          '`EnemyBag`은 프리팹 배열 인덱스가 아니라 `EnemyPieceType` enum 값을 직접 저장하고, 실제 프리팹은 `Awake()`에서 미리 구축한 `Dictionary<EnemyPieceType, GameObject>`로 조회해 인스펙터에서 프리팹 배열 순서를 바꿔도 스폰 결과가 깨지지 않음',
          '배치 위치는 가장자리 후보 칸을 셔플한 뒤, 다른 적·아이템이 있는 칸과 플레이어 인접 칸, 이미 폰이 있는 열(폰일 때)을 제외한 첫 칸으로 결정',
          '놓을 칸이 없으면 가방에서 꺼내지 않고 다음 스폰으로 넘김'
        ],
        figures: [[{ src: 'cr-bag.png', alt: '가방 1개: 폰(P) 3, 룩(R) 2, 나이트(N) 2, 비숍(B) 2를 섞어 앞에서부터 소비', width: 46 }]],
        examples: [cs('가방 채우기와 셔플 (EnemyManager.cs)', String.raw`
private void RefillAndShuffleEnemyBag()
{
    EnemyBag.Clear();
    foreach (EnemyBagEntry Entry in BagComposition)
        for (int i = 0; i < Entry.Count; i++)
            EnemyBag.Add(Entry.Type);

    for(int i = 0; i < EnemyBag.Count; i++)
    {
        int RandomIndex = Random.Range(i, EnemyBag.Count);
        EnemyPieceType Temp = EnemyBag[i];
        EnemyBag[i] = EnemyBag[RandomIndex];
        EnemyBag[RandomIndex] = Temp;
    }
}`)]
      },
      {
        id: 'enemy-move', title: '템플릿 메서드와 알고리즘별 하위 클래스로 만든 적 이동',
        points: [
          '`EnemyBase`가 이동·충돌·애니메이션 등 공통 로직을 템플릿 메서드로 제공',
          '하위 클래스는 고유 알고리즘이면 `CalculateNextPosition()`을, 룩·비숍·퀸처럼 알고리즘이 같은 그룹은 중간 추상 클래스 `SlidingPieceEnemy`를 통해 `MoveVectors`만 오버라이드해 확장',
          '`EnemyBase.MoveRoutine()` 공통 흐름: `WillMoveThisTurn()`(대기 카운트가 남으면 이동 스킵) → `CalculateNextPosition()`(하위 클래스가 재정의) → `ResolveCollisionWithRetry()`(막히면 재계산, 실패 시 제자리) → `AnimateMove()`(사인 곡선으로 점프하듯 이동) → `ApplyDamage()`(도착 칸의 플레이어에게 피해)',
          '하위 클래스는 알고리즘 기준 세 묶음: 슬라이딩 탐색(Rook·Bishop·Queen은 `MoveVectors` 값만 다름), 후보 선택(Knight는 고정 8좌표 중 플레이어와 가장 가까운 칸), 특수 규칙(Pawn은 대각선 포획, 정면이 막히면 정지, 끝 칸에서 Queen으로 승급)',
          '새 기물은 `MoveVectors` 또는 `CalculateNextPosition()`만 구현'
        ],
        figures: [[{ src: 'cr-enemy-classes.png', alt: '적 기물 클래스 다이어그램', width: 58 }]]
      }
    ],
    evidence: [
      {
        id: 'gpgs-offline', kind: '트러블슈팅', title: 'GPGS 오프라인 콜백 미호출로 부팅 정지',
        points: [
          '문제: 인터넷이 연결되지 않은 환경에서 게임을 실행하면 부팅이 멈춤',
          '원인: Wi-Fi를 끄고 실행해 부트 시퀀스를 따라가 보니, 로그인 시퀀스가 `Authenticate()` 콜백이 반드시 호출된다는 전제로 대기하고 있었는데, 오프라인에서는 GPGS SDK가 성공·실패 콜백을 아예 호출하지 않아 대기 조건이 풀리지 않았음',
          '해결: `Application.internetReachability`로 오프라인 여부를 먼저 감지해 오프라인이면 인증 시도 없이 로컬 데이터로 즉시 진행, 온라인이어도 응답이 없을 수 있어 로그인 대기 루프에 10초 타임아웃을 추가하고 초과하면 로컬 데이터로 부트 진행',
          '결과: Wi-Fi를 끈 상태로 실행해도 게임에 진입하는 것을 확인, 이후 네트워크가 필요한 기능은 오프라인 여부를 먼저 확인하는 원칙을 랭킹 조회 버튼에도 적용'
        ],
        examples: [
          cs('오프라인 선감지와 10초 타임아웃 (FireBaseManager.cs)', String.raw`
public IEnumerator GoogleLoginRoutine()
{
    if (Application.internetReachability == NetworkReachability.NotReachable)
    {
        IsLoginSequenceFinished = true;
        yield break;
    }
    IsLoginSequenceFinished = false;
    Auth = FirebaseAuth.DefaultInstance;
    PlayGamesPlatform.Instance.Authenticate(ProcessAuthentication);

    float elapsed = 0f;
    while (!IsLoginSequenceFinished)
    {
        elapsed += Time.unscaledDeltaTime;
        if (elapsed >= 10f)
            IsLoginSequenceFinished = true;
        yield return null;
    }
}`),
          cs('랭킹 조회 전 오프라인 확인 (RankingUIController.cs)', String.raw`
if (!IsNetworkAvailable())
{
    ShowOfflineWarning();
    return;
}`)
        ],
        figures: [[{ src: 'cr-offline.jpg', alt: '오프라인일 때 랭킹 화면의 안내', width: 20 }]]
      },
      {
        id: 'ump-thread', kind: '트러블슈팅', title: 'UMP 콜백의 비 메인 스레드 호출',
        points: [
          '문제: 동의가 필요한 지역의 흐름을 확인하려고 개발 빌드에서 EEA 지역을 강제하는 테스트 옵션(`DebugForceEEA`)으로 실행했더니, 동의 절차를 마쳐도 리워드 광고 버튼이 나타나지 않음',
          '원인: 개발 빌드 로그를 추적하니 `OnConsentFormDismissed`가 메인 스레드가 아닌 스레드에서 호출됐고, 그 안에서 바로 `MobileAds.Initialize()`를 부르면 `Application.isPlaying` 접근에서 예외가 발생했음',
          '해결: `Awake()`에서 `SynchronizationContext.Current`를 미리 저장해 두고, 호출 스레드가 보장되지 않는 콜백에서는 `MainThreadContext.Post()`로 메인 스레드에 넘긴 뒤 AdMob API 호출',
          '결과: 같은 테스트 옵션으로 실행해 리워드 버튼이 나타나는 것을 확인, 광고 로드 실패·닫힘 콜백도 같은 방식으로 맞춤'
        ],
        figures: [[{ src: 'cr-ump-exception.png', alt: '개발 빌드 로그에 남은 예외', width: 72 }]],
        examples: [
          cs('수정 전: 콜백에서 바로 호출 (AdManager.cs)', String.raw`
private void OnConsentFormDismissed(FormError formError)
{
    if (ConsentInformation.CanRequestAds())
        InitializeAds();
}`),
          cs('수정 후: 메인 스레드로 되돌린 뒤 실행 (AdManager.cs)', String.raw`
private SynchronizationContext MainThreadContext;

// Awake()
MainThreadContext = SynchronizationContext.Current;

private void OnConsentFormDismissed(FormError formError)
{
    MainThreadContext.Post(_ =>
    {
        if (ConsentInformation.CanRequestAds())
            InitializeAds();
    }, null);
}`)
        ]
      }
    ]
  },

  ashzero: {
    facts: [
      ['소개', '기획·아트와 협업한 멀티플레이 익스트랙션 슈터 (수료 프로젝트 최우수상)'],
      ['개발 인원', '14명 (개발 3, 기획 5, 아트 6)'],
      ['담당', '인벤토리, 아이템, 제작, 상점, 장비, 전리품/드랍 시스템'],
      ['플랫폼', 'Windows'],
      ['엔진·언어', 'Unreal 5.5.4, C++'],
      ['툴', 'Visual Studio 2022, SVN(TortoiseSVN)']
    ],
    screens: [
      { src: 'az-play.jpg', alt: '플레이 화면' },
      { src: 'az-inventory.jpg', alt: '인벤토리 화면' }
    ],
    design: [
      {
        id: 'grid', title: '2D 좌표 변환 기반 그리드 인벤토리',
        points: [
          '언리얼 리플렉션은 중첩 컨테이너(`TArray<TArray<>>`)를 UPROPERTY로 지원하지 않아 복제 대상으로 쓸 수 없음',
          '1D 배열 하나로 그리드를 표현하고 좌표 변환 공식(X = Index % Columns, Y = Index / Columns)으로 2D 위치를 계산해, 그리드에 놓인 아이템 전체를 배열 하나로 복제',
          '아이템이 차지하는 모든 칸에 같은 아이템 포인터를 기록해 점유를 판단하고, `GridFlags`로 사용 불가 칸을 표시해 네모가 아닌 가방 모양도 같은 구조로 처리',
          '`UAZInventoryComponent`를 기반으로 플레이어 인벤토리, 가방, 보관함, 루트박스 4종이 상속'
        ],
        figures: [[
          { src: 'az-grid.jpg', alt: '그리드 인벤토리 화면', width: 20 },
          { src: 'az-grid-index.png', alt: '물리적 메모리(1D 배열)와 논리적 공간(2D 그리드, Columns = 3)', width: 56 }
        ]],
        examples: [cpp('인덱스와 좌표 변환 (UAZInventoryComponent)', String.raw`
FIntPoint UAZInventoryComponent::IndexToTile(int32 Index)
{
    return FIntPoint(Index % InventoryStruct.Columns, Index / InventoryStruct.Columns);
}
int32 UAZInventoryComponent::TileToIndex(FIntPoint Tile)
{
    int32 Index = Tile.X + Tile.Y * InventoryStruct.Columns;
    return Index;
}`)]
      },
      {
        id: 'auto-rotate', title: '공간 탐색과 자동 회전 배치',
        points: [
          '아이템을 추가할 때 모든 칸을 좌상단 후보로 순회해 배치 가능 여부를 검사하고, 실패하면 아이템을 90도 회전해 같은 위치에서 다시 검사',
          '사용자가 수동으로 회전하지 않아도 배치 가능한 위치에 자동으로 들어감',
          '후보 위치마다 아이템의 가로(N) × 세로(M) 칸을 검사 (후보 하나당 O(N×M))',
          '`IsValidTile`은 범위와 `GridFlags`(사용 가능 칸)를, `IsValidIndex`는 칸이 비어 있거나 드래그 중인 아이템의 원래 자리인지를 확인'
        ],
        examples: [
          cpp('빈 자리 탐색과 자동 회전 (UAZInventoryComponent::TryAddItem)', String.raw`
bool UAZInventoryComponent::TryAddItem(UAZItemBase* ItemToAdd)
{
    if (ItemToAdd)
    {
        for (int32 i = 0; i < Items.Num(); i++)
        {
            if (IsRoomAvailable(ItemToAdd, i))
            {
                AddItemAt(ItemToAdd, i);
                return true;
            }
            ItemToAdd->RotateItem();
            if (IsRoomAvailable(ItemToAdd, i))
            {
                AddItemAt(ItemToAdd, i);
                return true;
            }
            ItemToAdd->RotateItem();
        }
        return false;
    }
    return false;
}`),
          cpp('배치 가능 여부 검사 (UAZInventoryComponent::IsRoomAvailable)', String.raw`
bool UAZInventoryComponent::IsRoomAvailable(UAZItemBase* ItemToAdd, int32 TopLeftIndex)
{
    FIntPoint Dimensions = ItemToAdd->GetDimensions();
    FIntPoint Tile = IndexToTile(TopLeftIndex);
    for (int32 i = Tile.X; i <= Tile.X + Dimensions.X - 1; i++)
    {
        for (int32 j = Tile.Y; j <= Tile.Y + Dimensions.Y - 1; j++)
        {
            if (IsValidTile(FIntPoint(i,j)))
            {
                int32 Index = TileToIndex(FIntPoint(i, j));
                if (!IsValidIndex(Index)) return false;
            }
            else return false;
        }
    }
    return true;
}`)
        ]
      },
      {
        id: 'datatable', title: '기획자와 함께 관리하는 데이터 테이블 파이프라인',
        points: [
          'GameInstance Subsystem으로 데이터 관리자를 만들어 게임 전역에서 하나의 관리자로 테이블에 접근하고, 레벨이 바뀌어도 테이블을 다시 불러오지 않도록 구성',
          '처음 작성된 구글 시트는 8종의 아이템이 한 시트에 병합 셀과 여러 줄의 헤더로 이어져 있어 DataTable로 바로 가져올 수 없었음',
          '필요한 데이터를 정리해 아이템 종류별 시트로 틀을 새로 만들고, 기획자분들이 값을 채우도록 구성',
          '이후에는 시트를 CSV로 내려받아 다시 가져오기만 하면 돼, 기획자분들이 테스트하며 수치를 직접 고칠 수 있었음'
        ],
        figures: [[{ src: 'az-datatable-pipeline.png', alt: '처음 받은 시트, 새로 만든 틀, 에디터에 임포트된 DataTable과 반영 경로', width: 100 }]]
      },
      {
        id: 'tmap', title: '초기화 시점 TMap 캐싱과 조회 함수',
        points: [
          '`FindRow()`는 FName을 키로 받지만 게임 로직은 int32 ID로 아이템을 식별하므로, 초기화 시점에 아이템 테이블 8종을 `TMap`으로 캐싱해 int32 ID로 직접 조회',
          '같은 ID나 태그가 이미 있으면 건너뛰어 테이블 간 중복 등록 방지',
          'Template 조회 함수로 호출 측에서 타입 캐스팅 없이 파생 행 데이터를 사용',
          '`static_cast`는 실행 중 타입을 확인하지 않으므로, 소모품 2xx, 장비 5xx처럼 종류별로 ID 대역을 나눈 데이터 규칙에 맡김',
          '공통 데이터만 필요할 때는 기본 함수를 써 호출 측이 파생 행 타입을 알 필요가 없음'
        ],
        examples: [
          cpp('캐싱 (UAZDataManagerSubsystem::LoadDataTableToMap)', String.raw`
void UAZDataManagerSubsystem::LoadDataTableToMap(UDataTable* InDataTable)
{
    if (!InDataTable) return;
    for (const auto& RowPair : InDataTable->GetRowMap())
    {
        FAZBaseItemDataTable* ItemPointer = reinterpret_cast<FAZBaseItemDataTable*>(RowPair.Value);
        if (ItemPointer)
        {
            int32 ItemID = ItemPointer->ID;
            FGameplayTag Tag = ItemPointer->GamePlayTag;
            if (DataMap.Contains(ItemID) || ItemTagIDMap.Contains(Tag)) continue;
            DataMap.Add(ItemID, ItemPointer);
            ItemTagIDMap.Add(Tag, ItemID);
        }
    }
}`),
          cpp('조회 (UAZDataManagerSubsystem::GetItemDataByID)', String.raw`
template<typename T>
const T* GetItemDataByID(int32 TargetID) const
{
    const FAZBaseItemDataTable* BaseData = GetItemDataByID(TargetID);
    return static_cast<const T*>(BaseData);
}

const FAZBaseItemDataTable* UAZDataManagerSubsystem::GetItemDataByID(int32 TargetID) const
{
    return DataMap.FindRef(TargetID);
}`)
        ]
      },
      {
        id: 'data-driven', title: 'Data-Driven 제작·상점 시스템',
        points: [
          '제작: 레시피 테이블을 순회해 제작 목록 위젯을 런타임에 만들고, 제작 시간도 테이블 값으로 `FTimerManager` 타이머를 걸어 매 프레임 남은 시간을 확인하지 않음 (제작하는 동안 플레이어는 다른 행동 가능)',
          '상점: 상점 테이블을 순회해 구매 가격이 0보다 큰 아이템만 슬롯 생성, 판매만 가능한 아이템은 가격을 0으로 두면 목록에서 빠짐',
          '기획자가 테이블에 행만 추가하면 코드 수정 없이 인게임에 반영'
        ],
        examples: [
          cpp('제작 시작 (UAZCraftingComponent::TryStartCrafting)', String.raw`
bool UAZCraftingComponent::TryStartCrafting(int32 JobID)
{
    ...
    if (LinkedStashComponent->HasIngredients(CraftingRecipe))
    {
        ...
        FTimerHandle NewHandle; FTimerDelegate TimerDel;
        TimerDel.BindUObject(this, &UAZCraftingComponent::FinishCrafting, JobID);
        GetWorld()->GetTimerManager().SetTimer(
            NewHandle, TimerDel, CraftingRecipe->Craft_Time_sec, false);
        ActiveCraftingTimers.Add(JobID, NewHandle);
        LinkedStashComponent->RemoveItemQuantity(CraftingRecipe);
        ...
        return true;
    }
    return false;
}`),
          cpp('상점 목록 구성 (UAZStoreWidget::UpdateStoreList)', String.raw`
void UAZStoreWidget::UpdateStoreList()
{
    ...
    for (const auto Row : AllRows)
    {
        if (Row.Value == nullptr) continue;
        if (Row.Value->PurchasePrice <= 0) continue;
        UAZStoreItemSlotWidget* NewSlot =
            CreateWidget<UAZStoreItemSlotWidget>(this, ItemSlotWidgetClass);
        ...
        StoreListScroll->AddChild(NewSlot);
    }
}`)
        ],
        gallery: [
          { src: 'az-crafting.jpg', alt: '제작 화면' },
          { src: 'az-store.jpg', alt: '상점 화면' }
        ]
      },
      {
        id: 'bag-tool', title: '기획자용 인벤토리 규격 설정 툴',
        points: [
          '하드코딩 없이 기획자가 에디터에서 인벤토리의 모양과 크기를 설정할 수 있도록, 가방 규격 구조체(`FBagDefinition`)를 디테일 패널에서 체크박스 그리드로 그리는 커스텀 툴을 `IPropertyTypeCustomization`으로 구현',
          'Rows × Columns만큼 체크박스를 만들고 체크 상태를 `GridFlags` 배열과 연결',
          '체크 값은 `SetValue` 대신 구조체에 직접 기록하므로, 그 전후로 `NotifyPreChange` / `NotifyPostChange`를 직접 호출해 프로퍼티 변경을 소유 객체에 알림'
        ],
        figures: [[
          { src: 'az-bag-panel.jpg', alt: '데이터 에셋의 디테일 패널: 체크박스로 가방 모양 정의', width: 36 },
          { src: 'az-bag-applied.jpg', alt: '실제로 적용된 인벤토리', width: 26 }
        ]],
        examples: [cpp('체크박스 그리드 그리기 (AZBagShapeDetails::CustomizeChildren)', String.raw`
for (int32 Row = 0; Row < BagDef->Rows; ++Row)
{
    for (int32 Col = 0; Col < BagDef->Columns; ++Col)
    {
        int32 Index = Row * BagDef->Columns + Col;
        if (!BagDef->GridFlags.IsValidIndex(Index)) continue;
        GridPanel->AddSlot(Col, Row)
        [
            SNew(SCheckBox)
            .IsChecked_Lambda([BagDef, Index]() -> ECheckBoxState
            {
                if (BagDef && BagDef->GridFlags.IsValidIndex(Index))
                    return BagDef->GridFlags[Index] ? ECheckBoxState::Checked : ECheckBoxState::Unchecked;
                return ECheckBoxState::Undetermined;
            })
            .OnCheckStateChanged_Lambda([BagDef, Index, PropertyHandle](ECheckBoxState NewState)
            {
                if (BagDef && BagDef->GridFlags.IsValidIndex(Index))
                {
                    PropertyHandle->NotifyPreChange();
                    BagDef->GridFlags[Index] = (NewState == ECheckBoxState::Checked);
                    PropertyHandle->NotifyPostChange(EPropertyChangeType::ValueSet);
                }
            })
        ];
    }
}`)]
      },
      {
        id: 'bag-shapes', title: '같은 ID, 다른 모양의 가방',
        points: [
          '동일한 ID의 가방이라도 서로 다른 형태를 가질 수 있도록, 루트박스에서 가방이 생성될 때 데이터 에셋에 같은 ID로 등록된 인벤토리 규격 중 하나를 무작위로 할당',
          '선택된 규격이 가방과 함께 복제되어 모든 플레이어에게 같은 모양으로 표시'
        ],
        figures: [[{ src: 'az-bag-shapes.png', alt: '같은 ID(604, 605)에 등록된 서로 다른 규격과 적용된 가방 모양', width: 100 }]]
      }
    ],
    evidence: [
      {
        id: 'lootbox-replication', kind: '트러블슈팅', title: '루트박스 아이템이 서버·클라이언트에서 따로 생성',
        points: [
          '문제: 같은 루트박스인데 서버와 클라이언트에서 서로 다른 아이템이 생성됨',
          '원인: 호스트가 먼저 열면 아이템은 생기지만 클라이언트와 서로 다른 아이템이 보여 생성과 복제 과정을 확인해 보니, 생성 코드가 서버와 클라이언트 양쪽에서 실행돼 각자 무작위로 아이템을 만들고 있었고, UObject인 아이템은 자체 네트워크 채널이 없어 아이템을 가진 액터의 `UActorChannel`에 함께 기록해야 복제되는데 그 코드가 없어 서버 아이템이 클라이언트로 전달되지 않았음',
          '해결: 아이템 생성은 서버에서만 실행되도록 `HasAuthority()`로 막고, 루트박스 액터의 `ReplicateSubobjects()`에서 아이템과 가방 속 아이템까지 채널에 함께 기록, 플레이어의 인벤토리·장비·창고는 `PlayerController`에서 같은 방식으로 기록',
          '결과: 호스트가 먼저 열면 클라이언트에도 같은 아이템이 보이는 것을 확인, 클라이언트가 먼저 여는 경우의 문제는 남아 다음 사례에서 해결'
        ],
        examples: [
          cpp('루트박스의 아이템과 가방 속 아이템 기록 (AAZChest::ReplicateSubobjects)', String.raw`
bool AAZChest::ReplicateSubobjects(UActorChannel* Channel, FOutBunch* Bunch, FReplicationFlags* RepFlags)
{
    bool bWroteSomething = Super::ReplicateSubobjects(Channel, Bunch, RepFlags);
    if (LootBoxComponent != nullptr)
        bWroteSomething |= LootBoxComponent->ReplicateSubobjectsFromItems(Channel, Bunch, RepFlags);
    for (UAZItemBase* Item : LootBoxComponent->Items)
    {
        ...
        UAZBagItem* BagItem = Cast<UAZBagItem>(Item);
        ...
        bWroteSomething |= Channel->ReplicateSubobject(BagItem->InventoryComponent, *Bunch, *RepFlags);
        bWroteSomething |= BagItem->InventoryComponent->ReplicateSubobjectsFromItems(Channel, Bunch, RepFlags);
    }
    return bWroteSomething;
}`),
          cpp('아이템을 채널에 기록 (UAZInventoryComponent::ReplicateSubobjectsFromItems)', String.raw`
bool UAZInventoryComponent::ReplicateSubobjectsFromItems(UActorChannel* Channel, FOutBunch* Bunch, FReplicationFlags* RepFlags)
{
    bool bWroteSomething = false;
    for (UAZItemBase* Item : Items)
    {
        if (Item && Item->IsSupportedForNetworking())
            bWroteSomething |= Channel->ReplicateSubobject(Item, *Bunch, *RepFlags);
    }
    return bWroteSomething;
}`)
        ]
      },
      {
        id: 'server-rpc', kind: '트러블슈팅', title: '소유권 없는 루트박스와 위젯의 Server RPC 누락',
        points: [
          '문제: 아이템 생성을 서버로 옮기자 클라이언트가 먼저 열면 아이템이 생성되지 않았고, 아이템이 복제되기 시작하면서 위젯에서 옮기거나 회전한 아이템이 다른 플레이어 화면과 어긋나는 것도 드러남',
          '원인: 호스트가 먼저 열면 생성되는데 클라이언트가 먼저 열 때만 생성되지 않아 클라이언트에서 서버로 가는 요청을 추적, Server RPC는 클라이언트가 소유한 액터에서 호출해야 서버에 도착하는데 루트박스는 주인이 없는 액터였고 위젯은 각자 화면에 있는 UI라 서버로 RPC를 보낼 수 없었음',
          '해결: 각 클라이언트가 소유한 `PlayerController`의 Server RPC로 요청을 모음, 열기는 `RequestOpenLootBox_Server`, 이동·회전은 `MoveItem_Server`로 처리하고 서버가 접근 가능한 인벤토리인지 확인한 뒤 `OnRep_Items()`를 직접 호출해 호스트 화면도 갱신',
          '결과: 호스트와 클라이언트가 각각 먼저 열고 이동·회전해 두 화면이 같은 것을 확인'
        ],
        figures: [[{ src: 'az-rpc-sequence.png', alt: 'MoveItem_Server 요청부터 두 화면이 갱신되기까지의 순서', width: 54 }]],
        gallery: [
          { src: 'az-client2.jpg', alt: 'Client2 화면' },
          { src: 'az-client1.jpg', alt: 'Client1 (Server) 화면' }
        ]
      }
    ]
  },

  'project-lup': {
    facts: [
      ['소개', '기존 에셋 없이 핵심 시스템을 직접 설계한 모바일 익스트랙션 슈터'],
      ['개발 인원', '2명 (전체 13명: 게임 5개 팀 + 공용 프레임워크 팀)'],
      ['담당', '플레이어, 적 AI, 무기와 전투, 인벤토리, 상호작용, UI 연출'],
      ['플랫폼', 'Android'],
      ['엔진·언어', 'Unity 6000.0.62f1, C#'],
      ['툴', 'Visual Studio 2022, Git(Fork)']
    ],
    screens: [
      { src: 'lup-play.jpg', alt: '전투 화면' },
      { src: 'lup-inventory.jpg', alt: '인벤토리 화면' }
    ],
    design: [
      {
        id: 'behavior-tree', title: '자체 구현 행동 트리 기반 행동 제어',
        points: [
          '복잡해지는 적 AI의 상태 전이를 유연하게 관리하기 위해 행동 트리를 직접 설계해 적용, 추적·공격·순찰 패턴을 구현하고 플레이어에도 적용',
          '모든 노드는 `Evaluate()`와 `Reset()`만 가진 `BTNode`를 상속하고 데이터는 블랙보드(`BaseBlackboard` → Player, Enemy)에 모아, 사망·피격 조건처럼 공통 데이터만 보는 노드는 플레이어와 적이 같은 클래스를 그대로 사용',
          'Selector: 매 틱 첫 자식부터 다시 평가해 우선순위가 높은 행동으로 바로 바뀌고, 이때 실행 중이던 자식은 `Reset()`으로 초기화',
          'Sequence: Running을 반환한 자식의 위치(`currentIndex`)를 기억해 다음 틱에 그 자식부터 이어서 실행 (처음에는 매 틱 첫 자식부터 다시 실행해 Wait 노드가 대기를 이어가지 못했고, 실행 흐름을 따라가 원인을 찾아 이 구조로 변경)',
          'Parallel: 자식의 성공·실패와 무관하게 모든 자식을 매 프레임 실행 (이동·조준·공격이 독립적으로 동시에 처리되어야 하는 전투의 특성 반영)'
        ],
        examples: [
          cs('Selector.cs', String.raw`
public override NodeState Evaluate()
{
    for (int i = 0; i < children.Count; i++)
    {
        switch (children[i].Evaluate())
        {
            case NodeState.Failure: continue;
            case NodeState.Running:
                if (lastRunningIndex != -1 && lastRunningIndex != i)
                    children[lastRunningIndex].Reset();
                lastRunningIndex = i;
                return NodeState.Running;
            case NodeState.Success:
                if(lastRunningIndex != -1 && lastRunningIndex != i)
                    children[lastRunningIndex].Reset();
                lastRunningIndex = -1;
                return NodeState.Success;
        }
    }
    if (lastRunningIndex != -1)
    {
        children[lastRunningIndex].Reset();
        lastRunningIndex = -1;
    }
    return NodeState.Failure;
}`),
          cs('Sequence.cs', String.raw`
public override NodeState Evaluate()
{
    for (int i = currentIndex; i < children.Count; i++)
    {
        switch (children[i].Evaluate())
        {
            case NodeState.Running:
                currentIndex = i;
                return NodeState.Running;
            case NodeState.Failure:
                currentIndex = 0;
                return NodeState.Failure;
            case NodeState.Success:
                continue;
        }
    }

    currentIndex = 0;
    return NodeState.Success;
}`),
          cs('Parallel.cs', String.raw`
public override NodeState Evaluate()
{
    bool anyRunning = false;
    for (int i = 0; i < children.Count; i++)
    {
        NodeState state = children[i].Evaluate();

        if (state == NodeState.Running)
        {
            anyRunning = true;
        }
    }

    return anyRunning ? NodeState.Running : NodeState.Success;
}`)
        ]
      },
      {
        id: 'player-bt', title: '플레이어 행동 트리',
        points: [
          '사망 → 피격 → 상호작용 순으로 우선 처리하고, 평시에는 Parallel로 조준, 공격(재장전 우선), 이동을 동시 처리',
          '피격되면 진행 중이던 상호작용도 취소'
        ],
        figures: [[{ src: 'lup-player-bt.png', alt: '플레이어 행동 트리', width: 100 }]],
        examples: [cs('트리 구성 (PlayerBehaviorTree.cs)', String.raw`
rootNode = new Selector(new List<BTNode>
{
    handleDeathSequence,
    handleHitSequence,
    InteractionSequence ,
    combatParallel,
});

Parallel combatParallel = new Parallel(new List<BTNode> {
    updateAimDirectionAction,
    handleActionsSelector,
    moveAction
});`)]
      },
      {
        id: 'enemy-bt', title: '적 행동 트리',
        points: [
          '사망과 피격을 최우선으로 처리하고, 초기 위치에서 너무 멀어지면 귀환 → 공격 범위 안이면 공격 → 감지 범위 안이면 추격 → 그 외에는 순찰 순서로 우선순위 처리',
          'Melee·Ranged 적은 이 흐름을 `EnemyBehaviorTreeBase`로 공유하고, 공격 시퀀스(`BuildAttackSequence`)만 하위 클래스가 재정의 (그림의 점선 노드)'
        ],
        figures: [
          [{ src: 'lup-enemy-bt.png', alt: '적 행동 트리 (점선: 하위 클래스가 정의하는 공격 시퀀스)', width: 100 }],
          [{ src: 'lup-enemy-classes.png', alt: '행동 트리 추상 클래스 다이어그램', width: 46 }]
        ],
        examples: [cs('트리 구성 (EnemyBehaviorTreeBase.cs)', String.raw`
rootNode = new Selector(new List<BTNode>
{
    handleDeathSequence, handleHitSequence, outOfRangeReturnSequence,
    handleAttackSequence,handleMoveSequence, patrolSequence,
});`)]
      },
      {
        id: 'interaction', title: 'Interface 기반 확장 가능한 상호작용',
        points: [
          '상자·문·아이템 등 상호작용 오브젝트가 늘어날수록 타입별 분기가 복잡해져, 인터페이스를 정의해 다형성으로 처리',
          '팀원이 만든 문(Door)과 탈출 지점(ExtractionPoint)도 같은 인터페이스를 구현해, `InteractionDetector`가 타입 분기 없이 함께 감지',
          '`TryGetComponent<IInteractable>()`로 구체 타입과 무관하게 상호작용 가능 여부 판별'
        ],
        figures: [[
          { src: 'lup-interaction-classes.png', alt: '상호작용 클래스 다이어그램', width: 30 },
          { src: 'lup-chest.jpg', alt: '홀드 게이지가 차면 Interact()가 실행되는 상자', width: 24 }
        ]],
        examples: [
          cs('모든 상호작용 객체가 지켜야 할 행동 규약 (IInteractable.cs)', String.raw`
public interface IInteractable
{
    bool TryStartInteraction(float deltaTime);
    bool CanInteract();
    void Interact();
    void ResetInteraction();

    Transform transform { get; }
    bool InterruptsOnMove { get; }
}`),
          cs('타입 분기 없는 감지 (InteractionDetector.cs)', String.raw`
private void OnTriggerEnter(Collider other)
{
    if(other.TryGetComponent(out IInteractable interactable))
        nearbyInteractables.Add(interactable);
}`)
        ]
      },
      {
        id: 'event-broker', title: '이벤트 브로커 기반 UI 의존성 분리',
        points: [
          '초기에는 `IInteractable`에 UI 관련 메서드가 포함되어 Chest, Door 등 모든 구현 클래스가 UI를 직접 참조했고, 새 클래스를 추가할 때마다 UI 로직을 반복 구현해야 했음',
          '중앙 이벤트 브로커 패턴을 도입해 게임 로직은 이벤트만 발행하고 UI는 필요한 이벤트만 구독하도록 의존성 분리',
          '발행자는 구독자의 존재를 모른 채 이벤트만 발행하므로, UI를 추가하거나 바꿔도 Chest·Gun 같은 발행 코드는 수정하지 않음'
        ],
        figures: [[{ src: 'lup-event-broker.png', alt: '발행자(Gun, Chest, InteractionDetector)와 구독자(UI) 사이의 EventBroker', width: 92 }]],
        examples: [
          cs('발행 (Chest.cs)', String.raw`
public bool TryStartInteraction(float deltaTime)
{
    if(!isInteracting) //...

    currentTime -= deltaTime;
    eventBroker.UpdateInteractionTimer(
        interactionDuration - currentTime,
        interactionDuration);

    if (currentTime < 0.0f)
    {
        Interact();
        return true;
    }
    return false;
}`),
          cs('구독 (InteractionUIController.cs)', String.raw`
void Start()
{
    if (eventBroker != null)
    {
        eventBroker.OnInteractionPromptStateChanged += HandlePromptState;
        eventBroker.OnInteractionTimerUpdated += HandleTimerUpdate;
    }
}
private void OnDestroy()
{
    if (eventBroker != null)
    {
        eventBroker.OnInteractionPromptStateChanged -= HandlePromptState;
        eventBroker.OnInteractionTimerUpdated -= HandleTimerUpdate;
    }
}`)
        ]
      },
      {
        id: 'bullet-pool', title: '오브젝트 풀링 기반 총알 관리',
        points: [
          '총알은 발사와 피격 때마다 생기고 사라져 오브젝트 풀로 재사용',
          '무기를 초기화할 때 총알을 `initialSize`만큼 미리 만들어 두고, 쏠 때 꺼내 켜고 다 쓰면 꺼서 다시 넣음',
          '풀이 비었을 때만 새로 만들기 때문에 플레이 중에는 총알을 파괴하지 않음',
          '풀은 무기마다 하나씩 두어 그 무기의 총알만 관리',
          '총알은 충돌하거나 최대 사거리에 도달하면 꼬리 잔상이 사라질 때까지 기다린 뒤 총알 스스로 풀에 `Return()` 요청'
        ],
        figures: [[{ src: 'lup-bullet-pool.png', alt: '활성 오브젝트와 비활성 오브젝트(Queue) 사이의 Get, Return', width: 44 }]],
        examples: [
          cs('BulletObjectPool.cs', String.raw`
[SerializeField]private int initialSize = 20;
Queue<GameObject> pool = new Queue<GameObject>();

public GameObject Get()
{
    if (pool.Count == 0)
        CreateNewBullet();

    GameObject bullet = pool.Dequeue();
    bullet.SetActive(true);
    return bullet;
}

public void Return(GameObject bullet)
{
    bullet.SetActive(false);
    pool.Enqueue(bullet);
}

public void Init(GameObject bulletPrefab)
{
    this.bulletPrefab = bulletPrefab;
    for (int i = 0; i < initialSize; i++)
        CreateNewBullet();
}`),
          cs('꼬리 잔상이 사라진 뒤 스스로 반환 (Bullet.cs, DeactivateRoutine 일부)', String.raw`
bulletCollider.enabled = false; // 충돌 끄기
// ... 총알 몸체 VFX 끄기, 꼬리(trail) 중지 (생략)
yield return new WaitForSeconds(trailFadeTime);

ownerPool.Return(gameObject);`)
        ]
      },
      {
        id: 'vfx-pool', title: 'StringToHash 키 기반 다중 VFX 풀',
        points: [
          '초기 VFX 풀은 이펙트 프리팹(GameObject)을 Dictionary 키로 사용해, VFX를 쓰려면 해당 클래스가 프리팹을 직접 참조해야 했음',
          'string, int, enum 방식을 검토한 뒤, 호출은 이펙트 이름으로 하고 풀 내부 키는 `Animator.StringToHash`로 변환한 int를 쓰는 방식으로 개선',
          'VFX 종류별로 독립적인 Queue를 유지해 서로 다른 이펙트가 섞이지 않도록 구성',
          '프리팹 할당 없이 이름만으로 호출하고, 이펙트 추가 시 이름만 저장하면 즉시 사용 가능하며, 같은 이펙트를 중복 참조 없이 공유',
          '반환 타이밍은 duration → 파티클 완료 → fallback 순서로 제어, `IsAlive()`로 파티클 종료를 감지해 지속시간이 바뀌어도 코드 수정 없이 자동 대응하고 재생이 끝나면 스스로 풀로 복귀'
        ],
        examples: [
          cs('수정 전: GameObject를 키로 사용', String.raw`
[SerializeField] private GameObject hitEffectPrefab;
...
vfxObjectPool.SpawnVFX(hitEffectPrefab, transform.position);`),
          cs('수정 후: StringToHash를 키로 사용', String.raw`
[SerializeField] private string hitEffectName = "HitEffect";
...
vfxObjectPool.SpawnVFX(hitEffectName, transform.position);`),
          cs('이름으로 꺼내기 (VFXObjectPool.cs, SpawnVFX)', String.raw`
public GameObject SpawnVFX(string effectName, Vector3 position, bool bLoop = false, float duration = 0f)
{
    if (string.IsNullOrEmpty(effectName)) return null;
    int hashKey = Animator.StringToHash(effectName);
    if (!poolDict.ContainsKey(hashKey)) return null;

    GameObject vfx = poolDict[hashKey].Count > 0 ?
        poolDict[hashKey].Dequeue() : Instantiate(prefabDict[hashKey], transform);
    vfx.transform.position = position;
    vfx.SetActive(true);
    // ... 파티클 loop 설정, 재생 (생략)
    if (!bLoop) StartCoroutine(ReturnRoutine(hashKey, vfx, mainPS, duration));
    return vfx;
}`),
          cs('반환 타이밍 (VFXObjectPool.cs, ReturnRoutine)', String.raw`
if (duration > 0f) yield return new WaitForSeconds(duration);
else if (ps != null)
    while (ps.IsAlive(true)) yield return null;
else yield return new WaitForSeconds(1.0f);

vfx.SetActive(false);
if (poolDict.ContainsKey(hashKey))
    poolDict[hashKey].Enqueue(vfx);`)
        ]
      }
    ],
    evidence: []
  },

  downwell: {
    facts: [
      ['소개', '상용 엔진 없이 게임 루프부터 직접 구현한 수직 낙하 액션'],
      ['개발 인원', '1명'],
      ['플랫폼', 'Windows'],
      ['엔진·언어', 'WinAPI, C++'],
      ['툴', 'Visual Studio 2022, Git(GitHub Desktop)']
    ],
    screens: [
      { src: 'dw-title.jpg', alt: '타이틀 화면' },
      { src: 'dw-stage.jpg', alt: '플레이 화면' }
    ],
    design: [
      {
        id: 'physics', title: '벡터 계산 기반 물리 시스템',
        points: [
          '중력·마찰력·공기저항이 적용된 물리를 벡터 연산으로 구현',
          '좌표축 대신 액터마다 갖는 중력 벡터를 기준으로 속도를 분해 (모든 액터의 아래가 항상 화면 아래는 아니기 때문: 벽이나 천장을 타는 몬스터는 붙은 면을 향해 중력이 작용해야 하고, 떠다니는 몬스터는 중력이 없어야 함)',
          '액터별 중력 벡터 하나만 바꾸면 같은 물리 계산식으로 벽이나 천장을 타는 경우까지 처리',
          '플레이어의 속도를 중력 방향 벡터에 투영해 수직 성분과 수평 성분으로 분리하고, 수직 성분에는 가속도와 종단 속도를, 수평 성분에는 공기저항과 마찰력을 적용'
        ],
        examples: [cpp('속도의 축 분해 (PlayerController.cpp, applyPhysics)', String.raw`
void PlayerController::applyPhysics(float deltaTime)
{
    // ...
    Vector norGravity = gravityVec.GetNormalize();
    if (onGround)
    {
        float gravityLength = velocity.Dot(norGravity);
        velocity -= (norGravity * gravityLength);
    }
    else
        acceleration += gravityVec;

    velocity += acceleration * deltaTime;

    float gravityLength = velocity.Dot(norGravity);
    Vector gravityVector = norGravity * gravityLength;
    Vector sideVector = velocity - (gravityVector);

    float sideLength = sideVector.Length();

    if (gravityLength > 0)
    {
        if (gravityLength > DOWN_MAX_SPEED)
            gravityVector = norGravity * DOWN_MAX_SPEED;
    }
    else
    {
        if (abs(gravityLength) > UP_MAX_SPEED)
            gravityVector = norGravity * -UP_MAX_SPEED;
    }

    if (sideLength > SIDE_MAX_SPEED)
        sideVector = (sideVector.GetNormalize() * SIDE_MAX_SPEED);

    if (!onGround)
        sideVector *= airResistance;
    else
    {
        sideVector *= friction;
        if (sideVector.Length() < 1.0f)
            sideVector = Vector(0.f, 0.f);
    }
    velocity = gravityVector + sideVector;
    // ...
}`)]
      },
      {
        id: 'gravity', title: '중력 벡터 하나로 처리한 벽 타기·반동·반사',
        points: [
          '`gravityVec` 값 하나만 다르게 초기화해 같은 물리 계산식으로 벽 타기 몬스터까지 처리',
          '벽을 타는 Crawler는 붙은 면이 바뀔 때마다 `gravityVec`이 90°씩 회전',
          '공중 사격 반동도 같은 축 분해 계산(내적)으로 구해, 낙하 속도가 빠를수록 반동이 강해지며 총을 쏘아 낙하를 늦추는 원작 특유의 조작감을 별도 로직 없이 구현',
          'Frog는 벽에 부딪히면 속도를 법선 벡터에 반사시켜 튕겨 나가며, 축 분해에 썼던 Dot 연산을 반사 공식에 재사용'
        ],
        figures: [[{ src: 'dw-gravity.png', alt: '액터별 gravityVec 초기값', width: 100 }]],
        examples: [
          cpp('공중 사격 반동 (PlayerController.cpp)', String.raw`
Vector norGravity = gravityVec.GetNormalize();
float gravityLength = velocity.Dot(norGravity);
float ShootForce = gravityLength * ShootForceScale;
acceleration.y -= ShootForce;`),
          cpp('벽 반사 (Frog.cpp)', String.raw`
Vector wallNormal = Vector(normal.x, 0);
wallNormal.Normalize();
float dotProduct = velocity.Dot(wallNormal);
Vector reflectedVelocity = velocity - ( wallNormal * dotProduct * 2.0f);
float bounceStrength = 0.3f;
velocity = reflectedVelocity * bounceStrength;`)
        ]
      },
      {
        id: 'collision', title: 'AABB 오버랩과 Ray-AABB 스윕을 결합한 충돌 시스템',
        points: [
          '액터끼리는 겹침 여부만 알면 되지만, 빠르게 낙하하는 플레이어와 얇은 지형은 한 프레임의 이동 경로 전체를 봐야 터널링을 막을 수 있어, 판정 대상의 성격에 따라 두 가지 판정을 분리해 적용',
          '정적 AABB 오버랩 판정: 플레이어-몬스터, 총알-몬스터·블록에 사용, 겹친 영역의 폭과 높이 중 더 작은 축으로 TOP/BOTTOM/LEFT/RIGHT 방향을 결정해 스톰프킬과 넉백에 활용',
          'Ray-AABB 스윕: 이동하려는 방향으로 레이를 쏘아 타일과의 충돌을 검사, 액터의 half-size만큼 타일 경계를 부풀린 뒤 교차점을 구하고 경로상 t값이 가장 작은(가장 먼저 부딪히는) 지점을 최종 충돌로 채택',
          '선분이 확장 경계와 처음 만나는 지점이 hitPos, 그 면의 법선이 normal이며, 이 값으로 `PlayerController`가 벽·천장·바닥 충돌을 구분'
        ],
        figures: [[
          { src: 'dw-overlap.png', alt: '정적 AABB 오버랩 판정 (CollisionManager::GetOverlapDirection)', width: 46 },
          { src: 'dw-sweep.png', alt: 'Ray-AABB 스윕 (Scene::SweepLineAgainstList, LineIntersectsAABB)', width: 40 }
        ]]
      },
      {
        id: 'collision-impl', title: '충돌 판정 구현',
        points: [
          '`GetOverlapDirection()`: 겹친 영역의 폭과 높이 중 더 얕은 축을 관통 축으로 보고 충돌 방향으로 채택, Collider가 없는 프레임(소멸 직후 등)은 NONE으로 조기 반환해 널 역참조 방지',
          '`LineIntersectsAABB()`: x/y축을 각각 좁혀가며 tMin/tMax 구간을 구하고 더 늦게 진입한 축의 법선을 채택, 충돌 지점을 normal 방향으로 0.01f(겹쳐서 시작 시 2.0f) 밀어내 부동소수 오차로 인한 터널링 방지',
          '`SweepLineAgainstList()`: 타일 RECT를 액터 half-size만큼 확장해 후보 중 t값이 가장 작은 지점을 채택'
        ],
        examples: [
          cpp('CollisionManager::GetOverlapDirection()', String.raw`
CollisionDirection CollisionManager::GetOverlapDirection(Actor* actor1, Actor* actor2)
{
    // NULL 체크
    RECT overlapRect;
    if (IntersectRect(&overlapRect, actor1Rect, actor2Rect) == FALSE)
        return CollisionDirection::NONE;

    float overlapWidth = static_cast<float>(overlapRect.right - overlapRect.left);
    float overlapHeight = static_cast<float>(overlapRect.bottom - overlapRect.top);
    float actor1CenterX = static_cast<float>(actor1Rect->left + actor1Rect->right) / 2.0f;
    float actor1CenterY = static_cast<float>(actor1Rect->top + actor1Rect->bottom) / 2.0f;
    float actor2CenterX = static_cast<float>(actor2Rect->left + actor2Rect->right) / 2.0f;
    float actor2CenterY = static_cast<float>(actor2Rect->top + actor2Rect->bottom) / 2.0f;

    if (overlapWidth < overlapHeight)
    {
        // 좌우 충돌
        if (actor1CenterX < actor2CenterX) return CollisionDirection::LEFT;
        else return CollisionDirection::RIGHT;
    }
    else
    {
        // 상하 충돌
        if (actor1CenterY < actor2CenterY) return CollisionDirection::TOP;
        else return CollisionDirection::BOTTOM;
    }
}`),
          cpp('LineIntersectsAABB()', String.raw`
bool LineIntersectsAABB(Vector p0, Vector p1, const RECT& rect,
                        Vector& outNormal, Vector& outPos, float& t)
{
    Vector dir = p1 - p0;
    float tMin = 0.0f;
    float tMax = 1.0f;
    Vector normal;
    if (dir.x != 0)
    {
        float tx1 = (rect.left - p0.x) / dir.x;
        float tx2 = (rect.right - p0.x) / dir.x;

        Vector nx = (tx1 < tx2) ? Vector(-1, 0) : Vector(1, 0);
        if (tx1 > tx2) std::swap(tx1, tx2);

        if (tx1 > tMin) normal = nx;

        tMin = max(tMin, tx1);
        tMax = min(tMax, tx2);

        if (tMin > tMax) return false;
    }
    else if (p0.x < rect.left || p0.x > rect.right) return false;
    // ... y축도 같은 방식으로 검사
    outPos = p0 + dir * tMin;
    outPos += normal * (tMin == 0.f ? 2.0f : 0.01f);
    outNormal = normal;
    t = tMin;
    return true;
}`)
        ]
      },
      {
        id: 'tilemap', title: '타일맵 데이터 기반 스테이지 동적 생성',
        points: [
          '좌표를 코드에 직접 입력해 레벨을 만들면 타일 하나만 옮겨도 다시 빌드해야 했음',
          '그림 그리듯 타일을 배치하는 에디터를 직접 만들고, 결과를 2차원 배열로 직렬화한 .tilemap 파일로 저장한 뒤 로딩 시 파싱해 충돌체와 렌더링 객체를 동적으로 생성',
          '그리드 창과 팔레트 창은 서로 다른 HWND로 분리하고, 포커스를 가진 창만 갱신',
          '렌더링은 오프스크린 DC에 그린 뒤 BitBlt로 복사하는 더블 버퍼링으로 깜빡임 제거',
          '타일은 하나의 스프라이트 시트에 모아두고, 팔레트와 그리드가 같은 인덱스 관계식을 쓰기 때문에 팔레트에서 고른 번호가 그대로 저장 파일과 게임 로딩 값이 됨'
        ],
        gallery: [
          { src: 'dw-editor.jpg', alt: '직접 만든 타일 에디터' },
          { src: 'dw-tilemap.jpg', alt: '직렬화된 .tilemap 파일' },
          { src: 'dw-stage.jpg', alt: '로딩 시 동적 생성된 스테이지' }
        ]
      },
      {
        id: 'sections', title: '검증된 섹션의 무작위 조합',
        points: [
          '매판 맵을 절차적으로 생성하는 대신, 에디터로 미리 만들어 검증한 구간들을 무작위 순서로 이어 붙이는 방식을 택해 레벨 품질은 사람이 보장하면서 플레이할 때마다 다른 경로가 나오도록 구성',
          'First → Main × 16 → End, 세 구간을 이어 붙이는 조립 순서',
          'Main_Section은 `unordered_set`으로 이미 뽑힌 번호를 걸러 같은 구간이 한 판에 두 번 나오지 않도록 처리',
          '`createSection()`이 섹션의 각 셀 값을 실제 충돌체와 렌더링 액터로 객체화, 에디터가 저장한 .tilemap 데이터가 로딩 시 파싱되어 이 함수까지 이어짐'
        ],
        examples: [cpp('GameScene::GenerateRandomMap()', String.raw`
void GameScene::GenerateRandomMap()
{
    static std::random_device rd;
    static std::mt19937 gen(rd());
    std::uniform_int_distribution<> random_First_Section(1, FirstSectionCount);
    string selected_First_Section = "First_Section_" + to_string(random_First_Section(gen));
    // First_Section 배치: 섹션 셀을 순회하며 createSection()으로 객체화

    std::uniform_int_distribution<> random_Main_Section(1, MainSectionCount);
    for (int i = 0; i < MainSectionPickCount; i++)
    {
        string selected_Main_Section;
        while (true)
        {
            int selected_num = random_Main_Section(gen);
            if (alreadyCreated.find(selected_num) != alreadyCreated.end())
                continue;
            alreadyCreated.insert(selected_num);
            selected_Main_Section = "Main_Section_" + to_string(selected_num);
            break;
        }
        // Main_Section 배치: 섹션 셀을 순회하며 createSection()으로 객체화
    }

    std::uniform_int_distribution<> random_End_Section(1, EndSectionCount);
    int selected_num = random_End_Section(gen);
    string selected_End_Section = "End_Section_" + to_string(selected_num);
    // End_Section 배치: 섹션 셀을 순회하며 createSection()으로 객체화
}`)]
      },
      {
        id: 'fsm', title: '유한 상태 머신(FSM) 몬스터 AI',
        points: [
          '몬스터는 IDLE, RUN, DEAD 등의 상태를 가지며 플레이어와의 거리나 지형 충돌 여부에 따라 상태 전이',
          'Frog의 전이: IDLE → PREPARE(플레이어 거리 300 이하) → JUMP(준비 타이머 경과) → FALL(공중에서 하강), FALL에서 지면에 닿으면 IDLE로 복귀',
          'HIT는 어느 상태에서든 피해를 받으면 진입하고, 피격 애니메이션이 끝나면 지상이면 IDLE, 공중이면 FALL로 복귀',
          '전이 조건은 몬스터 성격에 맞게 다르게 설계: Frog는 플레이어와의 거리 하나로 점프를 준비하는 단계형 전이, Bat은 스폰 시 주변 지형을 감지해 매달릴 면을 정하고 그 면이 사라지거나 플레이어가 아래로 내려오면 추격으로 전환하는 반응형 전이'
        ],
        figures: [[{ src: 'dw-fsm.png', alt: 'Frog 몬스터의 상태 전이 구조', width: 100 }]]
      }
    ],
    evidence: []
  }
};
