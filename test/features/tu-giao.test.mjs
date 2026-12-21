// CR-021: chọn người giao lúc báo hàng, nhân viên bán và người giao tự lập đơn. CR-020: dọn tin nhắn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, api, admin, taoTk } from '../helpers/server.mjs';
import { openApp } from '../helpers/app.mjs';

async function shop(fn, { crew = true } = {}) {
  const s = await startServer(), mo = [];
  try {
    const ad = await admin(s), chu = await taoTk(s, ad, { username: 'chushop', role: 'owner' }), ban = await taoTk(s, ad, { username: 'banhang' });
    const giao = crew ? await taoTk(s, ad, { username: 'giao1', role: 'shipper' }) : null;
    const put = async (c, id, data, ck = ad, more) => { const r = await api(s.url, '/api/set', { cookie: ck, body: { c, id, data, ...more } }); assert.equal(r.status, 200, c + '/' + id + JSON.stringify(r.json)); };
    await put('settings', 'branches', { list: [{ id: 'b1', name: 'Chi nhánh Thử' }] });
    await put('fabrics', 'f1', { code: 'K01', name: 'Kate', unit: 'm', colors: ['Đen', 'Trắng'], cost: 40000, price: 60000 });
    for (const [id, color, n, left] of [['r1', 'Đen', 1, 50], ['r2', 'Đen', 2, 30], ['r3', 'Trắng', 3, 20]]) await put('rolls', id, { fab: 'f1', color, lot: 'L1', n, len: left, left, cost: 40000, unit: 'm', at: n });
    await put('partners', 'kh', { kind: 'customer', name: 'Khách Thử', phone: '0900000101', addr: 'Số 1', at: 1 });
    const moApp = async (ck, viewport = { width: 375, height: 800 }) => { const a = await openApp(s.url, { cookie: ck, viewport }); mo.push(a); return a.page; };
    const bao = async (p, qty = '10') => {
      await p.evaluate(() => document.querySelector('#nav [data-v="kho"]').click()); await p.click('#hdv'); await p.click('#dvnew'); await p.waitForSelector('#v-ban.dv');
      await p.selectOption('#bpart', 'kh'); await p.evaluate((qty) => { window.__kamy.SL = [{ fab: 'f1', color: 'Đen', mode: 'cut', qty, roll: 'r1', sel: [], price: '' }]; window.__kamy.renderBan(); }, qty);
    };
    const don1 = (p) => p.evaluate(() => Object.values(window.__kamy.RAW.DL)[0]);
    await fn({ s, ad, chu, ban, giao, put, moApp, bao, don1 });
    for (const a of mo) assert.deepEqual(a.errors.filter((e) => !/40[0-9]|requestfailed .*\/api\/events$/.test(e)), []);
  } finally { for (const a of mo) await a.close(); await s.stop(); }
}
const co = (p, re, sel) => p.waitForFunction(([r, q]) => new RegExp(r).test(document.querySelector(q)?.innerText || ''), [re.source, sel]);

test('báo hàng chưa chọn người giao thì không lưu được, bấm vào câu nhắc là tới ô; Shop tự giao thì đơn nằm nhóm riêng và chốt một bước', () => shop(async ({ chu, moApp, bao, don1 }) => {
  const p = await moApp(chu.cookie); await bao(p);
  assert.deepEqual(await p.$$eval('#dv-w option', (L) => L.map((o) => o.textContent)), ['— Chọn người giao —', 'Shop tự giao', 'giao1']);
  await p.click('#bsave'); assert.match(await p.innerText('#bmiss'), /Chưa chọn người giao/); assert.equal(await don1(p), undefined);
  await p.selectOption('#dv-w', '@shop'); await p.click('#bsave'); await p.waitForSelector('#v-bangiao.on');
  assert.equal((await don1(p)).shop, 1); assert.match(await p.innerText('#dv-open'), /Shop tự giao/i); assert.doesNotMatch(await p.innerText('#dv-open'), /Chưa giao cho ai/i);
  await p.click('#dv-open [data-dvo]'); assert.equal(await p.inputValue('#dv-as'), '@shop'); assert.equal(await p.locator('#sh [data-dvb="close"]').count(), 1);
}));

