// Entry: keyboard play. Arrows/HJKL move, A-E answer encounters,
// Q shows gear in the log, R eats a ration, N starts a new seed.
import { newRun, move, answer, eatRation } from './engine.js';
import { draw } from './render.js';
import { seedFromUrl } from './rng.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let state = params.has('shot')
  ? shotState(parseInt(params.get('shot'), 10) || 0)
  : newRun(seedFromUrl());

function frame() { draw(ctx, state); }
frame();

const DIRS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  h: [-1, 0], l: [1, 0], k: [0, -1], j: [0, 1],
  y: [-1, -1], u: [1, -1], b: [-1, 1], n: [1, 1],
};
addEventListener('keydown', (e) => {
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === 'n' && (state.over || e.shiftKey)) {
    state = newRun(Math.floor(Math.random() * 90000) + 1000);
  } else if (state.encounter && 'abcde'.includes(key)) {
    answer(state, 'abcde'.indexOf(key));
  } else if (key === 'r') {
    eatRation(state);
  } else if (key === 'q') {
    state.log.unshift('Gear: ' + (state.gear.map((g) => `${g.name} [${g.key}]`).join(', ') || 'none yet'));
  } else if (DIRS[key]) {
    move(state, DIRS[key][0], DIRS[key][1]);
    e.preventDefault();
  }
  frame();
});
