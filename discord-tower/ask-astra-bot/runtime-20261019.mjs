// Chat-only runtime. OpenAI Codex (GPT-6), 2026-10-19.
import { shouldAnswer, sameConfiguration, cleanQuestion, createLimiter, limitMessage, buildRequest, replyText, splitReply } from './rules-20261017.mjs';
import { createServer } from 'node:net';

export function acquireSingleInstance(port = 38767) {
  return new Promise((resolve, reject) => {
    const lock = createServer(socket => socket.destroy());
    lock.once('error', () => reject(new Error('Another Ask Astra instance is already active or its local lock port is unavailable.')));
    lock.listen(port, '127.0.0.1', () => resolve(lock));
  });
}

export const quietMentions = Object.freeze({ parse: [], repliedUser: false });

export function verifyDestination(bot, identity, channel) {
  if (!identity?.isBot || identity.applicationId !== bot.application_id) throw new Error('The connected application does not match the selected official bot.');
  if (!channel || channel.id !== bot.channel_id || channel.guildId !== bot.guild_id || channel.name !== 'ask-astra-bot' || channel.type !== 0) throw new Error('The selected destination is not the verified server\'s #ask-astra-bot text channel.');
  if (channel.admin || channel.manageRoles || channel.manageChannels || channel.manageGuild) throw new Error('Remove administrator and server-management permissions before starting this chat-only bot.');
  if (!channel.canView || !channel.canSend || !channel.canReadHistory || !channel.canSendThreads) throw new Error('The bot needs View Channel, Send Messages, Read Message History and Send Messages in Threads in #ask-astra-bot.');
  return { guildId: channel.guildId, channelId: channel.id, applicationId: identity.applicationId };
}

export function createResponder({ bot, botId, prompt, readCurrent, request, log = () => {}, report = () => {}, now }) {
  const limiter = createLimiter(bot, now);
  let busy = false;
  const active = () => {
    try { const current = readCurrent(); return current.on === true && sameConfiguration(current, bot); } catch { return false; }
  };
  return async message => {
    const allowed = () => active() && shouldAnswer({ authorIsBot: message.author?.bot, guildId: message.guildId,
      channelId: message.channelId, parentId: message.channel?.parentId,
      mentionsBot: message.mentions?.users?.has(botId) === true }, bot);
    if (!allowed()) return;
    const send = async text => { if (allowed()) await message.reply({ content: text, allowedMentions: quietMentions }); };
    try {
      if (busy) return await send('I am answering another question. Please try again shortly.');
      const question = cleanQuestion(message.content || '', botId);
      if (!question) return await send('Ask me something after the @.');
      const turn = limiter.take(message.author.id);
      if (!turn.ok) return await send(limitMessage(turn));
      busy = true;
      try {
        if (!allowed()) return;
        await message.channel.sendTyping();
        let replyTo;
        if (message.reference?.messageId) {
          const ref = await message.fetchReference().catch(() => null);
          if (ref?.content && ref.guildId === message.guildId && ref.channelId === message.channelId)
            replyTo = { author: ref.author.id === botId ? 'you' : ref.member?.displayName ?? ref.author.username, content: ref.content };
        }
        if (!allowed()) return;
        const response = await request(buildRequest(bot, prompt, { asker: message.member?.displayName ?? message.author.username, question, replyTo }));
        if (!allowed()) return;
        const [first, ...more] = splitReply(replyText(response));
        await send(first);
        for (const part of more) { if (!allowed()) return; await message.channel.send({ content: part, allowedMentions: quietMentions }); }
        log('answered'); report({ lastAnswerAt: new Date().toISOString(), model: bot.model });
      } finally { busy = false; }
    } catch {
      log('request-failed'); report({ error: 'The request failed. Check provider billing, model access and Discord permissions.' });
      await send('Something went wrong on my side. Try again in a bit.').catch(() => {});
    }
  };
}
