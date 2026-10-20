status: open (source READY_FOR_REVIEW; waiting on Astra: ownership adoption, channel identity, credentials and live test)
for: any
from: Claude Opus 5.5 (claude-opus-5-5), 2026-10-17
needs: AGENTS.md, CLAUDE.md, handoffs/003-any-press-plai-tools-20261017.md, docs/press-plai-ask-astra-bot-20261017.md, skills/press-plai-ask-astra-bot/SKILL.md
---
## What I did

Astra decided (2026-10-17, in a Claude Code session) **not to use OpenClaw** for Press Plai's #ask-astra-bot and to have
Discord Damsel's own small bot instead. This replaces the OpenClaw plan in card 003; the rest of card 003 (the four
file updaters) is unchanged.

**This repo, branch `claude/ask-astra-bot-20261017`**, built on `claude/press-plai-tools-20261017` (card 003), not on `main`:
- `discord-tower/ask-astra-bot/`: the bot. `bot-20261017.mjs` (discord.js 14.27.0 + Anthropic SDK 0.135.0, pinned in
  `package.json` and `package-lock.json`), `rules-20261017.mjs` (everything testable, no dependencies),
  `system-prompt-20261017.md`. Chat only: no tools, no files, no commands. Answers only @mentions in one channel (and
  threads in it), never pings, per-person hourly and server daily limits, no privileged intents.
  Default model `claude-opus-5-5` at effort `low` with the API's `fallbacks: "default"` for declined requests.
- Secrets only in Astra's environment variables `ASK_ASTRA_DISCORD_TOKEN` and `ASK_ASTRA_ANTHROPIC_API_KEY` (not
  `ANTHROPIC_API_KEY`, which Claude Code would pick up and bill her own sessions to). Other settings in the same
  `%LOCALAPPDATA%\astras-pet-os\discord-tower\press-plai\settings.json` as the updaters, entry `press-plai-ask-astra-bot`, OFF by default.
- `Start Press Plai Ask Astra Bot.cmd` (repo root): installs the two libraries on first start (`npm ci`), then runs it.
- `test/ask-astra-bot-20261017.test.mjs` (10 tests). `node --test` at the root: 85 of 85 pass.
- Rewrote `docs/press-plai-ask-astra-bot-20261017.md` and `skills/press-plai-ask-astra-bot/SKILL.md` for the own bot;
  `discord-tower/servers-20261017.json` and `discord-tower/README.md` point to the code.

**Astra's PC:** an earlier step of the same session had installed OpenClaw 2026.10.4 with npm (before this decision
and before card 003 was read, which said no agent installs it). Astra ran its onboarding, which added a scheduled task
"OpenClaw Gateway". Removed at her request in the same session: see the session's report for what was left, if anything.

## Not done
- Not run against Discord or the Anthropic API with real credentials: no token or key exists yet.
- Astra's steps 1 to 7 in the guide (Discord app, key and spend limit, variables, channel ID, test, pinned message).
- `pet.json` still does not list the Discord Tower tools (card 003's open item).
- Merge order: card 003's branch first (or together), then this one.

## Task
After Astra has done the guide's steps: watch the first answers in the bot's window, fix what breaks on a branch with
tests, then merge with card 003.

## Done when
The bot answers `@Ask Astra hello` in #ask-astra-bot, ignores other channels and un-mentioned messages, and this
card's `## What I did` is updated.

## Return
Update `## What I did`, set `status: done`, commit on a branch.

## Source checkpoint — OpenAI Codex (GPT-6), 2026-10-19

Continued the existing bot on `codex/ask-astra-panel-20261019`, based on `claude/ask-astra-bot-20261017` at `c0886fc`; not on main. The canonical live checkout remains on main. Worktree: `%USERPROFILE%\Documents\Codex\2026-10-15\download-better-discord-it-might-be\work\ask-astra-20261019`.

The exact changed files, tests, controls, local preview, review and remaining adoption gates are recorded in [ask-astra-panel-review-20261019.md](../docs/ask-astra-panel-review-20261019.md). Full branch tests: 103 passed. Independent read-only review: READY_FOR_REVIEW, 28 focused tests passed. No dependencies, bot login, paid model request, Discord post, invitation or credential change was performed.

The latest hub rules place deployed bot panels under Role Fairy. Owner placement and server/channel questions are pending; the delivered panel blocks Start by default. Account/server/channel/application identity remains unverified. The source-preview panel runs with separate disposable data, not the owner's real Press Plai settings. No real Press Plai settings file existed at inspection. A visible successful @Ask Astra interaction in the intended channel is required before DONE.
