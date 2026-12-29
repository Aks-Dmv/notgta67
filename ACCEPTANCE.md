# Bandit Bay release contract

Start with Node 24, npm and Python 3. Run `npm ci`, then
`npx playwright install --with-deps chromium webkit` on Linux
(omit --with-deps on Mac). Run `npm test` before changing the game.
It serves the checked-in site at / on loopback. No build or deployment occurs.
For a read-only comparison from the matching checkout, run
`GAME_URL=https://www.notgta67.com/ npm test`. Use only controlled game origins.
Review a failing trace locally with `npx playwright show-trace <trace.zip>`.
Traces can contain page content. Do not publish them.

## Required journeys

- Start on the homepage. The barrier starts locked. Move down to Open Freq.
  The dispatch appears without requesting speech. Walk west until the Captain
  visibly moves and ENTER unlocks. Return east and check the gate locks again.
- Go west again, activate ENTER, water all three plants, follow Back to Open Freq,
  then travel north to the intro. No automatic speech on either arrival.
- Both desktop engines use End, arrows, Tab, Enter and Home.
  Chromium phone uses browser touch input via CDP and taps. WebKit phone
  uses an iPhone 13 viewport, End/Home, mouse drags and touchscreen taps.
  Playwright's WebKit touchscreen API only supports taps. A passing drag
  cannot certify iOS gesture arbitration, native history or dynamic toolbars.
- Phone journeys start horizontal movement over the DJ and over ground.
  Separate early-turn probes start when the dispatch appears. Keep these
  even when the settled journeys pass. Skips are for inapplicable engine/input
  combinations only. No retries or expected failures.
- Fail for page exceptions, console errors, failed requests, missing assets or
  speech requests. Observe speech via a forwarding proxy. A warm reload compares
  homepage response bytes (including versioned imports) with files on disk.
  This cannot inspect an existing user's cache or simulate every prior release.

## Supporting checks and review

Run `npm run lint`, `npm run check` and `npm run parity` on a clean checkout.
Parity rebuilds root JS, checks the diff against HEAD and checks tracked outputs.
The existing 34 tests cover walk physics, gait, grid and sprite dimensions,
terrain and radio range. They do not launch a browser. The old ad hoc scripts
lived outside Git. Phone-sized mouse tests missed touch capture. Later CDP
checks used Chromium only, replaced speech and checked internal step numbers.
Neither established iPhone Safari behavior.

## Release procedure

Run `npm run gate` before pushing. It tests an allowlisted snapshot of HEAD.
The staging server never serves the repo root during this gate. Keep work on
a clean checkout. No secrets, logs, test traces or handoff files belong in dist.
The Actions template at e2e/acceptance.yml.example is inactive. GitHub rejected
workflow creation without workflow scope. Checks run on the maintainer machine.
Do not assume a main push passed checks or that an example workflow runs.

For the dedicated branch configuration, Pages serves gh-pages at / with the
existing www.notgta67.com CNAME and enforced HTTPS. Main is source only.
After pushing main, run `npm run release` with authenticated Git and gh.
It gates the committed source again, builds a separate artifact commit, pushes
it to a temporary candidate branch and posts game/acceptance to that exact SHA
before fast-forwarding gh-pages. No force push. GitHub must require this status
on gh-pages including admins. This is a trusted maintainer attestation, not an
independent CI runner. A status writer could forge a check. A failed candidate
may require cleanup before retrying. After Pages reports built, run
`npm run verify` and `GAME_URL=https://www.notgta67.com/ npm test`.

Rollback by reverting a faulty source change on main and running the release
procedure. To undo the hosting migration, restore the previously tested main
tree first, then select Pages → Deploy from branch → main / (root). Confirm
www.notgta67.com, HTTPS enforcement, homepage, garden and deployment SHA.
Switching to repository-root hosting exposes every public tracked file again.
Never put private content in this repository.

## One physical iPhone calibration

