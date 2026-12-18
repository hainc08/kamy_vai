// Đặc tả hành vi hiện tại của server (local/server.mjs). Mỗi test chạy một server riêng.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, api } from './helpers/server.mjs';

test('server phục vụ trang app có chèn shim', async () => {
  const s = await startServer();
  try {
    const r = await fetch(s.url + '/');
    assert.equal(r.status, 200);
    assert.match(await r.text(), /<script src="\/kamy-shim\.js"><\/script>\s*<script>/);
  } finally { await s.stop(); }
});
