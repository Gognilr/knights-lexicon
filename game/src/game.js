// The game itself: rounds, the clock, scoring, streaks and hints. It holds no DOM
// and makes no sound; the renderer draws it and main.js plays its events.
import { generateBoard, wordOnPath } from './board.js';
import { isKnightMove } from './knight.js';
import { isKnownWord, pickTargets, CATEGORY_NAMES } from './words.js';
import { createRandom, randomInt, randomPick } from './random.js';
import {
  BONUS_POINTS_PER_LETTER_SQUARED,
  HINT_COST,
  MIN_WORD_LENGTH,
  ROUNDS,
  STREAK_MULTIPLIER_CAP,
  STREAK_STEP,
  STREAK_WINDOW_SECONDS,
  TARGET_POINTS_PER_LETTER_SQUARED,
  TIME_BONUS_PER_SECOND,
  TOTAL_ROUNDS,
} from './config.js';

/** Multiplier for the current streak: 1x, then +0.5 per quick find, up to 3x. */
export function streakMultiplier(streak) {
  return Math.min(1 + (streak - 1) * STREAK_STEP, STREAK_MULTIPLIER_CAP);
}

/**
 * A fresh game. `seed` fixes the boards it deals; without one it is random.
 * `onEvent` hears every event the game raises (select, found-target, round-clear…)
 * so main.js can play the matching sound and the renderer can flash feedback.
 */
