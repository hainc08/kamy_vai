// CR-046: khổ × gam/m², cước 1 mét, giá vốn chuẩn, so số kg lô nhập. Các ca nối tiếp nhau.
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, api } from '../helpers/server.mjs';
import { openApp } from '../helpers/app.mjs';

let s, app, p;
const fab = (code) => p.evaluate((c) => { const f = Object.values(window.__kamy.F).find((x) => x.code === c); return f ? JSON.parse(JSON.stringify(f)) : null; }, code);
const text = (q) => p.locator(q).innerText();
const closeSheet = async () => { for (let i = 0; i < 4 && await p.locator('#ov.on').count(); i++) { await p.click('#shbk'); await p.waitForTimeout(50); } };
const goNhap = async () => { await closeSheet(); await p.evaluate(() => window.__kamy.go('nhap')); await p.waitForSelector('#v-nhap.on'); await p.selectOption('#npart', 'ncc'); };
async function code(c, old) {
  await p.fill('#bc-0', c); await p.locator('#bc-0').press('Tab');
  await p.waitForFunction((o) => document.querySelector('#nblocks').innerText.includes(o ? 'đã có' : 'Mã mới'), old);
  if (old) await p.click('[data-bok="0"]');
}
async function lens(v, unit = 'm') { await p.click(`[data-bu="0|${unit}"]`); await p.fill('[data-fc="0|0"]', 'Đen'); await p.fill('[data-fp="0|0"]', v); await p.locator('[data-fp="0|0"]').press('Tab'); await p.waitForFunction(() => /tổng/.test(document.querySelector('[data-fs="0|0"]').innerText)); }
async function save() {
  await p.click('#nsave'); await p.waitForSelector('#sh [data-sv]'); const kiem = await text('#sh');
  await p.click('#sh [data-sv]'); await p.waitForFunction(() => /Đã tạo mã|Đã nhập \d+ cây/.test(document.querySelector('#sh').innerText)); return kiem;
}

