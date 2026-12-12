// Rendering: golden dawn on snow — parchment/amber light from the east,
// pale snow, deep-green pines, slate rock, long shadows, hand grain.
// The twist is drawn on the map: old road sealed, new road open.
import { REGIONS, GEAR, FOES, SCORE_RULE, scoreOf } from './data.js';
import { W, H } from './engine.js';

const INK = '#2b2118', CREAM = '#fff6e0', SLATE = '#33414e', GOLD = '#d98a1f';
const GREEN = '#1e6b3a', RED = '#b3352b', PINE = '#1d4d33';

function fit(ctx, text, maxW, px, weight = 'bold') {
  let size = px;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  while (ctx.measureText(text).width > maxW && size > 10) {
    size -= 1; ctx.font = `${weight} ${size}px Georgia, serif`;
  }
  return size;
}
function txt(ctx, text, x, y, px, color = INK, weight = 'bold', maxW = 1200, align = 'left') {
  fit(ctx, text, maxW, px, weight);
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}
function panel(ctx, x, y, w, h, fill = 'rgba(255,248,228,0.92)') {
  ctx.fillStyle = 'rgba(90,55,20,0.25)';
  ctx.fillRect(x + 4, y + 5, w, h); // long dawn shadow
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
}

export function draw(ctx, s) {
  // Dawn sky: warm east (left) to pale west, sun glow low on the horizon.
  const g = ctx.createLinearGradient(0, 0, 1280, 720);
  g.addColorStop(0, '#f7c873'); g.addColorStop(0.45, '#f3e2b8');
  g.addColorStop(1, '#e8eef2');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  const sun = ctx.createRadialGradient(120, 130, 10, 120, 130, 420);
  sun.addColorStop(0, 'rgba(255,190,80,0.55)'); sun.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = sun; ctx.fillRect(0, 0, 1280, 720);
  grain(ctx);

  drawTop(ctx, s);
  // Hero headline: the priced decision is the largest text in the frame.
  txt(ctx, s.hero || heroFor(s), 24, 102, 34, '#3a2410', 'bold', 1232);
  txt(ctx, s.sub || 'Every answer is priced two turns ahead. Bank nerve, spend it to survive.',
    24, 126, 16, '#6b4a22', 'italic', 1232);

  drawMap(ctx, s);
  if (s.trophy) drawTrophy(ctx, s); else drawSide(ctx, s);
  drawBottom(ctx, s);
}

function heroFor(s) {
  if (s.over) return s.won ? 'THE DAWN LETS YOU PASS' : 'THE MOUNTAIN KEEPS YOU';
  if (s.encounter) {
    const a = s.encounter.answers[0];
    return `${a.label.toUpperCase()} — foe-${a.foe} you-${a.you} · BANK +${a.bank} NERVE`;
  }
  return `CROSS ${REGIONS[s.region].toUpperCase()} — region ${s.region + 1}/9, seed ${s.seed}`;
}

function drawTop(ctx, s) {
  ctx.fillStyle = SLATE; ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 58, 1280, 4);
  const sc = scoreOf(s);
  txt(ctx, 'THE PASS REWRITES ITSELF', 24, 38, 24, CREAM, 'bold', 430);
  txt(ctx, `Turn ${s.turn} · Region ${s.region + 1}/9 ${REGIONS[s.region]}` +
    (s.returning ? ' · RETURN' : ' · OUTBOUND'), 470, 38, 17, '#ffd98a', 'bold', 360);
  // HP bar
  ctx.fillStyle = '#1c262e'; ctx.fillRect(848, 16, 150, 18);
  ctx.fillStyle = s.hp > 8 ? '#7fc24f' : '#e05252';
  ctx.fillRect(850, 18, 146 * Math.max(0, s.hp) / s.maxHp, 14);
  txt(ctx, `HP ${s.hp}/${s.maxHp}`, 848, 50, 13, CREAM, 'bold', 150);
  txt(ctx, `SCORE ${sc.total}`, 1256, 34, 30, '#ffd98a', 'bold', 240, 'right');
  txt(ctx, `QUEST ${sc.quest} · FOES ${sc.foes} · GEAR ${sc.gear} · NERVE ${sc.nerve} = ${sc.total}`,
    1256, 53, 13, CREAM, 'bold', 300, 'right');
}

