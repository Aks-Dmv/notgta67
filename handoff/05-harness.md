# 05 · Why the project started with an AI harness

## The original problem

Too many separate AI apps, duplicated subscriptions, fragmented conversations and no shared view of what each model can do. The user wanted both a workspace for initiating conversations and a workforce that can pick up tasks while the player is away. Switching providers should not erase accumulated knowledge. NotGTA grew out of the question “How do I consume the results?” Keep that motivation without turning the island into an admin dashboard.

## Ownership of state

| Layer | Proposed ownership |
| --- | --- |
| Private Notion | Projects, tickets, tasks, goals, capabilities, decisions, knowledge, media links, events, experiments, reflections and eventual XP |
| Git / GitHub | Code, reviewed schemas, tests, public documentation and engineering history. Link branches or PRs from Notion tasks |
| Always-on Mac Studio | Future Python service, in-memory world state, task dispatch, integrations and local inference |
| Public web client | Fictional world, approved examples, lightweight interaction and media playback |
| Private clients | Later personal world, phone, Watch, voice and TV using the same authorized service |

The user explicitly chose Notion for tickets, including engineering tasks. No duplicate GitHub Issues backlog. “Agent is just a column” is the key interaction. The project repo is code history. It is not a personal memory vault.

Earlier alternatives included a Markdown/YAML Git brain opened in Obsidian, per-agent proposal branches, an entirely custom dashboard and SQLite as operational truth. Git diffs and rollback were appealing. The final simplification keeps code in Git and human-readable information in Notion. A custom interface can still expose Home, Projects, Agents, Frontier, Memory and usage later. There is no Notion dependency for the public demo. No workspace, connection or database was verified or provisioned here.

**SQLite is deferred.** Add a derived local index only when retrieval quality or latency requires it. Add durable local execution state when concurrent workers, atomic claims, retry recovery, offline sync, high-rate replay, private local-only data or training datasets actually demand it. The standard Notion search API primarily finds titles. Use known data sources and structured filters, then read authorized page content. Avoid assuming full-text semantic search or transactional job claims. Check current API behavior before implementation.

## Minimal workflow sketch

Start privately with Projects and Tasks. A task could have ID, title, project, desired result, acceptance criteria, status, Agent (Auto or specified), dependencies, privacy scope, required tools, approval state and result link. Record the actual runner separately from Auto so a decision can be explained. A possible lifecycle is backlog → ready → running → review → done, with blocked, failed and canceled outcomes. A recurring job should have distinct runs rather than erasing history.

A single local dispatcher can initially read eligible tasks and serialize claims. It loads only relevant permitted context, routes, runs, stores artifacts, reports progress and proposes updates. Keep task IDs and run IDs distinct. Avoid repeat side effects on retries. Make approvals, limits, timeouts, cancellation and execution history understandable without an LLM. Parallel workers need a real concurrency design before independently polling the same queue.

Later add Agents, Knowledge, Runs and Events where justified. Example views from the conversation were Command Center, AI Frontier, Knowledge and Operations. Show pending human decisions, active work, schedules, evaluations, releases, resource use and costs. Project status is the human view. NPC behavior is an interpretation of that status.

## Python design sketch, not existing application code

- **Repository** abstracts get_tasks, complete_task, get_projects, record_event. Start with a Notion implementation for private use. The public game can read static world state independently.
- **Agent adapter** implements capabilities, execute, status, cancel and result. Direct APIs, supported CLIs or an MCP tool server are integration choices. Do not assume a chat subscription permits unattended automation.
- **Harness** owns context injection, permissions, credentials, execution, artifacts, run logs, error handling and retries. A model suggests. Deterministic code checks scope. Start with two working integrations before promising a universal interface.
- **Router** decides who receives eligible work. Explicit choices and privacy restrictions take precedence. Fail closed when local-only work cannot run locally. Never treat a cloud routing recommendation as permission to disclose data.
- **Tools** are typed functions with explicit rights. Examples include get_available_tasks, claim_task, get_project_context, write_progress, submit_result, request_human_input and create_subtask. Separate read access from writing, purchasing, publishing or messaging.
- **Game model** can use Entity, Character, Player, NPC, AgentNPC, PersonNPC, Location, ConstructionSite, RadioStation, Cinema, Item, Quest, Objective and Reward. Prefer composition where a character has an agent, persona, capabilities and tools. Changing a model should not erase a character. Keep rendering, evaluation and provider behavior independent.

The common agent interface is a contract inside the harness. It differs from the player-facing WorldProvider. A capable model can have multiple personas. A real person's representation must never imply the authority to speak for them.

## AI Frontier

The proposed living provider pages cover OpenAI/Codex, Anthropic/Claude, Google/Gemini, Muse and local Qwen. Each page should record model/version, input and output types, context limits, tools, integrations, API/CLI support, availability, costs, subscription entitlements, observed latency, known failures, public benchmarks, personal evaluations, deprecations, last verification and source links. An aggregate view answers “What can I do today?” and “Which available tool should do it?”

Track **advertised**, **available to this account** and **verified on a representative task** separately. Never infer one from another. Candidate assignments from brainstorming included Codex for implementation, Claude for review, Gemini for video or research, Muse for programming and Qwen for local summaries. These are hypotheses. Check the actual product, account and version before routing.

“Frontier Scout” was a proposed recurring job, not an active automation. Read official releases, extract deltas, compare with the registry, link affected projects, queue evaluations and propose routing updates. A useful alert explains that a new spatial reasoning capability might simplify a robot's room mapping and suggests a test. A raw news feed is secondary. Subscription decisions could follow measured use and value.

A future router first filters permission, modality, access, availability and tool requirements. Then compare expected success, corrections, latency, remaining quotas, price and personal preference. Occasionally compare two eligible outputs with consent and a cost cap. Collect preference or tie feedback. A contextual dueling bandit could learn taste in implementation, reviews or design. This is where the parent name connects to the algorithm. It is a different learning problem from helping the player achieve a life goal.

## Local intelligence, memory and devices

The proposed resident quartermaster is Qwen 4 on Apple Silicon. Hardware memory, exact weights, model support, performance, licensing and runtime were not verified on the target machine. llama.cpp and MLX were discussed. Benchmark locally before committing. Candidate duties include classifying tasks, retrieving context, deduplicating work, summarizing runs, consolidating proposed memories, identifying stale pages, morning briefings and processing local-only material. Keep credentials in an OS credential store. A private cloud database and local-only storage are different trust boundaries.

Split memory by personal preferences, public knowledge, business, project, local-only and separately authorized work contexts. Persist reviewed decisions with provenance. Never dump all conversations into every model. Task browsing, editing, history and reassignment should still work if a model is unavailable.

An iPhone could become the portable client. Watch interactions could accept a quest, mark completion, control radio or request a short update. TV could receive cinema playback. The home voice idea was to experiment with a fifth-generation Echo Dot while retaining a backup device. Desired flow: wake word, short pre-roll, streamed speech, scoped tool invocation on the Mac and spoken response. No Echo modification or supported device pathway has been established. Preserve privacy, visible microphone state and a fallback client. Examples: “Muse, what's on?”, “How's construction going?”, “What fits in twenty minutes?” and “Give me my evening recap.”
