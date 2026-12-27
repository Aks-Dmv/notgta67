# Start here · notGTA67

## Current build on bandits-v0.1

The current build supersedes the old walkthrough below. Start at index.html. Native vertical scrolling moves the Captain south from the guinea pig intro island to Open Freq, an outdoor DJ playing The Daily Loot. No turn or navigation buttons. The linked 2026 and raised 7 end the sentence over the paws. Keep the HTML text accessible. Edit TypeScript under src/ and commit the compiled root JavaScript alongside it. Run npm install, npm run build and npm run check. src/layout.ts owns the 64-pixel grid with 2×2 terrain tiles, named sprite placements and scenery footprints. src/scene.ts assembles terrain cells and independent sprites from art/cells. src/captain.ts draws the player. src/bay.ts handles native scroll and walking. src/studio.ts handles proximity and speech. See README.md for the asset workflow. play.html and studio.html redirect old URLs. Verify desktop and narrow phone views, both scroll directions, reduced motion and the tap fallback for blocked speech. Keep public content fictional.

## Historical handoff

Handoff from 25 December 2026. Read [current state](handoff/01-state.md) first. Run `git status -sb` and `git log -6 --oneline` before changing anything. The working implementation is on **bandits-v0.1**. A different checkout of main may have only the landing page. Trust the files and the latest user instruction over this snapshot.

**The game that slowly becomes your autobiography.** The tiny public demo tests whether moving around a pixel island feels natural. A visitor should discover a turn, walk into Muse FM and smile. The larger idea is a private playable journal where people and AI companions cooperate on goals the player chooses.

## Where to resume

1. Read [the playtest and decisions](handoff/01-state.md) and [design intent](handoff/02-world.md). Inspect play.html, bay.js, bay.css, studio.html and studio.js. The public landing page is index.html.
2. First verify the build visually and play it. Prior checks simulated inputs. Report what you actually tested. The biggest question is whether a new visitor discovers the east turn without instruction.
3. Preserve the small scope. One island route, four directions, one station, one channel. No automatic right turn on a downward scroll. No sign-in, personal data, live agents or new services needed for this test.
4. Use [the archive](handoff/03-crew.md) for tone and ideas. Ideas are not assignments. Avoid silently reintroducing retired mechanics.

## Conversation archive

- [01 · Build, history, quality checks and recovery](handoff/01-state.md)
- [02 · World, controls, public/private boundary and alternative designs](handoff/02-world.md)
- [03 · Bandit characters, dialogue, branding and town construction](handoff/03-crew.md)
- [04 · Radio, cinematics, daily reflection and the playable autobiography](handoff/04-media.md)
- [05 · AI harness, capability registry, routing and personal infrastructure](handoff/05-harness.md)
- [06 · Quests, cooperative learning, experiments and progression](handoff/06-learning.md)
- [07 · Decision trail, open questions and possible releases](handoff/07-decisions.md)

These are curated notes, not a verbatim transcript. The design archive deliberately contains possibilities that contradict one another. Public-safe examples only. Treat the repo as publishable, including history. Never put actual journal entries, account details, private maps, personal media, credentials or raw transcripts here. A future private service must check permissions before returning data.

The user is an engineer. Explain consequential tradeoffs directly, keep dependencies low and test one enjoyable interaction before expanding infrastructure. Preserve the playful voice. The point of the game is more time living outside it.

## Test Garden
The yellow barrier west of Open Freq leads to garden.html. Stage gameplay experiments in src/garden.ts and garden.css first. Keep them out of the bay until approved for integration. Preserve the return to ./#radio. For each batch, test the trip both ways on phone and desktop and include the direct garden URL and a short playtest checklist in the handoff. The garden is public.