test('nhân viên bán tự giao: không ô giá, kho trừ ngay, chủ shop điền giá rồi chốt; chi nhánh thì không có lựa chọn này', () => shop(async ({ chu, ban, moApp, bao, don1 }) => {
  const p = await moApp(ban.cookie); await bao(p, '12,5');
  assert.deepEqual(await p.$$eval('#dv-w option', (L) => L.map((o) => o.value)).then((L) => L.slice(0, 3)), ['', '@me', '@shop']);
  await p.selectOption('#dv-w', '@me'); await co(p, /trừ ngay/, '#dvn'); assert.equal(await p.innerText('#bsave'), 'Đã giao, gửi chủ shop');
  assert.equal(await p.locator('#v-ban .lpr:visible').count(), 0);
  await p.click('#bmode [data-bm="tr"]'); assert.equal(await p.locator('#dv-w option[value="@me"]').count(), 0); assert.equal(await p.inputValue('#dv-w'), '');
  await p.click('#bmode [data-bm="sale"]'); await p.selectOption('#bpart', 'kh'); await p.selectOption('#dv-w', '@me'); await p.click('#bsave'); await p.waitForSelector('#v-bangiao.on');
  const d = await don1(p); assert.deepEqual([d.st, d.whoName, d.phone], ['sent', 'banhang', '0900000101']);
  await p.waitForFunction(() => window.__kamy.RAW.RL.r1.left === 37.5); await co(p, /chờ chủ shop chốt|CHỜ CHỦ SHOP CHỐT/, '#dv-open');
  const q = await moApp(chu.cookie); await q.click('#hdv'); await q.click('#dv-open [data-dvo]'); await co(q, /Tự giao hàng/, '#sh'); await q.click('#sh [data-dvb="close"]'); await q.waitForSelector('#v-ban.dvc');
  await q.evaluate(() => { window.__kamy.SL[0].price = '70000'; window.__kamy.renderBan(); }); await q.click('#bsave'); await q.waitForSelector('#sh [data-sv]'); await q.click('#sh [data-sv]'); await q.waitForSelector('#sh .okb');
  assert.deepEqual(await q.evaluate(() => [window.__kamy.balance('kh'), window.__kamy.RAW.RL.r1.left, Object.values(window.__kamy.RAW.DL)[0].st]), [875000, 37.5, 'done']);
}));

test('shop chưa có tài khoản giao: chủ shop không thấy ô người giao; nhân viên bán mặc định Shop tự giao', () => shop(async ({ chu, ban, moApp, bao, don1 }) => {
  const p = await moApp(chu.cookie); await bao(p); assert.equal(await p.locator('#dv-w').count(), 0);
  const b = await moApp(ban.cookie); await bao(b); assert.equal(await b.inputValue('#dv-w'), '@shop'); await b.click('#bsave'); await b.waitForSelector('#v-bangiao.on'); assert.equal((await don1(b)).st, 'wait');
}, { crew: false }));

