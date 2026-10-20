# Ask Astra bot: setup panel

Tool: `discord-tower-v1.0-press-plai-ask-astra-bot-v1.0`. Existing source continued by OpenAI Codex (GPT-6), 2026-10-19.

## Current state

Source and mock-based tests are ready for review. No Discord account, server, channel or application has been verified live. No libraries were installed and no real bot was connected. The older Ask Astra branch is not merged into main. Its page integration must preserve the newer main-page panels when adopted.

The October 19 hub rules put deployed server bots and their panels under Role Fairy. Astra must resolve adoption of this existing Damsel bot before deployment. The default panel blocks Start for that reason; it cannot approve itself over its API.

## Open the panel

1. Use Node 24 or later. Run `ask-astra-panel-20261019.cmd` (or the existing Start Press Plai Ask Astra Bot launcher). It opens the local service on `http://127.0.0.1:38766/`; open that address in a browser. The Damsel page has a bordered Ask Astra panel linking there. `/damsel` on the same service previews this branch's Damsel page.
2. Paste the exact Discord link to Press Plai's `#ask-astra-bot`. It supplies both server and channel IDs. Enter the official Discord application's public ID.
3. Choose the model and limits, confirm a monthly API spend limit, and **Save setup · keep OFF**. Saving preserves the other Press Plai tools' settings and stops the bot before changes apply.
4. Set `ASK_ASTRA_DISCORD_TOKEN` and `ASK_ASTRA_ANTHROPIC_API_KEY` yourself in your Windows account environment. Never paste either into chat, this panel or a repo. Reopen the panel launcher afterward. Do not use `ANTHROPIC_API_KEY`, which can affect Claude Code's billing.
5. After reviewing the existing pinned libraries, install them with `npm ci --omit=dev --no-fund --no-audit` in `discord-tower/ask-astra-bot`. The panel never installs dependencies automatically.
6. After Astra has explicitly approved deployment and resolved ownership, launch `node discord-tower/ask-astra-bot/panel-server-20261019.mjs --approved`. This is a local operator confirmation, not a core grant or signed security approval. The ordinary launcher remains preparation-only.
7. **Start bot** verifies that the token is for the selected official bot and that the destination is the configured server's `ask-astra-bot` text channel. It refuses elevated management permissions. Only then can mention-only replies start. No greeting, pin or test message is sent automatically.
8. In that Discord channel, Astra tests `@Ask Astra hello`. Confirm the actual answer, verify other channels and unmentioned messages are ignored, then record the live result. A green connection alone is not a successful reply.

## Discord application

Reuse the existing official bot application if one exists. Do not create another until that is checked. Required channel permissions: View Channel, Send Messages, Send Messages in Threads and Read Message History. No privileged Gateway intents are needed for direct mentions. Set channel access to `#ask-astra-bot` only. Do not use a personal-account token, Administrator, Manage Roles, Manage Channels or Manage Server.

Official references: [Discord message-content exceptions](https://docs.discord.com/developers/events/gateway#message-content-intent), [Claude Messages request](https://platform.claude.com/docs/en/api/messages/create).

## Runtime and limits

- Chat only: no model tools, shell, browsing or file access. Ordinary app code reads its own prompt/settings.
- Checks the selected guild/channel on each message, checks current OFF/settings again before the provider request and before sending each reply, and ignores bots and DMs.
- Only one question is processed at a time. Per-user/hour and per-day counts are still in memory, so restarting resets them; the provider's monthly spend limit is the durable budget ceiling.
- One upgraded bot instance holds loopback port 38767. A duplicate upgraded process refuses to log in. This does not control an older, unmodified process on another branch.
- Stop writes OFF before termination, retains the process until exit and blocks another Start if termination fails. A panel crash disconnects its child, which shuts down. OFF cannot undo a provider request already sent or a Discord message already delivered.
- Defaults retain the previous branch's model/effort. Model access and an actual provider response still need live verification. Requests use the documented Messages shape, with no unverified fallback beta or automatic retry.
- Provider errors, question contents, credentials and member names are not logged. The status API returns only allowlisted non-secret settings and process status, not other tools' webhooks.
- Settings remain schema 1 in the existing per-user Press Plai data folder. Malformed files are preserved and block operation. This is a local control, not the planned core-enforced kill switch. Concurrent writes by another tool are not transactionally coordinated.
- The panel binds only to `127.0.0.1`, checks Host/Origin, uses a per-process request nonce and accepts only known routes/setting fields. No remote hosting or public exposure was added.

## Remaining adoption work

Verify the logged-in Discord account and exact server/channel IDs, inspect an existing application and invitation, resolve Role Fairy ownership, complete full current hub/branch instruction reconciliation, install approved pinned dependencies, configure credentials privately, set the API spend limit, merge with the newer main interface after approval, and observe an actual reply. Until then this remains READY_FOR_REVIEW, not DONE.
