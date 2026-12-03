// Board building: hide each target word along a random knight's walk, then fill the
// remaining cells with letters drawn from everyday English frequencies, so the board
// always holds the hidden words and reads like a plausible jumble of letters.
import { knightMovesFrom } from './knight.js';
import { randomInt } from './random.js';

/** How often each letter appears when filling spare cells (vowels weighted up). */
const FILLER_LETTERS = 'EEEEAAAAIIOOOOUUUUNNRRTTLLSSDDGGGBBCCMMPFHHVVWWYYKJXQZ';

/** Whole-board retries before giving up on a set of targets. */
const BOARD_ATTEMPTS = 300;
/** Walk retries for one word before the whole board is rebuilt. */
const WALK_ATTEMPTS = 400;

/**
 * Try to lay `word` along one knight's walk on the board. Cells already holding a
 * letter must match the word's letter there; a walk that cannot be finished returns
 * null without writing anything.
 */
function tryPlaceWord(word, letters, size, rng) {
  const total = size * size;
  for (let attempt = 0; attempt < WALK_ATTEMPTS; attempt += 1) {
    const start = randomInt(rng, total);
    const path = [start];
    const used = new Set([start]);
    let ok = true;
    for (let i = 1; i < word.length; i += 1) {
      const moves = knightMovesFrom(path[path.length - 1], size).filter((cell) => !used.has(cell));
      if (moves.length === 0) {
        ok = false;
        break;
      }
      const next = moves[randomInt(rng, moves.length)];
      path.push(next);
      used.add(next);
    }
    if (!ok) continue;
    for (let i = 0; i < word.length; i += 1) {
      const cell = path[i];
      if (letters[cell] !== '' && letters[cell] !== word[i]) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    for (let i = 0; i < word.length; i += 1) letters[path[i]] = word[i];
    return path;
  }
  return null;
}

/**
 * Build a board of `size` by `size` hiding `targets` (longest first, so the hardest
 * word gets the emptiest board). Returns the letters, and each word's path, or null
 * when no board could be built for them.
 */
export function generateBoard(size, targets, rng) {
  const ordered = [...targets].sort((a, b) => b.length - a.length);
  for (let attempt = 0; attempt < BOARD_ATTEMPTS; attempt += 1) {
    const letters = new Array(size * size).fill('');
    const placements = new Map();
    let placed = true;
    for (const word of ordered) {
      const path = tryPlaceWord(word, letters, size, rng);
      if (path === null) {
        placed = false;
        break;
      }
      placements.set(word, path);
    }
    if (!placed) continue;
    for (let i = 0; i < letters.length; i += 1) {
      if (letters[i] === '') letters[i] = FILLER_LETTERS[randomInt(rng, FILLER_LETTERS.length)];
    }
    return { letters, size, placements };
  }
  return null;
}

/** The word spelled by `path` on `letters`. */
export function wordOnPath(letters, path) {
  return path.map((cell) => letters[cell]).join('');
}
