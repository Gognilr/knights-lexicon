// Input: keyboard and the buttons the renderer does not own. Mouse clicks on tiles
// are wired by the renderer; this module owns the keys, so the whole game is
// playable without a mouse.
//
//   Arrows move the cursor · Space picks the tile under it · Enter submits a word
//   Backspace undoes one tile · Esc clears the path · H hints · M mutes
//   Space or Enter on a menu screen presses its big button.
import { MIN_WORD_LENGTH } from './config.js';

/**
 * Wire the keyboard. `actions` is what each key does: selectCursor, submit,
 * undoLast, clearPath, hint, toggleMute, primary (the big button of the current
 * menu screen) and moveCursor(dr, dc). `readScreen` answers the current screen.
 */
export function createInput(actions, readScreen) {
  function onKeyDown(event) {
    const screen = readScreen();
    const key = event.key;
    if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault();
      if (screen !== 'play') return;
      const dr = key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0;
      const dc = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0;
      actions.moveCursor(dr, dc);
      return;
    }
    if (key === ' ') {
      event.preventDefault();
      if (screen === 'play') actions.selectCursor();
      else actions.primary();
      return;
    }
    if (key === 'Enter') {
      event.preventDefault();
      if (screen === 'play') {
        if (actions.pathLength() >= MIN_WORD_LENGTH) actions.submit();
        else actions.selectCursor();
      } else {
        actions.primary();
      }
      return;
    }
    if (key === 'Backspace') {
      event.preventDefault();
      if (screen === 'play') actions.undoLast();
      return;
    }
    if (key === 'Escape') {
      if (screen === 'play') actions.clearPath();
      return;
    }
    if (key === 'h' || key === 'H') {
      if (screen === 'play') actions.hint();
      return;
    }
    if (key === 'm' || key === 'M') {
      actions.toggleMute();
    }
  }

  document.addEventListener('keydown', onKeyDown);
  return { destroy() { document.removeEventListener('keydown', onKeyDown); } };
}
