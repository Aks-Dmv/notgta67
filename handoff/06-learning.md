# 06 · Quests, experiments and cooperative learning

## What counts as winning

The landing page's original idea flips the usual open-world chaos incentive. Reward showing up in real life. The player chooses goals. AI companions help investigate, plan, execute and reflect. A durable habit eventually graduates from the reward system. Preserve the project's existing safety constraints: no illegal, risky or paid quests. These constraints sit outside any learned reward function.

The most important metric could be a good experience away from the screen. XP, daily activity, streaks and time in the game can all be misleading. Do not optimize for compulsive return visits or make rest require permission. The person can reject suggestions, skip days, override a policy and change their mind.

## Proposed quest semantics

| Game language | Meaning |
| --- | --- |
| Main quest | Player-selected objective or major project |
| Side quest | Optional task worth discovering |
| Daily mission | Repeatable practice with an eventual graduation condition |
| Quest giver | Player, authorized person or agent suggesting work |
| Party | Participants, with explicit permissions and separate roles |
| Prerequisite | Dependency or missing decision |
| Completion | A real outcome the player confirms or an approved signal verifies |
| Review | Reflection, acceptance test or engineering review |
| Reward | XP, a visible world change, chosen content or a keepsake |
| History | Dated events linked to the underlying task and artifacts |

A former prototype's Signal Check asked for a five-minute movement break. Reporting completion raised the antenna, added 67 XP once per local calendar day and unlocked three radio segments. That loop is archived in 90f9ba0. It is deliberately absent from the current demo. A future experiment could reintroduce one hand-confirmed quest and one visible change, taking care with duplicates, timezone changes and accidental confirmations.

**Construction example.** Imagine a home robotics build whose objectives are selecting a platform, establishing reliable control, attaching a camera, testing mapping and finally demonstrating navigation. Side quests might explore gripper designs, lighting or comic dialogue. Accepting one could create a Notion task. A coding agent might attach a branch or PR. Verified progress updates the workshop. Only a curated version belongs on the public island. The sandworm robot, voice assistant and other projects discussed were examples, not dependencies or completed integrations.

## Progression drawer

Possible skill tracks: strength through resistance work, endurance through walking, cycling or swimming, agility through climbing or sport, engineering through shipped artifacts, knowledge through learning, creativity through making, social connection through time with others, consistency through chosen commitments and exploration through new experiences. The player decides which dimensions matter. Counts cannot substitute for quality of relationships or personal worth.

A learned skill could unlock new dialogue, a completed project a finished building, a memorable trip a new region and a race a trophy. Preserve the reason each object appeared. A later replay should explain the event behind a prop. A progress system has more emotional value when losing a streak does not erase the story.

## Research questions

The user wants cooperative RL where humans and agents pursue goals together. The closer conceptual starting point is cooperative inverse reinforcement learning with uncertainty about human preferences. A shared objective does not imply the assistant already knows it. Nothing in the demo trains an RL policy.

- **State and observations.** Time, chosen goals, schedule, project status, feedback and optional approved signals are partial observations. Mark missing data and distinguish an intention from an outcome.
- **Actions.** Suggest a quest, schedule a reminder, prepare context, assist, change the order of activities or deliberately do nothing. Respect each action's consent boundary.
- **Rewards.** Elicit the player's own evaluation. Consider meaningful progress, energy, satisfaction and unwanted interruption. Delayed benefits make attribution difficult. Never let the policy change hard constraints.
- **Learning.** Begin with transparent rules and a baseline. Record intervention, context, outcome and uncertainty. Try small reversible experiments. Consider a contextual bandit only after sufficient observations. Multi-agent credit assignment and longer-horizon policy learning are later research topics.
- **Two loops.** Comparing which model's output the user preferred improves the router. Learning which assistance helped the player improves the game. A good model ranking is not evidence of a good life intervention.

**Example experiment, not a prescription.** The Early Athlete tests whether exercising before showering reduces fragmentation. For seven days, compare planned and actual start, readiness time, completion, energy, perceived friction and whether a later fixed event was easier to reach. Ask about competing explanations such as schedule changes. Review the result with the player and keep, adapt or stop. A week can generate a hypothesis without establishing causality. No experiment has been scheduled.
