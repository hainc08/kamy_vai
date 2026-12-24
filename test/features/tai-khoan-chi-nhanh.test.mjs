// CR-047: tài khoản gắn nơi làm việc, vai Quản lý chi nhánh, các ô quyền mới trên giao diện.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { startServer, admin, taoTk, api } from '../helpers/server.mjs';
import { openApp } from '../helpers/app.mjs';
import { RIGHT_KEYS } from '../../server/quyen.mjs';
import { seedShop, CN, A, X } from './seed.mjs';

const PIN = '2468', liqh = crypto.createHash('sha256').update('kv:' + PIN).digest('hex');
async function shop(fn) {
  const s = await startServer(), apps = [];
  try {
    const ad = await admin(s); await seedShop(s, ad);
    const put = async (c, id, data) => { const r = await api(s.url, '/api/set', { cookie: ad, body: { c, id, data } }); assert.equal(r.status, 200, c + JSON.stringify(r.json)); };
    await put('settings', 'shop', { name: 'Shop thử', liqh });
    await put('rolls', 'rollCN', { fab: A, color: 'Đen', lot: 'test', n: 7, len: 30, left: 30, cost: 45000, unit: 'm', at: 1, br: CN });
    await put('partners', 'khachCN', { kind: 'customer', name: 'Khách chi nhánh', at: 1, br: CN });
    const mo = async (cookie, opts) => { const a = await openApp(s.url, { cookie, ...opts }); apps.push(a); a.page.setDefaultTimeout(8000); return a.page; };
    // Như màn Tài khoản: gửi đủ mọi ô, ô không tích là false.
    const tk = async ({ rights, ...o }) => { const t = await taoTk(s, ad, o); if (rights) assert.equal((await api(s.url, '/api/accounts/' + t.uid, { cookie: ad, body: { rights: Object.fromEntries(RIGHT_KEYS.map((k) => [k, rights.includes(k)])) } })).status, 200); return t; };
    await fn({ s, ad, put, mo, tk });
    for (const a of apps) assert.deepEqual(a.errors.filter((e) => !/^requestfailed .*\/api\/events$/.test(e)), []);
  } finally { for (const a of apps) await a.close(); await s.stop(); }
}
const hien = (p, q) => p.evaluate((x) => { const e = document.querySelector(x); return !!e && !e.hidden; }, q);
const dong = (p) => p.evaluate(() => window.__kamy.go('kho'));
const pin = async (p) => { await p.fill('#gt-p', PIN); await p.click('#sh2 [data-y]'); };
const ten = (p, re) => p.waitForFunction((x) => new RegExp(x).test(document.querySelector('#who').textContent), re);

test('tạo chi nhánh rồi tạo tài khoản cho chi nhánh đó: phải chọn nơi, danh sách ghi nơi làm việc', () => shop(async ({ ad, mo }) => {
  const p = await mo(ad); await p.click('#hbr'); await p.click('#sh [data-add]'); await p.fill('#br-n', 'Chi nhánh Hai'); await p.click('#sh [data-sv]');
  await p.click('#sh .brl:has-text("Chi nhánh Hai") [data-tkn]'); await p.waitForSelector('#tk-new');
  const noi = () => p.$$eval('#sh #tk-place option', (o) => o.map((x) => x.textContent));
  assert.deepEqual(await noi(), ['Chi nhánh test', 'Chi nhánh Hai']);
  assert.equal(await p.$eval('#sh #tk-place', (e) => e.selectedOptions[0].textContent), 'Chi nhánh Hai');
  assert.equal(await p.$eval('#sh #tk-role', (e) => e.value), 'brman');
  await p.selectOption('#sh #tk-role', 'manager'); assert.equal(await p.isVisible('#sh #tk-place'), false, 'Quản lý luôn ở mọi nơi');
  await p.click('#sh [data-x]'); await p.click('#tkb [data-new]'); assert.deepEqual(await noi(), ['— Chọn nơi làm việc —', 'Mọi nơi', 'Cửa hàng chính', 'Chi nhánh test', 'Chi nhánh Hai']);
  await p.selectOption('#sh #tk-role', 'brman'); assert.deepEqual(await noi(), ['— Chọn nơi làm việc —', 'Chi nhánh test', 'Chi nhánh Hai']);
  await p.fill('#sh #tk-user', 'quanlyhai'); await p.fill('#sh #tk-name', 'Quản Lý Hai'); await p.fill('#sh #tk-pw', '123456');
  await p.click('#sh [data-create]'); assert.match(await p.innerText('#sh .tke'), /nơi làm việc/i);
  await p.selectOption('#sh #tk-place', { label: 'Chi nhánh Hai' }); await p.click('#sh [data-create]');
  await p.waitForSelector('#tkb [data-tk]:has-text("Quản Lý Hai")'); assert.match(await p.innerText('#tkb [data-tk]:has-text("Quản Lý Hai")'), /Chi nhánh Hai/);
  await p.click('#tkb [data-tk]:has-text("Quản Lý Hai")'); assert.equal(await p.locator('#tkb [data-rk]').count(), 0);
  await p.selectOption('#tkb #tk-role', 'sales'); await p.selectOption('#tkb #tk-place', '@'); await p.click('#tkb [data-blk=quyen] [data-ok]');
  await p.waitForFunction(() => /Cửa hàng chính/.test(document.querySelector('#tkb .tkt').textContent));
  assert.equal(await p.locator('#tkb [data-rk=r_all]').count(), 0, 'gắn một nơi thì không có ô báo cáo mọi nơi');
}));

