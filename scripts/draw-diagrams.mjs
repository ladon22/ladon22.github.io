// 다이어그램을 SVG로 그린다 → public/assets/diagrams/*.svg (portfolio-content.mjs에서 svg: '이름'으로 쓴다)
// 실행: node scripts/draw-diagrams.mjs   (내용을 고치면 다시 실행하고 npm run build)
// 그림 파일이 아니라 도형과 글자로 그리므로 확대해도 선명하고, 글자를 여기서 바로 고칠 수 있다.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const out = path.join(fileURLToPath(new URL('../', import.meta.url)), 'public/assets/diagrams');
mkdirSync(out, { recursive: true });

/* ── 색과 기본 도형 ── */
const C = { ink: '#20242b', muted: '#68717d', line: '#7b8594', border: '#aab4c5', wash: '#f5f7fb', hub: '#edf2fc', paper: '#ffffff' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// 글자 폭 어림: 한글·전각은 1em, 대문자·숫자는 0.64em, 나머지는 0.54em
const tw = (s, size = 13) => [...String(s)].reduce((w, ch) => w + (/[ᄀ-￿]/.test(ch) ? 1 : /[A-Z0-9mwMW%&]/.test(ch) ? 0.66 : /[ilj.,:;()'|! ]/.test(ch) ? 0.32 : 0.56), 0) * size;
const rect = (x, y, w, h, { fill = C.paper, stroke = C.border, dash, sw = 1.2, rx = 2 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const text = (x, y, s, { size = 13, weight = 500, fill = C.ink, anchor = 'middle', italic } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${italic ? ' font-style="italic"' : ''}>${esc(s)}</text>`;
// 꺾은선. arrow: 끝에 채운 화살촉, hollow: 끝에 빈 삼각형(상속), open: 끝에 열린 화살촉(의존)
const line = (pts, { dash, arrow, hollow, open, stroke = C.line, sw = 1.3 } = {}) => {
  const [x2, y2] = pts.at(-1), [x1, y1] = pts.at(-2);
  const a = Math.atan2(y2 - y1, x2 - x1), head = hollow ? 11 : 8;
  const p = (d, t) => [x2 - d * Math.cos(a) + t * Math.sin(a), y2 - d * Math.sin(a) - t * Math.cos(a)].map(n => n.toFixed(1)).join(',');
  const end = hollow ? `${(x2 - head * Math.cos(a)).toFixed(1)},${(y2 - head * Math.sin(a)).toFixed(1)}` : `${x2},${y2}`;
  const body = [...pts.slice(0, -1).map(q => q.join(',')), end].join(' ');
  let s = `<polyline points="${body}" fill="none" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  if (arrow) s += `<polygon points="${x2},${y2} ${p(head, 4)} ${p(head, -4)}" fill="${stroke}"/>`;
  if (hollow) s += `<polygon points="${x2},${y2} ${p(head, 6)} ${p(head, -6)}" fill="${C.paper}" stroke="${stroke}" stroke-width="${sw}"/>`;
  if (open) s += `<polyline points="${p(head, 5)} ${x2},${y2} ${p(head, -5)}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;
  return s;
};
// 가운데 정렬 상자: 첫 줄은 굵게, 나머지는 옅게
const box = (x, y, w, h, lines, { fill, stroke, dash, size = 13, sub = 11.5 } = {}) => {
  const gap = sub + 5, total = size + (lines.length - 1) * gap;
  let ty = y + (h - total) / 2 + size - 2;
  return rect(x, y, w, h, { fill, stroke, dash }) + lines.map((s, i) => {
    const t = text(x + w / 2, ty, s, i === 0 ? { size, weight: 700 } : { size: sub, fill: C.muted });
    ty += gap; return t;
  }).join('');
};
const save = (name, w, h, body) => {
  writeFileSync(path.join(out, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Pretendard, -apple-system, 'Apple SD Gothic Neo', sans-serif" role="img">${body}</svg>\n`);
  console.log(`Drew ${name}.svg`);
};

/* ── 클래스 다이어그램 ── */
// spec: { stereo, name, attrs: [], methods: [] } → 높이를 돌려준다
const classBox = (x, y, w, { stereo, name, attrs = [], methods = [] }) => {
  const head = stereo ? 44 : 30, row = 18, pad = 8;
  const parts = [attrs, methods].filter(list => list.length);
  const h = head + parts.reduce((sum, list) => sum + list.length * row + pad, 0);
  let s = rect(x, y, w, h, { fill: C.paper });
  s += rect(x, y, w, head, { fill: C.wash });
  if (stereo) s += text(x + w / 2, y + 17, `«${stereo}»`, { size: 11, fill: C.muted, italic: true });
  s += text(x + w / 2, y + head - 10, name, { weight: 700 });
  let cy = y + head;
  for (const list of parts) {
    s += `<line x1="${x}" y1="${cy}" x2="${x + w}" y2="${cy}" stroke="${C.border}" stroke-width="1.2"/>`;
    list.forEach((item, i) => { s += text(x + 9, cy + pad / 2 + 13 + i * row, item, { size: 11.5, anchor: 'start' }); });
    cy += list.length * row + pad;
  }
  return { svg: s, h, cx: x + w / 2, top: y, bottom: y + h };
};
// 부모 아래 가운데에서 갈라져 자식들 위로 내려오는 상속선 (화살촉은 부모 쪽)
const inherit = (parent, children, { dash } = {}) => {
  const mid = parent.bottom + 22;
  return children.map(c => line([[c.cx, c.top], [c.cx, mid], [parent.cx, mid]], { dash })).join('') + line([[parent.cx, mid], [parent.cx, parent.bottom]], { hollow: true, dash });
};

{ // Crown Rush: 적 기물 클래스 (본문 폭을 가득 쓰도록 가로로 넓고 낮게)
  const base = classBox(440, 8, 320, { stereo: 'abstract', name: 'EnemyBase', methods: ['+ MoveRoutine() : virtual', '+ CalculateNextPosition() : abstract'] });
  const y2 = base.bottom + 34;
  const pawn = classBox(10, y2, 280, { name: 'PawnEnemy', methods: ['+ MoveRoutine()', '+ CalculateNextPosition()'] });
  const knight = classBox(460, y2, 280, { name: 'KnightEnemy', methods: ['+ CalculateNextPosition()'] });
  const sliding = classBox(910, y2, 280, { stereo: 'abstract', name: 'SlidingPieceEnemy', attrs: ['# MoveVectors'], methods: ['+ CalculateNextPosition()'] });
  const y3 = sliding.bottom + 34;
  const leafs = ['RookEnemy', 'BishopEnemy', 'QueenEnemy'].map((name, i) => classBox(610 + i * 200, y3, 180, { name, attrs: ['# MoveVectors'] }));
  save('cr-enemy-classes', 1200, leafs[0].bottom + 8, [base, pawn, knight, sliding, ...leafs].map(b => b.svg).join('') + inherit(base, [pawn, knight, sliding]) + inherit(sliding, leafs));
}
{ // projectLUP: 적 행동 트리 클래스 (가로로 넓게)
  const base = classBox(340, 8, 340, { stereo: 'abstract', name: 'EnemyBehaviorTreeBase', attrs: ['# rootNode: BTNode', '# blackboard: EnemyBlackboard'], methods: ['# Start(): void', '# Update(): void', '# BuildAttackSequence(): Sequence'] });
  const melee = classBox(10, 40, 280, { name: 'MeleeEnemyBehaviorTree', methods: ['# BuildAttackSequence(): Sequence'] });
  const ranged = classBox(730, 20, 320, { name: 'RangedEnemyBehaviorTree', attrs: ['- rangedBlackboard: RangedEnemyBlackboard'], methods: ['# Start(): void', '# Update(): void', '# BuildAttackSequence(): Sequence'] });
  const my = 72;
  save('lup-enemy-classes', 1060, Math.max(base.bottom, ranged.bottom) + 8, [base, melee, ranged].map(b => b.svg).join('')
    + line([[290, my], [340, my]], { hollow: true }) + line([[730, my], [680, my]], { hollow: true }));
}
{ // projectLUP: 상호작용 클래스 (가로로 넓게)
  const det = classBox(10, 30, 320, { name: 'InteractionDetector', attrs: ['- List<IInteractable> nearbyInteractables'], methods: ['+ GetNearestInteractable() IInteractable'] });
  const itf = classBox(440, 24, 230, { stereo: 'interface', name: 'IInteractable', methods: ['+ Interact()', '+ TryStartInteraction()'] });
  const chest = classBox(780, 8, 210, { name: 'Chest', methods: ['+ Interact()', '+ TryStartInteraction()'] });
  const door = classBox(780, chest.bottom + 14, 210, { name: 'Door', methods: ['+ Interact()', '+ TryStartInteraction()'] });
  const mid = (itf.top + itf.bottom) / 2;
  save('lup-interaction-classes', 1000, door.bottom + 8, [det, itf, chest, door].map(b => b.svg).join('')
    + line([[330, mid], [438, mid]], { dash: '5 4', open: true }) + text(384, mid - 8, 'Use', { size: 11.5, fill: C.muted })
    + line([[780, (chest.top + chest.bottom) / 2], [725, (chest.top + chest.bottom) / 2], [725, mid]], { dash: '5 4' })
    + line([[780, (door.top + door.bottom) / 2], [725, (door.top + door.bottom) / 2], [725, mid], [670, mid]], { dash: '5 4', hollow: true }));
}

/* ── 행동 트리 ── */
const kinds = {
  composite: { fill: '#fbe3e3', stroke: '#c98a8a' }, condition: { fill: '#fff3cf', stroke: '#cfb45f' }, action: { fill: '#dcefdc', stroke: '#8fb98f' }
};
const kindOf = type => type === 'Condition' ? 'condition' : type === 'Action' ? 'action' : 'composite';
// node: [type, name, children?, { dashed }?]
const drawTree = (name, root) => {
  const NH = 44, VG = 34, HG = 10;
  const measure = n => {
    const [type, label, children = []] = n;
    n.w = Math.max(tw(label, 12.5), tw(type, 12)) + 18;
    children.forEach(measure);
    n.span = Math.max(n.w, children.reduce((sum, c) => sum + c.span, 0) + HG * Math.max(0, children.length - 1));
  };
  let svg = '', depthMax = 0;
  const place = (n, left, depth) => {
    const [type, label, children = [], opts = {}] = n;
    depthMax = Math.max(depthMax, depth);
    n.cx = left + n.span / 2; n.y = 8 + depth * (NH + VG);
    const inner = children.reduce((sum, c) => sum + c.span, 0) + HG * Math.max(0, children.length - 1);
    let x = left + (n.span - inner) / 2;
    for (const c of children) { place(c, x, depth + 1); x += c.span + HG; }
    const mid = n.y + NH + VG / 2;
    for (const c of children) svg += line([[n.cx, n.y + NH], [n.cx, mid], [c.cx, mid], [c.cx, c.y]], { arrow: true });
    const k = kinds[kindOf(type)], dash = opts.dashed ? '6 4' : undefined, bx = n.cx - n.w / 2;
    svg += rect(bx, n.y, n.w, NH, { fill: k.fill, stroke: k.stroke, dash, sw: opts.dashed ? 1.8 : 1.2 });
    svg += `<line x1="${bx}" y1="${n.y + 19}" x2="${bx + n.w}" y2="${n.y + 19}" stroke="${k.stroke}" stroke-width="1"/>`;
    svg += text(n.cx, n.y + 14, type, { size: 11.5, weight: 700 }) + text(n.cx, n.y + 36, label, { size: 12.5 });
  };
  measure(root); place(root, 8, 0);
  save(name, root.span + 16, 16 + (depthMax + 1) * NH + depthMax * VG, svg);
};
drawTree('lup-player-bt', ['Selector', 'Root', [
  ['Sequence', 'HandleDeath', [['Condition', 'Dead'], ['Action', 'Dead']]],
  ['Sequence', 'HandleHit', [['Condition', 'Hit'], ['Action', 'Hit'], ['Condition', 'CastingInteraction'], ['Action', 'AbortCastingInteraction']]],
  ['Sequence', 'Interaction', [['Condition', 'Interaction'], ['Action', 'TryInteraction'], ['Action', 'CastingInteraction']]],
  ['Parallel', 'Combat', [
    ['Action', 'UpdateAimDirection'],
    ['Selector', 'HandleAction', [
      ['Sequence', 'HandleReload', [['Condition', 'Reload'], ['Action', 'Reload']]],
      ['Sequence', 'HandleAttack', [['Condition', 'Attacking'], ['Action', 'Attack']]]
    ]],
    ['Action', 'Move']
  ]]
]]);
drawTree('lup-enemy-bt', ['Selector', 'Root', [
  ['Sequence', 'HandleDeath', [['Condition', 'Dead'], ['Action', 'Death']]],
  ['Sequence', 'HandleHit', [['Condition', 'Hit'], ['Action', 'Hit']]],
  ['Sequence', 'OutOfRangeReturn', [['Condition', 'TooFarFromHome'], ['Action', 'ReturnToInitialPosition']]],
  ['Sequence', 'HandleAttack', [['Condition', 'TargetInAttackRange', [], { dashed: true }], ['Sequence', 'Attack', [], { dashed: true }]], { dashed: true }],
  ['Sequence', 'HandleMove', [['Condition', 'TargetInDetectionRange'], ['Action', 'Chase']]],
  ['Sequence', 'Patrol', [['Action', 'FindRandomLocation'], ['Action', 'MoveToTarget'], ['Action', 'Wait (3 sec)']]]
]]);

/* ── 흐름도 ── */
{ // Crown Rush: 로그인 → 랭킹 저장 → 조회
  let s = '';
  s += box(10, 10, 210, 36, ['Unity 클라이언트']);
  s += line([[115, 46], [115, 64]], { arrow: true });
  s += box(10, 64, 210, 52, ['Google Play Games', 'Authenticate()'], { fill: C.wash });
  s += line([[115, 116], [115, 152]], { arrow: true }) + text(123, 139, 'authCode 발급', { size: 11.5, fill: C.muted, anchor: 'start' });
  s += box(10, 152, 210, 52, ['Firebase Auth', 'SignInWithCredential()'], { fill: C.wash });
  s += line([[115, 204], [115, 222]], { arrow: true });
  s += box(10, 222, 210, 36, ['Firebase UID 확보']);
  s += line([[232, 134], [298, 134]], { arrow: true }) + text(265, 124, '저장', { size: 11.5, fill: C.muted }) + text(265, 152, '(최고 기록일', { size: 10.5, fill: C.muted }) + text(265, 166, '때만)', { size: 10.5, fill: C.muted });
  s += box(300, 56, 350, 36, ['Firebase Realtime Database']);
  s += box(300, 102, 170, 88, ['Leaderboard/{uid}', 'score', '순위 계산 전용'], { fill: C.wash });
  s += box(480, 102, 170, 88, ['Users/{uid}', 'Score, Name, PhotoUrl,', 'Achievements,', 'TotalPlayCount, BestCombo'], { fill: C.wash, sub: 10.5 });
  s += line([[718, 134], [662, 134]], { arrow: true }) + text(690, 124, '조회', { size: 11.5, fill: C.muted });
  s += box(720, 56, 230, 36, ['랭킹 화면']);
  ['① Leaderboard를 OrderByValue +', '    LimitToLast로 정렬 조회', '② 뽑힌 uid의 Name, PhotoUrl만', '    Users에서 병렬로 요청한 뒤', '    Task.WhenAll로 모아 한 번에 표시']
    .forEach((t, i) => { s += text(722, 114 + i * 18, t.trim(), { size: 11.5, fill: C.muted, anchor: 'start' }).replace(`x="722"`, `x="${t.startsWith(' ') ? 737 : 722}"`); });
  save('cr-ranking-flow', 960, 268, s);
}
{ // Crown Rush: 턴 순환 (가로)
  let s = '';
  s += box(10, 34, 330, 78, ['PlayerTurnRoutine', 'PlayerTurn 전환 → 입력 해제', '→ 인텐트 갱신 → 대기'], { fill: C.wash });
  s += box(570, 34, 330, 78, ['EnemyTurnRoutine', 'EnemyTurn 전환 → 이동 차단 → 인텐트 초기화', '→ 적 행동 처리 → 게임오버면 중단'], { fill: C.wash });
  s += line([[340, 73], [568, 73]], { arrow: true });
  s += text(455, 48, 'PlayerController가 이동 완료 후', { size: 11.5, weight: 600 }) + text(455, 64, 'EndPlayerTurn() 호출', { size: 11.5, weight: 600 });
  // 되돌아가는 선: 적 턴 상자 아래에서 플레이어 턴 상자 아래로
  s += line([[735, 112], [735, 142], [175, 142], [175, 114]], { arrow: true });
  s += text(455, 162, 'StartPlayerTurn() 재호출로 반복', { size: 11.5, weight: 600 });
  save('cr-turn-loop', 910, 174, s);
}
{ // Crown Rush: 가방 1개
  const bag = ['P', 'R', 'N', 'P', 'B', 'R', 'N', 'B', 'P'];
  // 본문 폭을 가득 쓰도록 칸을 가로로 넓게
  save('cr-bag', 10 + bag.length * 110, 60, bag.map((p, i) => box(10 + i * 110, 8, 100, 44, [p], { size: 15 })).join(''));
}
{ // AshZero: 1D 배열과 2D 그리드
  const cell = 52; let s = '';
  const cells = (x, y, list, cols) => list.map((v, i) => {
    const cx = x + (i % cols) * cell, cy = y + Math.floor(i / cols) * cell;
    return rect(cx, cy, cell, cell, { fill: v === 'A' ? C.wash : v === 'x' ? '#c9ced6' : C.paper, stroke: C.ink, rx: 0 })
      + (v === 'A' ? text(cx + cell / 2, cy + cell / 2 + 6, 'A', { size: 16, weight: 700 }) : '')
      + (v === 'x' ? `<line x1="${cx}" y1="${cy + cell}" x2="${cx + cell}" y2="${cy}" stroke="${C.ink}" stroke-width="1.2"/>` : '');
  }).join('');
  const data = ['A', 'A', '', 'x', '', ''];
  s += text(10 + 3 * cell, 20, '물리적 메모리 (1D Array)', { size: 12.5, fill: C.muted });
  s += cells(10, 34, data, 6);
  data.forEach((_, i) => { s += text(10 + i * cell + cell / 2, 106, i, { size: 12, fill: C.muted }); });
  s += line([[352, 60], [412, 60]], { arrow: true });
  s += text(440 + 1.5 * cell, 20, '논리적 공간 (2D Grid, Columns = 3)', { size: 12.5, fill: C.muted });
  s += cells(440, 34, data, 3);
  s += text(330, 166, 'X = Index % Columns,  Y = Index / Columns', { size: 13, weight: 600 });
  save('az-grid-index', 660, 180, s);
}
{ // AshZero: 시트 틀 재설계 (화면 캡처 세 장을 그대로 넣고 제목과 화살표만 그린다)
  const shot = (x, y, w, h, file) => `<image href="/assets/${file}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`
    + rect(x, y, w, h, { fill: 'none', stroke: '#7f93b8', rx: 0 });
  let s = '';
  s += text(200, 74, '처음 받은 시트', { size: 15, weight: 700 });
  s += shot(10, 88, 380, 236, 'az-sheet-original.png');
  s += line([[410, 206], [468, 206]], { arrow: true });
  s += text(790, 22, '새로 만든 틀', { size: 15, weight: 700 });
  s += shot(490, 36, 600, 139, 'az-sheet-template.png');
  s += line([[790, 183], [790, 205]], { arrow: true });
  s += text(790, 228, '에디터에 임포트된 DataTable', { size: 15, weight: 700 });
  s += shot(490, 240, 600, 141, 'az-datatable-imported.png');
  save('az-sheet-redesign', 1100, 391, s);
}
{ // AshZero: 같은 ID의 가방 규격과 적용된 모양 (캡처 여덟 장을 그대로 넣고 제목과 화살표만 그린다)
  const img = (x, y, w, h, file) => `<image href="/assets/${file}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  // [규격 패널 파일, 패널 가로세로, 결과 파일, 결과 가로세로]
  const cols = [
    { x: 10, title: 'ID 604', rows: [['az-bag-604-1', 263, 181, 214, 115], ['az-bag-604-4', 277, 200, 284, 148]] },
    { x: 565, title: 'ID 605', rows: [['az-bag-605-1', 278, 198, 281, 147], ['az-bag-605-3', 277, 197, 283, 148]] }
  ];
  let s = '';
  for (const c of cols) {
    s += text(c.x + 263, 24, c.title, { size: 16, weight: 700 });
    c.rows.forEach(([name, pw, ph, rw, rh], i) => {
      const y = 38 + i * 180, h = 230 * ph / pw, rH = 250 * rh / rw, mid = y + h / 2;
      s += img(c.x, y, 230, h, name + '-panel.png');
      s += line([[c.x + 238, mid], [c.x + 268, mid]], { arrow: true });
      s += img(c.x + 276, mid - rH / 2, 250, rH, name + '-result.png');
    });
  }
  save('az-bag-shapes', 1100, 394, s);
}
{ // AshZero: 데이터 테이블 반영 경로
  let s = '';
  const steps = ['구글 시트', 'CSV 내려받기', 'DataTable 임포트', '데이터 관리자'];
  steps.forEach((n, i) => {
    const x = 10 + i * 190;
    s += box(x, 10, 150, 40, [n], { fill: C.wash });
    s += line([[x + 156, 30], [x + 184, 30]], { arrow: true });
  });
  s += box(770, 10, 290, 40, ['아이템, 장비 스탯, 제작 레시피, 상점 목록'], { size: 12.5 });
  save('az-datatable-pipeline', 1070, 60, s);
}
{ // AshZero: MoveItem_Server 순서 (가로로 넓게)
  const xs = [130, 530, 930], names = [['Client1', '(Requestor)'], ['Server', '(Authority)'], ['Client2', '(Observer)']];
  let s = '';
  xs.forEach((x, i) => {
    s += `<line x1="${x}" y1="56" x2="${x}" y2="286" stroke="${C.line}" stroke-width="1.1" stroke-dasharray="4 4"/>`;
    s += rect(x - 80, 8, 160, 48, { fill: C.wash }) + text(x, 28, names[i][0], { weight: 700 }) + text(x, 46, names[i][1], { size: 11.5, fill: C.muted });
  });
  s += rect(523, 84, 14, 80, {}) + rect(523, 186, 14, 40, {}) + rect(123, 200, 14, 76, {}) + rect(923, 200, 14, 76, {});
  s += line([[130, 96], [522, 96]], { arrow: true }) + text(326, 88, '1. MoveItem_Server (RPC)', { size: 12.5 });
  s += text(548, 130, '2. Remove & Add Item', { size: 12.5, anchor: 'start' });
  s += line([[537, 160], [576, 160], [576, 192], [538, 192]], { arrow: true }) + text(586, 180, 'Replication Cycle', { size: 12.5, anchor: 'start' });
  s += line([[522, 210], [138, 210]], { dash: '5 4', open: true }) + text(330, 202, '3. Replication', { size: 12.5 });
  s += line([[538, 210], [922, 210]], { dash: '5 4', open: true }) + text(730, 228, '3. Replication', { size: 12.5 });
  s += text(146, 248, '4. Update UI (OnRep_Items)', { size: 12.5, anchor: 'start' });
  s += text(914, 262, '4. Update UI (OnRep_Items)', { size: 12.5, anchor: 'end' });
  save('az-rpc-sequence', 1060, 294, s);
}
{ // projectLUP: 이벤트 브로커
  let s = '';
  const left = ['Gun', 'Chest', 'InteractionDetector'], right = ['PlayerOverheadUI', 'LootDisplayCenter', 'InteractionUIController'];
  left.forEach((n, i) => { s += box(10, 10 + i * 62, 220, 50, [n, 'Publisher']) + line([[230, 35 + i * 62], [262, 35 + i * 62], [262, 97], [288, 97]], { arrow: i === 1 }); });
  s += box(290, 60, 260, 74, ['EventBroker.cs', '모든 이벤트를 중계하는 단일 허브'], { fill: C.hub, stroke: '#7f93b8', size: 14 });
  right.forEach((n, i) => { s += box(610, 10 + i * 62, 220, 50, [n, 'Subscriber']) + line([[550, 97], [580, 97], [580, 35 + i * 62], [608, 35 + i * 62]], { arrow: true }); });
  save('lup-event-broker', 840, 194, s);
}
{ // projectLUP: 총알 풀 (가로로 넓게)
  let s = '';
  s += box(10, 22, 330, 66, ['비활성 오브젝트', 'Queue<GameObject> 대기']);
  s += box(660, 22, 330, 66, ['활성 오브젝트', '씬에서 동작 중'], { fill: C.hub, stroke: '#7f93b8' });
  s += line([[340, 42], [658, 42]], { arrow: true }) + text(500, 34, 'Get()', { weight: 700 });
  s += line([[660, 68], [342, 68]], { arrow: true }) + text(500, 88, 'Return()', { weight: 700 });
  save('lup-bullet-pool', 1000, 100, s);
}
{ // DownWell: 정적 AABB 오버랩
  let s = text(310, 22, 'CollisionManager::GetOverlapDirection()', { size: 14, weight: 700 });
  const M = '#ececec';
  s += rect(30, 130, 210, 118, { fill: M, stroke: C.ink, rx: 0 }) + rect(62, 64, 144, 98, { fill: M, stroke: C.ink, dash: '5 4', rx: 0 }) + rect(62, 130, 144, 32, { fill: '#a3c3c7', stroke: 'none', rx: 0 });
  s += text(134, 112, 'P', { size: 22, fill: C.muted }) + text(134, 208, 'M', { size: 22, fill: C.muted });
  s += text(135, 282, '겹침이 가로로 넓고 세로로 얇으면', { size: 12, fill: C.muted }) + text(135, 302, '세로축 판정: TOP 또는 BOTTOM', { size: 12.5, weight: 700 });
  s += rect(462, 80, 144, 168, { fill: M, stroke: C.ink, rx: 0 }) + rect(394, 118, 110, 98, { fill: M, stroke: C.ink, dash: '5 4', rx: 0 }) + rect(462, 118, 42, 98, { fill: '#a3c3c7', stroke: 'none', rx: 0 });
  s += text(430, 175, 'P', { size: 22, fill: C.muted }) + text(555, 175, 'M', { size: 22, fill: C.muted });
  s += text(495, 282, '겹침이 세로로 넓고 가로로 얇으면', { size: 12, fill: C.muted }) + text(495, 302, '가로축 판정: LEFT 또는 RIGHT', { size: 12.5, weight: 700 });
  save('dw-overlap', 630, 314, s);
}
{ // DownWell: Ray-AABB 스윕
  let s = text(270, 22, 'Scene::SweepLineAgainstList(), LineIntersectsAABB()', { size: 14, weight: 700 });
  s += rect(226, 56, 184, 184, { fill: 'none', stroke: C.ink, dash: '9 6', sw: 2, rx: 0 }) + rect(268, 98, 100, 100, { fill: C.paper, stroke: '#555', sw: 2, rx: 0 });
  s += `<line x1="236" y1="158" x2="490" y2="158" stroke="#d5d8dc" stroke-width="3.5" stroke-dasharray="14 9"/><circle cx="498" cy="158" r="9" fill="#d5d8dc"/>`;
  s += `<circle cx="46" cy="158" r="9" fill="${C.ink}"/>` + line([[46, 158], [218, 158]], { arrow: true, stroke: C.ink, sw: 3.5 }) + `<circle cx="226" cy="158" r="9" fill="${C.ink}"/>`;
  s += line([[224, 102], [150, 102]], { arrow: true, stroke: C.ink, sw: 3.5 });
  s += text(118, 78, 'normal (-x)', { size: 13, anchor: 'start' }) + text(156, 190, 'hitPos', { size: 13, anchor: 'start' });
  s += text(46, 192, '이전 위치', { size: 12.5, fill: C.muted }) + text(498, 192, '다음 위치', { size: 12.5, fill: C.muted });
  s += text(318, 260, '점선: half-size만큼 확장한 경계', { size: 12, fill: C.muted });
  save('dw-sweep', 540, 272, s);
}
{ // DownWell: Frog 상태 전이
  let s = '';
  const states = ['IDLE', 'PREPARE', 'JUMP', 'FALL'], labels = [['플레이어 거리', '300 이하'], ['준비 타이머', '경과'], ['Velocity Y > 0', '공중에서 하강']];
  const W = 130, G = 110;
  states.forEach((n, i) => {
    const x = 10 + i * (W + G);
    s += box(x, 10, W, 50, [n], { fill: C.wash, size: 14 });
    if (i < 3) s += line([[x + W + 6, 35], [x + W + G - 6, 35]], { arrow: true }) + text(x + W + G / 2, 26, labels[i][0], { size: 11, fill: C.muted }) + text(x + W + G / 2, 52, labels[i][1], { size: 11, fill: C.muted });
  });
  const last = 10 + 3 * (W + G) + W / 2;
  s += line([[last, 60], [last, 88], [75, 88], [75, 62]], { arrow: true }) + text((last + 75) / 2, 106, 'FALL에서 OnGround == true가 되면 IDLE로 복귀', { size: 12, weight: 600 });
  s += box(170, 126, 510, 58, ['HIT', '어느 상태에서든 Take Damage 시 진입, 피격 애니메이션 종료 후 지상이면 IDLE, 공중이면 FALL로 복귀'], { size: 14, sub: 10.5 });
  save('dw-fsm', 860, 194, s);
}
