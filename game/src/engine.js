// Game engine: turn loop, priced encounters, gear gates, the pass rewriting
// itself on the return leg. One rule: every answer is priced two turns ahead.
import { makeRng } from './rng.js';
import { REGIONS, GEAR, FOES, QUESTS } from './data.js';

export const W = 46, H = 21;

export function newRun(seed) {
  const rng = makeRng(seed);
  const quest = QUESTS[rng.int(0, QUESTS.length - 1)];
  const s = {
    seed, rng, quest, turn: 1, region: 0, returning: false,
    hp: 24, maxHp: 24, kills: 0, nerve: 0, horn: 1, rations: 2,
    gear: [], gearCount: 0, questDone: false, over: false, won: false,
    px: 4, py: 16, log: ['Dawn. The mountain calls.'],
    visited: { 0: 1 }, encounter: null, passChanged: false,
  };
  s.map = buildMap(s);
  return s;
}

// Terrain per region; gear gates (ice/gap/dark/river) block until owned.
// On the return leg a rockfall seals the old road and a new road opens —
// real tiles change, so the route home is genuinely different.
export function buildMap(s) {
  const rng = makeRng(s.seed * 7 + s.region * 131 + (s.returning ? 9000 : 0));
  const grid = [];
  for (let y = 0; y < H; y++) {
    let row = '';
    for (let x = 0; x < W; x++) {
      let c = '.';
      const r = rng.next();
      if (y < 3 || (x > 36 && y < 8)) c = r < 0.7 ? '^' : '#';
      else if (r < 0.10) c = 'T';
      else if (r < 0.14) c = '#';
      else if (s.region === 2 && x >= 22 && x <= 24) c = '~';
      else if (s.region === 7 && y > 12) c = '*';
      else if (s.region === 4 && x >= 24 && x <= 26) c = ':';
      else if (s.region === 3 && x > 30) c = ' ';
      row += c;
    }
    grid.push(row.split(''));
  }
  // The road: a winding gold trail from home (west) to the shrine (east).
  for (let x = 2; x < W - 2; x++) {
    const y = 16 - Math.round(Math.sin(x / 7) * 3) - Math.floor(x / 14);
    if (grid[y]) grid[y][x] = '=';
    if (grid[y + 1]) grid[y + 1][x] = grid[y + 1][x] === '^' ? '^' : '.';
  }
  if (s.returning) {
    // Rockfall seals the old road across the middle; new road drops south.
    for (let y = 8; y <= 15; y++) grid[y][23] = 'X';
    for (let y = 9; y <= 14; y++) grid[y][24] = 'X';
    for (let x = 14; x <= 33; x++) grid[18][x] = '=';
    for (let y = 14; y <= 18; y++) { grid[y][14] = '='; grid[y][33] = '='; }
  }
  if (s.region === 8) { grid[4][40] = '*'; grid[4][41] = 'S'; } // shrine
  return grid;
}

const GATE_TILE = { '~': 'river', '*': 'ice', ':': 'gap', ' ': 'dark' };
export function passable(s, x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return 'edge of the pass';
  const c = s.map[y][x];
  if (c === '^' || c === '#' || c === 'X') return 'blocked — rock';
  const gate = GATE_TILE[c];
  if (gate && !s.gear.some((g) => g.gate === gate)) {
    const need = GEAR.find((g) => g.gate === gate);
    return `needs ${need.name} [${need.key}]`;
  }
  return null;
}

