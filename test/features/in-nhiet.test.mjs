// CR-032: in nhiệt hóa đơn và tem gói từ trang phiếu, khổ K80, K58.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, api } from '../helpers/server.mjs';
import { openApp } from '../helpers/app.mjs';

const at = Date.UTC(2026, 11, 1, 3);
const LONG = 'Vải thun cotton bốn chiều co giãn hàng dày loại một khổ rộng ' + 'X'.repeat(60);
async function mo(viewport) {
  const s = await startServer({ env: { KAMY_AUTH: 'none' } });
  const put = async (c, id, data) => assert.equal((await api(s.url, '/api/set', { body: { c, id, data } })).status, 200);
  await put('settings', 'shop', { name: 'Shop Thử', phone: '0900000001', addr: '1 Đường Thử' });
  await put('fabrics', 'f1', { code: 'K01', name: LONG, unit: 'm', price: 50000, cost: 31234 });
  await put('partners', 'k1', { kind: 'customer', name: 'Khách <b>Thử</b>', phone: '0900000000', addr: '2 Phố Thử' });
  await put('moves', 'mv1', { type: 'out', no: 'B0001', at, partner: 'k1', by: 'Chủ', note: 'giá 56k đã chốt', sub: 1400000, disc: 75000, total: 1325000, cost: 780850, lines: [{ fab: 'f1', color: 'Đen', qty: 25, price: 56000, cost: 31234, cuts: [{ qty: 12.5, whole: true }, { qty: 12.5, whole: false }] }] });
  await put('payments', 'p1', { dir: 'in', move: 'mv1', partner: 'k1', amount: 325000, method: 'cash', at });
  await put('moves', 'mv2', { type: 'in', no: 'N0001', at, total: 100000, lines: [{ fab: 'f1', color: 'Đen', qty: 2, price: 50000, lens: [1, 1] }] });
  await put('moves', 'mv3', { type: 'ret', no: 'T0001', at, partner: 'k1', sub: 112000, total: 112000, lines: [{ fab: 'f1', color: 'Đen', qty: 2, price: 56000, lens: [2] }] });
  const app = await openApp(s.url, { viewport });
  return { p: app.page, app, dong: async () => { await app.close(); await s.stop(); } };
}
const phieu = async (p, id) => { await p.evaluate(i => window.__kamy.slipView(i), id); await p.waitForSelector('#sh .inv'); };

test('hóa đơn nhiệt đủ số tiền; tem gói không có giá, tiền, ghi chú; chữ không tràn khổ', async () => {
  const { p, app, dong } = await mo({ width: 360, height: 780 });
  try {
    await phieu(p, 'mv2');
    assert.equal(await p.locator('#sh [data-th]').count(), 0, 'phiếu nhập không có nút');
    await phieu(p, 'mv3');
    await p.click('#sh [data-th]');
    assert.match(await p.textContent('#sh2 .th'), /Phiếu khách trả vải[\s\S]*T0001[\s\S]*112\.000/);
    await p.click('#sh2 [data-n]');
    await phieu(p, 'mv1');
    await p.click('#sh [data-th]');
    const tran = () => p.evaluate(() => { const t = document.querySelector('#sh2 .th'), r = t.getBoundingClientRect(); return [...t.querySelectorAll('*')].some(x => x.getBoundingClientRect().right > r.right + 1) || t.scrollWidth > t.clientWidth; });
    for (const [sz, mm] of [['80', 72], ['58', 48]]) {
      await p.click(`#sh2 [data-ts="${sz}"]`);
      await p.click('#sh2 [data-tk="bill"]');
      const w = await p.evaluate(() => document.querySelector('#sh2 .th').offsetWidth);
      assert.ok(Math.abs(w - mm * 96 / 25.4) <= 1, sz + ': ' + w);
      const bill = await p.textContent('#sh2 .th');
      for (const r of [/Shop Thử/, /0900000001/, /B0001/, /Khách <b>Thử<\/b>/, /25 m × 56\.000/, /1\.400\.000/, /Chiết khấu/, /1\.325\.000/, /Đã trả\s*325\.000/, /Còn nợ đơn này\s*1\.000\.000/]) assert.match(bill, r);
      assert.doesNotMatch(bill, /31\.234|780\.850|Tổng công nợ/);
      assert.equal(await tran(), false, 'hóa đơn K' + sz + ' tràn');
      await p.click('#sh2 [data-tk="tem"]');
      const tem = await p.textContent('#sh2 .th');
      for (const r of [/Shop Thử/, /Khách <b>Thử<\/b>/, /0900000000/, /2 Phố Thử/, /B0001/, /K01/, /Đen/, /25 m · 2 cây/, /Tổng số cây\s*2/]) assert.match(tem, r);
      assert.doesNotMatch(tem, /56|\d\.000|nợ|Đã trả|Tổng cộng|đ\b.*\d{3}/);
      assert.equal(await tran(), false, 'tem K' + sz + ' tràn');
    }
    assert.deepEqual(app.errors, []);
  } finally { await dong(); }
});

