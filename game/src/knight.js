// The knight's move: the one rule that makes this word game different. A word is
// spelled by stepping from letter to letter the way a chess knight moves — two cells
// in one direction and one in the other — never landing on a cell already used.

/** The eight (row, column) steps a knight can take. */
export const KNIGHT_DELTAS = [
  [-2, -1], [-2, 1], [-1, -2], [-1, 2],
  [1, -2], [1, 2], [2, -1], [2, 1],
];

/** Row of cell `index` on a board `size` wide. */
export function rowOf(index, size) {
  return Math.floor(index / size);
}

/** Column of cell `index` on a board `size` wide. */
export function colOf(index, size) {
  return index % size;
}

/** True when cell `to` is one knight's move from cell `from` on a board `size` wide. */
export function isKnightMove(from, to, size) {
  const dr = Math.abs(rowOf(to, size) - rowOf(from, size));
  const dc = Math.abs(colOf(to, size) - colOf(from, size));
  return (dr === 2 && dc === 1) || (dr === 1 && dc === 2);
}

/** Every cell a knight can reach from `index` on a board `size` wide, in fixed order. */
export function knightMovesFrom(index, size) {
  const row = rowOf(index, size);
  const col = colOf(index, size);
  const moves = [];
  for (const [dr, dc] of KNIGHT_DELTAS) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r < size && c >= 0 && c < size) moves.push(r * size + c);
  }
  return moves;
}

/**
 * True when `path` is a legal knight's walk: every step a knight's move, no cell
 * visited twice.
 */
export function isLegalPath(path, size) {
  const seen = new Set();
  for (let i = 0; i < path.length; i += 1) {
    if (seen.has(path[i])) return false;
    seen.add(path[i]);
    if (i > 0 && !isKnightMove(path[i - 1], path[i], size)) return false;
  }
  return true;
}
