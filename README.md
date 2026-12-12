# The Pass Rewrites Itself — an ASCII roguelike

[![competition](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/c/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/fouroneadoa/mountain-calls-roguelike-02/rank.svg)](https://make.fun/c/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/fouroneadoa/mountain-calls-roguelike-02/reward.svg)](https://make.fun/c/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

One rule: **every answer is priced two turns ahead — bank nerve, spend it to survive.**
Cross 9 named regions at golden dawn, recover the quest prize, and come home by a
road that did not exist yesterday: the pass rewrites itself on the return leg,
rockfall sealing the old road while a new road opens south.

- Ordinary encounters: 3 named foes with two-turn intents, 5 answers priced
  exactly (`foe-X you-Y`, then-consequence), BEST / SAFE / COSTLY / TRAP labels.
- Score = QUEST 500 + FOES 25/kill + GEAR 40/item + NERVE BANKED 10/pt.
- 4 named gear items gate terrain (Crampons, Rope & Pitons, Storm Lantern,
  River Boots); 1 quest per seed (relic / curse / beast) with a true clue.
- Seeded RNG: the seed drives quest, layout and foe rolls.
- Death ends the run with an outcome screen; home at dawn shows the trophy
  breakdown and the 9-region journey log.

## Play

Open `game/index.html` in a desktop browser (no network needed), or
`node serve.ts` and visit the printed port.

Keys: arrows / HJKL move · A–E answer an encounter · Q gear · R eat ration ·
N new seed (after the run ends, or Shift+N anytime).

## Layout

- `game/src/data.js` — regions, gear, foes, quests, score rule
- `game/src/engine.js` — turn loop, priced encounters, gear gates, pass rewrite
- `game/src/render.js` — dawn-on-snow canvas rendering
- `game/src/shots.js` — the four staged screenshot moments
- `game/src/rng.js`, `game/src/main.js` — seeded RNG, keyboard entry
- `main.ts` — hand-in program (copies game/ + screenshots/, writes dossier.json)
- `vendor/makefun-game.ts` — make.fun's game library, unchanged

Art: original ASCII drawn in code; no external assets.
