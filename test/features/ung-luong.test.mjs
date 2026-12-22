// CR-036: ô Ứng lương trong khung Lương nhân viên.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { startServer, api, admin, taoTk } from '../helpers/server.mjs';
import { openApp } from '../helpers/app.mjs';

const PIN = '2468';
const nhapPin = async (p) => { await p.fill('#gt-p', PIN); await p.click('#sh2 [data-y]'); };
async function shop(fn, ex = {}) {
  const s = await startServer(); let a;
  try {
    const ad = await admin(s), chu = await taoTk(s, ad, { username: 'chushop', role: 'owner' });
    const put = async (c, id, data) => assert.equal((await api(s.url, '/api/set', { cookie: ad, body: { c, id, data } })).status, 200);
    await put('settings', 'shop', { name: 'Shop thử', liqh: crypto.createHash('sha256').update('kv:' + PIN).digest('hex') });
    await put('settings', 'costs', { items: [], staff: { _: { days: 30, list: [{ name: 'Hoa', sal: 6000000 }, { name: 'Lan', sal: 1000000 }] } } });
    for (const [id, d] of Object.entries(ex)) await put('expenses', id, d);
    a = await openApp(s.url, { cookie: chu.cookie, viewport: { width: 390, height: 844 } }); const p = a.page; p.setDefaultTimeout(8000);
    const db = () => { try { return JSON.parse(fs.readFileSync(s.dataDir + '/db/expenses.json', 'utf8')); } catch { return {}; } };
    const mo = async () => { await p.evaluate(() => { window.__kamy.go('khach'); window.__kamy.expForm(null, { cat: 'salary' }); }); await p.waitForSelector('#ex-st .stc'); };
    const ung = async (i, so) => { await p.click(`[data-stadv="${i}"]`); await p.fill(`[data-stav="${i}"]`, so); await p.click(`[data-stok="${i}"]`); await p.click('#sh2 [data-y]'); };
    await fn({ p, db, mo, ung });
    assert.deepEqual(a.errors, []);
  } finally { await a?.close(); await s.stop(); }
}
const chu = (p, sel) => p.innerText(sel).then((t) => t.replace(/\s+/g, ' '));
const cho = (p, re, sel) => p.waitForFunction(([r, q]) => new RegExp(r).test((document.querySelector(q)?.innerText || '').replace(/\s+/g, ' ')), [re.source, sel]);
const soLuong = (p) => p.inputValue('#ex-a');

test('ứng hai lần: xác nhận xong ô ẩn, dưới tên có đủ hai dòng, còn lại và số tiền trừ đi, lưu ngay', () => shop(async ({ p, db, mo, ung }) => {
  await mo(); assert.equal(await soLuong(p), '7.000.000');
  await p.click('[data-stadv="0"]'); await p.click('[data-stok="0"]'); await cho(p, /Gõ số tiền ứng/, '#toast');
  await p.click('[data-stadv="0"]');
  await ung(0, '500k'); await cho(p, /Ứng \d+\/\d+: 500\.000 đ/, '[data-stdue="0"]'); assert.equal(await p.locator('[data-stav]').count(), 0, 'ô ứng ẩn đi');
  await ung(0, '200k'); await cho(p, /500\.000 đ.*200\.000 đ/, '[data-stdue="0"]');
  assert.equal(await chu(p, '[data-stnet="0"]'), '5.300.000 đ'); assert.equal(await soLuong(p), '6.300.000');
  const L = Object.values(db()); assert.equal(L.length, 2);
  assert.ok(L.every((x) => x.cat === 'salary' && x.adv === 'Hoa' && x.method === 'cash' && x.partner === '' && !x.staff));
  await p.click('#sh [data-sv]'); await p.waitForFunction(() => window.__kamy.EX.length === 3);
  const x = Object.values(db()).find((e) => e.staff); assert.equal(x.amount, 6300000);
  assert.deepEqual([x.staff.list[0].adv, x.staff.list[0].advs.length, x.staff.list[0].net, x.staff.list[1].adv], [700000, 2, 5300000, undefined]);
  await mo(); assert.equal(await soLuong(p), '7.000.000', 'lần sau không trừ lại');
}));

