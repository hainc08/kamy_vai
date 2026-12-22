// CR-039: lệnh "bán cho …" gõ ở màn Nhập vải phải ra phiếu bán.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { startServer, api, admin, taoTk } from '../helpers/server.mjs';
import { openApp } from '../helpers/app.mjs';

const PIN = '2468';
async function shop(fn, { role } = {}) {
  const s = await startServer({ env: role ? {} : { KAMY_AUTH: 'none' } }); let a;
  try {
    const ad = role ? await admin(s) : undefined;
    const put = async (c, id, data) => assert.equal((await api(s.url, '/api/set', { cookie: ad, body: { c, id, data } })).status, 200);
    await put('settings', 'shop', { liqh: crypto.createHash('sha256').update('kv:' + PIN).digest('hex') });
    await put('settings', 'branches', { list: [{ id: 'cn2', name: 'Chi nhánh 2' }] });
    await put('fabrics', 'f1', { code: 'K01', name: 'Kate', unit: 'm', colors: ['Đen'], price: 60000, cost: 40000 });
    await put('rolls', 'r1', { fab: 'f1', color: 'Đen', lot: 'L1', n: 1, len: 50, left: 38, cost: 40000, unit: 'm', at: 1 });
    for (const [id, name] of [['lan', 'Lan'], ['tra', 'Trà']]) await put('partners', id, { kind: 'customer', name, at: 1 });
    for (const [id, name] of [['x', 'Xưởng Thử'], ['ct', 'Cát Tường'], ['bm', 'Ban Mai']]) await put('partners', id, { kind: 'supplier', name, at: 1 });
    await put('moves', 'm1', { type: 'out', no: 'B0001', partner: 'lan', at: Date.now() - 1e6, sub: 720000, total: 720000, lines: [{ fab: 'f1', color: 'Đen', qty: 12, price: 60000, cost: 40000, cuts: [{ roll: 'r1', qty: 12, cost: 40000 }] }] });
    const cookie = role ? (await taoTk(s, ad, { username: 'nhanvien', role })).cookie : undefined;
    a = await openApp(s.url, { cookie, viewport: { width: 390, height: 844 } }); const p = a.page; p.setDefaultTimeout(6000);
    const go = (v) => p.evaluate((x) => window.__kamy.go(x), v);
    const lenh = async (o, t) => { await p.fill(o, t); await p.press(o, 'Enter'); };
    const xem = () => p.evaluate(() => { const o = JSON.parse(window.__kamy.dSnap()); return { v: o.v, m: o.n.NMODE, ncc: o.n.NP, vai: o.n.NB.filter((b) => b.fab || b.code).map((b) => [b.fab, b.cols.map((c) => [c.color, c.rl.filter(Boolean)])]), kh: o.b.BP, ban: o.b.SL.filter((l) => l.fab).map((l) => [l.fab, l.color, l.qty]) }; });
    const man = (v) => p.waitForSelector(`#v-${v}.on`);
    await fn({ p, go, lenh, xem, man }); assert.deepEqual(a.errors, []);
  } finally { await a?.close(); await s.stop(); }
}
const BAN = [['f1', 'Đen', '5']];

test('"bán cho Lan" ở màn Nhập ra phiếu bán; phiếu nhập đang dở còn nguyên', () => shop(async ({ p, go, lenh, xem, man }) => {
  await go('nhap'); await lenh('#nq', 'nhập từ Xưởng Thử K01 đen 45'); const cu = await xem(); assert.deepEqual(cu.vai, [['f1', [['Đen', ['45']]]]]);
  await lenh('#nq', 'bán cho Lan K01 đen 5'); await man('ban');
  const n = await xem(); assert.deepEqual([n.kh, n.ban], ['lan', BAN]); assert.deepEqual([n.m, n.ncc, n.vai], [cu.m, cu.ncc, cu.vai]); assert.equal(await p.inputValue('#nq'), '');
}));

test('câu nào ở màn Nhập là bán, câu nào vẫn là nhập', () => shop(async ({ p, go, lenh, xem }) => {
  const xoa = () => p.evaluate(() => { const k = window.__kamy; k.NB = [k.newNB()]; k.renderNhap(); k.SL = []; k.BP = ''; k.renderBan(); });
  for (const t of ['ban cho Lan K01 den 5', 'xuất cho Lan K01 đen 5', 'cắt cho Lan K01 đen 5', 'bán Lan K01 đen 5']) {
    await go('nhap'); await xoa(); await lenh('#nq', t); const n = await xem(); assert.deepEqual([n.v, n.vai, n.ban.length], ['ban', [], 1], t);
  }
  for (const t of ['Cát Tường K01 đen 45', 'Ban Mai K01 đen 45', 'ban mai K01 den 45', 'nhập K01 đen 45', 'lấy từ Xưởng Thử K01 đen 45', 'K01 đen 45']) {
    await go('nhap'); await xoa(); await lenh('#nq', t); const n = await xem(); assert.deepEqual([n.v, n.vai.length, n.ban], ['nhap', 1, []], t);
  }
  for (const t of ['xuất xứ Quảng Châu, K01 đen 45', 'Xưởng Thử K01 đen 45 giá bán cho khách 90k']) { await go('nhap'); await xoa(); await lenh('#nq', t); assert.equal((await xem()).v, 'nhap', t); }
}));

