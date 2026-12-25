# 01 · Working tree and recovery

## Snapshot before the documentation commit

This is a local Git clone in the task workspace, created from an existing checkout when GitHub was unreachable. The earlier checkout is separate. The remote is `https://github.com/Aks-Dmv/notgta67.git`, branch `bandits-v0.1`. The locally recorded main was 3d6b33e. Remote freshness is unknown. The last gameplay/landing commit before these notes was 1279ad0. No successful push, merge, deployment or live verification of this branch was observed.

| Commit | What happened | What survived |
| --- | --- | --- |
| 3d6b33e | Original landing site and CNAME | Hero, illustration, Show up interaction, quest-log placeholder, project story |
| 90f9ba0 | First playable waterfront with three NPC stops, movement break, persistent daily +67 XP, a workshop antenna and three speech stations | Useful reference only. Inspect with `git show 90f9ba0:play.html` |
| d8d55df | Scroll-driven SVG island, four stops and CI checks | Lint setup remains. Curved automatic path was superseded |
| ddde981 | Canvas map, axis lock, one radio stop, separate interior | Current walk |
| 74829c2, 1279ad0 | Static year gesture and Instagram attribution | Current landing-page detail |

GitHub Pages custom domain file says www.notgta67.com. Preserve CNAME. The live deployment source and TLS settings require separate verification. Do not conflate this repo with the Dueling Bandits site. The current request is local commits only.

## What runs

- **index.html** is a self-contained illustrated landing page with inline CSS, SVG and JavaScript. “Play Bandit Bay” opens play.html. The original “Show up” button still increments an in-memory tally by 67 and plays the existing celebration. That is separate from the retired daily quest. “Press it. That's the whole game.” and the coming-soon Quest log predate the playable branch. Review copy later.
- **play.html + bay.css + bay.js** render the map, fixed heading and navigation. The low-resolution canvas uses integer shapes and pixelated scaling. Repaint follows input, resize or glide. The scene is drawn in full each paint. No chunk streamer, collision engine, backend or autonomous NPC simulation exists.
- **Coordinates.** Start (0,0), corner (0,165), door (124,165). X changes only at y=165. Y changes only at x=0. These are logical units. Camera transform holds the captain near (50%,52%). Pointer motion subtracts current finger position from the previous position, scaled to canvas units. Wheel deltas have their own sign convention. Arrow keys move six units. Navigation buttons glide along the remaining leg.
- **Input details.** Pointer movement needs five CSS pixels before the dominant axis locks until release. Recent velocity drives a decelerating glide. Wheel bursts choose an axis after a 130 ms gap. Shift+wheel can substitute for horizontal wheel input. A vertical flick stops at the corner. The visible FM arrow is painted scenery. The bottom buttons are interactive. The captain changes stride but does not yet turn to face each direction.
- **studio.html + studio.js** load through a separate page navigation. The station offers one short scripted dispatch read by browser speech synthesis with a visible transcript. It is not a live Muse feed, podcast stream or generated soundtrack. Playback requires a click. Outside links to play.html#door. No ferry or other building is in this route.

## Run and verify

From this checkout, use a loopback-only server for a local test.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
# Open http://127.0.0.1:8765/ and follow Play Bandit Bay
node --check bay.js
node --check studio.js
node --check eslint.config.mjs
npx --yes eslint@9.39.1 bay.js studio.js
git diff --check
```

The original shell lacked npm and a default node on PATH. A bundled Node was available at `$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node`. Check the new environment first. The workflow runs on pushes and PRs with Node 22, checks bay.js syntax and lints both scripts. Its read-only token and checkout without persisted credentials are intentional. ESLint configuration limits complexity to 10 and functions to 40 lines, checks undefined/unused names, unreachable code, redeclarations, const preference and strict equality. Inline landing JS is outside that lint target. CI results were never confirmed.

Previous ad hoc Node tests used fake DOM/canvas objects. They checked the south stop, east wheel motion, door navigation and #door return. Old tests of XP and the earlier vertical map apply only to those revisions. No permanent regression suite yet. Headless Chrome aborted before rendering. No actual touchscreen, browser speech quality, rendered year, mobile layout or inertia feel was verified.

## First playtest

1. Test a narrow phone and desktop. Check the initial title, sprite, shore, CTA and browser chrome. Inspect the landing page and year link at narrow widths and 200% zoom.
2. Ask a first-time player to find the station without explaining the controls. Watch where they hesitate. A vertical wheel must stop at the turn, including momentum. A new horizontal gesture moves east. Test west then north, rapid reversal, drag cancellation, trackpad inertia, arrows, Shift+wheel and tapping buttons.
3. Verify the sign remains legible and the tower is visible when intended. At narrow widths the station may be beyond the right edge at the bend. No promise that the scenery alone teaches the turn yet.
4. Enter, play, stop, leave during speech, re-enter and try without speech support. Check the network panel for deferred studio loading and no private requests.
5. Investigate reduced motion, keyboard focus, high zoom, OS edge gestures and resize during movement. If movement sticks after a fast flick, inspect axis timers, stale velocity, fractional endpoints and competing animation frames. Do not equate simulated tests with a device playtest.

## Remote recovery, only when publishing is requested

The old terminal could not resolve github.com, api.github.com or example.com despite Work network access being enabled. Browser access to Instagram did work. Failure preceded GitHub authentication. A different chat is not guaranteed to fix it. Check the actual checkout and DNS before changing any settings.

```sh
git status -sb
git remote -v
git log -7 --oneline
git ls-remote --heads origin main bandits-v0.1
git fetch origin
git log --oneline --left-right origin/main...HEAD
```

Review any remote branch divergence and the complete diff, including these notes. When authorized, a normal `git push -u origin bandits-v0.1` publishes that branch. Avoid force pushes. Branch publication, merge and Pages deployment are separate outcomes. Verify each before reporting it. No credentials belong in the handoff.