Use the affected iPhone in Safari on the normal homepage, first in its existing
tab and then after a reload. Note iOS version, browser and whether portrait
Safari or an embedded browser was used. Check the rocky island and silent DJ.
Swipe right to move west immediately when the dispatch appears, then repeat after stopping.
Try starting on the DJ and open ground. Swipe left to return east. Re-enter, tap the
barrier, water a plant, return and scroll north. Note any history navigation,
unexpected voice, missing art or the first gesture ignored. No account data,
screen recording or full browsing logs needed.

If reproducible, optionally connect that phone to a trusted Mac with Safari
Web Inspector and inspect just the game tab. Check the loaded bay.js version,
failed asset names and the pointerdown/move/cancel sequence. Keep cookies,
headers and other tabs private. Turn the observed sequence into a regression
test. Repeat physical checks for input/browser changes or unexplained failures,
not for routine art or content updates.

## Baseline findings on a6893b8

The public homepage and warm reload matched the checkout in all four profiles.
The local server can revalidate JS with HTTP 304. Accept this only after the
cold load verified the same URL byte for byte. A body-read error fails separately
from a content mismatch.

WebKit desktop Tab did not focus ENTER in this environment. Keep the test red
while checking browser keyboard preferences and the site's focus order.
Early WebKit drags sometimes left the gate disabled. The dispatch appears before
the walk finishes, while pointerdown requires a fully settled Captain.
This is a candidate explanation to check on hardware, not a confirmed iOS cause.
A fast initial keyboard run also left the garden before sprite requests completed.
The normal route now checks loaded plants before returning. Fast exits during
asset loading remain a separate exploratory case.

## Native Safari regression

Use an isolated iPhone 17 simulator in portrait with Safari onboarding complete.
The probe captures only the simulator display. Do not use a personal Safari session.
From e2e/ios with the simulator booted, open the test URL with
`xcrun simctl openurl 'iPhone 17' http://127.0.0.1:4173/` while the local
server is running. To verify a deployment use the public root instead.
Then run:

    xcodebuild -project Probe.xcodeproj -scheme Probe \
      -destination 'platform=iOS Simulator,name=iPhone 17' \
      -parallel-testing-enabled NO test

Inspect the named XCTest screenshots alongside the button assertions.
On iOS 27.3 (24C64), the former build scrolled to 76 px when Safari
retracted the toolbar. The old denominator was 830 - 714 = 116 px,
so the walk settled at 4/6. Both pointer sequences reached the page.
The visible height was 754 px. The fix uses the visible viewport for
scroll distance, reserves dynamic page height, and accepts the final
turn while the Captain is still approaching the last step.

Desktop WebKit uses Option-Tab to include controls under default Safari
keyboard preferences. Plain Tab alone is not a promised navigation mode.

## Free movement

Before any conversation or tap, move right from the solar panels and left
from the Captain and DJ. Scroll while off center, then drag over the barrier
and tap separately. Repeat horizontal movement after reload. Keyboard and
mobile Chromium check a partial scroll. Playwright mobile WebKit uses End
because its wheel input is unavailable. The native iPhone 17 probe also
measures the Captain's screen position on both sides of spawn before scrolling.
The sand edges in src/path.ts follow the original painting. Only entering
the garden requires standing at the west end of the southern trail.

Drag the ground on either axis. A finger or mouse drag left moves the Captain
right, and dragging right moves him left. Arrow keys name the Captain's
direction. Wheel events already carry scroll deltas, so positive deltaX travels
right. Assert the Captain's screen coordinates after each physical gesture.

## Visible walking cycle

The browser suite reads the rendered Captain canvas at animation frames.
It checks the cheek side against actual screen displacement, boot variation
during steps and a stable pose at rest. Exercise both directions at spawn,
on the path and by the DJ, including reversals and north/south travel.
With reduced motion a discrete step shows one boot pose then plants both
feet. Do not infer facing from the swipe direction or a movement flag.

## Camera

The Captain stays centered in the visible viewport. All displacement and gait
checks measure the Captain relative to a painted landmark or the barrier.
A frame sampler checks the viewport center, ocean coverage, two terrain edges
and distances between scenery layers to one CSS pixel during motion and resize.
The native test uses iPhone 17 portrait Safari's default toolbar insets on
iOS 27.3. Recalibrate only against measured content insets if the OS changes.
Inspect recorded footage for texture seams that bounding boxes cannot detect.
