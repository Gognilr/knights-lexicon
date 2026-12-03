// The screenshot scenes behind ?shot=start|play|found|end. Each one plays the real
// rules forward from a fresh board for a fixed seed, so the frame is what a short
// game really looks like and the same seed always gives the same frame.
import { MIN_WORD_LENGTH } from './config.js';

/** Play the word at `path` (a knight's walk of cells) through the real rules. */
function playWord(game, path) {
  for (const cell of path) game.selectCell(cell);
  return game.submitPath();
}

/**
 * Set the game to the named scene and return the screen to draw over it.
 * start: the title screen. play: mid-round, two words found and a third half
 * spelled. found: a word just found, streak running. end: the round cleared.
 */
export function stageShot(name, game) {
  const state = game.state;
  if (name === 'play' || name === 'found') {
    game.startGame();
    if (name === 'found') game.nextRound();
    const targets = [...state.targets];
    const found = name === 'play' ? 2 : 3;
    for (let i = 0; i < Math.min(found, targets.length); i += 1) {
      playWord(game, state.board.placements.get(targets[i].word));
    }
    if (name === 'play') {
      const next = targets[Math.min(found, targets.length - 1)];
      const path = state.board.placements.get(next.word);
      const show = Math.min(3, path.length);
      for (let i = 0; i < show; i += 1) game.selectCell(path[i]);
      state.timeLeft = 47;
    } else {
      state.timeLeft = 52;
    }
    return;
  }
  if (name === 'end') {
    game.startGame();
    const targets = [...state.targets];
    for (let i = 0; i < targets.length - 1; i += 1) {
      playWord(game, state.board.placements.get(targets[i].word));
    }
    // Freeze the clock before the last word, so the time bonus is a round number.
    state.timeLeft = 41;
    playWord(game, state.board.placements.get(targets[targets.length - 1].word));
    return;
  }
  // start, or any other name: the title screen, as a returning player sees it.
  game.toTitle();
  if (state.best === 0) state.best = 1240;
}