test('người giao lập đơn: tìm khách, chọn vải, máy tự lấy cây; thiếu gì báo nấy; gửi xong đơn ở phần đã giao', () => shop(async ({ s, ad, giao, moApp }) => {
  const p = await moApp(giao.cookie); assert.equal(await p.locator('#wk-f:visible').count(), 0);
  await p.click('#wk-new'); await p.waitForSelector('#wk-f [data-f="cust"]');
  assert.doesNotMatch(await p.innerText('#wk-f'), /40[.,]?000|60[.,]?000|0900/);
  await p.click('#wk-f [data-wfs]'); await co(p, /Chưa có khách hàng/, '#wk-f [role="alert"]');
  await p.fill('#wk-f [data-f="cust"]', 'khach'); await p.click('#wk-f [data-c="kh"]'); assert.equal(await p.inputValue('#wk-f [data-f="cust"]'), 'Khách Thử');
  await p.selectOption('#wk-f [data-l="fab"]', 'f1'); await p.selectOption('#wk-f [data-l="color"]', 'Đen'); await p.fill('#wk-f [data-l="qty"]', '90'); await p.click('#wk-f [data-wfs]');
  await co(p, /chỉ còn 80/, '#wk-f [role="alert"]'); assert.equal(await p.inputValue('#wk-f [data-l="qty"]'), '90');
  await p.fill('#wk-f [data-l="qty"]', '60'); await p.click('#wk-f [data-wfa]');
  await p.selectOption('#wk-f [data-i="1"] [data-l="fab"]', 'f1'); await p.selectOption('#wk-f [data-i="1"] [data-l="color"]', 'Trắng'); await p.selectOption('#wk-f [data-i="1"] [data-l="roll"]', 'r3'); assert.equal(await p.inputValue('#wk-f [data-i="1"] [data-l="qty"]'), '20');
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'không tràn ngang');
  await p.click('#wk-f [data-wfs]'); await p.waitForSelector('#sh2 button'); await co(p, /80 m[\s\S]*Khách Thử/, '#sh2'); await p.click('#sh2 [data-y]');
  await p.waitForSelector('#wk-l .wk.ok'); assert.match(await p.innerText('#wk-l'), /Khách Thử/); assert.equal(await p.locator('#wk-f:visible').count(), 0);
  const t = await openApp(s.url, { cookie: ad }); try { assert.deepEqual(await t.page.evaluate(() => ['r1', 'r2', 'r3'].map((r) => window.__kamy.RAW.RL[r].left)), [20, 0, 0]); } finally { await t.close(); }
}));

test('người giao gõ khách mới; trùng tên khách nơi khác thì báo, giữ nguyên phần đã gõ; bỏ thì đóng', () => shop(async ({ put, giao, moApp }) => {
  await put('partners', 'k2', { kind: 'customer', name: 'Khách Xa', br: 'b1', at: 1 });
  const p = await moApp(giao.cookie), gui = async () => { await p.click('#wk-f [data-wfs]'); await p.click('#sh2 [data-y]'); };
  await p.click('#wk-new'); await p.waitForSelector('#wk-f [data-f="cust"]'); await p.fill('#wk-f [data-f="cust"]', 'Khách Xa'); await p.selectOption('#wk-f [data-l="fab"]', 'f1'); await p.selectOption('#wk-f [data-l="color"]', 'Đen'); await p.fill('#wk-f [data-l="qty"]', '5');
  await gui(); await co(p, /Tên này đã có/, '#wk-f [role="alert"]'); assert.equal(await p.inputValue('#wk-f [data-l="qty"]'), '5');
  await p.fill('#wk-f [data-f="cust"]', 'Anh Mới'); await gui(); await p.waitForSelector('#wk-l .wk.ok'); assert.match(await p.innerText('#wk-l'), /Anh Mới/);
  await p.click('#wk-new'); await p.waitForSelector('#wk-f [data-wfx]'); await p.click('#wk-f [data-wfx]'); assert.equal(await p.locator('#wk-f:visible').count(), 0);
}));

test('dọn tin nhắn: chủ shop xóa hết thì máy khác trống ngay, đặt hạn tự xóa nhớ được; nhân viên không thấy nút', () => shop(async ({ chu, ban, put, moApp }) => {
  await put('chat', 't1', { text: 'Tin thử một' }, ban.cookie);
  const p = await moApp(chu.cookie), b = await moApp(ban.cookie), vao = async (x) => { await x.click('#hdv'); await x.click('#dvtab [data-dvt="chat"]'); };
  await vao(p); await vao(b); assert.match(await b.innerText('#chl'), /Tin thử một/); assert.equal(await b.locator('#chw:visible').count(), 0);
  await p.click('#chw summary'); await p.selectOption('#chk', '7'); await co(p, /sau 7 ngày/, '#toast'); await b.waitForTimeout(100);
  await p.click('#cha'); await co(p, /đơn, phiếu, kho, tiền giữ nguyên/, '#sh2'); await p.click('#sh2 [data-y]');
  for (const x of [p, b]) await co(x, /Chưa có tin nhắn/, '#chl'); await p.reload(); await p.waitForFunction(() => window.__kamy?.loaded); await p.evaluate(() => document.querySelector('#nav [data-v="kho"]').click()); await vao(p); assert.equal(await p.inputValue('#chk'), '7');
}));
