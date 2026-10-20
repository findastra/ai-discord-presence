// Ask Astra: official Discord bot, chat only. OpenAI Codex (GPT-6), 2026-10-19.
import { TOKEN_VAR, KEY_VAR, settingsDir, ensureBotSettings, readBotSettings, problems, systemPrompt } from './rules-20261017.mjs';
import { createResponder, verifyDestination, acquireSingleInstance } from './runtime-20261019.mjs';
const report = value => { if (process.send && process.connected) process.send(value, () => {}); };
let discord, instance;
const hadIPC = typeof process.send === 'function';
const stop = () => { discord?.destroy(); instance?.close(); report({ state: 'stopped' }); process.exit(0); };
process.on('SIGINT', stop); process.on('SIGTERM', stop); process.on('disconnect', stop);
process.on('message', message => { if (message === 'stop') stop(); });
try {
  if (process.env.ASK_ASTRA_DEPLOYMENT_APPROVED !== 'yes') throw new Error('Deployment is not approved.');
  const { file, bot } = ensureBotSettings(process.env.ASK_ASTRA_DATA_DIR || settingsDir());
  if (problems(bot).length) throw new Error('Setup is incomplete.');
  instance = await acquireSingleInstance();
  const [{ Client, Events, GatewayIntentBits, PermissionFlagsBits: P }, { default: Anthropic }] = await Promise.all([
    import('discord.js'), import('@anthropic-ai/sdk'),
  ]);
  const anthropic = new Anthropic({ apiKey: process.env[KEY_VAR], maxRetries: 0, timeout: 60_000 });
  discord = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });
  const current = () => readBotSettings(file);
  discord.on('error', () => report({ error: 'Discord connection failed.' }));
  discord.once(Events.ClientReady, async c => {
    try {
      const channel = await c.channels.fetch(bot.channel_id);
      const permissions = channel?.permissionsFor?.(c.user);
      const destination = verifyDestination(bot, { isBot: c.user.bot, applicationId: c.application.id }, {
        id: channel?.id, guildId: channel?.guildId, name: channel?.name, type: channel?.type,
        admin: permissions?.has(P.Administrator), manageRoles: permissions?.has(P.ManageRoles),
        manageChannels: permissions?.has(P.ManageChannels), manageGuild: permissions?.has(P.ManageGuild),
        canView: permissions?.has(P.ViewChannel), canSend: permissions?.has(P.SendMessages),
        canReadHistory: permissions?.has(P.ReadMessageHistory), canSendThreads: permissions?.has(P.SendMessagesInThreads),
      });
      if (current().on !== true) return stop();
      discord.on(Events.MessageCreate, createResponder({ bot, botId: c.user.id, prompt: systemPrompt(), readCurrent: current,
        request: request => anthropic.messages.create(request), report, log: event => console.log('Ask Astra: ' + event) }));
      report({ state: 'ready', ...destination });
      console.log('Ask Astra: verified bot and destination; mention-only replies enabled.');
    } catch { report({ state: 'failed', error: 'Bot identity, channel or permissions verification failed.' }); discord.destroy(); instance.close(); process.exitCode = 1; }
  });
  if (hadIPC && !process.connected) throw new Error('The owner panel disconnected during startup.');
  await discord.login(process.env[TOKEN_VAR]);
} catch {
  report({ state: 'failed', error: 'Start failed. Check setup, dependencies and credentials in the local panel.' });
  console.error('Ask Astra did not start. Check the local panel setup; no credentials or provider error bodies are logged.');
  discord?.destroy(); instance?.close(); process.exitCode = 1;
}
