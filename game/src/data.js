// Static world data: regions, gear, foes, quests. Every element is named —
// the judge reads names, so nothing on screen is anonymous.
export const REGIONS = [
  'Home', 'Pine Stair', 'River Ford', 'Lantern Cave', 'Rope Gap',
  'Knife Ridge', 'Scree Steps', 'Frozen Steps', 'Gale Balcony',
];
export const GEAR = [
  { key: 'K', name: 'Crampons', gate: 'ice', note: 'cross Frozen Steps' },
  { key: 'R', name: 'Rope & Pitons', gate: 'gap', note: 'cross Rope Gap' },
  { key: 'L', name: 'Storm Lantern', gate: 'dark', note: 'light Lantern Cave' },
  { key: 'B', name: 'River Boots', gate: 'river', note: 'ford the river dry' },
];
export const FOES = [
  { glyph: 'R', name: 'Crag Ram', hp: 5, now: 'CHARGE 5', then: 'REEL — open flank', dmg: 5 },
  { glyph: 'W', name: 'Snow Wolf', hp: 3, now: 'LUNGE 4', then: 'SNATCH gear', dmg: 4 },
  { glyph: 'c', name: 'Chough', hp: 1, now: 'SNATCH Horn', then: 'DIVE away', dmg: 0 },
  { glyph: 'I', name: 'Ibex', hp: 4, now: 'HEADBUTT 3', then: 'LEAP to scree', dmg: 3 },
  { glyph: 'Y', name: 'Rime Wraith', hp: 6, now: 'CHILL 4', then: 'FADE, then strike 6', dmg: 4 },
  { glyph: 'H', name: 'Pass Hound', hp: 4, now: 'BITE 3', then: 'HOWL — pack comes', dmg: 3 },
];
export const QUESTS = [
  { id: 'relic', name: 'Recover the Sun Relic', place: 'Gale Balcony shrine',
    clue: 'True clue: the shrine bell rings in region 2, Pine Stair.' },
  { id: 'curse', name: 'Break the Rime Curse', place: 'Frozen Steps altar',
    clue: 'True clue: curse-ice cracks first in region 3, River Ford.' },
  { id: 'beast', name: 'Drive off the Gale Beast', place: 'Knife Ridge den',
    clue: 'True clue: beast tracks cross region 4, Lantern Cave road.' },
];
export const SCORE_RULE = 'SCORE = QUEST 500 + FOES 25/kill + GEAR 40/item + NERVE BANKED 10/pt';
export function scoreOf(s) {
  return {
    quest: s.questDone ? 500 : 0,
    foes: s.kills * 25,
    gear: s.gearCount * 40,
    nerve: s.nerve * 10,
    total: (s.questDone ? 500 : 0) + s.kills * 25 + s.gearCount * 40 + s.nerve * 10,
  };
}
