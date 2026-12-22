// CR-023: vốn có tiền trả trước NCC, nhập Excel không nhầm cột, dải phiếu lưu lỗi, rà soát dữ liệu, mất mạng, hết phiên.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { startServer, api, admin, taoTk } from '../helpers/server.mjs';
import { openApp } from '../helpers/app.mjs';

const PIN = '2468', CU = Date.now() - 3 * 864e5;
async function shop(seed, fn, tk = { username: 'chu', role: 'owner' }) {
  const s = await startServer({}), ad = await admin(s); let a;
  const put = async (c, id, data) => assert.equal((await api(s.url, '/api/set', { cookie: ad, body: { c, id, data } })).status, 200, c + '/' + id);
  try {
    await put('settings', 'shop', { name: 'Shop thử', liqh: crypto.createHash('sha256').update('kv:' + PIN).digest('hex') });
    await put('fabrics', 'f1', { code: 'K01', name: 'Kate', unit: 'm', colors: ['Đen'], price: 60000, cost: 43500 });
    for (const [id, kind, name] of [['kh', 'customer', 'Khách Thử'], ['ncc', 'supplier', 'Xưởng Thử'], ['xe', 'service', 'Xe Thử']]) await put('partners', id, { kind, name, at: 1 });
    await seed(put);
    a = await openApp(s.url, { cookie: tk ? (await taoTk(s, ad, tk)).cookie : ad });
    a.page.setDefaultTimeout(6000); await fn(a.page, { s, ad, put }); assert.deepEqual(a.errors, []);
  } finally { await a?.close(); await s.stop(); }
}
const cay = (o = {}) => ({ fab: 'f1', color: 'Đen', lot: 'L1', n: 1, len: 50, left: 50, cost: 43500, unit: 'm', at: CU, src: 'n1', ...o });

test('vốn thực tế: có dòng tiền shop trả trước NCC, vốn không đổi khi trả trước', () => shop(async put => {
  await put('funds', 'q', { acc: 'cash', kind: 'in', amount: 20000000, at: CU });
  await put('payments', 't', { partner: 'ncc', dir: 'out', amount: 10000000, method: 'cash', at: CU, note: '' });
}, async p => {
  const V = await p.evaluate(() => window.__kamy.realCap());
  assert.deepEqual([V.ap, V.net], [10000000, 20000000]);
  await p.evaluate(() => document.querySelector('[data-v="baocao"]').click());
  await p.click('#rhero [data-vtd]');
  assert.match(await p.locator('#rvt').innerText(), /trả trước NCC, chi phí[^\n]*\n?\s*\+10\.000\.000/);
}));

test('nhập Excel: cột Màu trước Mã vải, Nội dung trước Số tiền vẫn nhận đúng cột', () => shop(async () => {}, async p => {
  const r = await p.evaluate(() => {
    const k = window.__kamy;
    return {
      s: k.obStockFromRows([['Màu', 'Mã vải', 'Tên vải', 'Số mét từng cây', 'Giá vốn'], ['Đen', 'Z5', 'Kate', '50 48', 45000]]),
      d: k.obDebtFromRows([['Tên', 'Nội dung', 'Số tiền'], ['Khách Một', 'nợ tháng 11', '12500000']]),
      m: k.obStockFromRows([['Mã', 'Màu', 'Số mét từng cây'], ['Z6', 'Kem', '30']]),
      t: k.obStockFromRows([['Mã vải', 'Tên vải', 'Đơn vị (m / yd / kg)', 'Màu', 'Số mét từng cây (cách nhau dấu cách, VD: 50 48,5 52 hoặc 10x50)', 'Tồn kỳ trước: tổng, không kiểm từng cuộn (VD: 1250,5)', 'Giá vốn 1 đơn vị (đ)', 'Giá bán 1 đơn vị (đ)'], ['K01', 'Kate Ý', 'yd', 'Đen', '50 48,5', '', '45000', '70000'], ['K02', 'Lụa', 'm', 'Kem', '', '1250,5', '30000', '']]),
    };
  });
  assert.deepEqual(r.s.map(x => [x.code, x.color, x.name, x.lens, x.cost]), [['Z5', 'Đen', 'Kate', [50, 48], 45000]]);
  assert.deepEqual(r.d.map(x => [x.name, x.amount, x.note]), [['Khách Một', 12500000, '']]);
  assert.deepEqual(r.m.map(x => [x.code, x.color, x.lens]), [['Z6', 'Kem', [30]]]);
  assert.deepEqual(r.t.map(x => [x.code, x.name, x.unit, x.color, x.lens, x.bulk, x.cost, x.price]), [['K01', 'Kate Ý', 'yd', 'Đen', [50, 48.5], 0, 45000, 70000], ['K02', 'Lụa', 'm', 'Kem', [], 1250.5, 30000, 0]]);
}));
