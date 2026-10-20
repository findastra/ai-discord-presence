// Local owner controls. No credential values are accepted or returned.
// OpenAI Codex (GPT-6), 2026-10-19.
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { fork } from 'node:child_process';
import { DEFAULTS, ensureBotSettings, readBotSettings, writeBotSettings, problems, channelLink, settingsDir } from './rules-20261017.mjs';

const here = dirname(fileURLToPath(import.meta.url));
export function createPanel({ dir = settingsDir(), env = process.env, port = 38766, spawn = fork, dependenciesReady, deploymentApproved = false } = {}) {
  const { file } = ensureBotSettings(dir), nonce = randomBytes(32).toString('hex');
  let child = null, busy = false, runtime = { state: 'stopped', verified: false };
  const dependencies = dependenciesReady || (() => {
    try { return JSON.parse(readFileSync(join(here, 'node_modules/discord.js/package.json'))).version === '14.27.0' &&
      JSON.parse(readFileSync(join(here, 'node_modules/@anthropic-ai/sdk/package.json'))).version === '0.135.0'; } catch { return false; }
  });
  const status = () => {
    const bot = readBotSettings(file);
    return { settings: Object.fromEntries(Object.keys(DEFAULTS).map(k => [k, bot[k]])),
      runtime, processRunning: child !== null, dependenciesInstalled: dependencies(),
      blockers: [...problems({ ...bot, on: true }, env), ...(deploymentApproved ? [] : ['Deployment is pending Astra\'s approval and the bot ownership decision.']), ...(dependencies() ? [] : ['Install the pinned bot libraries with npm ci in discord-tower/ask-astra-bot.'])] };
  };
  const stop = () => {
    let settingsError = false;
    try { writeBotSettings(file, { ...readBotSettings(file), on: false }); } catch { settingsError = true; }
    if (child) {
      runtime = { ...runtime, state: 'stopping', verified: false };
      try { if (!child.kill()) runtime = { ...runtime, state: 'stop-failed', error: 'The process has not exited. Start remains blocked.' }; }
      catch { runtime = { ...runtime, state: 'stop-failed', error: 'The process could not be stopped. Start remains blocked.' }; }
    } else runtime = { state: 'stopped', verified: false };
    if (settingsError) runtime.error = 'The settings file is invalid. The process stop was still requested.';
  };
  const server = createServer(async (req, res) => {
    const origin = 'http://127.0.0.1:' + server.address().port;
    res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer'); res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    if (req.headers.host !== '127.0.0.1:' + server.address().port || (req.headers.origin && req.headers.origin !== origin)) { res.writeHead(403).end(); return; }
    if (req.method === 'GET' && req.url === '/damsel') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(readFileSync(join(here, '../../findastra-discord-presence-20261008.html'), 'utf8')); return;
    }
    if (req.method === 'GET' && req.url === '/') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(readFileSync(join(here, 'panel-20261019.html'), 'utf8').replace('PANEL_NONCE', nonce)); return;
    }
    if (req.headers['x-ask-astra-panel'] !== nonce) { res.writeHead(403).end(); return; }
    const json = (code, value) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(value)); };
    if (req.method === 'GET' && req.url === '/api/status') { try { json(200, status()); } catch { json(409, { error: 'Settings are invalid. The original file has been preserved.' }); } return; }
    if (req.method !== 'POST' || !['/api/save', '/api/start', '/api/stop'].includes(req.url)) { json(404, { error: 'Unknown action.' }); return; }
    if (busy) { json(409, { error: 'Another action is in progress.' }); return; }
    busy = true;
    try {
      if (req.url === '/api/stop') { stop(); json(200, status()); return; }
      if (req.url === '/api/start') {
        if (child) { json(409, { error: 'The bot process is already running.' }); return; }
        const state = status(); if (state.blockers.length) { json(409, { error: state.blockers.join(' ') }); return; }
        const bot = readBotSettings(file); writeBotSettings(file, { ...bot, on: true });
        runtime = { state: 'connecting', verified: false };
        try { child = spawn(join(here, 'bot-20261017.mjs'), [], { cwd: here, env: { ...env, ASK_ASTRA_DATA_DIR: dir, ASK_ASTRA_DEPLOYMENT_APPROVED: 'yes' }, windowsHide: true, stdio: ['ignore', 'ignore', 'ignore', 'ipc'] }); }
        catch { writeBotSettings(file, { ...bot, on: false }); runtime = { state: 'failed', verified: false }; throw new Error('Start failed.'); }
        const owned = child;
        owned.on('message', data => { if (child !== owned || ['stopping','stop-failed'].includes(runtime.state) || !data || typeof data !== 'object') return;
          for (const key of ['state', 'error', 'guildId', 'channelId', 'applicationId', 'lastAnswerAt', 'model']) if (typeof data[key] === 'string') runtime[key] = data[key];
          runtime.verified = runtime.state === 'ready';
        });
        owned.on('exit', () => { if (child !== owned) return; child = null; runtime = { ...runtime, state: 'stopped', verified: false }; try { writeBotSettings(file, { ...readBotSettings(file), on: false }); } catch {} });
        owned.on('error', () => { runtime = { state: 'failed', verified: false, error: 'The bot process could not start.' }; });
        json(202, status()); return;
      }
      let raw = ''; for await (const chunk of req) { raw += chunk; if (raw.length > 8192) throw new Error('Setup is too large.'); }
      const input = JSON.parse(raw);
      const allowed = ['channel_link', 'application_id', 'model', 'effort', 'max_tokens', 'per_user_per_hour', 'per_day', 'spend_limit_confirmed'];
      if (!input || Array.isArray(input) || Object.keys(input).some(k => !allowed.includes(k))) throw new Error('Only non-secret bot settings are accepted.');
      const bot = { ...readBotSettings(file), ...channelLink(input.channel_link) };
      for (const key of allowed.filter(k => k !== 'channel_link')) if (Object.hasOwn(input, key)) bot[key] = input[key];
      // Credential validation is deferred to Start; saving cannot turn the bot on.
      const fakeEnv = { ASK_ASTRA_DISCORD_TOKEN: 'presence-only', ASK_ASTRA_ANTHROPIC_API_KEY: 'sk-ant-placeholder' };
      const invalid = problems({ ...bot, on: true, spend_limit_confirmed: true }, fakeEnv);
      if (invalid.length) throw new Error(invalid.join(' '));
      stop(); if (child) { json(409, { error: 'Wait for the previous bot process to exit, then save again.' }); return; }
      writeBotSettings(file, { ...bot, on: false }); json(200, status());
    } catch { json(400, { error: 'Action was not applied. Check the channel link, application ID, model and positive numeric limits.' }); }
    finally { busy = false; }
  });
  server.on('close', () => { if (child) stop(); });
  return { server, listen: () => server.listen(port, '127.0.0.1'), stop };
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const arg = process.argv.indexOf('--data-dir');
  const app = createPanel({ dir: arg >= 0 ? resolve(process.argv[arg + 1]) : settingsDir(), deploymentApproved: process.argv.includes('--approved') });
  app.listen(); console.log('Ask Astra controls: http://127.0.0.1:38766/ — bot remains OFF until Start.');
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { app.stop(); app.server.close(); });
}
