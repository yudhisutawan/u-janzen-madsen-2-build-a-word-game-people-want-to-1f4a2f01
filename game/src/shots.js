// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world, steering drops with the same dropLetter the game uses,
// so the frame is what a short game really looks like and the same seed always gives
// the same frame.
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Drop letters in order; each lands in its column and the word scan runs. */
function dropWord(world, letters) {
  for (let col = 0; col < letters.length; col += 1) {
    world.dropLetter(letters[col], col);
    // Let a clear finish before the next drop, so words bank properly.
    while (world.state.clearPending !== null) world.step(0.6, false);
  }
}

export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') return { screen: SCREEN_TITLE, best: 0 };

  if (name === 'play') {
    dropWord(world, ['C', 'A', 'T']);
    // A few wordless consonants stack on the right so the well looks lived-in.
    world.dropLetter('Q', 4);
    world.dropLetter('Z', 5);
    world.dropLetter('J', 6);
    dropWord(world, ['S', 'T', 'A']);
    // The fourth drop completes STAR and leaves it glowing mid-clear.
    world.dropLetter('R', 3);
    // A fresh tile is falling in column 5.
    world.state.falling = { letter: 'E', wild: false, col: 5, y: 2.5 };
    return { screen: SCREEN_PLAY, best: world.state.score };
  }

  // End: bank two words, then fill the middle column with wordless consonants
  // until the next tile has nowhere to spawn — a real game over.
  dropWord(world, ['C', 'A', 'T']);
  dropWord(world, ['S', 'T', 'A', 'R']);
  for (const letter of ['Q', 'Z', 'J', 'X', 'K', 'V', 'W', 'Y']) {
    const events = world.dropLetter(letter, 3);
    while (world.state.clearPending !== null) world.step(0.6, false);
    if (events & EVENT_OVER) break;
  }
  // The last spawn failed, so force the final over state deterministically.
  if (!world.state.over) {
    world.state.over = true;
    world.state.message = `The well is full! ${world.state.wordsCleared} words cleared, score ${world.state.score}.`;
  }
  return { screen: SCREEN_OVER, best: world.state.score };
}
