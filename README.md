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

- **Place a sprite** in [src/layout.ts](src/layout.ts). Each entry gives its frame name, bottom-center column, bottom row and width in grid cells. Each cell is 64 logical pixels. Fractional coordinates allow a gull to stand on the barrel rim. Entries draw in order, so the DJ goes after the decks.
- **Change the art** in the transparent sheets under `art/`. Frame rectangles use source pixels. [src/scene.ts](src/scene.ts) loads each sheet once. The two empty terrain paintings are sampled into 16×16 and 16×5 grids. The water behind them is CSS. Each prop gets its own canvas identified by `data-sprite`. Move one with CSS translate or redraw just its frame. The guinea pig is attached to the HTML year so the paws scale with the text.
- **Change movement** in [src/bay.ts](src/bay.ts) and the pixel poses in [src/captain.ts](src/captain.ts). The player stays centered. The scroll range and radio proximity are in grid cells. Speech and the tap fallback live in [src/studio.ts](src/studio.ts).

See [AGENTS.md](AGENTS.md) for the handoff and [build notes](handoff/01-state.md) for local testing. The public site uses GitHub Pages with a custom domain (`CNAME`).

Non-commercial personal portfolio project. No ads, no payments, no signups.

---

Parody. Not affiliated with Rockstar Games or Take-Two Interactive.