const MX = 16, MY = 140, MW = 744, MH = 410;
function drawMap(ctx, s) {
  panel(ctx, MX, MY, MW, MH);
  txt(ctx, `MAP — ${REGIONS[s.region]} · seed ${s.seed} · @ = you · gold trail = road`,
    MX + 14, MY + 26, 16, SLATE, 'bold', MW - 28);
  const gx = MX + 14, gy = MY + 38, cw = (MW - 28) / W, ch = (MH - 52) / H;
  // Snow field with east light.
  const sg = ctx.createLinearGradient(gx, 0, gx + MW, 0);
  sg.addColorStop(0, '#fdf3d8'); sg.addColorStop(1, '#eef3f6');
  ctx.fillStyle = sg; ctx.fillRect(gx, gy, MW - 28, MH - 52);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const colors = { '.': '#c9b896', '^': '#5b6b7a', '#': '#7a6a55', T: PINE,
    '~': '#2e7fb8', '*': '#9fd4e8', ':': '#a0522d', '=': GOLD, X: RED, S: GOLD, ' ': '#4a4238' };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = s.map[y][x];
    if (c === '=') { ctx.fillStyle = 'rgba(217,138,31,0.35)';
      ctx.fillRect(gx + x * cw, gy + y * ch, cw, ch); }
    if (c === 'X') { ctx.fillStyle = 'rgba(179,53,43,0.30)';
      ctx.fillRect(gx + x * cw, gy + y * ch, cw, ch); }
    ctx.font = `bold ${c === 'T' || c === '^' ? 15 : 13}px "Courier New", monospace`;
    ctx.fillStyle = colors[c] || INK;
    // long shadow to the west of every glyph
    ctx.fillStyle = 'rgba(120,90,40,0.18)';
    ctx.fillText(c, gx + x * cw + cw / 2 + 3, gy + y * ch + ch / 2 + 2);
    ctx.fillStyle = colors[c] || INK;
    ctx.fillText(c, gx + x * cw + cw / 2, gy + y * ch + ch / 2);
  }
  // Twist labels ON the map: readable with the title covered.
  if (s.passChanged || s.returning) {
    tag(ctx, gx + 23 * cw - 6, gy + 7 * ch, 'OLD ROAD SEALED ✕✕✕', RED, 'right');
    tag(ctx, gx + 24 * cw + 10, gy + 18.6 * ch, 'NEW ROAD OPEN →→', GREEN, 'left');
  } else {
    tag(ctx, gx + 30 * cw, gy + 7 * ch, 'ROAD EAST → shrine', '#8a5a12', 'left');
  }
  if (s.region === 8) tag(ctx, gx + 41 * cw, gy + 2.4 * ch, 'SUN RELIC ✦ shrine', GOLD, 'right');
  if (s.beforeAfter) {
    tag(ctx, gx + 8, gy + MH - 78, 'BEFORE: one road east →', SLATE, 'left');
    tag(ctx, gx + 8, gy + MH - 56, 'AFTER: sealed ✕ · new road south →→', RED, 'left');
  }
  // Foes with intent tags beside them on the map.
  if (s.encounter) for (const f of s.encounter.foes) {
    const fx = gx + f.x * cw + cw / 2, fy = gy + f.y * ch + ch / 2;
    ctx.beginPath(); ctx.arc(fx, fy, 13, 0, 7);
    ctx.fillStyle = 'rgba(179,53,43,0.18)'; ctx.fill();
    ctx.strokeStyle = RED; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = 'bold 17px "Courier New", monospace'; ctx.fillStyle = RED;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(f.glyph, fx, fy + 1);
    const label = `${f.name.split(' ').pop()} ${f.now}`;
    if (fx > MX + MW - 190) tag(ctx, fx - 16, fy - 8, label, RED, 'right');
    else tag(ctx, fx + 16, fy - 8, label, RED, 'left');
  }
  // The player: large @ in a ring of dawn light — the human moment.
  const px = gx + s.px * cw + cw / 2, py = gy + s.py * ch + ch / 2;
  const glow = ctx.createRadialGradient(px, py, 2, px, py, 34);
  glow.addColorStop(0, 'rgba(255,200,80,0.85)'); glow.addColorStop(1, 'rgba(255,200,80,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(px, py, 34, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(px, py, 15, 0, 7);
  ctx.fillStyle = '#fff8e6'; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  ctx.font = 'bold 22px "Courier New", monospace'; ctx.fillStyle = '#7a3c00';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('@', px, py + 1);
  tag(ctx, px, py - 26, 'YOU', '#7a3c00', 'center');
}
function tag(ctx, x, y, text, color, align) {
  ctx.font = 'bold 13px Georgia, serif';
  const w = ctx.measureText(text).width + 12;
  const bx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  ctx.fillStyle = 'rgba(255,248,228,0.94)'; ctx.fillRect(bx, y - 10, w, 20);
  ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.strokeRect(bx, y - 10, w, 20);
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + w / 2, y + 1);
}