test('bán hàng ở chi nhánh: vào thẳng chi nhánh, không đổi nơi được, chỉ thấy số lượng của nơi khác', () => shop(async ({ mo, tk }) => {
  const p = await mo((await tk({ username: 'bancn', place: CN })).cookie); await ten(p, 'bancn');
  await p.waitForFunction((c) => window.__kamy.BR === c && window.__kamy.RL.rollCN, CN);
  assert.deepEqual(await p.evaluate(() => { const k = window.__kamy; return [Object.keys(k.PA), Object.keys(k.RL), k.RAW.RL.rollA1.left, k.RAW.RL.rollA1.cost ?? null]; }), [['khachCN'], ['rollCN'], 100, null]);
  assert.match(await p.innerText('#brsw'), /Chi nhánh test$/); assert.equal(await hien(p, '#hbr'), false); assert.equal(await hien(p, '#gear'), false);
  assert.equal(await p.isDisabled('#brsw'), true);
  await p.evaluate(() => window.__kamy.brSet('')); assert.equal(await p.evaluate(() => window.__kamy.BR), CN);
  await p.click('#klist [data-fab]'); await p.waitForSelector('#sh .alc'); assert.match(await p.innerText('#sh .alc'), /Cửa hàng chính[\s\S]*100 m/);
}));

test('quản lý chi nhánh: đủ việc trong chi nhánh, không có tài khoản, thông tin cửa hàng, thêm chi nhánh, sao lưu', () => shop(async ({ s, ad, mo, tk }) => {
  const p = await mo((await tk({ username: 'qlcn', role: 'brman', place: CN })).cookie); await ten(p, 'quản lý chi nhánh'); await p.waitForFunction((c) => window.__kamy.BR === c && window.__kamy.RL.rollCN, CN);
  for (const v of ['thuchi', 'khach', 'don', 'baocao', 'bangiao']) assert.equal(await hien(p, `#nav [data-v=${v}]`), true, v);
  assert.equal(await hien(p, '#nav [data-v=nhanvien]'), false);
  await p.click('#gear'); await p.waitForSelector('#sh [data-ob]'); assert.equal(await p.locator('#sh [data-offs]').count(), 1);
  for (const x of ['#st-n', '[data-bk]', '[data-brv]', '[data-wipe]', '#st-rs']) assert.equal(await p.locator('#sh ' + x).count(), 0, x);
  await p.evaluate(() => window.__kamy.closeDay()); await p.fill('#cd-c', '100000'); await p.click('#sh [data-sv]'); await p.waitForFunction(() => /Đã chốt lúc/.test(document.querySelector('#sh').textContent));
  await dong(p); await p.evaluate(() => window.__kamy.expForm()); await p.fill('#ex-a', '50000'); await p.click('#sh [data-sv]'); await p.waitForFunction(() => window.__kamy.EX.length === 1);
  const d = (await api(s.url, '/api/data', { cookie: ad })).json, e = await p.evaluate(() => window.__kamy.EX[0]);
  assert.equal(e.br, CN); void d;
  await dong(p); await p.click('.go2 [data-go=ban]'); assert.equal(await p.locator('#bpart option:has-text("Khách chi nhánh")').count(), 1); assert.equal(await p.locator('#bpart option:has-text("Khách X")').count(), 0);
}));

