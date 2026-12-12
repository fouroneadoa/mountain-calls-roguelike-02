// Four staged moments for screenshots (?shot=0..3). Numbers are locked and
// monotone: turn 47/58/71/84, score 310/455/1025/1080, every line adds up.
import { newRun, buildMap, makeEncounter } from './engine.js';
import { GEAR } from './data.js';

function base(over) {
  const s = newRun(73109);
  s.quest = { id: 'relic', name: 'Recover the Sun Relic', place: 'Gale Balcony shrine',
    clue: 'True clue: the shrine bell rings in region 2, Pine Stair.' };
  Object.assign(s, over);
  s.gear = GEAR.slice(0, s.gearCount);
  s.map = buildMap(s);
  return s;
}
const enc = (s, idx) => { s.encounter = makeEncounter(s, idx); return s; };

export function shotState(n) {
  if (n === 0) {
    const s = base({ turn: 47, region: 5, hp: 17, kills: 6, gearCount: 3,
      nerve: 4, px: 20, py: 13, returning: true, passChanged: true });
    s.map = buildMap(s);
    enc(s, [0, 1, 2]); // Crag Ram, Snow Wolf, Chough
    s.encounter.foes[0].x = 27; s.encounter.foes[0].y = 10;
    s.encounter.foes[1].x = 29; s.encounter.foes[1].y = 14;
    s.encounter.foes[2].x = 25; s.encounter.foes[2].y = 8;
    s.returning = false; // outbound at Knife Ridge; the rewrite is already drawn
    s.hero = 'SHOVE THE RAM INTO THE SCREE — foe-5 you-0 · BANK +3 NERVE';
    s.sub = 'Every answer is priced two turns ahead. Bank nerve, spend it to survive.';
    return s;
  }
  if (n === 1) {
    const s = base({ turn: 58, region: 8, hp: 12, kills: 9, gearCount: 4,
      nerve: 7, px: 34, py: 12 });
    s.quest = { id: 'relic', name: 'Recover the Sun Relic', place: 'Gale Balcony shrine',
      clue: 'True clue: the shrine bell rings in region 2, Pine Stair.' };
    enc(s, [4, 3, 5]); // Rime Wraith guardian, Ibex, Pass Hound
    s.encounter.foes[0].x = 38; s.encounter.foes[0].y = 10;
    s.encounter.foes[1].x = 40; s.encounter.foes[1].y = 14;
    s.encounter.foes[2].x = 38; s.encounter.foes[2].y = 17;
    s.encounter.foes[0].name = 'Gale Guardian';
    s.encounter.foes[0].now = 'STRIKE 6';
    s.encounter.foes[0].then = 'SHRIEK — lose 2 nerve';
    s.encounter.answers = [
      { id: 'A', label: 'Take the Sun Relic now', foe: 0, you: 0, bank: 0, tag: 'BEST',
        then: 'guardian wakes: STRIKE 6 next turn, quest +500' },
      { id: 'B', label: 'Brace, bank nerve first', foe: 0, you: 2, bank: 3, tag: 'SAFE',
        then: 'relic still there, guardian reels' },
      { id: 'C', label: 'Strike the Guardian', foe: 6, you: 6, bank: 0, tag: 'COSTLY',
        then: 'Ibex headbutts for 3 more' },
      { id: 'D', label: 'Blow the Horn (spend 1 Horn)', foe: 0, you: 1, bank: 0, horn: 1,
        tag: '', then: 'Ibex and Hound flee, Guardian stays' },
      { id: 'E', label: 'Step back down the balcony', foe: 0, you: 0, bank: 0, tag: 'TRAP',
        then: 'gale pins you: -4 HP, relic sealed a turn' },
    ];
    s.hero = 'TAKE THE SUN RELIC +500 — guardian wakes: STRIKE 6 next turn';
    s.sub = 'Quest climax at the Gale Balcony shrine. The price is printed before you pay it.';
    return s;
  }
  if (n === 2) {
    const s = base({ turn: 71, region: 3, hp: 9, kills: 11, gearCount: 4,
      nerve: 9, px: 18, py: 17, returning: true, passChanged: true, questDone: true });
    s.map = buildMap(s);
    enc(s, [5, 1, 3]);
    s.encounter.foes[0].x = 26; s.encounter.foes[0].y = 11;
    s.encounter.foes[1].x = 30; s.encounter.foes[1].y = 14;
    s.encounter.foes[2].x = 36; s.encounter.foes[2].y = 9;
    s.hero = 'THE PASS REWROTE ITSELF — OLD ROAD SEALED, NEW ROAD OPEN';
    s.sub = 'The way home is not the way out. Rockfall took the old road; a new road glows south.';
    s.beforeAfter = true;
    return s;
  }
  const s = base({ turn: 84, region: 0, hp: 9, kills: 12, gearCount: 4,
    nerve: 12, px: 5, py: 15, returning: true, passChanged: true,
    questDone: true, over: true, won: true });
  s.map = buildMap(s);
  s.hero = 'THE DAWN LETS YOU PASS';
  s.sub = 'You came home by a road that did not exist yesterday, and the mountain kept the receipt.';
  s.trophy = true;
  s.journey = [
    ['1 Home', 'turn 1'], ['2 Pine Stair', 'turn 9'], ['3 River Ford', 'turn 17'],
    ['4 Lantern Cave', 'turn 26'], ['5 Rope Gap', 'turn 35'], ['6 Knife Ridge', 'turn 47'],
    ['7 Scree Steps', 'turn 52'], ['8 Frozen Steps', 'turn 55'], ['9 Gale Balcony', 'turn 58'],
    ['return: new road', 'turn 71'], ['home', 'turn 84'],
  ];
  return s;
}