test('màn Nhập đang chọn Khách trả lại cũng chuyển; file gắn ở ô lệnh đi theo sang Bán', () => shop(async ({ p, go, lenh, xem, man }) => {
  await go('nhap'); await lenh('#nq', 'khách trả lại Lan K01 đen 7'); assert.equal((await xem()).m, 'ret');
  await p.setInputFiles('#naif', { name: 'don.txt', mimeType: 'text/plain', buffer: Buffer.from('K01 den 5') }); await p.waitForSelector('#nath .attc');
  await lenh('#nq', 'bán cho Lan theo file'); await man('ban');
  assert.equal(await p.locator('#nath .attc').count(), 0); assert.equal(await p.locator('#bath .attc').count(), 1); assert.equal(await p.inputValue('#bq'), 'bán cho Lan theo file');
  assert.equal((await xem()).m, 'ret');
}));

test('đang bán dở cho khách khác: thêm vào phiếu và báo đã đổi khách', () => shop(async ({ p, go, lenh, xem, man }) => {
  await go('ban'); await lenh('#bq', 'bán cho Lan K01 đen 3'); await go('nhap'); await lenh('#nq', 'bán cho Trà K01 đen 5'); await man('ban');
  const n = await xem(); assert.deepEqual([n.kh, n.ban.length], ['tra', 2]); assert.match(await p.innerText('#bmsg'), /đổi từ Lan sang Trà/);
}));

test('Bán vải đang sửa phiếu cũ: lệnh từ Nhập, Kho không chuyển, phần đang sửa giữ nguyên', () => shop(async ({ p, go, lenh, xem }) => {
  await p.evaluate(() => window.__kamy.slipView('m1')); await p.click('#sh [data-edit]'); await p.fill('#gt-p', PIN); await p.click('#sh2 [data-y]');
  await p.waitForFunction(() => !!window.__kamy.EDITNO); const cu = await xem();
  for (const [v, k] of [['nhap', 'n'], ['kho', 'k']]) {
    await go(v); await lenh(`#${k}q`, 'bán cho Trà K01 đen 5'); await p.waitForSelector(`#${k}msg:not([hidden])`); assert.match(await p.innerText(`#${k}msg`), /đang sửa phiếu/);
    assert.equal(await p.inputValue(`#${k}q`), 'bán cho Trà K01 đen 5'); const n = await xem(); assert.deepEqual([n.v, n.kh, n.ban], [v, cu.kh, cu.ban]);
  }
}));

test('Bán vải đang chuyển kho dở: hỏi trước; Không thì giữ, Đồng ý thì hàng chuyển không lẫn vào phiếu bán', () => shop(async ({ p, go, lenh, xem, man }) => {
  await go('ban'); await p.evaluate(() => { const k = window.__kamy; k.BP = '@br:cn2'; k.renderBan(); }); await lenh('#bq', 'K01 đen 3'); const cu = await xem(); assert.deepEqual([cu.kh, cu.ban.length], ['@br:cn2', 1]);
  await go('nhap'); await lenh('#nq', 'bán cho Lan K01 đen 5'); await p.click('#sh2 [data-n]'); let n = await xem(); assert.deepEqual([n.v, n.kh, n.ban], ['nhap', cu.kh, cu.ban]);
  await p.press('#nq', 'Enter'); await p.click('#sh2 [data-y]'); await man('ban'); n = await xem(); assert.deepEqual([n.kh, n.ban], ['lan', BAN]);
}));

test('ô lệnh ở Bán còn câu chưa điền: hỏi trước', () => shop(async ({ p, go, lenh, xem, man }) => {
  await go('ban'); await p.fill('#bq', 'K01 đen 9'); await go('nhap'); await lenh('#nq', 'bán cho Lan K01 đen 5'); await p.click('#sh2 [data-n]');
  assert.equal(await p.inputValue('#bq'), 'K01 đen 9'); assert.equal((await xem()).v, 'nhap');
  await p.press('#nq', 'Enter'); await p.click('#sh2 [data-y]'); await man('ban'); assert.deepEqual((await xem()).ban, BAN);
}));

test('không có quyền bán: báo, không điền gì', () => shop(async ({ p, go, lenh, xem }) => {
  await go('nhap'); await lenh('#nq', 'bán cho Lan K01 đen 5'); await p.waitForSelector('#nmsg:not([hidden])');
  assert.match(await p.innerText('#nmsg'), /chưa được cấp quyền bán/); const n = await xem(); assert.deepEqual([n.vai, n.ban], [[], []]);
}, { role: 'stock' }));
