// CR-043: tem QR cây vải, quét ở Bán vải, kiểm kê bằng tem.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { api, startServer } from '../helpers/server.mjs';
import { openApp } from '../helpers/app.mjs';
import { seedShop, A, CN } from './seed.mjs';

const R = (n, left, more = {}) => ({ fab: A, color: 'Đen', lot: 'L1', n, len: 50, left, cost: 40000, unit: 'm', at: 1, ...more });
async function shop(fn) {
  const s = await startServer({ env: { KAMY_AUTH: 'none' } });
  let app;
  try {
    await seedShop(s);
    const set = async (c, id, data) => assert.equal((await api(s.url, '/api/set', { body: { c, id, data } })).status, 200);
    await set('settings', 'branches', { list: [{ id: CN, name: 'Chi nhánh thử' }] });
    for (const [id, r] of Object.entries({ c2: R(2, 45), c3: R(3, 48), het: R(4, 0), xa: R(5, 30, { br: CN }), tr: R(6, 30, { color: 'Trắng' }) })) await set('rolls', id, r);
    app = await openApp(s.url);
    await fn(app.page, { s, set });
    assert.deepEqual(app.errors, []);
  } finally { await app?.close(); await s.stop(); }
}
const quet = async (p, ma) => { await p.fill('[data-sci]', ma); await p.press('[data-sci]', 'Enter'); return p.innerText('[data-scm]'); };

test('in tem: chọn cây, mỗi cây một tem đúng mã, số mét; không có giá', () => shop(async (p) => {
  await p.evaluate((A) => window.__kamy.fabView(A), A); await p.click('#sh [data-lb]');
  assert.equal(await p.locator('#sh2 [data-li]').count(), 4, 'chỉ cây còn hàng ở nơi này');
  await p.uncheck('#sh2 [data-li="c3"]'); assert.match(await p.innerText('#sh2 [data-tp]'), /In 3 tem/);
  await p.evaluate(() => { window.print = () => { window.__in = document.querySelector('#thp').innerHTML; }; });
  await p.click('#sh2 [data-tp]'); await p.waitForFunction(() => window.__in);
  const h = await p.evaluate(() => window.__in);
  assert.equal(h.match(/class="lb"/g).length, 3); assert.equal(h.match(/data:image\/png/g).length, 3); assert.match(h, /45 m/); assert.doesNotMatch(h, /48 m|40\.000|60\.000/);
}));

test('quét ở Bán vải: thêm đúng cây, gộp cùng màu; cây hết, ở nơi khác, quét lại, tem lạ thì báo', () => shop(async (p) => {
  await p.evaluate(() => window.__kamy.go('ban')); await p.click('#bscan');
  assert.match(await quet(p, 'KV:c2'), /✓ A01 Đen/); assert.match(await quet(p, 'kv:c3'), /2 cây/); assert.match(await quet(p, 'tr'), /3 cây/);
  assert.match(await quet(p, 'KV:c2'), /đã có trong phiếu/); assert.match(await quet(p, 'KV:het'), /đã hết/);
  assert.match(await quet(p, 'KV:xa'), /Chi nhánh thử/); assert.match(await quet(p, 'KV:la'), /Không có cây này/);
  await p.click('#sh2 [data-n]');
  const L = await p.evaluate(() => window.__kamy.SL.map((l) => [l.fab, l.color, l.mode, l.sel]));
  assert.deepEqual(L, [[A, 'Đen', 'roll', ['c2', 'c3']], [A, 'Trắng', 'roll', ['tr']]]);
}));

test('kiểm kê: chỉ ra đúng cây chưa thấy, nhớ khi đóng mở lại, không đổi tồn', () => shop(async (p) => {
  const ton = () => p.evaluate((A) => window.__kamy.stockOf(A).q, A), q = await ton();
  await p.click('#fkq'); await quet(p, 'KV:rollA1'); await quet(p, 'KV:c2'); await quet(p, 'KV:tr'); await quet(p, 'KV:xa');
  assert.equal(await p.innerText('[data-kqn]'), '3'); assert.equal(await p.innerText('[data-kqt]'), '1');
  assert.equal(await p.getAttribute('[data-kqr]', 'data-kqr'), 'c3'); assert.match(await p.innerText('[data-kql]'), /Chi nhánh thử/);
  await p.click('#shbk'); await p.click('#fkq'); assert.equal(await p.innerText('[data-kqn]'), '3');
  assert.equal(await ton(), q);
  await p.click('[data-kqr="c3"]'); assert.equal(await p.isVisible('#ra-v'), true, 'mở ô sửa số của cây đó');
}));

test('máy ảnh không dùng được: báo rõ, vẫn quét được bằng máy cầm tay', () => shop(async (p) => {
  await p.evaluate(() => { Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(Object.assign(Error('x'), { name: 'NotAllowedError' })) }, configurable: true }); window.__kamy.go('ban'); });
  await p.click('#bscan'); await p.click('#sh2 [data-scc]'); await p.waitForFunction(() => /chưa cho phép/.test(document.querySelector('[data-scm]').textContent));
  assert.match(await quet(p, 'KV:c2'), /✓/);
}));
