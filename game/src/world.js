// The well: letter tiles fall one at a time into 7 columns. Steer each tile with the
// arrow keys (or click a column) and let it land; any row that then spells a real word
// (3+ letters, left to right) clears and scores. A golden wildcard tile, every sixth
// drop, counts as any letter. The well fills faster as the level rises; when a column
// tops out, the game is over.
import { BAG, CHAIN_MULTIPLIER, CLEAR_DELAY, GRID, LETTER_POINTS, LEVEL_POINTS, SPEED_BASE, SPEED_PER_LEVEL, WILD_BONUS, WILD_EVERY } from './config.js';
import { WORD_SET } from './words.js';

export const EVENT_CLEAR = 1;
export const EVENT_OVER = 2;
export const EVENT_LEVEL = 4;

export function letterPoints(letter) {
  return LETTER_POINTS[letter] ?? 1;
}

export function createWorld(random) {
  const state = {
    grid: [],
    falling: null,
    next: null,
    dropCount: 0,
    score: 0,
    level: 1,
    wordsFound: [],
    wordsCleared: 0,
    bestChain: 0,
    message: 'Steer the falling tile. Spell words in a row to clear them!',
    lastClear: '',
    clearPending: null,
    over: false,
  };

  function emptyGrid() {
    return Array.from({ length: GRID.rows }, () => new Array(GRID.cols).fill(null));
  }

  function landingRow(col) {
    for (let row = GRID.rows - 1; row >= 0; row -= 1) {
      if (state.grid[row][col] === null) return row;
    }
    return -1;
  }

  function drawLetter() {
    state.dropCount += 1;
    if (state.dropCount % WILD_EVERY === 0) return { letter: '★', wild: true };
    return { letter: BAG[random.intBelow(BAG.length)], wild: false };
  }

  function spawn() {
    state.falling = { ...state.next, col: 3, y: -1 };
    state.next = drawLetter();
    if (landingRow(state.falling.col) < 0) {
      state.falling = null;
      state.over = true;
      state.message = `The well is full! ${state.wordsCleared} words cleared, score ${state.score}.`;
      return EVENT_OVER;
    }
    return 0;
  }

  function reset() {
    state.grid = emptyGrid();
    state.dropCount = 0;
    state.score = 0;
    state.level = 1;
    state.wordsFound = [];
    state.wordsCleared = 0;
    state.bestChain = 0;
    state.message = 'Steer the falling tile. Spell words in a row to clear them!';
    state.lastClear = '';
    state.clearPending = null;
    state.over = false;
    state.next = drawLetter();
    spawn();
  }

  /** All dictionary words in one row's run, longest first, never overlapping. */
  function wordsInRun(cells) {
    const found = [];
    let i = 0;
    while (i < cells.length) {
      let matched = null;
      for (let len = Math.min(6, cells.length - i); len >= 3; len -= 1) {
        const slice = cells.slice(i, i + len);
        const letters = slice.map((c) => c.letter);
        for (const word of WORD_SET) {
          if (word.length !== len) continue;
          let ok = true;
          for (let k = 0; k < len; k += 1) {
            if (letters[k] !== '★' && letters[k] !== word[k]) { ok = false; break; }
          }
          if (ok) { matched = { word, cells: slice.map((c) => c.pos), start: i, len }; break; }
        }
        if (matched) break;
      }
      if (matched) {
        found.push(matched);
        i += matched.len;
      } else i += 1;
    }
    return found;
  }

  /** Scan every row for words; returns the events that happened. */
  function scanRows() {
    const hits = [];
    for (let row = 0; row < GRID.rows; row += 1) {
      let col = 0;
      while (col < GRID.cols) {
        if (state.grid[row][col] === null) { col += 1; continue; }
        const start = col;
        while (col < GRID.cols && state.grid[row][col] !== null) col += 1;
        const cells = [];
        for (let c = start; c < col; c += 1) cells.push({ letter: state.grid[row][c].letter, pos: { row, col: c } });
        for (const hit of wordsInRun(cells)) hits.push(hit);
      }
    }
    if (hits.length === 0) return 0;
    let points = 0;
    const words = [];
    const wordPoints = [];
    let wildUsed = false;
    const cells = [];
    for (const hit of hits) {
      let single = 0;
      for (let k = 0; k < hit.word.length; k += 1) {
        const tile = state.grid[hit.cells[k].row][hit.cells[k].col];
        if (tile.letter === '★') { wildUsed = true; single += 5; }
        else single += letterPoints(hit.word[k]);
      }
      single *= hit.word.length;
      wordPoints.push(single);
      points += single;
      words.push(hit.word);
      cells.push(...hit.cells);
    }
    if (hits.length > 1) points *= CHAIN_MULTIPLIER;
    if (wildUsed) points += WILD_BONUS;
    state.clearPending = { cells, words: words.map((word, i) => ({ word, points: wordPoints[i] })), points, timer: CLEAR_DELAY };
    state.lastClear = hits.length > 1
      ? `${hits.length} WORDS AT ONCE! ${words.join(' + ')}  +${points}`
      : `${words[0]}  +${points}`;
    state.message = state.lastClear;
    return EVENT_CLEAR;
  }

  function applyGravity() {
    for (let col = 0; col < GRID.cols; col += 1) {
      let write = GRID.rows - 1;
      for (let row = GRID.rows - 1; row >= 0; row -= 1) {
        if (state.grid[row][col] !== null) {
          state.grid[write][col] = state.grid[row][col];
          if (write !== row) state.grid[row][col] = null;
          write -= 1;
        }
      }
    }
  }

  function lockTile() {
    const tile = state.falling;
    const row = landingRow(tile.col);
    state.grid[row][tile.col] = { letter: tile.letter, wild: tile.wild };
    state.falling = null;
    const events = scanRows();
    if (events & EVENT_CLEAR) return events;
    return spawn();
  }

  /** Instantly drop a chosen letter into a column (the shots' scripted play). */
  function dropLetter(letter, col, wild = false) {
    if (state.over) return 0;
    state.falling = { letter, wild, col, y: -1 };
    return lockTile();
  }

  function move(direction) {
    if (state.over || state.falling === null) return;
    const nextCol = state.falling.col + direction;
    if (nextCol < 0 || nextCol >= GRID.cols) return;
    const row = Math.max(0, Math.floor(state.falling.y));
    if (state.grid[row] && state.grid[row][nextCol] !== null) return;
    state.falling.col = nextCol;
  }

  function moveTo(col) {
    if (state.over || state.falling === null) return;
    if (col < 0 || col >= GRID.cols) return;
    const row = Math.max(0, Math.floor(state.falling.y));
    if (state.grid[row] && state.grid[row][col] !== null) return;
    state.falling.col = col;
  }

  function hardDrop() {
    if (state.over || state.falling === null) return 0;
    return lockTile();
  }

  function step(dt, softDrop) {
    if (state.over) return 0;
    if (state.clearPending !== null) {
      state.clearPending.timer -= dt;
      if (state.clearPending.timer > 0) return 0;
      const pending = state.clearPending;
      state.clearPending = null;
      for (const cell of pending.cells) state.grid[cell.row][cell.col] = null;
      state.score += pending.points;
      state.wordsCleared += pending.words.length;
      for (const entry of pending.words) state.wordsFound.push(entry);
      state.bestChain = Math.max(state.bestChain, pending.words.length);
      applyGravity();
      const level = Math.floor(state.score / LEVEL_POINTS) + 1;
      let events = 0;
      if (level > state.level) {
        state.level = level;
        state.message = `Level ${level}! The tiles fall faster now.`;
        events |= EVENT_LEVEL;
      }
      return events | spawn();
    }
    if (state.falling === null) return 0;
    const speed = (SPEED_BASE + SPEED_PER_LEVEL * (state.level - 1)) * (softDrop ? 6 : 1);
    state.falling.y += speed * dt;
    if (state.falling.y >= landingRow(state.falling.col)) return lockTile();
    return 0;
  }

  reset();
  return { state, reset, step, move, moveTo, hardDrop, dropLetter };
}
