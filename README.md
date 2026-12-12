# roguelike-deckbuilder-game

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/rerepertiwi-glitch/roguelike-deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/rerepertiwi-glitch/roguelike-deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Mira Rows the Drowned Post** — a lantern-lit roguelike deckbuilder of ink, wax and floodwater.

4:58 a.m. The canal took the street, the street took the post office, and the post office took
everyone who worked there. Mira rows what is left: forty-one letters, one lantern, and a deck she
builds from the flood. The last letter is addressed to her, in her own handwriting. She does not
remember writing it.

Fight toll-keepers whose intents are shown before they land, draft from 38 cards that feed each
other (Kindled fire, Soaked splashes, Wax Seals, saved Ink), choose your road on a branching map
of battles, elites, shops, shrines and rooftops, collect relics and potions, upgrade your best
letter — and deliver the last one to the Postmaster, twice drowned, on floor 9.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static HTTP server. No build step, no network requests: every script,
style and picture is a file under `game/` (all art is SVG drawn by code, all sound is synthesised).

Keyboard and mouse: click a card, then click its glowing target. Keys `1`–`9` play cards,
`E` ends the turn, `D` shows the deck, `M` the map, `H` help, `Esc` closes panels.
Add `?seed=458` to row the same river again.

## Layout

- `game/index.html`, `game/style.css` — the page and its lantern-lit skin
- `game/src/cards.js` — the 38-card pool, relics, potions, upgrade rule
- `game/src/enemies.js` — toll-keepers, elites, the boss, and their readable intents
- `game/src/mapgen.js` — the branching flooded road, every path ending at the boss
- `game/src/combat.js` — combat rules: energy, Block, Kindled/Soaked/Seal/Ink, enemy turns
- `game/src/render.js` — every screen, built from run state
- `game/src/art.js` — all artwork, drawn as code-generated SVG
- `game/src/audio.js` — synthesised paper, wax, water and bell
- `game/src/main.js` — run flow, input, events, shop, rewards
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`, writes the dossier

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
