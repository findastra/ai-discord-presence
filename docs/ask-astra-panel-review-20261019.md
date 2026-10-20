# Ask Astra source review checkpoint

By Astra. Prepared by OpenAI Codex (GPT-6), 2026-10-19.

Status: **READY_FOR_REVIEW**, not deployed and not DONE.

## Source and scope

Repository: `findastra/findastra-discord-presence`. Branch: `codex/ask-astra-panel-20261019`, based on the existing `claude/ask-astra-bot-20261017` at `c0886fc`. This continues the already prepared bot rather than creating another application. The canonical checkout's main branch and unrelated local work were preserved.

The source is in the isolated Git worktree `%USERPROFILE%\Documents\Codex\2026-10-15\download-better-discord-it-might-be\work\ask-astra-20261019`. The local preview at `http://127.0.0.1:38766/` uses separate `work/ask-astra-preview-data-20261019` data. `/damsel` previews this branch's Damsel page. The newer main interface has additional panels; adoption must preserve those panels rather than replace main with this older branch's page.

## Changed files

- `discord-tower/ask-astra-bot/bot-20261017.mjs`: verifies the official application, exact server and `ask-astra-bot` text channel before attaching replies; no privileged intents; shuts down if the owner panel disconnects; standard Anthropic Messages request; no raw provider error logs.
- `discord-tower/ask-astra-bot/rules-20261017.mjs`: strict server/application/channel settings, spend-limit confirmation, current settings reader, preserved malformed settings, bounded limits and atomic bot-entry saves preserving other tools.
- `discord-tower/ask-astra-bot/runtime-20261019.mjs`: mention-only scope, live OFF/configuration checks around paid calls and each send, quiet mentions, one in-flight question, reply-context bounds, and a singleton lock on `127.0.0.1:38767`.
- `discord-tower/ask-astra-bot/panel-server-20261019.mjs`: loopback controls on port 38766, fixed routes, Host/Origin checks, per-process request nonce, allowlisted non-secret settings, pinned-library readiness, accurate process stopping, default deployment gate.
- `discord-tower/ask-astra-bot/panel-20261019.html`: setup/status, Start/Stop/Check, requirements and private credential instructions. Saving keeps OFF. No credential fields.
- `discord-tower/ask-astra-bot/package.json`: panel command; dependency pins unchanged.
- `ask-astra-panel-20261019.cmd` and the existing `Start Press Plai Ask Astra Bot.cmd`: start the controls service without installing libraries or connecting the bot.
- `findastra-discord-presence-20261008.html`: bordered Ask Astra tool panel in the Press Plai section, linking the local owner controls.
- `pet.json`: source-prepared bot tool entry; no maturity or deployed status claim.
- `test/ask-astra-bot-20261017.test.mjs`, `test/ask-astra-runtime-test-20261019.mjs`, `test/ask-astra-panel-test-20261019.mjs`: destination, settings, no-mentions/no-DMs/wrong-guild, late OFF, busy, error redaction, duplicate lock, failed-kill, default approval and local request tests.
- `docs/press-plai-ask-astra-bot-20261017.md`, `README.md`, `AGENTS.md`, this record, and handoff 004/index: current setup, author credit, evidence and pending adoption.

## Verification

- `node --test`: **103 passed**, zero failures.
- Independent read-only checker: **28 focused tests passed**, READY_FOR_REVIEW after process lifecycle corrections.
- Browser: setup panel displays OFF, disabled Start, blank real server/application IDs and explicit setup blockers. Its page contains no token or API-key entry fields. The Damsel tool fieldset and its local-panel link were inspected.
- No dependency installation, credential setup, Discord login, new application, invitation, message, native pet rebuild, or paid API call was performed.

## Pending gates and limits

1. Exact Discord account, server, channel ID and official bot identity remain **not verified**. Press Plai and `#ask-astra-bot` are the intended labels from the earlier requirements, not live identity evidence. The owner was asked for the exact channel link. The browser could not open the Discord verification tab.
2. The October 19 hub rules place deployed server bots and panels under **Role Fairy**. This legacy branch is Damsel-owned. The owner was asked whether to adopt there with a Damsel link, or explicitly retain this bot under Damsel. No ownership transfer or core grant was made.
3. The ordinary panel cannot Start a bot. After explicit adoption/deployment approval, the owner can launch the service with `--approved`; this is a local operator confirmation, not a signed core grant. API routes cannot change it. Credentials, pinned libraries, valid IDs and spend-limit confirmation are additional gates.
4. The owner must configure credentials privately, verify a provider spend limit and observe the actual response to `@Ask Astra hello` in the intended channel. No live success is claimed.
5. Per-person/hour and per-day counters remain in memory and reset on restart. OFF suppresses pending replies but cannot undo an already sent provider request or Discord message. The singleton lock controls upgraded copies only. Concurrent settings writers are not transactionally coordinated. Core-enforced OFF and signed grants remain planned.
6. Full current hub/branch instruction reconciliation and merging with the newer main-page panels remain adoption work. No core, map or L3 maturity update was made.
7. A GitHub account-check command batch was rejected by the session approval policy. Publication must be recorded only after a push is independently verified; no account identity or remote success is inferred from that rejected action.

## Acceptance before DONE

Verify the owner account and exact guild/channel; reuse the intended official application; establish the bot's scoped permissions; resolve ownership; review and adopt the branch; privately configure credentials and a spend limit; install approved pinned libraries; start the panel with the explicit deployment approval; observe the live answer in `#ask-astra-bot`; verify ignoring another channel and unmentioned messages; update handoff 004 with the result. Posting or pinning an introduction remains a separate owner-approved message.
