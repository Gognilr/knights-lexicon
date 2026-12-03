// Boot and the one loop: the game advances in fixed 1/60 s steps, the renderer
// paints what is there, and the clock ticks only while a round is being played.
//
// ?seed=N fixes the boards. ?shot=start|play|found|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createGame } from './game.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';
import {
  isMuted,
  playClear,
  playFound,
  playSelect,
  playTarget,
  playTick,
  playTimeout,
  playUndo,
  playWrong,
  toggleMute,
} from './sound.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

let savedBest = readBest();
function saveBest(value) {
  savedBest = value;
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

/** Screen readers (and anyone watching the page's text) hear the big moments. */
function announce(message) {
  status.textContent = message;
}

const game = createGame(seed, onGameEvent);
game.state.best = savedBest;

function onGameEvent(event) {
  if (event === 'select') playSelect();
  else if (event === 'undo') playUndo();
  else if (event === 'invalid') playUndo();
  else if (event === 'wrong') playWrong();
  else if (event === 'found-bonus') playFound();
  else if (event === 'found-target') playTarget();
  else if (event === 'round-clear') playClear();
  else if (event === 'win') playClear();
  else if (event === 'timeout') playTimeout();
  else if (event === 'hint') playSelect();
  if (event === 'round-start') announce(`Round ${game.state.round}. Find the hidden words.`);
  else if (event === 'found-target' || event === 'found-bonus') announce(game.state.feedback.text);
  else if (event === 'round-clear') announce(`Round ${game.state.round} cleared!`);
  else if (event === 'timeout') announce(`Out of time. Score ${game.state.score}.`);
  else if (event === 'win') announce(`You win! Final score ${game.state.score}.`);
}

const renderer = createRenderer(document, {
  onTile: (index) => game.selectCell(index),
  onSubmit: () => game.submitPath(),
  onClear: () => game.clearPath(),
  onHint: () => game.useHint(),
  onStart: () => {
    game.startGame();
    announce(`Round 1. Find the hidden words.`);
  },
  onNext: () => game.nextRound(),
  onRetry: () => {
    game.startGame();
    announce(`Round 1. Find the hidden words.`);
  },
  onTitle: () => game.toTitle(),
  onMute: () => {
    toggleMute();
    announce(isMuted() ? 'Sound off.' : 'Sound on.');
  },
});

createInput(
  {
    selectCursor: () => game.selectCell(renderer.cursor),
    submit: () => game.submitPath(),
    undoLast: () => {
      const path = game.state.path;
      if (path.length > 0) game.selectCell(path[path.length - 1]);
    },
    clearPath: () => game.clearPath(),
    hint: () => game.useHint(),
    toggleMute: () => toggleMute(),
    moveCursor: (dr, dc) => renderer.moveCursor(dr, dc),
    pathLength: () => game.state.path.length,
    primary: () => {
      const screen = game.state.screen;
      if (screen === 'title' || screen === 'over' || screen === 'win') game.startGame();
      else if (screen === 'clear') game.nextRound();
    },
  },
  () => game.state.screen,
);

function runShot(name) {
  stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.render(game.state, game.currentWord());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();
  let lastWholeSecond = -1;

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      const before = game.state.timeLeft;
      game.tick(STEP);
      accumulator -= STEP;
      const whole = Math.ceil(game.state.timeLeft);
      if (game.state.screen === 'play' && game.state.timeLeft <= 10 && whole !== lastWholeSecond) {
        lastWholeSecond = whole;
        if (before > game.state.timeLeft) playTick();
      }
    }
    if (game.state.score > savedBest) saveBest(game.state.score);
    renderer.render(game.state, game.currentWord());
  }

  announce("Knight's Lexicon. Press Space or click Start to play.");
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
