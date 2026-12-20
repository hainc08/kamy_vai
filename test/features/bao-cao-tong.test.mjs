// CR-014: khung Toàn hệ thống, nút Tất cả / Chỉ cửa hàng chính, quyền r_all, thao tác hỏi chọn nơi, xuất file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, api, admin, taoTk } from '../helpers/server.mjs';
import { openApp } from '../helpers/app.mjs';

const now = Date.now();
async function nen(cn, { dangNhap = false } = {}) {
  const s = await startServer(dangNhap ? {} : { env: { KAMY_AUTH: 'none' } });
  const chu = dangNhap ? await admin(s) : undefined;
  const put = async (c, id, data) => assert.equal((await api(s.url, '/api/set', { cookie: chu, body: { c, id, data } })).status, 200, c + '/' + id);
  if (cn) await put('settings', 'branches', { list: [{ id: 'a', name: 'Chi nhánh A' }], at: 1 });
  await put('fabrics', 'f', { code: 'K01', name: 'Kate', unit: 'm', colors: ['Đen'], price: 60000 });
  await put('partners', 'x', { name: 'Khách Một', kind: 'customer', ob: 2000000 });
  if (cn) await put('partners', 'y', { name: 'Khách Hai', kind: 'customer', ob: 1000000, br: 'a' });
  const cay = (left, o) => ({ fab: 'f', color: 'Đen', lot: 'L1', n: 1, len: 100, left, cost: 40000, unit: 'm', at: 1, ...o });
  await put('rolls', 'r1', cay(20)); if (cn) await put('rolls', 'r2', cay(10, { br: 'a' }));
  const ban = async (id, partner, total, o) => {
    await put('moves', id, { type: 'out', no: 'B' + id, partner, sub: total, disc: 0, total, cost: total / 2, at: now, lines: [{ fab: 'f', color: 'Đen', qty: total / 60000, price: 60000, cost: total / 2, cuts: [] }], ...o });
    await put('payments', 'p' + id, { dir: 'in', partner, amount: total, method: 'cash', at: now, move: id, ...o });
  };
  await ban('1', 'x', 1800000, {}); if (cn) await ban('2', 'y', 600000, { br: 'a' });
  if (cn) await put('moves', 'm', { type: 'tr', no: 'CK1', to: 'a', st: 'wait', total: 0, cost: 400000, at: now, lines: [{ fab: 'f', color: 'Đen', qty: 10, cost: 400000, cuts: [{ roll: 'r1', qty: 10, cost: 40000 }] }] });
  return { s, chu };
}
async function mo(cn, fn, opts = {}) {
  const { s, chu } = await nen(cn, opts); let app;
  try {
    app = await openApp(s.url, { viewport: { width: 390, height: 844 }, ...(chu ? { cookie: chu } : {}) });
    await fn(app.page, app); assert.deepEqual(app.errors, []);
  } finally { await app?.close(); await s.stop(); }
}
const chu = (p, sel) => p.locator(sel).textContent().then(t => t.replace(/\s+/g, ' '));
const baoCao = async p => { await p.click('#nav [data-v="baocao"]'); await p.waitForFunction(() => /1\.800\.000|600\.000|2\.400\.000/.test(document.querySelector("#rpk").textContent)); };

