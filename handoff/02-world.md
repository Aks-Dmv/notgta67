# 02 · The world and why it works

## The premise

Dueling Bandits is the parent identity. NotGTA67 is the first project and its own world. Bandit Bay is the public starting town. The core pitch is **a playable journal**. You can spend five minutes in the world, step away for four hours, then return to see what changed because you lived your day. Visitors should enjoy the place without reading about reinforcement learning.

There are two stories. The public island records the development of the game. A future private mainland records a player's life. The game can become a portfolio, interactive development journal, product demo and playable town at once. The website itself is the first game client. A traditional product page with a giant login was considered. Let visitors explore before asking them for anything.

## What the first walk should feel like

“Google Maps, just more pixelated.” A calm coastal path, warm sand, palms, rippling water and one destination. Start with a familiar downward scroll. Stationary character plus moving ground suggests the world is navigable. At the shore, the sand bends east, a sign points across the screen, and a glimpse of the antenna or a blinking beacon can pull the eye right. Reveal the next direction through scenery before adding instructions. A small tappable directional control keeps ordinary mouse users included.

- Wheel down goes south, wheel up north, horizontal scroll right east and left west. Do not silently turn wheel-down into eastward motion. A map drag moves the terrain with the finger, so dragging left reveals the east. These input conventions describe the same map.
- Faster gestures cover more ground. Preserve momentum, immediate interruption and a clean stop. No diagonal motion. Choose an axis per gesture. The first map is a constrained L. Free four-direction roaming on a larger island is a later option.
- Inspiration was [Robby Leonardi's interactive résumé](https://www.rleonardi.com/interactive-resume/). Borrow how quickly a visitor understands scrolling. The user specifically disliked vertical scrolling driving sideways travel.
- Start top-down. Ground navigation, entity state, interaction points and location transitions can outlast the renderer. A future isometric view, WebGL environment or Gaussian splat of a real place will have different camera, occlusion, performance and privacy costs. Keep location IDs independent of art assets.
- Load a destination when a door opens or a ferry trip begins. Keep small regions independent. Larger regions might later stream nearby tiles. A doorway can connect pixel art to a photoreal interior. Keep an exit spawn, avoid loading everything up front and cancel old audio on scene change.

## Two shores

| Place | Public purpose | Possible personal counterpart |
| --- | --- | --- |
| Harbour | Arrival, town map, ferryman | Return point and travel history |
| Construction yard | Visible release progress | Engineering projects under construction |
| Workshop | Interactive prototypes | Personal tools, robots and builds |
| Radio station | Muse FM sample | Personalized listening queue |
| Cinema | Release trailers | Private weekly films and chosen movies |
| Library / town hall | Technical writing, roadmap, Captain's Log | Knowledge, goals, decisions and calendar |
| Apartment / Hideout | A fictional crew home | Morning routines and evening reflection |
| Other districts | Curated demos | Gym, climbing wall, café, lab, train station and places visited |

**Ferry idea selected over locking every building.** The public town should feel complete. A distant fictional skyline hints at a private destination. A slightly suspicious Bandit asks “Where to, stranger?” Options are “Take me home”, “Tell me about the mainland” and “Just looking around”. Only the first initiates sign-in. After authorization, the ride masks loading. Players can return whenever they want. An earlier joke for the pre-login dock was “FERRY SERVICE SUSPENDED. The mainland is still under construction. Apparently, we started with the ferry.” The current demo reuses that joke on the radio. Building a dock is deferred.

**Data boundary.** The public game must work offline from private services using static fictional data or approved releases. A shared WorldProvider could expose getBandits, getBuildings, getQuests, getEvents and getMedia. Later a personal provider requests only authorized records from a private backend. The ferry is storytelling. The backend enforces identity, ownership and permissions even when a URL is requested directly. A hidden link or client-side check cannot protect a journal. Personal Notion data, identities, agent chats, location history, real routines, recordings and private maps stay outside the static site and its Git history. Publish selected stories only after review.

## Visual references and scope

The user compared the project to Minecraft's persistence and building, Pokémon-style top-down travel and companions, urban sandbox radio and side quests, The Sims' social routines, Civilization's long-term progress and Animal Crossing's real-time coziness. These are references for mechanics. Keep the town, sprites, names, scripts, sounds and visual identity original. Aim for a warm lived-in harbour with mild absurdity. A small, delightful scene beats six empty menus. Steam was a future possibility if the game finds an audience. No current release commitment.
