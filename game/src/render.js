// The renderer: everything the player sees, as plain DOM. It builds the board and
// the panels once, then repaints them from the game state whenever it changes.
import { MIN_WORD_LENGTH, TOTAL_ROUNDS } from './config.js';
import { knightMovesFrom } from './knight.js';
import { streakMultiplier } from './game.js';
import { isMuted } from './sound.js';

/** Format seconds as m:ss. */
function clock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** A row of dots spelling a hidden word's length, with its checkmark when found. */
function targetRow(entry) {
  const blanks = '●'.repeat(entry.word.length);
  return `<li class="${entry.found ? 'found' : ''}"><span class="dots">${entry.found ? entry.word : blanks}</span><span class="check">${entry.found ? '✓' : ''}</span></li>`;
}

/**
 * Build the renderer inside `root` (the page's <main> and overlay). Callbacks wire
 * the buttons and tiles back to the game: onTile, onSubmit, onClear, onHint,
 * onStart, onNext, onRetry, onTitle and onMute.
 */
export function createRenderer(root, callbacks) {
  const overlay = root.querySelector('#overlay');
  const boardEl = root.querySelector('#board');
  const wordEl = root.querySelector('#wordline .word');
  const submitBtn = root.querySelector('#submitBtn');
  const clearBtn = root.querySelector('#clearBtn');
  const hintBtn = root.querySelector('#hintBtn');
  const feedbackEl = root.querySelector('#feedback');
  const scoreEl = root.querySelector('#score');
  const bestEl = root.querySelector('#best');
  const roundEl = root.querySelector('#roundLabel');
  const categoryEl = root.querySelector('#category');
  const targetsEl = root.querySelector('#targets');
  const foundEl = root.querySelector('#foundList');
  const foundEmptyEl = root.querySelector('#foundEmpty');
  const streakEl = root.querySelector('#streak');
  const timerFillEl = root.querySelector('#timerFill');
  const clockEl = root.querySelector('#clock');
  const muteBtn = root.querySelector('#muteBtn');

  let tiles = [];
  let boardSize = 0;
  let cursor = -1;
  let lastSignature = '';

  function buildBoard(size) {
    boardSize = size;
    boardEl.style.setProperty('--size', String(size));
    boardEl.innerHTML = '';
    tiles = [];
    for (let i = 0; i < size * size; i += 1) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'tile';
      tile.setAttribute('aria-label', `tile ${i + 1}`);
      tile.addEventListener('click', () => callbacks.onTile(i));
      tile.addEventListener('mouseenter', () => {
        cursor = i;
        paintCursor();
      });
      boardEl.appendChild(tile);
      tiles.push(tile);
    }
    cursor = Math.floor((size * size) / 2);
  }

  function paintCursor() {
    tiles.forEach((tile, i) => tile.classList.toggle('cursor', i === cursor));
  }

  /** Move the keyboard cursor by (dr, dc), clamped to the board. */
  function moveCursor(dr, dc) {
    if (boardSize === 0) return;
    const row = Math.floor(cursor / boardSize) + dr;
    const col = (cursor % boardSize) + dc;
    const clampedRow = Math.max(0, Math.min(boardSize - 1, row));
    const clampedCol = Math.max(0, Math.min(boardSize - 1, col));
    cursor = clampedRow * boardSize + clampedCol;
    paintCursor();
  }

  /** Confetti pieces over the overlay, for a cleared round. */
  function confetti() {
    const layer = document.createElement('div');
    layer.className = 'confetti';
    const colors = ['#d9a441', '#2e7d5b', '#f7f1e3', '#b4452f', '#7a5fb0'];
    for (let i = 0; i < 48; i += 1) {
      const piece = document.createElement('i');
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.6}s`;
      piece.style.animationDuration = `${1.6 + Math.random() * 1.4}s`;
      layer.appendChild(piece);
    }
    overlay.appendChild(layer);
    window.setTimeout(() => layer.remove(), 3600);
  }

  function screenTitle(state) {
    return `
      <div class="panel title-panel">
        <div class="knight">♞</div>
        <h1>Knight&rsquo;s Lexicon</h1>
        <p class="tagline">Every word is a knight&rsquo;s move.</p>
        <div class="howto">
          <h2>How to play</h2>
          <ol>
            <li><b>Find the hidden words.</b> Each round hides a few words on the board — their lengths are listed on the left, with their category on top.</li>
            <li><b>Spell with knight&rsquo;s moves.</b> Click a letter, then jump like a chess knight: two squares in one direction, one in the other. The glowing tiles are your legal jumps.</li>
            <li><b>Beat the clock.</b> Find every hidden word before time runs out. Any other real word scores bonus points, and quick finds in a row build a streak multiplier up to &times;3.</li>
          </ol>
          <p class="controls-line"><b>Mouse:</b> click tiles to spell &middot; <b>Keyboard:</b> arrows move, Space picks a tile, Enter submits, Esc clears, H hints (&minus;50)</p>
        </div>
        <button class="big-btn" id="startBtn" type="button">Start round 1</button>
        ${state.best > 0 ? `<p class="best-line">Best score: <b>${state.best}</b></p>` : '<p class="best-line">No score yet — the board is waiting.</p>'}
      </div>`;
  }

  function screenClear(state) {
    const last = state.round >= TOTAL_ROUNDS;
    const found = state.foundWords.filter((entry) => entry.target);
    return `
      <div class="panel">
        <div class="knight small">♞</div>
        <h1>Round ${state.round} cleared!</h1>
        <p class="tagline">All ${found.length} hidden words found — nice riding.</p>
        <dl class="breakdown">
          <div><dt>Words this round</dt><dd>${state.roundScore - state.timeBonus} pts</dd></div>
          <div><dt>Time bonus (${Math.ceil(state.timeLeft)}s left)</dt><dd>+${state.timeBonus} pts</dd></div>
          <div><dt>Round total</dt><dd><b>${state.roundScore} pts</b></dd></div>
          <div><dt>Score so far</dt><dd><b>${state.score} pts</b></dd></div>
        </dl>
        <button class="big-btn" id="nextBtn" type="button">${last ? 'See your final score' : `Start round ${state.round + 1}`}</button>
      </div>`;
  }

  function screenOver(state) {
    const missed = state.targets.filter((entry) => !entry.found).map((entry) => entry.word);
    return `
      <div class="panel">
        <div class="knight small dim">♞</div>
        <h1>Out of time!</h1>
        <p class="tagline">The clock caught you on round ${state.round}.</p>
        ${missed.length > 0 ? `<p class="missed">Still hidden: <b>${missed.join(' · ')}</b></p>` : ''}
        <dl class="breakdown">
          <div><dt>Score</dt><dd><b>${state.score} pts</b></dd></div>
          <div><dt>Best</dt><dd><b>${Math.max(state.best, state.score)} pts</b></dd></div>
        </dl>
        <button class="big-btn" id="retryBtn" type="button">Try again</button>
        <button class="ghost-btn" id="titleBtn" type="button">Back to title</button>
      </div>`;
  }

  function screenWin(state) {
    return `
      <div class="panel">
        <div class="knight">♞</div>
        <h1>Lexicon Master!</h1>
        <p class="tagline">All five rounds cleared — every hidden word found, every clock beaten.</p>
        <dl class="breakdown">
          <div><dt>Final score</dt><dd><b>${state.score} pts</b></dd></div>
          <div><dt>Words found</dt><dd><b>${state.totalFound}</b></dd></div>
          <div><dt>Hints used</dt><dd><b>${state.hintsUsed}</b></dd></div>
        </dl>
        <button class="big-btn" id="retryBtn" type="button">Play again</button>
        <button class="ghost-btn" id="titleBtn" type="button">Back to title</button>
      </div>`;
  }

  /** Paint one screen of the overlay, or hide it while playing. */
  function paintOverlay(state) {
    if (state.screen === 'play') {
      overlay.classList.add('hidden');
      overlay.innerHTML = '';
      return;
    }
    overlay.classList.remove('hidden');
    if (state.screen === 'title') overlay.innerHTML = screenTitle(state);
    else if (state.screen === 'clear') overlay.innerHTML = screenClear(state);
    else if (state.screen === 'over') overlay.innerHTML = screenOver(state);
    else if (state.screen === 'win') overlay.innerHTML = screenWin(state);
    const startBtn = overlay.querySelector('#startBtn');
    if (startBtn) startBtn.addEventListener('click', callbacks.onStart);
    const nextBtn = overlay.querySelector('#nextBtn');
    if (nextBtn) nextBtn.addEventListener('click', callbacks.onNext);
    const retryBtn = overlay.querySelector('#retryBtn');
    if (retryBtn) retryBtn.addEventListener('click', callbacks.onRetry);
    const titleBtn = overlay.querySelector('#titleBtn');
    if (titleBtn) titleBtn.addEventListener('click', callbacks.onTitle);
    if (state.screen === 'clear') confetti();
  }

  /** Repaint everything from the game state. Cheap enough to call every frame. */
  function render(state, currentWord) {
    if (state.board !== null && state.board.size !== boardSize) buildBoard(state.board.size);
    scoreEl.textContent = String(state.score);
    bestEl.textContent = String(Math.max(state.best, state.score));
    roundEl.textContent = state.screen === 'title' ? 'Ready' : `Round ${state.round} / ${TOTAL_ROUNDS}`;
    categoryEl.textContent = state.category ? state.category : '—';
    clockEl.textContent = clock(state.timeLeft);
    const fraction = state.timeTotal > 0 ? Math.max(0, state.timeLeft / state.timeTotal) : 0;
    timerFillEl.style.width = `${fraction * 100}%`;
    timerFillEl.classList.toggle('low', state.timeLeft <= 10 && state.screen === 'play');
    muteBtn.textContent = isMuted() ? '🔇 Sound off' : '🔊 Sound on';

    const signature = [
      state.screen, state.round, state.category,
      state.targets.map((entry) => `${entry.word}:${entry.found ? 1 : 0}`).join(','),
      state.foundWords.map((entry) => entry.word).join(','),
      state.streak, state.feedback.text,
    ].join('|');
    if (signature !== lastSignature) {
      lastSignature = signature;
      targetsEl.innerHTML = state.targets.map(targetRow).join('');
      foundEl.innerHTML = state.foundWords.map((entry) => `<li class="${entry.target ? 'target' : 'bonus'}"><span>${entry.word}</span><span>+${entry.points}</span></li>`).join('');
      foundEmptyEl.classList.toggle('hidden', state.foundWords.length > 0);
      const multiplier = streakMultiplier(Math.max(1, state.streak));
      streakEl.textContent = state.streak > 1
        ? `🔥 Streak x${multiplier} — ${state.streak} quick finds in a row`
        : 'Find words quickly, one after another, to build a streak.';
      feedbackEl.textContent = state.feedback.text;
      feedbackEl.className = `feedback ${state.feedback.kind}`;
      paintOverlay(state);
    }

    wordEl.textContent = currentWord || '—';
    const ready = currentWord.length >= MIN_WORD_LENGTH;
    submitBtn.disabled = !ready || state.screen !== 'play';
    clearBtn.disabled = currentWord.length === 0 || state.screen !== 'play';
    hintBtn.disabled = state.screen !== 'play';

    if (state.board !== null) {
      const reachable = new Set();
      if (state.path.length > 0) {
        for (const cell of knightMovesFrom(state.path[state.path.length - 1], state.board.size)) {
          if (!state.path.includes(cell)) reachable.add(cell);
        }
      }
      tiles.forEach((tile, i) => {
        tile.textContent = state.board.letters[i];
        const order = state.path.indexOf(i);
        tile.classList.toggle('selected', order !== -1);
        tile.classList.toggle('reachable', reachable.has(i));
        tile.classList.toggle('hint', i === state.hintCell);
        tile.dataset.order = order === -1 ? '' : String(order + 1);
      });
      paintCursor();
    }
  }

  submitBtn.addEventListener('click', callbacks.onSubmit);
  clearBtn.addEventListener('click', callbacks.onClear);
  hintBtn.addEventListener('click', callbacks.onHint);
  muteBtn.addEventListener('click', callbacks.onMute);

  return { render, moveCursor, get cursor() { return cursor; } };
}
