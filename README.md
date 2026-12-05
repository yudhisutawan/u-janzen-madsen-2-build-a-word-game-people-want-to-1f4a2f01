[![Build a Word Game People Want to Play](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yudhisutawan/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yudhisutawan/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# LexiDrop — Build a Word Game People Want to Play

**LexiDrop** is a gravity word game: letter tiles fall one at a time into a
7-column well. Steer each tile with the arrow keys (or click its column) and let
it land — any row that then spells a real English word (3+ letters, left to
right) clears and scores. A golden ★ wildcard tile, every sixth drop, counts as
any letter (+25). Two words in one landing pay DOUBLE. The well fills faster
every 150 points; when a column tops out, the game is over.

The twist: Tetris gravity meets Scrabble rows. You don't pick letters from a
rack — you catch them as they fall and build words under pressure.

## How to play

- **← →** steer the falling tile, **↓** fast drop, **Space** hard drop, or click
  a column to move the tile there. **R** restarts.
- Spell words across a row to clear them. Longer words and rarer letters score
  more (letter points are shown on each tile, Scrabble-style).
- The game is fully offline: static files under `game/`, no network, no build
  step. Open `game/index.html` in desktop Chrome, or serve `game/` with any
  static server.

## Entry

- `game/` — the game (ES modules, no libraries): `src/config.js` (tuning),
  `src/words.js` (dictionary), `src/world.js` (rules, gravity, word scan),
  `src/render.js` (canvas drawing), `src/input.js`, `src/shots.js`
  (screenshot scenes), `src/main.js` (boot + loop).
- `screenshots/` — real renders of the game: title, a word clearing, game over.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library.

Built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
($100, top 50). License: MIT.
