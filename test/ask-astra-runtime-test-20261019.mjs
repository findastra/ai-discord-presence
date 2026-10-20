import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULTS, ensureBotSettings, readBotSettings, writeBotSettings, channelLink } from '../discord-tower/ask-astra-bot/rules-20261017.mjs';
import { createResponder, verifyDestination, acquireSingleInstance } from '../discord-tower/ask-astra-bot/runtime-20261019.mjs';

const bot = { ...DEFAULTS, on: true, guild_id: '234567890123456789', application_id: '345678901234567890', channel_id: '123456789012345678', spend_limit_confirmed: true };
function fixture(options = {}) {
  const replies = [], requests = [], logs = []; let current = { ...bot };
  const message = { author: { id: 'member', username: 'Member', bot: false }, guildId: bot.guild_id, channelId: bot.channel_id,
    channel: { sendTyping: async () => {}, send: async x => replies.push(x) }, mentions: { users: { has: id => id === '42' } },
    content: '<@42> hello', reply: async x => replies.push(x) };
  const answer = createResponder({ bot, botId: '42', prompt: 'Chat only', readCurrent: () => current,
    request: async request => { requests.push(request); if (options.request) return options.request(); return { content: [{ type: 'text', text: 'Hello @everyone' }] }; }, log: x => logs.push(x) });
  return { answer, message, replies, requests, logs, set: value => { current = value; } };
}
test('channel link accepts only the exact official server/channel route', () => {
  assert.deepEqual(channelLink('https://discord.com/channels/'+bot.guild_id+'/'+bot.channel_id), { guild_id: bot.guild_id, channel_id: bot.channel_id });
  for (const bad of ['https://discord.com.evil.test/channels/1/2','https://discord.com/channels/@me/1','https://user@discord.com/channels/'+bot.guild_id+'/'+bot.channel_id]) assert.throws(() => channelLink(bad));
});
test('invalid shared settings are preserved instead of silently overwriting other tools', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ask-astra-settings-')), file = join(dir,'settings.json');
  for (const raw of ['{broken','null','{"schema":2,"tools":{}}','{"schema":1,"tools":[]}']) {
    writeFileSync(file,raw); assert.throws(() => ensureBotSettings(dir)); assert.equal(readFileSync(file,'utf8'),raw);
  }
});
test('saving the bot leaves unrelated webhook tool settings intact', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ask-astra-merge-'));const { file } = ensureBotSettings(dir);
  const value = JSON.parse(readFileSync(file));value.tools.other={ on:true, webhook:'private-fixture' };writeFileSync(file,JSON.stringify(value));
  writeBotSettings(file,bot);assert.deepEqual(JSON.parse(readFileSync(file)).tools.other,value.tools.other);assert.equal(readBotSettings(file).guild_id,bot.guild_id);
});
test('wrong bot identity, server, channel name, type and elevated permissions are rejected', () => {
  const identity = { isBot:true,applicationId:bot.application_id }, channel = { id:bot.channel_id,guildId:bot.guild_id,name:'ask-astra-bot',type:0,canView:true,canSend:true,canReadHistory:true,canSendThreads:true };
  assert.equal(verifyDestination(bot,identity,channel).guildId,bot.guild_id);
  for(const change of [{guildId:'other'},{name:'general'},{type:2},{admin:true},{manageRoles:true},{manageGuild:true},{canSend:false}]) assert.throws(()=>verifyDestination(bot,identity,{...channel,...change}));
  assert.throws(()=>verifyDestination(bot,{...identity,isBot:false},channel));
  assert.throws(()=>verifyDestination(bot,{...identity,applicationId:'other'},channel));
});
test('eligible mentions reach the model and replies suppress all pings', async () => {
  const f=fixture();await f.answer(f.message);assert.equal(f.requests.length,1);assert.equal(f.requests[0].tools,undefined);assert.deepEqual(f.replies[0].allowedMentions,{parse:[],repliedUser:false});
});
test('wrong guild, DM, absent mention, bot author and OFF never call the model', async () => {
  for(const mutate of [f=>{f.message.guildId='wrong';},f=>{f.message.guildId=null;},f=>{f.message.mentions.users.has=()=>false;},f=>{f.message.author.bot=true;},f=>{f.set({...bot,on:false});}]) {
    const f=fixture();mutate(f);await f.answer(f.message);assert.equal(f.requests.length,0);assert.equal(f.replies.length,0);
  }
});
test('turning OFF while the model is running suppresses the late reply', async () => {
  let release;const pending=new Promise(resolve=>{release=resolve;});const f=fixture({request:()=>pending});const task=f.answer(f.message);
  await new Promise(resolve=>setImmediate(resolve));f.set({...bot,on:false});release({content:[{type:'text',text:'late'}]});await task;assert.equal(f.replies.length,0);
});
test('changing configuration invalidates the running session', async () => {
  const f=fixture();f.set({...bot,channel_id:'another'});await f.answer(f.message);assert.equal(f.requests.length,0);
});
test('a second simultaneous question does not start another paid request', async () => {
  let release;const pending=new Promise(resolve=>{release=resolve;});const f=fixture({request:()=>pending});const first=f.answer(f.message);
  await new Promise(resolve=>setImmediate(resolve));await f.answer(f.message);assert.equal(f.requests.length,1);release({content:[{type:'text',text:'done'}]});await first;
});
test('provider errors never reach console logs or Discord messages verbatim', async () => {
  const f=fixture({request:()=>{throw new Error('sensitive-provider-body');}});await f.answer(f.message);assert.ok(!JSON.stringify([f.logs,f.replies]).includes('sensitive-provider-body'));
});
test('a second upgraded bot process cannot acquire the same local instance lock',async()=>{
  const lock=await acquireSingleInstance(0);
  try { await assert.rejects(acquireSingleInstance(lock.address().port),/already active/); }
  finally { await new Promise(resolve=>lock.close(resolve)); }
});