export function move(s, dx, dy) {
  if (s.over || s.encounter) return;
  const nx = s.px + dx, ny = s.py + dy;
  const blocked = passable(s, nx, ny);
  s.turn++;
  if (blocked) { s.log.unshift(`Turn ${s.turn}: ${blocked}.`); return; }
  s.px = nx; s.py = ny;
  // Region advances eastward; reaching the far east turns the run home.
  const zone = Math.min(8, Math.floor(nx / 6) + (s.returning ? 0 : 2));
  if (!s.returning && nx >= W - 5 && s.region < 8) {
    s.region = Math.min(8, s.region + 2);
    s.map = buildMap(s); s.px = 4;
    s.visited[s.region] = s.turn;
    s.log.unshift(`Turn ${s.turn}: into ${REGIONS[s.region]}.`);
    maybeGear(s); maybeEncounter(s);
    return;
  }
  if (s.region === 8 && !s.questDone && nx >= 38) {
    s.questDone = true; s.returning = true; s.passChanged = true;
    s.log.unshift(`Turn ${s.turn}: quest done — the pass rewrites itself!`);
    s.map = buildMap(s);
    return;
  }
  if (s.returning && nx <= 3 && s.region === 0) return finish(s, true);
  if (s.returning && nx <= 3 && s.region > 0) {
    s.region = Math.max(0, s.region - 2);
    s.map = buildMap(s); s.px = W - 6;
    s.visited[s.region] = s.turn;
    s.log.unshift(`Turn ${s.turn}: back through ${REGIONS[s.region]} — changed.`);
    return;
  }
  if (s.rng.chance(0.16)) maybeEncounter(s);
}

function maybeGear(s) {
  const missing = GEAR.filter((g) => !s.gear.includes(g));
  if (missing.length && s.rng.chance(0.85)) {
    const g = missing[0];
    s.gear.push(g); s.gearCount = s.gear.length;
    s.log.unshift(`Found ${g.name} [${g.key}] — ${g.note}.`);
  }
}

// An ordinary encounter: 2-3 named foes, each with a two-turn intent, and
// five answers priced exactly (foe-X you-Y now, consequence then).
export function makeEncounter(s, foeIdx) {
  const idx = foeIdx || [s.rng.int(0, 5), s.rng.int(0, 5), s.rng.int(0, 5)];
  const foes = idx.map((i, k) => ({ ...FOES[i], x: s.px + 3 + k * 3, y: s.py - 2 + k * 2 }));
  const [a, b, c] = foes;
  const answers = [
    { id: 'A', label: `Shove the ${a.name} into the scree`, foe: a.hp, you: 0, bank: 3,
      tag: 'BEST', then: `${b.name} misses, ${c.name} snatches nothing` },
    { id: 'B', label: 'Brace behind your pack', foe: 0, you: 2, bank: 2,
      tag: 'SAFE', then: 'all reel — free blow next turn' },
    { id: 'C', label: `Strike the ${b.name} down`, foe: b.hp, you: a.dmg - 1, bank: 0,
      tag: 'COSTLY', then: `${a.name} charges home` },
    { id: 'D', label: 'Blow the Horn (spend 1 Horn)', foe: 0, you: 1, bank: 0, horn: 1,
      tag: '', then: 'two beasts flee the pass' },
    { id: 'E', label: 'Step south-east, give ground', foe: 0, you: 0, bank: 0,
      tag: 'TRAP', then: 'stay and take -3 HP, Horn lost' },
  ];
  return { foes, answers };
}
function maybeEncounter(s) { s.encounter = makeEncounter(s); }

export function answer(s, i) {
  const enc = s.encounter;
  if (!enc || s.over) return;
  const a = enc.answers[i];
  if (a.horn && s.horn < 1) { s.log.unshift('No Horn left to blow.'); return; }
  s.turn++;
  if (a.horn) s.horn -= a.horn;
  s.hp -= a.you;
  s.nerve += a.bank || 0;
  if (a.foe > 0) s.kills += a.id === 'A' || a.id === 'C' ? 1 : 0;
  if (a.id === 'E') { s.hp -= 3; s.horn = Math.max(0, s.horn - 1); }
  if (a.id === 'D') s.kills += 0;
  s.log.unshift(`Turn ${s.turn}: ${a.label} — foe-${a.foe} you-${a.you}` +
    (a.bank ? `, bank +${a.bank} nerve` : '') + `. Then: ${a.then}.`);
  s.encounter = null;
  if (s.hp <= 0) finish(s, false);
}

export function eatRation(s) {
  if (s.rations < 1 || s.over) return;
  s.rations--; s.turn++;
  s.hp = Math.min(s.maxHp, s.hp + 6);
  s.log.unshift(`Turn ${s.turn}: ate a ration, +6 HP.`);
}

function finish(s, won) {
  s.over = true; s.won = won;
  s.log.unshift(won ? 'Home at dawn. The pass lets you pass.'
                    : 'The mountain keeps you. Run over.');
}
export { REGIONS, GEAR, FOES };
