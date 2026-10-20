import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once, EventEmitter } from 'node:events';
import { request } from 'node:http';
import { createPanel } from '../discord-tower/ask-astra-bot/panel-server-20261019.mjs';
import { TOOL } from '../discord-tower/ask-astra-bot/rules-20261017.mjs';

async function fixture(t, options = {}) {
  const dir = mkdtempSync(join(tmpdir(),'ask-astra-panel-')), children=[];
  const app = createPanel({ dir,port:0,env:{},...options,spawn:()=>{const child=new EventEmitter();child.kill=()=>{child.emit('exit');return true;};children.push(child);return child;}});
  app.listen();await once(app.server,'listening');
  t.after(()=>new Promise(resolve=>app.server.close(resolve)));
  const base='http://127.0.0.1:'+app.server.address().port;
  const html=await (await fetch(base)).text(),nonce=html.match(/const nonce='([a-f0-9]+)'/)[1];
  const call=(path,body,headers={})=>fetch(base+'/api/'+path,{method:body===undefined?'GET':'POST',headers:{'X-Ask-Astra-Panel':nonce,...headers},body:body===undefined?undefined:JSON.stringify(body)});
  return {dir,base,call,children};
}
const setup={channel_link:'https://discord.com/channels/234567890123456789/123456789012345678',application_id:'345678901234567890',model:'claude-opus-5-5',effort:'low',max_tokens:100,per_user_per_hour:2,per_day:3,spend_limit_confirmed:true};

test('status reports setup blockers without returning credential values',async t=>{
  const f=await fixture(t,{env:{ASK_ASTRA_DISCORD_TOKEN:'sensitive-bot-fixture',ASK_ASTRA_ANTHROPIC_API_KEY:'sk-ant-sensitive-fixture'}});
  const text=await(await f.call('status')).text();assert.ok(!text.includes('sensitive-'));assert.match(text,/application ID/);
});
test('Host, Origin and missing panel nonce deny control requests',async t=>{
  const f=await fixture(t);
  assert.equal((await fetch(f.base+'/api/status')).status,403);
  assert.equal((await f.call('stop',{}, {Origin:'https://untrusted.test'})).status,403);
  const denied=await new Promise((resolve,reject)=>{const req=request(f.base+'/api/status',{headers:{Host:'untrusted.test'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();});
  assert.equal(denied,403);
  assert.equal((await f.call('not-an-action',{})).status,404);
});
test('saving non-secret setup keeps OFF and preserves other tools',async t=>{
  const f=await fixture(t);const file=join(f.dir,'settings.json'),state=JSON.parse(readFileSync(file));state.tools.other={webhook:'private-fixture'};writeFileSync(file,JSON.stringify(state));
  assert.equal((await f.call('save',setup)).status,200);
  const saved=JSON.parse(readFileSync(file));assert.equal(saved.tools[TOOL].on,false);assert.equal(saved.tools.other.webhook,'private-fixture');
  assert.equal((await f.call('save',{...setup,token:'do-not-accept'})).status,400);
});
test('Start remains blocked with missing credentials or dependencies',async t=>{
  const f=await fixture(t);await f.call('save',setup);assert.equal((await f.call('start',{})).status,409);assert.equal(f.children.length,0);
});
test('a managed child is connecting until verification, cannot be duplicated, and stops OFF',async t=>{
  const f=await fixture(t,{deploymentApproved:true,dependenciesReady:()=>true,env:{ASK_ASTRA_DISCORD_TOKEN:'fixture',ASK_ASTRA_ANTHROPIC_API_KEY:'sk-ant-fixture'}});
  await f.call('save',setup);const started=await(await f.call('start',{})).json();assert.equal(started.runtime.state,'connecting');assert.equal(started.runtime.verified,false);
  assert.equal((await f.call('start',{})).status,409);assert.equal(f.children.length,1);
  f.children[0].emit('message',{state:'ready',guildId:'234567890123456789',channelId:'123456789012345678',applicationId:'345678901234567890'});
  assert.equal((await(await f.call('status')).json()).runtime.verified,true);
  const stopped=await(await f.call('stop',{})).json();assert.equal(stopped.settings.on,false);assert.equal(stopped.runtime.verified,false);
});
test('a failed kill cannot report stopped or allow another paid bot process',async t=>{
  const f=await fixture(t,{deploymentApproved:true,dependenciesReady:()=>true,env:{ASK_ASTRA_DISCORD_TOKEN:'fixture',ASK_ASTRA_ANTHROPIC_API_KEY:'sk-ant-fixture'}});
  await f.call('save',setup);await f.call('start',{});const child=f.children[0];child.kill=()=>false;
  const stopped=await(await f.call('stop',{})).json();assert.equal(stopped.runtime.state,'stop-failed');assert.equal(stopped.settings.on,false);assert.equal(stopped.processRunning,true);
  child.emit('message',{state:'ready'});assert.equal((await(await f.call('status')).json()).runtime.verified,false);
  assert.equal((await f.call('start',{})).status,409);assert.equal(f.children.length,1);
  child.emit('exit');assert.equal((await(await f.call('status')).json()).processRunning,false);
});
test('missing deployment approval cannot be bypassed with otherwise complete setup',async t=>{
  const f=await fixture(t,{dependenciesReady:()=>true,env:{ASK_ASTRA_DISCORD_TOKEN:'fixture',ASK_ASTRA_ANTHROPIC_API_KEY:'sk-ant-fixture'}});
  await f.call('save',setup);assert.equal((await f.call('start',{})).status,409);assert.equal(f.children.length,0);
});