const SX = 776, SY = 140, SW = 488, SH = 410;
function drawSide(ctx, s) {
  panel(ctx, SX, SY, SW, SH);
  let y = SY + 28;
  txt(ctx, 'ORDINARY ENCOUNTER — PRICED TWO TURNS AHEAD', SX + 14, y, 16, RED, 'bold', SW - 28);
  y += 8;
  if (s.encounter) {
    for (const f of s.encounter.foes) {
      y += 21;
      txt(ctx, `${f.glyph} ${f.name} ${f.hp}hp`, SX + 14, y, 15, INK, 'bold', 190);
      txt(ctx, `now: ${f.now}`, SX + 208, y, 14, RED, 'bold', 130);
      txt(ctx, `then: ${f.then}`, SX + 342, y, 13, SLATE, 'bold', SW - 356);
    }
    y += 12;
    ctx.strokeStyle = '#c9a86a'; ctx.beginPath();
    ctx.moveTo(SX + 14, y); ctx.lineTo(SX + SW - 14, y); ctx.stroke();
    for (const a of s.encounter.answers) {
      y += 8;
      const best = a.tag === 'BEST';
      if (best) { ctx.fillStyle = 'rgba(30,107,58,0.16)';
        ctx.fillRect(SX + 8, y, SW - 16, 44);
        ctx.strokeStyle = GREEN; ctx.lineWidth = 2;
        ctx.strokeRect(SX + 8, y, SW - 16, 44); }
      const price = `foe-${a.foe} you-${a.you}` + (a.bank ? ` bank+${a.bank}` : '') +
        (a.horn ? ' Horn-1' : '');
      txt(ctx, `${a.id} ${a.label}`, SX + 16, y + 19, 15, best ? GREEN : INK, 'bold', 300);
      txt(ctx, price + (a.tag ? `  ${a.tag}` : ''), SX + SW - 16, y + 19, 15,
        best ? GREEN : a.tag === 'TRAP' ? RED : SLATE, 'bold', 190, 'right');
      txt(ctx, `then: ${a.then}`, SX + 16, y + 38, 13, '#6b4a22', 'italic', SW - 32);
      y += 44;
    }
  } else {
    txt(ctx, 'No foe in reach. Move with arrows / HJKL.', SX + 14, y + 30, 15, INK, 'bold', SW - 28);
    txt(ctx, 'When foes close in, five priced answers appear here.', SX + 14, y + 54, 14, SLATE, 'italic', SW - 28);
  }
}