test('đổi nơi làm việc khi app đang mở: máy tự vào nơi mới', () => shop(async ({ s, ad, mo, tk }) => {
  const u = await tk({ username: 'chuyen', place: CN }), p = await mo(u.cookie); await p.waitForFunction((c) => window.__kamy.BR === c, CN);
  const r = await api(s.url, '/api/accounts/' + u.uid, { cookie: ad, body: { place: '' } }); assert.equal(r.status, 200);
  await p.waitForFunction((x) => window.__kamy?.loaded && window.__kamy.BR === '' && window.__kamy.PA[x], X); assert.match(await p.innerText('#brsw'), /Cửa hàng chính$/);
}));

test('ô quyền mới: chỉ có chuyển hàng thì màn Bán chỉ để chuyển; không có thanh lý thì không bán dưới vốn', () => shop(async ({ put, mo, tk }) => {
  const p = await mo((await tk({ username: 'chichuyen', place: '', rights: ['t_send', 'd_view'] })).cookie); await p.waitForFunction(() => !document.querySelector('.go2 [data-go=ban]').hidden);
  await p.click('.go2 [data-go=ban]'); assert.equal(await hien(p, '#bmode [data-bm=sale]'), false); assert.equal(await p.evaluate(() => window.__kamy.BP), '@br:' + CN);
  assert.equal(await p.locator('#bpart option:has-text("Khách X")').count(), 0); assert.match(await p.innerText('#bsave'), /chuyển hàng/);
  await put('fabrics', A, { code: 'A01', name: 'Vải A', unit: 'm', cost: 40000, price: 30000, colors: ['Đen'], at: 1 });
  const q = await mo((await tk({ username: 'khongliq', place: '', rights: ['b_out', 'p_view'] })).cookie); await q.waitForFunction((a) => window.__kamy.F[a]?.price === 30000, A);
  await q.click('.go2 [data-go=ban]'); assert.equal(await q.isVisible('#bmode'), false); assert.equal(await q.isVisible('#bhold'), false);
  await q.evaluate(([a, x]) => { const k = window.__kamy; k.BP = x; k.SL = [{ fab: a, color: 'Đen', mode: 'cut', qty: '5', roll: '', sel: [], price: '' }]; k.renderBan(); }, [A, X]);
  await q.click('#bsave'); await q.waitForSelector('#sh [data-sv]'); assert.equal(await q.locator('#bp-pin').count(), 0); await q.click('#sh [data-sv]');
  await q.waitForFunction(() => /thanh lý/.test(document.querySelector('#toast')?.textContent || '')); assert.equal(await q.evaluate(() => window.__kamy.MV.length), 0);
}));

test('có quyền Sửa phiếu mà không có Hủy phiếu: sửa được phiếu, đưa về như cũ được, không có nút Hủy; giá khóa vẫn lưu', () => shop(async ({ mo, tk }) => {
  const p = await mo((await tk({ username: 'suaphieu', place: '', rights: ['b_out', 'd_view', 'd_edit', 'p_view'] })).cookie); await p.waitForFunction((x) => window.__kamy.PA[x], X);
  const ban = async (qty) => { await p.evaluate(([a, x, n]) => { const k = window.__kamy; k.go('ban'); k.BP = x; k.SL = [{ fab: a, color: 'Đen', mode: 'cut', qty: n, roll: '', sel: [], price: '' }]; k.renderBan(); }, [A, X, qty]); };
  const luu = async () => { await p.click('#bsave'); await p.click('#sh [data-sv]'); };
  await ban('5'); await luu(); await p.waitForFunction(() => window.__kamy.MV.length === 1 && window.__kamy.RL.rollA1.left === 95); await dong(p);
  const mo1 = async () => { await p.evaluate(() => window.__kamy.slipView(window.__kamy.MV[0].id)); assert.equal(await p.locator('#sh [data-cancel]').count(), 0); await p.click('#sh [data-edit]'); await pin(p); await p.waitForFunction(() => window.__kamy.EDITNO && window.__kamy.MV.length === 0); };
  await mo1(); await p.waitForSelector('#v-ban.on'); await p.fill('#blines [data-k=qty]', '7'); await luu(); await p.waitForFunction(() => window.__kamy.MV.length === 1 && window.__kamy.RL.rollA1.left === 93); await dong(p);
  await mo1(); await p.click('#bclear'); await p.click('#sh2 [data-y]'); await dong(p); await p.click('#edw [data-edb]'); await pin(p);
  await p.waitForFunction(() => window.__kamy.MV.length === 1 && window.__kamy.RL.rollA1.left === 93);
}));

