import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOOLS, createHandler } from '../src/index.js';

test('exposes a focused set of tools with valid shape', () => {
  assert.ok(TOOLS.length >= 10);
  const names = TOOLS.map((t) => t.name);
  for (const expected of ['get_user_info', 'get_video_comments', 'get_hashtag_videos', 'get_music_info']) {
    assert.ok(names.includes(expected), `missing ${expected}`);
  }
  for (const t of TOOLS) {
    assert.equal(typeof t.route, 'string');
    assert.ok(t.route.startsWith('/'), `${t.name} route must start with /`);
    assert.equal(t.inputSchema.type, 'object');
  }
});

test('initialize returns this server name', async () => {
  const handle = createHandler({ apiKey: 'x' });
  const init = await handle({ jsonrpc: '2.0', id: 1, method: 'initialize' });
  assert.equal(init.result.serverInfo.name, 'tiktok-scraper-mcp');
});

test('tools/list returns every tool', async () => {
  const handle = createHandler({ apiKey: 'x' });
  const list = await handle({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(list.result.tools.length, TOOLS.length);
});

test('tools/call maps arguments to query string and RapidAPI headers', async () => {
  let captured;
  const fetchImpl = async (url, opts) => {
    captured = { url: url.toString(), opts };
    return { ok: true, text: async () => '{"success":true}' };
  };
  const handle = createHandler({ apiKey: 'KEY', host: 'example.p.rapidapi.com', fetchImpl });
  const res = await handle({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: { name: 'get_user_info', arguments: { username: 'tiktok', secUid: '' } },
  });
  assert.equal(res.result.isError, false);
  assert.match(captured.url, /^https:\/\/example\.p\.rapidapi\.com\/user\/info\?username=tiktok$/);
  assert.equal(captured.opts.headers['X-RapidAPI-Key'], 'KEY');
  assert.equal(captured.opts.headers['X-RapidAPI-Host'], 'example.p.rapidapi.com');
});

test('missing RAPIDAPI_KEY returns an error result, not a throw', async () => {
  const handle = createHandler({ apiKey: '' });
  const res = await handle({
    jsonrpc: '2.0',
    id: 4,
    method: 'tools/call',
    params: { name: 'get_user_info', arguments: { username: 'x' } },
  });
  assert.equal(res.result.isError, true);
});

test('unknown tool returns a JSON-RPC error', async () => {
  const handle = createHandler({ apiKey: 'x' });
  const res = await handle({
    jsonrpc: '2.0',
    id: 5,
    method: 'tools/call',
    params: { name: 'does_not_exist', arguments: {} },
  });
  assert.equal(res.error.code, -32602);
});
