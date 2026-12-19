// PIN kiểm ở server: mã băm không xuống trình duyệt, lệnh cần PIN của nhân viên bị chặn khi chưa nhập PIN.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { startServer, api } from './helpers/server.mjs';

const login = (s, email, password = '123456') => api(s.url, '/api/login', { body: { email, password } });
const set = (s, cookie, c, id, data) => api(s.url, '/api/set', { cookie, body: { c, id, data } });
const del = (s, cookie, c, id) => api(s.url, '/api/delete', { cookie, body: { c, id } });
const pin = (s, cookie, v) => api(s.url, '/api/pin', { cookie, body: { pin: v } });
const hash = v => crypto.createHash('sha256').update('kv:' + v).digest('hex');
const INVITE = { env: { KAMY_SIGNUP: 'invite', OWNER_EMAILS: 'chu@x.vn' } };

async function withShop(fn, { liqh = hash('2468') } = {}) {
  const s = await startServer(INVITE);
  try {
    const chu = (await login(s, 'chu@x.vn')).cookie;
    if (liqh) assert.equal((await set(s, chu, 'settings', 'shop', { name: 'Shop thử', liqh })).status, 200);
    await set(s, chu, 'invites', 'nv@x.vn', { email: 'nv@x.vn', rights: { b_out: true, d_cancel: true, d_view: true } });
    const nv = (await login(s, 'nv@x.vn')).cookie;
    for (const id of ['m1', 'm2']) assert.equal((await set(s, chu, 'moves', id, { type: 'out', total: 100 })).status, 200);
    return await fn(s, chu, nv);
  } finally { await s.stop(); }
}

/** Mở /api/events, gom sự kiện; `until(evs)` true thì dừng. */
async function events(s, cookie, until, act = async () => {}) {
  const ac = new AbortController();
  const r = await fetch(s.url + '/api/events', { headers: { cookie }, signal: ac.signal });
  const rd = r.body.getReader(), dec = new TextDecoder(); let buf = ''; const evs = [];
  const t = setTimeout(() => ac.abort(), 5000);
  let acted = false;
  try {
    while (!until(evs)) {
      const { value, done } = await rd.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      let i; while ((i = buf.indexOf('\n\n')) >= 0) {
        const blk = buf.slice(0, i); buf = buf.slice(i + 2);
        const ev = /^event: (.*)$/m.exec(blk)?.[1], data = /^data: (.*)$/m.exec(blk)?.[1];
        if (ev) evs.push({ ev, data: JSON.parse(data) });
      }
      if (!acted && evs.length) { acted = true; await act(); }
    }
  } finally { clearTimeout(t); ac.abort(); }
  return evs;
}

test('trình duyệt không nhận mã băm PIN (snapshot và op, cả chủ)', () => withShop(async (s, chu, nv) => {
  for (const ck of [nv, chu]) {
    const [snap] = await events(s, ck, e => e.length >= 1);
    assert.equal(snap.ev, 'snapshot');
    assert.equal(snap.data.settings.shop.name, 'Shop thử');
    assert.equal('liqh' in snap.data.settings.shop, false);
  }
  const evs = await events(s, nv, e => e.some(x => x.ev === 'op'), () => set(s, chu, 'settings', 'shop', { name: 'Shop 2', liqh: hash('2468') }));
  const op = evs.find(x => x.ev === 'op').data;
  assert.equal(op.data.name, 'Shop 2');
  assert.equal('liqh' in op.data, false);
}));

test('lưu thông tin cửa hàng thiếu mã băm không làm mất PIN', () => withShop(async (s, chu, nv) => {
  assert.equal((await set(s, chu, 'settings', 'shop', { name: 'Shop mới' })).status, 200);
  assert.equal((await pin(s, nv, '2468')).json.ok, true);
}));

test('sai PIN thì ok:false', () => withShop(async (s, chu, nv) => {
  assert.equal((await pin(s, nv, '1111')).json.ok, false);
  assert.equal((await pin(s, nv, '')).json.ok, false);
}));

test('nhân viên hủy phiếu phải nhập PIN trước', () => withShop(async (s, chu, nv) => {
  const r = await del(s, nv, 'moves', 'm1');
  assert.equal(r.status, 403);
  assert.equal(r.json.error, 'pin-required');
  assert.equal((await pin(s, nv, '2468')).json.ok, true);
  assert.equal((await del(s, nv, 'moves', 'm1')).status, 200);
}));

test('chủ không bị server đòi PIN', () => withShop(async (s, chu) => {
  assert.equal((await del(s, chu, 'moves', 'm2')).status, 200);
}));

test('sai PIN 5 lần thì khóa, đúng PIN cũng bị chặn', () => withShop(async (s, chu, nv) => {
  for (let i = 0; i < 5; i++) assert.equal((await pin(s, nv, '0000')).json.ok, false);
  const r = await pin(s, nv, '2468');
  assert.equal(r.status, 429);
  assert.equal(r.json.ok, false);
  assert.match(r.json.error, /Thử lại sau/);
}));

test('chưa đăng nhập hoặc không phải thành viên thì không thử PIN được', async () => {
  const s = await startServer(); // chế độ mở: người đầu là chủ, người sau chưa được mời
  try {
    assert.equal((await api(s.url, '/api/pin', { body: { pin: '2468' } })).status, 401);
    await login(s, 'chu@x.vn');
    const la = (await login(s, 'la@x.vn')).cookie;
    assert.equal((await pin(s, la, '2468')).status, 403);
  } finally { await s.stop(); }
});

test('shop chưa đặt PIN thì so với mã mặc định', () => withShop(async (s, chu, nv) => {
  assert.equal((await pin(s, nv, '2468')).json.ok, false);
}, { liqh: '' }));