test('cửa hàng chính: khung tổng luôn hiện, các khung dưới đổi theo phạm vi, nhớ lựa chọn', () => mo(true, async (p, app) => {
  await baoCao(p);
  const tong = await chu(p, '#rallb .rag');
  assert.match(tong, /Doanh thu thuần2\.400\.000.*Lợi nhuận ròng1\.200\.000.*Tồn quỹ hiện tại2\.400\.000.*Vốn hàng hiện tại1\.600\.000/);
  assert.match(await chu(p, '#rallb .go'), /Hàng đang chuyển.*400\.000/);
  assert.match(await chu(p, '#rscope .on'), /^Tất cả$/);
  assert.match(await chu(p, '#rpk'), /2\.400\.000/);
  assert.match(await chu(p, '#rdebt'), /3\.000\.000.*\(2 khách\)/);
  assert.match(await chu(p, '#rcus'), /Khách Một · Cửa hàng chính.*Khách Hai · Chi nhánh A/);
  assert.match(await chu(p, '#rfund'), /Tất cả các nơi.*2\.400\.000/);
  assert.match(await chu(p, '#rkp'), /2\.400\.000/);
  const rong = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); assert.ok(rong[0] <= rong[1], 'không tràn ngang');

  await p.click('#rscope [data-s="one"]');
  assert.equal(await chu(p, '#rallb .rag'), tong, 'khung tổng giữ nguyên');
  assert.match(await chu(p, '#rpk'), /1\.800\.000/); assert.match(await chu(p, '#rdebt'), /2\.000\.000.*\(1 khách\)/);
  assert.match(await chu(p, '#rfund'), /Cửa hàng chính.*1\.800\.000/);
  await p.reload(); await p.waitForFunction(() => window.__kamy?.loaded); await p.click('#nav [data-v="baocao"]');
  await p.waitForFunction(() => /Chỉ cửa hàng chính/.test(document.querySelector('#rscope .on')?.textContent || ''));
  // tải lại trang thì kết nối sự kiện cũ bị ngắt, không phải lỗi của app
  const i = app.errors.findIndex(e => /requestfailed .*\/api\/events$/.test(e)); if (i >= 0) app.errors.splice(i, 1);
}));

test('hàng chuyển đi không hiện là giảm vốn, bảng cách tính ghi rõ', () => mo(true, async p => {
  await baoCao(p); await p.click('#rscope [data-s="one"]');
  assert.match(await chu(p, '#rvt'), /Cộng lại hàng chuyển đi nơi khác, theo giá vốn\+400\.000/);
  const so = async () => +(await chu(p, '#rhero [data-vtd]')).match(/So với vốn ban đầu: \S+ ([−+])([\d.]+)/).slice(1).join('').replace('−', '-').replace(/\./g, '');
  const chinh = await so();
  assert.equal(chinh, 1800000 + 800000 + 400000, 'quỹ + hàng còn lại + hàng chuyển đi (dữ liệu thử không có vốn hàng ban đầu)');
  await p.click('#rscope [data-s=""]'); assert.equal(await so(), chinh + 600000 + 400000);
}));

test('bấm tên nơi mở báo cáo nơi đó; ở chi nhánh chỉ có số của chi nhánh, không có khung tổng', () => mo(true, async p => {
  await baoCao(p); await p.click('#rallb [data-rp="a"]');
  await p.waitForFunction(() => window.__kamy.BR === 'a' && /600\.000/.test(document.querySelector('#rpk').textContent) && document.querySelector('#rall').hidden);
  assert.doesNotMatch(await chu(p, '#rpk'), /2\.400\.000|1\.800\.000/); assert.match(await chu(p, '#rdebt'), /1\.000\.000.*\(1 khách\)/);
  await p.evaluate(() => window.__kamy.brSet('')); await p.waitForFunction(() => !document.querySelector('#rall').hidden);
  await p.click('#rallb [data-rp=""]'); assert.match(await chu(p, '#rscope .on'), /Chỉ cửa hàng chính/);
}));

test('xem Tất cả: nhập quỹ, chốt sổ, số dư kỳ trước, sổ công nợ đều hỏi chọn nơi', () => mo(true, async p => {
  await baoCao(p);
  for (const b of ['#rfundb [data-fadd]', '#rfund [data-fac="cash"]', '#rclose', '#rdocs', '#rhero [data-obh]', '#rdebt [data-dk="customer"]']) {
    await p.click(b); assert.match(await chu(p, '#sh'), /Làm ở nơi nào/, b); await p.click('#shbk');
  }
  await p.click('#rfundb [data-fadd]'); await p.click('#sh [data-at="a"]');
  await p.waitForFunction(() => window.__kamy.BR === 'a' && /Tồn quỹ · Chi nhánh A/.test(document.querySelector('#sh').textContent));
  assert.match(await chu(p, '#fu-b'), /600\.000/); await p.click('#shbk');
  await p.evaluate(() => window.__kamy.brSet('')); await p.waitForFunction(() => !document.querySelector('#rall').hidden);
  await p.click('#rfundb [data-fadd]'); await p.click('#sh [data-at=""]');
  assert.match(await chu(p, '#fu-b'), /1\.800\.000/); await p.click('#shbk');
  await p.click('#rscope [data-s="one"]'); await p.click('#rfundb [data-fadd]'); assert.match(await chu(p, '#sh h2'), /Tồn quỹ · Cửa hàng chính/);
}));