describe('kg/m, cước 1 mét, giá vốn chuẩn', { concurrency: 1 }, () => {
  before(async () => {
    s = await startServer({ env: { KAMY_AUTH: 'none' } });
    await api(s.url, '/api/set', { body: { c: 'partners', id: 'ncc', data: { kind: 'supplier', name: 'Xưởng Test', phone: '', addr: '', note: '', at: 1 } } });
    await api(s.url, '/api/set', { body: { c: 'fabrics', id: 'cu', data: { code: 'CU1', name: 'Mã cũ', comp: '', width: '1m5', unit: 'm', cost: 40000, price: 60000, colors: ['Đen'], min: 0, note: '', imgs: [], at: 1 } } });
    app = await openApp(s.url); p = app.page; p.setDefaultTimeout(5000);
  });
  after(async () => { await app?.close(); await s?.stop(); });

  test('thêm mẫu vải: tự ra kg/m, cước 1 m, giá vốn chuẩn và lưu lại', async () => {
    await p.evaluate(() => window.__kamy.go('kho')); await p.waitForSelector('#v-kho.on');
    await p.getByRole('button', { name: /Thêm mẫu vải/ }).first().click();
    await p.fill('#ff-code', 'V1'); await p.fill('#ff-width', '1m6'); await p.fill('#ff-gsm', '200'); await p.fill('#ff-skg', '35k');
    assert.equal(await text('#sh [data-wo="kgm"]'), '0,32'); assert.equal(await text('#sh [data-wo="ship"]'), '11.200 đ');
    await p.click('[data-iu="yd"]'); await p.click('[data-ic="cny"]');
    await p.fill('#ff-k', '0,9144'); await p.fill('#ff-cny', '12,5'); await p.fill('#ff-rate', '');
    await p.click('#sh [data-sv]'); assert.equal(await fab('V1'), null, 'thiếu tỷ giá thì chưa lưu');
    await p.fill('#ff-rate', '3.650');
    assert.match(await text('#ff-res'), /49\.896 đ \+ cước 11\.200 đ = 61\.096 đ/);
    await p.click('#sh [data-sv]'); await p.waitForFunction(() => Object.values(window.__kamy.F).some((f) => f.code === 'V1'));
    const f = await fab('V1');
    assert.deepEqual([f.width, f.gsm, f.shipKg, f.stdCost, f.cost], ['1m6', 200, 35000, 61096, 61096]);
    assert.deepEqual(f.std, { u: 'yd', cur: 'cny', cny: 12.5, rate: 3650, price: 0, k: 0.9144 });
  });

  test('tồn kỳ trước điền sẵn giá vốn chuẩn', async () => {
    await p.click('#sh [data-bulkt]'); await p.waitForSelector('#bk-mp');
    assert.equal(await p.inputValue('#bk-mp'), '61096');
  });

  test('tồn đầu kỳ từ file chưa ghi giá vốn: lấy giá vốn chuẩn; có ghi thì giữ', async () => {
    const out = await p.evaluate(() => { const k = window.__kamy; return [['V1', 'm', 0], ['V1', 'yd', 0], ['V1', 'm', 5], ['V1', 'kg', 0], ['CU1', 'm', 0]].map(([code, unit, cost]) => Math.round(k.obCost({ code, unit, cost }).cost)); });
    assert.deepEqual(out, [61096, 55866, 5, 0, 0]);
  });

  test('nhập mã đã có: thừa kg đỏ, thiếu kg xanh lam, tiền theo số kg thật', async () => {
    await goNhap(); await code('V1', true); await lens('10x50');
    assert.equal(await p.locator('#bg-0').getAttribute('readonly'), '');
    assert.match(await text('[data-wt="0"]'), /Chuẩn 160 kg \(500 m × 0,32 kg\/m\)/);
    await p.fill('[data-b="0"] [data-bk="kg"]', '150');
    assert.equal(await text('[data-wt="0"] .wtu'), 'Ít hơn chuẩn 10 kg (6,3%)');
    await p.fill('[data-b="0"] [data-bk="kg"]', '172'); await p.fill('[data-b="0"] [data-bk="kgp"]', '35000');
    assert.equal(await text('[data-wt="0"] .wto'), 'Nhiều hơn chuẩn 12 kg (7,5%)');
    await p.click('[data-bcur="0|vnd"]'); await p.fill('#bp-0', '50000');
    assert.match(await save(), /Nhiều hơn chuẩn 12 kg/);
    assert.match(await text('#sh'), /V1: 172 kg[\s\S]*Nhiều hơn chuẩn 12 kg \(7,5%\)/);
    const r = await p.evaluate(() => { const k = window.__kamy, m = k.MV.find((x) => x.type === 'in'); return { ship: m.buy[0].ship, std: m.buy[0].std, total: m.total, txt: k.slipText(m, m.id) }; });
    assert.deepEqual([r.ship, r.std, r.total], [6020000, { m: 500, kgm: 0.32, kg: 160 }, 31020000]);
    assert.match(r.txt, /Nhiều hơn chuẩn 12 kg/);
    const f = await fab('V1'); assert.equal(f.stdCost, 61096, 'lô nhập không đổi giá vốn chuẩn'); assert.equal(f.cost, 62040); assert.equal(f.gsm, 200);
  });

  test('sửa mẫu đã có hàng: giữ giá nhập gần nhất, chỉ đổi giá vốn chuẩn', async () => {
    await closeSheet(); await p.evaluate(() => { const k = window.__kamy; k.fabForm(Object.keys(k.F).find((i) => k.F[i].code === 'V1')); });
    assert.equal(await p.inputValue('#ff-cny'), '12,5');
    await p.click('[data-ic="vnd"]'); await p.fill('#ff-cost', '45720'); await p.click('#sh [data-sv]');
    await p.waitForFunction(() => Object.values(window.__kamy.F).find((f) => f.code === 'V1').stdCost === 61200);
    assert.equal((await fab('V1')).cost, 62040);
  });

  test('nhập mã mới: điền 5 ô thì mã có khổ, giá vốn chuẩn; để trống thì như trước', async () => {
    await goNhap(); await code('V2'); await lens('100');
    await p.click('[data-bcur="0|vnd"]'); await p.fill('#bp-0', '50000');
    await p.fill('#bw-0', '58'); await p.fill('#bg-0', '200'); assert.equal(await p.locator('#nblocks .fw5n').isVisible(), true);
    await p.fill('#bw-0', '1,6'); await p.fill('#bf-0', '35000');
    assert.equal(await text('#nblocks [data-wo="ship"]'), '11.200 đ');
    await save(); const f = await fab('V2');
    assert.deepEqual([f.width, f.gsm, f.shipKg, f.stdCost, f.cost], ['1,6', 200, 35000, 61200, 50000]);

    await goNhap(); await code('V3'); await lens('100'); await p.click('[data-bcur="0|vnd"]'); await p.fill('#bp-0', '50000');
    await save(); const g = await fab('V3');
    assert.deepEqual([g.width, 'gsm' in g, 'shipKg' in g, 'std' in g, 'stdCost' in g, g.cost], ['', false, false, false, false, 50000]);
  });

  test('mã cũ chưa có gam/m²: điền ở phiếu nhập thì lưu vào mã, khổ cũ có sẵn', async () => {
    await goNhap(); await code('CU1', true); await lens('100', 'yd');
    assert.equal(await p.inputValue('#bw-0'), '1m5'); await p.fill('#bg-0', '200');
    await p.click('[data-bcur="0|vnd"]'); await p.fill('#bp-0', '40000');
    assert.match(await text('[data-wt="0"]'), /Chuẩn 27,43 kg \(91,44 m × 0,3 kg\/m\)/);
    await save(); const f = await fab('CU1'); assert.equal(f.gsm, 200); assert.ok(f.stdCost > 40000); assert.equal(f.name, 'Mã cũ');
    assert.deepEqual(app.errors, []);
  });
});