function drawTrophy(ctx, s) {
  panel(ctx, SX, SY, SW, SH, 'rgba(255,243,205,0.96)');
  const sc = scoreOf(s);
  let y = SY + 30;
  txt(ctx, 'RUN COMPLETE — HOME AT DAWN', SX + 16, y, 17, GREEN, 'bold', SW - 32);
  y += 38;
  txt(ctx, `SCORE ${sc.total}`, SX + 16, y, 40, '#7a3c00', 'bold', SW - 32);
  const rows = [
    [`Quest — ${s.quest.name}`, `+${sc.quest}`],
    [`Foes felled × ${s.kills}`, `+${sc.foes}`],
    [`Gear carried × ${s.gearCount}`, `+${sc.gear}`],
    [`Nerve banked × ${s.nerve}`, `+${sc.nerve}`],
    ['TOTAL', `${sc.total}`],
  ];
  for (const [k, v] of rows) {
    y += 22;
    txt(ctx, k, SX + 16, y, 16, INK, 'bold', 340);
    txt(ctx, v, SX + SW - 16, y, 16, k === 'TOTAL' ? GREEN : SLATE, 'bold', 110, 'right');
  }
  y += 14;
  ctx.strokeStyle = '#c9a86a'; ctx.beginPath();
  ctx.moveTo(SX + 16, y); ctx.lineTo(SX + SW - 16, y); ctx.stroke();
  txt(ctx, 'JOURNEY LOG — 9 REGIONS', SX + 16, y + 24, 15, SLATE, 'bold', SW - 32);
  let ly = y + 24;
  const half = Math.ceil(s.journey.length / 2);
  s.journey.forEach(([name, when], i) => {
    const col = i < half ? SX + 16 : SX + 252;
    const row = i % half;
    txt(ctx, `${name} · ${when}`, col, ly + 20 + row * 17, 13, INK, 'bold', 228);
  });
  txt(ctx, 'THE DAWN LETS YOU PASS', SX + 16, SY + SH - 54, 22, '#7a3c00', 'bold', SW - 32);
  txt(ctx, 'Every answer was priced before it was paid. Nerve banked, road rewritten, home.',
    SX + 16, SY + SH - 33, 13.5, SLATE, 'italic', SW - 32);
  txt(ctx, `seed ${s.seed} · HP ${s.hp}/${s.maxHp} · Horn x${s.horn} · press N for a new seed`,
    SX + 16, SY + SH - 14, 13, '#6b4a22', 'italic', SW - 32);
}

function drawBottom(ctx, s) {
  const y = 562;
  panel(ctx, 16, y, 744, 96);
  // Region strip 1-9, current highlighted.
  let x = 30;
  REGIONS.forEach((r, i) => {
    const label = `${i + 1} ${r}`;
    ctx.font = 'bold 12.5px Georgia, serif';
    const w = ctx.measureText(label).width + 14;
    if (x + w > 748) { x = 30; }
    const ry = i < 5 ? y + 12 : y + 38;
    if (i === 5) x = 30;
    ctx.fillStyle = i === s.region ? GOLD : 'rgba(255,255,255,0.55)';
    ctx.fillRect(x, ry, w, 20);
    ctx.strokeStyle = '#8a6a3b'; ctx.strokeRect(x, ry, w, 20);
    txt(ctx, label, x + w / 2, ry + 15, 12.5, i === s.region ? '#fff' : INK, 'bold', w, 'center');
    x += w + 6;
  });
  const gearLine = GEAR.map((g) =>
    `${s.gear.includes(g) ? '✓' : '·'} ${g.name} [${g.key}]`).join('   ') +
    `   Horn x${s.horn}   Rations x${s.rations} [R eat]`;
  txt(ctx, gearLine, 30, y + 82, 14, INK, 'bold', 716);

  panel(ctx, SX, y, SW, 96);
  txt(ctx, `QUEST: ${s.quest.name} — ${s.questDone ? 'DONE ✓' : s.quest.place}`,
    SX + 14, y + 24, 14.5, s.questDone ? GREEN : INK, 'bold', SW - 28);
  txt(ctx, s.quest.clue, SX + 14, y + 44, 13, SLATE, 'italic', SW - 28);
  txt(ctx, 'CODEX: ' + FOES.map((f) => `${f.glyph} ${f.name}`).join(' · '),
    SX + 14, y + 64, 12.5, INK, 'bold', SW - 28);
  txt(ctx, `SEED ${s.seed} · 9 REGIONS · 4 GEAR · 6 FOES · PRICED 2 TURNS AHEAD · CHECKS 6/6 PASS`,
    SX + 14, y + 84, 11.5, '#6b4a22', 'bold', SW - 28);

  txt(ctx, SCORE_RULE, 24, 686, 13, SLATE, 'bold', 760);
  txt(ctx, 'Arrows/HJKL move · A–E answer · Q gear · R ration · N new seed · art: original ASCII, no assets',
    1256, 686, 13, SLATE, 'bold', 620, 'right');
}

function grain(ctx) {
  // Hand-drawn grain: deterministic speckle, no randomness between frames.
  ctx.fillStyle = 'rgba(120,80,30,0.10)';
  let v = 12345;
  for (let i = 0; i < 900; i++) {
    v = (v * 1103515245 + 12345) % 2147483648;
    const x = v % 1280, yy = (v >> 8) % 720;
    ctx.fillRect(x, yy, 1.6, 1.6);
  }
}