export function createGame(seed, onEvent) {
  const rng = createRandom(seed ?? Math.floor(Math.random() * 4294967296));
  const game = {
    screen: 'title',
    round: 1,
    score: 0,
    best: 0,
    timeLeft: 0,
    timeTotal: 0,
    elapsed: 0,
    category: '',
    targets: [],
    foundWords: [],
    path: [],
    streak: 0,
    lastFindElapsed: -Infinity,
    feedback: { kind: 'info', text: 'Find the hidden words before the clock runs out.' },
    hintCell: -1,
    hintsUsed: 0,
    totalFound: 0,
    roundScore: 0,
    timeBonus: 0,
    board: null,
    emit(event, detail) {
      if (onEvent) onEvent(event, detail);
    },
  };

  function setFeedback(kind, text) {
    game.feedback = { kind, text };
  }

  /** Deal round `n` (1-based): a fresh board hiding that round's words. */
  function startRound(n) {
    const config = ROUNDS[n - 1];
    // The hidden words must leave a few spare cells, or no board can hold them.
    const budget = config.size * config.size - 4;
    let category = randomPick(rng, CATEGORY_NAMES);
    let words = pickTargets(category, config.targets, config.minLength, rng, budget);
    let board = generateBoard(config.size, words, rng);
    // A crowded pick can still fail to lay out: re-pick, then fall back to three
    // short everyday words rather than ever leaving the player without a board.
    for (let attempt = 0; board === null && attempt < 12; attempt += 1) {
      words = pickTargets(category, config.targets, config.minLength, rng, budget);
      board = generateBoard(config.size, words, rng);
    }
    if (board === null) {
      category = 'EVERYDAY';
      words = ['CAT', 'DOG', 'SUN'];
      board = generateBoard(config.size, words, rng);
    }
    if (board === null) throw new Error(`no board could hide ${words.join(', ')}`);
    game.round = n;
    game.screen = 'play';
    game.timeTotal = config.seconds;
    game.timeLeft = config.seconds;
    game.elapsed = 0;
    game.category = category;
    game.targets = words.map((word) => ({ word, found: false }));
    game.foundWords = [];
    game.path = [];
    game.streak = 0;
    game.lastFindElapsed = -Infinity;
    game.hintCell = -1;
    game.hintsUsed = 0;
    game.roundScore = 0;
    game.timeBonus = 0;
    game.board = board;
    setFeedback('info', `${config.targets} hidden ${category.toLowerCase()} words. Spell them with knight's moves!`);
    game.emit('round-start', { round: n, category });
  }

  /** Start over from round 1 with a fresh score. */
  function startGame() {
    game.score = 0;
    startRound(1);
  }

  /** The word the selected path spells right now ('' when nothing is selected). */
  function currentWord() {
    if (game.path.length === 0 || game.board === null) return '';
    return wordOnPath(game.board.letters, game.path);
  }

  /**
   * Click a tile: start a path, extend it by a knight's move, tap the last tile to
   * undo it, or tap an earlier tile to rewind the path to there.
   */
  function selectCell(index) {
    if (game.screen !== 'play' || game.board === null) return;
    game.hintCell = -1;
    const path = game.path;
    if (path.length === 0) {
      path.push(index);
      game.emit('select');
      return;
    }
    const last = path[path.length - 1];
    if (index === last) {
      path.pop();
      game.emit('undo');
      return;
    }
    const earlier = path.indexOf(index);
    if (earlier !== -1) {
      game.path = path.slice(0, earlier + 1);
      game.emit('undo');
      return;
    }
    if (isKnightMove(last, index, game.board.size)) {
      path.push(index);
      game.emit('select');
      return;
    }
    setFeedback('bad', 'A knight cannot jump there — two in one direction, one in the other.');
    game.emit('invalid');
  }

  /** Drop the whole path. */
  function clearPath() {
    if (game.path.length === 0) return;
    game.path = [];
    game.hintCell = -1;
    game.emit('undo');
  }

  /** Award `base` points, grown by the streak, and remember the find. */
  function award(word, base, isTarget) {
    const quick = game.elapsed - game.lastFindElapsed <= STREAK_WINDOW_SECONDS;
    game.streak = quick ? game.streak + 1 : 1;
    game.lastFindElapsed = game.elapsed;
    const multiplier = streakMultiplier(game.streak);
    const points = Math.round(base * multiplier);
    game.score += points;
    game.roundScore += points;
    game.totalFound += 1;
    game.foundWords.push({ word, points, target: isTarget, streak: game.streak });
    return { points, multiplier, streak: game.streak };
  }

  /** Submit the selected path as a word. Returns what happened, for the renderer. */
  function submitPath() {
    if (game.screen !== 'play' || game.board === null) return { event: 'ignored' };
    const word = currentWord();
    if (game.path.length < MIN_WORD_LENGTH) {
      setFeedback('bad', `Too short — words need at least ${MIN_WORD_LENGTH} letters.`);
      game.emit('invalid');
      return { event: 'too-short', word };
    }
    if (game.foundWords.some((found) => found.word === word)) {
      setFeedback('bad', `${word} is already found — hunt for a new one.`);
      game.emit('invalid');
      return { event: 'already-found', word };
    }
    if (!isKnownWord(word)) {
      setFeedback('bad', `${word} is not in the word list. Try another path.`);
      game.emit('wrong');
      return { event: 'not-word', word };
    }
    const target = game.targets.find((entry) => entry.word === word);
    const isTarget = target !== undefined;
    const base = (isTarget ? TARGET_POINTS_PER_LETTER_SQUARED : BONUS_POINTS_PER_LETTER_SQUARED) * word.length * word.length;
    const result = award(word, base, isTarget);
    game.path = [];
    if (isTarget) {
      target.found = true;
      const left = game.targets.filter((entry) => !entry.found).length;
      setFeedback('good', `${word} found! +${result.points}${result.multiplier > 1 ? ` (streak x${result.multiplier})` : ''}${left > 0 ? ` — ${left} hidden word${left === 1 ? '' : 's'} left.` : ''}`);
      game.emit('found-target', { word, ...result, left });
    } else {
      setFeedback('good', `Bonus word ${word}! +${result.points}${result.multiplier > 1 ? ` (streak x${result.multiplier})` : ''}`);
      game.emit('found-bonus', { word, ...result });
    }
    if (game.targets.every((entry) => entry.found)) {
      game.timeBonus = Math.ceil(game.timeLeft) * TIME_BONUS_PER_SECOND;
      game.score += game.timeBonus;
      game.roundScore += game.timeBonus;
      game.screen = 'clear';
      game.emit('round-clear', { round: game.round, timeBonus: game.timeBonus, roundScore: game.roundScore });
      return { event: 'round-clear', word, ...result };
    }
    return { event: isTarget ? 'found-target' : 'found-bonus', word, ...result };
  }

  /** Flash the first tile of a hidden word, for HINT_COST points. */
  function useHint() {
    if (game.screen !== 'play' || game.board === null) return;
    const hidden = game.targets.filter((entry) => !entry.found);
    if (hidden.length === 0) return;
    const entry = hidden[randomInt(rng, hidden.length)];
    const path = game.board.placements.get(entry.word);
    if (!path) return;
    game.score = Math.max(0, game.score - HINT_COST);
    game.hintsUsed += 1;
    game.hintCell = path[0];
    setFeedback('info', `Hint: a hidden word starts on the glowing tile. −${HINT_COST} points.`);
    game.emit('hint', { cell: path[0] });
  }

  /** Advance the clock; a timed-out round ends the game. */
  function tick(dt) {
    if (game.screen !== 'play') return;
    game.elapsed += dt;
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      game.screen = 'over';
      setFeedback('bad', 'Out of time!');
      game.emit('timeout');
    }
  }

  /** Move on from a cleared round: the next round, or the victory screen. */
  function nextRound() {
    if (game.round >= TOTAL_ROUNDS) {
      game.screen = 'win';
      game.emit('win');
    } else {
      startRound(game.round + 1);
    }
  }

  /** Back to the title screen. */
  function toTitle() {
    game.screen = 'title';
    game.path = [];
    game.hintCell = -1;
  }

  return {
    state: game,
    startGame,
    startRound,
    selectCell,
    clearPath,
    submitPath,
    useHint,
    tick,
    nextRound,
    toTitle,
    currentWord,
  };
}