test('ứng quá lương: còn lại đỏ, có dấu −; người khác vẫn nhận đủ; tháng sau trừ tiếp', () => shop(async ({ p, mo, ung, db }) => {
  await mo(); await ung(1, '1tr5'); await cho(p, /-500\.000 đ/, '[data-stnet="1"]');
  assert.equal(await p.$eval('[data-stnet="1"]', (e) => getComputedStyle(e).color), 'rgb(220, 38, 38)');
  assert.equal(await soLuong(p), '6.000.000');
  await p.click('#sh [data-sv]'); await p.waitForFunction(() => window.__kamy.EX.length === 2);
  await mo(); await cho(p, /Âm lần lương trước: 500\.000 đ/, '[data-stdue="1"]'); assert.equal(await chu(p, '[data-stnet="1"]'), '500.000 đ');
}));

test('cả tháng đã ứng hết: khoản lương 0 đ vẫn lưu được để chốt tiền ứng', () => shop(async ({ p, mo, ung, db }) => {
  await mo(); await p.click('[data-strm="0"]'); await ung(0, '1tr'); await cho(p, /^0 đ$/, '[data-stnet="0"]');
  await p.click('#sh [data-sv]'); await p.waitForFunction(() => window.__kamy.EX.length === 2);
  assert.equal(Object.values(db()).find((e) => e.staff).amount, 0);
}));

test('bỏ lần ứng ghi nhầm cần mật mã; ứng đã trừ thì không sửa, xóa được; đổi tên còn tiền ứng thì nhắc', () => shop(async ({ p, db, mo }) => {
  await mo(); await p.fill('[data-sti="0"][data-stk="name"]', 'Hoa mới'); await cho(p, /chưa trừ.*Hoa.*300\.000 đ/, '[data-stlac]');
  await p.fill('[data-sti="0"][data-stk="name"]', 'Hoa'); await cho(p, /300\.000 đ/, '[data-stdue="0"]');
  await p.click('[data-stbo="u2"]'); await nhapPin(p); await p.waitForFunction(() => !window.__kamy.EX.some((e) => e.id === 'u2'));
  assert.equal(db().u2, undefined); assert.equal(await soLuong(p), '7.000.000');
  await p.evaluate(() => window.__kamy.expForm('u1')); await cho(p, /Đã trừ vào lương/, '#sh'); assert.equal(await p.locator('#sh [data-sv], #sh [data-del]').count(), 0);
}, {
  u1: { cat: 'salary', adv: 'Hoa', amount: 100000, method: 'cash', partner: '', note: 'Ứng lương Hoa', at: Date.now() - 9e8 },
  A: { cat: 'salary', amount: 5900000, method: 'cash', partner: '', note: 'Lương', at: Date.now() - 8e8, staff: { days: 30, list: [{ name: 'Hoa', sal: 6000000, off: 0, adv: 100000, advs: ['u1'], net: 5900000 }] } },
  u2: { cat: 'salary', adv: 'Hoa', amount: 300000, method: 'cash', partner: '', note: 'Ứng lương Hoa', at: Date.now() - 1e8 },
}));

test('sửa khoản ứng chưa trừ: vẫn là khoản ứng, không hiện khung lương', () => shop(async ({ p, db }) => {
  await p.evaluate(() => window.__kamy.go('baocao')); await p.evaluate(() => window.__kamy.expForm('u2'));
  assert.equal(await p.locator('#ex-st .stc').count(), 0); assert.equal(await p.isVisible('#ex-c'), false);
  await p.fill('#ex-a', '250k'); await p.click('#sh [data-sv]'); await nhapPin(p);
  await p.waitForFunction(() => window.__kamy.EX.find((e) => e.id === 'u2')?.amount === 250000);
  assert.deepEqual([db().u2.adv, db().u2.staff], ['Hoa', undefined]);
}, { u2: { cat: 'salary', adv: 'Hoa', amount: 300000, method: 'cash', partner: '', note: 'Ứng lương Hoa', at: Date.now() - 1e8 } }));