test('đang làm dở phiếu thì hỏi trước khi chuyển nơi', () => mo(true, async p => {
  await p.click('#nav [data-v="ban"]'); await p.selectOption('#bpart', 'x'); await baoCao(p);
  await p.click('#rallb [data-rp="a"]'); await p.click('#sh2 [data-n]'); assert.equal(await p.evaluate(() => window.__kamy.BR), '');
  await p.click('#rallb [data-rp="a"]'); await p.click('#sh2 [data-y]'); await p.waitForFunction(() => window.__kamy.BR === 'a');
}));

test('xuất file: đúng phạm vi, có phần Toàn hệ thống ở cửa hàng chính, chi nhánh thì không', () => mo(true, async p => {
  await baoCao(p);
  const S = () => p.evaluate(() => window.__kamy.reportSpec());
  const t = await S(); assert.equal(t.sections[0].h, 'Toàn hệ thống'); assert.match(t.sub, /^Tất cả các nơi/);
  assert.deepEqual(t.sections[0].rows, [['Cửa hàng chính', 1800000, 900000, 1800000, 800000], ['Chi nhánh A', 600000, 300000, 600000, 400000], ['Hàng đang chuyển', '', '', '', 400000]]);
  assert.deepEqual(t.sections[0].foot, ['Tổng', 2400000, 1200000, 2400000, 1600000]);
  const dt = x => x.sections.find(s => s.h === 'Kết quả kinh doanh').rows.find(r => r[0] === 'Doanh thu thuần')[1];
  assert.equal(dt(t), 2400000);
  for (const s of t.sections) for (const r of [...s.rows, ...(s.foot ? [s.foot] : [])]) assert.equal(r.length, s.cols.length, s.h);
  await p.click('#rscope [data-s="one"]'); const o = await S(); assert.equal(o.sections[0].h, 'Toàn hệ thống'); assert.equal(dt(o), 1800000);
  await p.evaluate(() => window.__kamy.brSet('a')); const c = await S(); assert.equal(c.sections[0].h, 'Kết quả kinh doanh'); assert.equal(dt(c), 600000); assert.match(c.sub, /^Chi nhánh A/);
}));

test('chưa có chi nhánh: báo cáo như cũ', () => mo(false, async p => {
  await baoCao(p); assert.equal(await p.locator('#rall').isVisible(), false);
  assert.equal(await p.locator('#v-baocao [data-sc]').count(), 0);
  await p.click('#rfundb [data-fadd]'); assert.match(await chu(p, '#sh h2'), /^Tồn quỹ$/);
}));

test('quyền r_all: mặc định tắt dù có quyền xem báo cáo; bật thì thấy; không có quyền giá vốn thì không thấy lãi và vốn', async () => {
  const { s, chu: ck } = await nen(true, { dangNhap: true }); const apps = [];
  try {
    const xem = async (username, rights) => {
      const { cookie } = await taoTk(s, ck, { username, rights }); const a = await openApp(s.url, { cookie }); apps.push(a);
      await a.page.click('#nav [data-v="baocao"]'); await a.page.waitForFunction(() => /1\.800\.000|2\.400\.000/.test(document.querySelector('#rpl').textContent)); return a;
    };
    const khong = await xem('nvmot', ['r_view', 'k_cost']); assert.equal(await khong.page.locator('#rall').isVisible(), false);
    assert.match(await chu(khong.page, '#rpk'), /1\.800\.000/);
    const co = await xem('nvhai', ['r_view', 'r_all']); assert.equal(await co.page.locator('#rall').isVisible(), true);
    const t = await chu(co.page, '#rallb'); assert.match(t, /2\.400\.000/); assert.doesNotMatch(t, /Lợi nhuận|Vốn hàng|đang chuyển/);
    const cs = await taoTk(s, ck, { username: 'chushop', role: 'owner' }); const c = await openApp(s.url, { cookie: cs.cookie }); apps.push(c);
    await c.page.click('#nav [data-v="baocao"]'); await c.page.waitForSelector('#rall:not([hidden])');
    for (const a of apps) assert.deepEqual(a.errors, []);
  } finally { for (const a of apps) await a.close(); await s.stop(); }
});
