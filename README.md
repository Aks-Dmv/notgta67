# notGTA67

**A real-life game where the only quest is showing up.**

A cooperative RL project that began as a New Year's resolution for 2026–7.

notGTA67 is a parody that flips the open-world crime game formula: instead of being rewarded for chaos, you're rewarded for showing up. The planned AI harness would nudge me to go do real things in the real world, scored by a reward function that the AI and I share and tune together, close in spirit to cooperative inverse reinforcement learning (CIRL).

Live at **[notgta67.com](https://notgta67.com)**.

## Design goals

- **Show-up quests.** Every quest is a real-world action: a run, a class, a call, a pickup game. You win by being there.
- **A shared reward function.** The AI and I tune the scoring together as we learn what I actually value.
- **Habits graduate.** Once a habit is mastered it leaves the reward system for good.
- **Hard safety limits nobody can tune.** No quest can be illegal, risky, or cost money. These rules sit outside the reward function.

## The name

- **6→7:** it began as a New Year's resolution for 2026 → 2027 (Season 26→27).
- **"6 7":** the meme from Skrilla's "Doot Doot (6 7)", which is on the GTA VI soundtrack.
- **not:** it's a parody, and it's not that game.

## This repo

[Bandit Bay](index.html) opens directly at the site root. Scroll south to the outdoor [Open Freq](index.html#radio) booth. The Daily Loot starts on approach using browser speech. Tap the DJ to stop or replay. The personal journal, live agents and cooperative learning are design goals.

### Editing the game

Use Node 22 or newer. Run `npm install` once, then `npm run build` and `npm run check`. Serve the root with `python3 -m http.server 8765 --bind 127.0.0.1`. The browser loads the checked-in ES modules directly. Edit `src/*.ts` and commit the regenerated root JavaScript with the sources. TypeScript is the only development dependency.

- **Edit the islands** in [src/layout.ts](src/layout.ts). World positions use 64×64 cells. Each character in `north.rows` or `south.rows` places a 128×128 tile covering 2×2 cells. Use `.` for water, `s` for sand and `g` for grass. For example, change `ggggsgggg` to `ggggsggggs` to add a sandy tip on the east side. Append rows to grow south. When adding a column on the left, subtract two from the origin's x coordinate to keep existing world positions. Rebuild after editing. Press G or load `?grid=1` to inspect the grid.
- **Terrain artwork** lives in `art/cells/shore.png` and `art/cells/grass.png`. Each contains 16 reusable 128×128 tiles. [src/terrain.ts](src/terrain.ts) selects each transition from the four terrain tiles touching a corner, drawing sand and foam first, then grass. Water fills unoccupied cells. The skyline is a separate backdrop. The previous island paintings are unused.
- **Place sprites** by name, column and row. Each actor occupies one cell. Its drawing can extend above the feet or sideways. The image dimensions are independent of collision space. Larger scenery needs room for tree canopies, turbine blades, garden beds, boat hulls or stage equipment. The Captain sheet has three columns (step, idle, opposite step) and two rows (south and north). The pig, cat, DJ and props each have independent layers.
- **Change movement** in [src/bay.ts](src/bay.ts) and the pixel poses in [src/captain.ts](src/captain.ts). Scroll sets a destination on the north–south route. The Captain stays centered and finishes each step before turning. Only landings update radio proximity. The spring in `src/walk.ts` carries velocity across intermediate cells and brakes at the selected destination. One step covers one 64px cell. Press G to see the grid. The cap and duck can extend above the occupied cell. Speech and the tap fallback live in [src/studio.ts](src/studio.ts).

See [AGENTS.md](AGENTS.md) for the handoff and [build notes](handoff/01-state.md) for local testing. The public site uses GitHub Pages with a custom domain (`CNAME`).

Non-commercial personal portfolio project. No ads, no payments, no signups.

---

Parody. Not affiliated with Rockstar Games or Take-Two Interactive.
