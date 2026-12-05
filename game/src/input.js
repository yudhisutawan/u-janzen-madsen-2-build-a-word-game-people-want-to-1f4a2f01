// Mouse and keyboard input: arrows steer, Down drops fast, Space hard-drops,
// clicking a column moves the falling tile there, R restarts.
import { GRID } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;
export const ACTION_DROP = 4;

/** Convert a client pixel into playfield coordinates using the renderer's view. */
function toField(clientX, clientY, canvas, view) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const px = (clientX - rect.left) * scaleX;
  const py = (clientY - rect.top) * scaleY;
  return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
}

export function createInput(canvas, view) {
  const actions = { value: 0 };
  const held = { left: false, right: false, down: false };
  const clicks = [];

  canvas.addEventListener('pointerdown', (event) => {
    const point = toField(event.clientX, event.clientY, canvas, view);
    const col = Math.floor((point.x - GRID.x) / (GRID.tile + GRID.gap));
    if (col >= 0 && col < GRID.cols && point.y >= GRID.y - 30 && point.y <= GRID.y + GRID.rows * (GRID.tile + GRID.gap)) {
      clicks.push(col);
    } else {
      actions.value |= ACTION_CONFIRM;
    }
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) {
      if (event.code === 'ArrowDown') held.down = true;
      return;
    }
    if (event.code === 'ArrowLeft') held.left = true;
    else if (event.code === 'ArrowRight') held.right = true;
    else if (event.code === 'ArrowDown') held.down = true;
    else if (event.code === 'Space') {
      actions.value |= ACTION_DROP;
      event.preventDefault();
    } else if (event.code === 'Enter') actions.value |= ACTION_CONFIRM;
    else if (event.code === 'KeyR') actions.value |= ACTION_RESTART;
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'ArrowLeft') held.left = false;
    else if (event.code === 'ArrowRight') held.right = false;
    else if (event.code === 'ArrowDown') held.down = false;
  });

  function takeActions() {
    const value = actions.value;
    actions.value = 0;
    return value;
  }

  function takeClicks() {
    return clicks.splice(0, clicks.length);
  }

  return { takeActions, takeClicks, held };
}
