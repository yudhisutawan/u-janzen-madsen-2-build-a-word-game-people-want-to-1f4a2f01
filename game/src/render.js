// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred. Tiles are flat rounded squares;
// the falling tile casts a soft shadow on the column it will land in, and a word about
// to clear glows green with its points.
import { FIELD, FONT, GRID, PALETTE } from './config.js';
import { letterPoints } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const SIDE = { x: 620, y: 96, width: 596, height: 554 };
const PITCH = GRID.tile + GRID.gap;

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function cellPos(col, row) {
  return { x: GRID.x + col * PITCH, y: GRID.y + row * PITCH };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align = 'center', bold = false) {
    const key = `${size}:${bold ? 1 : 0}`;
    if (!fonts.has(key)) fonts.set(key, `${bold ? '700 ' : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function drawTile(x, y, letter, wild, highlight) {
    roundRect(context, x, y, GRID.tile, GRID.tile, 10);
    if (highlight) {
      context.fillStyle = PALETTE.clear;
    } else if (wild) {
      context.fillStyle = PALETTE.wild;
    } else {
      context.fillStyle = PALETTE.tile;
    }
    context.fill();
    context.lineWidth = 2;
    context.strokeStyle = wild ? PALETTE.wildEdge : PALETTE.tileEdge;
    context.stroke();
    const color = wild ? '#241a00' : PALETTE.text;
    text(letter, x + GRID.tile / 2, y + GRID.tile / 2 + 13, 32, color, 'center', true);
    if (!wild && letter !== '★') {
      text(String(letterPoints(letter)), x + GRID.tile - 12, y + GRID.tile - 8, 13, PALETTE.muted, 'center', true);
    }
  }

  function drawBoard(state, dimmed) {
    roundRect(context, GRID.x - 16, GRID.y - 16, GRID.cols * PITCH - GRID.gap + 32, GRID.rows * PITCH - GRID.gap + 32, 18);
    context.fillStyle = PALETTE.board;
    context.fill();
    // Empty cell slots.
    for (let row = 0; row < GRID.rows; row += 1) {
      for (let col = 0; col < GRID.cols; col += 1) {
        const pos = cellPos(col, row);
        roundRect(context, pos.x, pos.y, GRID.tile, GRID.tile, 10);
        context.fillStyle = '#121c26';
        context.fill();
      }
    }
    const clearing = new Set();
    if (state.clearPending !== null) {
      for (const cell of state.clearPending.cells) clearing.add(`${cell.row},${cell.col}`);
    }
    context.globalAlpha = dimmed ? 0.35 : 1;
    for (let row = 0; row < GRID.rows; row += 1) {
      for (let col = 0; col < GRID.cols; col += 1) {
        const tile = state.grid[row][col];
        if (tile === null) continue;
        const pos = cellPos(col, row);
        drawTile(pos.x, pos.y, tile.letter, tile.wild, clearing.has(`${row},${col}`));
      }
    }
    // The falling tile, with a landing shadow in its column.
    if (state.falling !== null && !dimmed) {
      const tile = state.falling;
      let landing = GRID.rows - 1;
      for (let row = GRID.rows - 1; row >= 0; row -= 1) {
        if (state.grid[row][tile.col] === null) { landing = row; break; }
      }
      const landPos = cellPos(tile.col, landing);
      context.globalAlpha = 0.25;
      roundRect(context, landPos.x, landPos.y, GRID.tile, GRID.tile, 10);
      context.fillStyle = PALETTE.falling;
      context.fill();
      context.globalAlpha = 1;
      const pos = { x: GRID.x + tile.col * PITCH, y: GRID.y + tile.y * PITCH };
      drawTile(pos.x, pos.y, tile.letter, tile.wild, false);
      // Column arrow above the board.
      text('▼', pos.x + GRID.tile / 2, GRID.y - 22, 22, PALETTE.accent, 'center', true);
    }
    context.globalAlpha = 1;
  }

  function drawHud(state, best) {
    text('LEXIDROP', 90, 62, 44, PALETTE.accent, 'left', true);
    text(`SCORE ${state.score}`, 760, 56, 24, PALETTE.text, 'right', true);
    text(`LEVEL ${state.level}`, 920, 56, 24, PALETTE.text, 'right', true);
    text(`WORDS ${state.wordsCleared}`, 1080, 56, 24, PALETTE.link, 'right', true);
    text(`BEST ${Math.max(best, state.score)}`, 1216, 56, 24, PALETTE.muted, 'right');
  }

  function drawSide(state, showProgress) {
    roundRect(context, SIDE.x, SIDE.y, SIDE.width, SIDE.height, 16);
    context.fillStyle = PALETTE.panel;
    context.fill();
    text('HOW TO PLAY', SIDE.x + 24, SIDE.y + 40, 20, PALETTE.accent, 'left', true);
    const lines = [
      '1. Letter tiles fall into the well.',
      '    Steer each one with ← → or click',
      '    its column. ↓ drops it fast.',
      '2. A row that spells a real word',
      '    (3+ letters) clears and scores.',
      '    Two words at once pay DOUBLE.',
      '3. Every 6th tile is a golden ★ —',
      '    it counts as ANY letter (+25).',
      '',
      'THE TWIST: Tetris gravity meets',
      'Scrabble rows — don\'t top out!',
    ];
    lines.forEach((line, i) => text(line, SIDE.x + 24, SIDE.y + 76 + i * 26, 19, PALETTE.text, 'left'));
    if (!showProgress) return;
    const nextY = SIDE.y + 76 + lines.length * 26 + 10;
    text('NEXT TILE', SIDE.x + 24, nextY, 18, PALETTE.muted, 'left', true);
    if (state.next !== null) {
      drawTile(SIDE.x + 24, nextY + 12, state.next.letter, state.next.wild, false);
    }
    text('WORDS FOUND', SIDE.x + 140, nextY, 18, PALETTE.muted, 'left', true);
    const recent = state.wordsFound.slice(-3);
    if (recent.length === 0) text('— none yet —', SIDE.x + 140, nextY + 52, 20, PALETTE.good, 'left', true);
    recent.forEach((entry, i) => {
      text(`${entry.word}`, SIDE.x + 140, nextY + 52 + i * 28, 20, PALETTE.good, 'left', true);
      text(`+${entry.points}`, SIDE.x + 320, nextY + 52 + i * 28, 20, PALETTE.text, 'left', true);
    });
    const barY = SIDE.y + SIDE.height - 24;
    const intoLevel = state.score % 150;
    text(`LEVEL ${state.level}  —  ${intoLevel}/150 to level ${state.level + 1}`, SIDE.x + 24, barY - 14, 18, PALETTE.text, 'left', true);
    const barWidth = SIDE.width - 48;
    context.fillStyle = '#10121c';
    roundRect(context, SIDE.x + 24, barY, barWidth, 12, 6);
    context.fill();
    context.fillStyle = PALETTE.good;
    roundRect(context, SIDE.x + 24, barY, (barWidth * intoLevel) / 150, 12, 6);
    context.fill();
  }

  function drawMessage(state) {
    text(state.message, FIELD.width / 2, 692, 24, state.lastClear !== '' && state.message === state.lastClear ? PALETTE.good : PALETTE.text, 'center', true);
    text('← → steer  •  ↓ fast drop  •  Space hard drop  •  click a column to move  •  R restarts', FIELD.width / 2, 714, 15, PALETTE.muted);
  }

  function drawPanel(title, lines, prompt) {
    context.fillStyle = 'rgba(8, 14, 20, 0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const width = 640;
    const height = 120 + lines.length * 34 + 70;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    roundRect(context, x, y, width, height, 18);
    context.fillStyle = PALETTE.panel;
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = PALETTE.accent;
    context.stroke();
    text(title, FIELD.width / 2, y + 58, 44, PALETTE.accent, 'center', true);
    lines.forEach((line, i) => text(line, FIELD.width / 2, y + 108 + i * 34, 22, PALETTE.text));
    text(prompt, FIELD.width / 2, y + height - 30, 24, PALETTE.accent, 'center', true);
  }

  function draw(state, screen, best) {
    resize();
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    drawHud(state, best);
    if (screen === SCREEN_TITLE) {
      drawBoard(state, true);
      drawSide(state, false);
      drawPanel('LEXIDROP', [
        'Gravity words: steer falling letters,',
        'spell words across a row, watch them pop.',
        'A golden ★ counts as any letter.',
        'Clear two words at once for DOUBLE points.',
        'Don\'t let the well fill to the top!',
      ], 'Press Space or click to start');
      return;
    }
    drawBoard(state, false);
    drawSide(state, true);
    drawMessage(state);
    if (screen === SCREEN_OVER) {
      const words = state.wordsFound.slice(-5).map((e) => e.word).join('  ');
      const lines = [
        `Score ${state.score}  •  ${state.wordsCleared} words cleared  •  Best ${Math.max(best, state.score)}`,
        words === '' ? 'No words cleared — the well won this time.' : `Best words: ${words}`,
      ];
      drawPanel('GAME OVER', lines, 'Press Space or click to play again');
    }
  }

  return { draw, view };
}