test('ghi chi phí mà không có quyền Lương: không có nút lương, không chọn được loại lương; chốt sổ theo ô riêng', () => shop(async ({ mo, tk }) => {
  const p = await mo((await tk({ username: 'chiphi', place: '', rights: ['e_edit', 'r_view'] })).cookie); await p.waitForFunction(() => !document.querySelector('#nav [data-v=thuchi]').hidden);
  await p.click('#nav [data-v=thuchi]'); assert.equal(await hien(p, '#tcb [data-tc=sal]'), false); assert.equal(await hien(p, '#tcb [data-tc=ex]'), true); assert.equal(await hien(p, '#tcb [data-tc=fund]'), false);
  await p.click('#tcb [data-tc=ex]'); assert.equal(await p.locator('#ex-c [data-c=salary]').count(), 0); assert.ok(await p.locator('#ex-c [data-c=rent]').count()); await dong(p);
  assert.equal(await hien(p, '#hq [data-q=close]'), false);
  const q = await mo((await tk({ username: 'luong', place: '', rights: ['e_sal'] })).cookie); await q.waitForFunction(() => !document.querySelector('#nav [data-v=thuchi]').hidden);
  await q.click('#nav [data-v=thuchi]'); assert.equal(await hien(q, '#tcb [data-tc=ex]'), false); await q.click('#tcb [data-tc=sal]'); await q.waitForSelector('#ex-st [data-stk=name]');
}));

test('người giao gắn chi nhánh lập được đơn bằng hàng và khách của chi nhánh', () => shop(async ({ mo, tk }) => {
  const p = await mo((await tk({ username: 'giaocn', role: 'shipper', place: CN })).cookie);
  await p.click('#wk-new'); await p.waitForSelector('#wk-f [data-f=cust]'); assert.equal(await p.locator('#wf-b').count(), 0, 'một nơi thì không hỏi lấy hàng ở đâu');
  await p.fill('#wf-c', 'Khách chi nhánh'); if (!(await p.inputValue('#wf-k'))) await p.selectOption('#wf-k', { index: 1 }).catch(() => {});
  await p.selectOption('#wf-f0', A); await p.fill('#wf-q0', '5'); await p.click('#wk-f [data-wfs]'); await p.click('#sh2 [data-y]');
  await p.waitForSelector('#wk-l .wk.ok'); assert.match(await p.innerText('#wk-l'), /Khách chi nhánh/);
}));

test('phiếu thanh lý: không có quyền Thanh lý thì không có nút Sửa', () => shop(async ({ put, mo, tk }) => {
  await put('moves', 'tl1', { type: 'out', liq: 1, no: 'TL1', partner: X, lines: [{ fab: A, color: 'Đen', qty: 1, price: 10000, amt: 10000, cost: 40000, cuts: [{ roll: 'rollA1', qty: 1, cost: 40000 }] }], sub: 10000, disc: 0, total: 10000, cost: 40000, at: Date.now(), by: 'Chủ' });
  for (const [ten, them, nut] of [['coliq', ['b_liq'], 1], ['koliq', [], 0]]) {
    const p = await mo((await tk({ username: ten, place: '', rights: ['b_out', 'd_view', 'd_edit', 'p_view', ...them] })).cookie); await p.waitForFunction(() => window.__kamy.MV.length === 1);
    await p.evaluate(() => window.__kamy.slipView('tl1')); await p.waitForSelector('#sh [data-x]'); assert.equal(await p.locator('#sh [data-edit]').count(), nut, ten);
  }
}));
