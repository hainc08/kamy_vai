// Nhân viên gọi thẳng API: server kiểm quyền chi tiết (server/quyen.mjs), không chỉ giao diện.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, api } from './helpers/server.mjs';

const login = (s, email, password = '123456') => api(s.url, '/api/login', { body: { email, password } });
const set = (s, cookie, c, id, data) => api(s.url, '/api/set', { cookie, body: { c, id, data } });
const del = (s, cookie, c, id) => api(s.url, '/api/delete', { cookie, body: { c, id } });
const INVITE = { env: { KAMY_SIGNUP: 'invite', OWNER_EMAILS: 'chu@x.vn' } };
const SALES = { b_out: true, p_view: true, d_view: true };

async function withStaff(rights, fn) {
  const s = await startServer(INVITE);
  try {
    const chu = (await login(s, 'chu@x.vn')).cookie;
    assert.equal((await set(s, chu, 'invites', 'nv@x.vn', { email: 'nv@x.vn', role: 'sales', rights })).status, 200);
    const nv = (await login(s, 'nv@x.vn')).cookie;
    return await fn(s, chu, nv);
  } finally { await s.stop(); }
}

test('nhân viên bán hàng ghi phiếu bán được', () => withStaff(SALES, async (s, chu, nv) => {
  assert.equal((await set(s, nv, 'moves', 'm1', { type: 'out', total: 100 })).status, 200);
}));

test('nhân viên bán hàng không nhập hàng được', () => withStaff(SALES, async (s, chu, nv) => {
  const r = await set(s, nv, 'moves', 'm2', { type: 'in', total: 100 });
  assert.equal(r.status, 403);
  assert.equal(r.json.error, 'permission-denied');
}));

test('chủ thu hồi quyền thì nhân viên bị chặn ngay', () => withStaff(SALES, async (s, chu, nv) => {
  assert.equal((await set(s, nv, 'moves', 'm1', { type: 'out' })).status, 200);
  assert.equal((await del(s, chu, 'invites', 'nv@x.vn')).status, 200);
  assert.equal((await set(s, nv, 'moves', 'm3', { type: 'out' })).status, 403);
}));

test('nhân viên có quyền sửa thông tin cửa hàng lưu được', () => withStaff({ a_shop: true }, async (s, chu, nv) => {
  assert.equal((await set(s, nv, 'settings', 'shop', { name: 'Shop thử' })).status, 200);
}));