test('nhớ khổ giấy trên máy; In ra đúng khổ, chỉ có phiếu; in xong màn hình như cũ', async () => {
  const { p, app, dong } = await mo({ width: 1280, height: 860 });
  try {
    await phieu(p, 'mv1');
    await p.click('#sh [data-th]');
    assert.equal(await p.getAttribute('#sh2 [data-ts="80"]', 'class'), 'on', 'mặc định K80');
    await p.click('#sh2 [data-ts="58"]');
    await p.click('#sh2 [data-n]');
    await p.click('#sh [data-th]');
    assert.equal(await p.getAttribute('#sh2 [data-ts="58"]', 'class'), 'on', 'nhớ K58');
    await p.evaluate(() => { window.print = () => { window.__in = (window.__in || 0) + 1; }; });
    await p.click('#sh2 [data-tp]');
    assert.equal(await p.evaluate(() => window.__in), 1);
    await p.emulateMedia({ media: 'print' });
    assert.equal(await p.evaluate(() => [...document.body.children].filter(x => getComputedStyle(x).display !== 'none').map(x => x.id).join()), 'thp');
    await p.emulateMedia({ media: null });
    const pdf = (await p.pdf({ preferCSSPageSize: true })).toString('latin1');
    assert.equal((pdf.match(/\/Type\s*\/Page\b/g) || []).length, 1, 'vừa một trang');
    const box = pdf.match(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)/);
    assert.ok(Math.abs(box[1] - 58 / 25.4 * 72) < 1.5, 'rộng 58 mm: ' + box[1]); // trình duyệt báo afterprint sau khi in
    assert.equal(await p.evaluate(() => !!document.querySelector('#thp') || !!document.querySelector('#thcss') || document.body.classList.contains('thon')), false);
    assert.deepEqual(app.errors, []);
  } finally { await dong(); }
});

test('lưu ảnh, lưu PDF đúng khổ và tên file', async () => {
  const { p, app, dong } = await mo({ width: 390, height: 844 });
  try {
    // thư viện thật ở CDN; ở đây chỉ kiểm phần app gửi vào thư viện và file lưu ra
    await p.route(/html2canvas/, r => r.fulfill({ contentType: 'text/javascript', body: 'window.html2canvas=async(el,o)=>{const c=document.createElement("canvas");c.width=Math.round(el.offsetWidth*o.scale);c.height=Math.round(el.offsetHeight*o.scale);window.__cv=[c.width,c.height,el.className];return c}' }));
    await p.route(/jspdf/, r => r.fulfill({ contentType: 'text/javascript', body: 'window.jspdf={jsPDF:class{constructor(o){window.__pdf=o}addImage(...a){window.__img=a.slice(2)}output(){return new Blob(["%PDF"])}}}' }));
    await phieu(p, 'mv1');
    await p.click('#sh [data-th]');
    const luu = async k => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(`#sh2 [data-tf="${k}"]`)]); return d.suggestedFilename(); };
    assert.equal(await luu('png'), 'hoa-don-b0001-k80.png');
    const cv = await p.evaluate(() => window.__cv);
    assert.ok(Math.abs(cv[0] - 1152) < 8 && cv[2] === 'th th80', cv.join());
    await p.click('#sh2 [data-ts="58"]');
    await p.click('#sh2 [data-tk="tem"]');
    assert.equal(await luu('pdf'), 'tem-b0001-k58.pdf');
    const [o, i] = await p.evaluate(() => [window.__pdf, window.__img]);
    assert.equal(o.format[0], 58);
    assert.ok(o.format[1] > 58 && i[0] === 5 && i[2] === 48 && i[1] + i[3] <= o.format[1], JSON.stringify([o, i]));
    assert.equal(await p.locator('#thp').count(), 0);
    assert.deepEqual(app.errors, []);
  } finally { await dong(); }
});
