// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The well: 7 columns, 8 rows. */
export const GRID = { cols: 7, rows: 8, x: 90, y: 96, tile: 64, gap: 6 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Falling speed in cells per second, and how much each level adds. */
export const SPEED_BASE = 2.0;
export const SPEED_PER_LEVEL = 0.35;
/** Points to the next level. */
export const LEVEL_POINTS = 150;
/** Every Nth tile is a golden wildcard. */
export const WILD_EVERY = 6;
/** Seconds a found word glows before its tiles pop. */
export const CLEAR_DELAY = 0.5;

/** Letter points, Scrabble-style: common letters are worth 1. */
export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};
/** A word containing a wildcard pays this bonus. */
export const WILD_BONUS = 25;
/** Two or more words in one landing pay this multiplier. */
export const CHAIN_MULTIPLIER = 2;

/** Letter bag weights: common letters come up more often. */
export const BAG =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

export const PALETTE = {
  backdrop: '#101820',
  board: '#182430',
  panel: '#1f2f3e',
  tile: '#2e4a63',
  tileEdge: '#3d5f7d',
  wild: '#f2b544',
  wildEdge: '#d99420',
  falling: '#5fb4d6',
  clear: '#3fae6a',
  text: '#eef1f5',
  muted: '#93a5b5',
  accent: '#7dd3fc',
  good: '#3fae6a',
  bad: '#e5534b',
  link: '#f2c94c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'lexidrop.best';
