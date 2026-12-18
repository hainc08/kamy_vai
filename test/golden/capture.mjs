// Chụp số liệu nghiệp vụ của app (qua móc window.__kamy) để làm golden master.
// Kế hoạch 2 gọi lại hàm này với bản đã tách để so với ảnh chụp của app cũ.
import { openApp } from '../helpers/app.mjs';

/**
 * @param {string} url
 * @param {{ branch: string }} opts  '' = cửa hàng chính, hoặc id chi nhánh
 * @returns {Promise<object>} Snapshot: stock, partners, fund, cap, realCap, pnl, day, salary, errors
 */
export async function captureNumbers(url, { branch }) {
  const app = await openApp(url, { branch });
  try {
    const snap = await app.page.evaluate(() => {
      const k = window.__kamy;
      const DAY = 864e5;
      // 0 giờ (giờ trình duyệt = Asia/Ho_Chi_Minh) của ngày chứa t
      const day0 = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
      const key = t => { const d = new Date(t); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };
      const sortObj = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));

      const stock = sortObj(Object.fromEntries(Object.keys(k.F).map(id => [id, k.stockOf(id)])));
      const partners = sortObj(Object.fromEntries(Object.keys(k.PA).map(id => [id, { balance: k.balance(id), cny: k.cnyBal(id) }])));
      const ats = k.MV.map(m => +m.at).filter(Boolean);
      const days = [...new Set(ats.map(day0))].sort((a, b) => a - b);
      const pnl = { all: ats.length ? k.pnl(Math.min(...ats), Math.max(...ats) + 1) : null };
      const day = {};
      for (const d of days) {
        pnl[key(d)] = k.pnl(d, d + DAY);
        const { rows, ...rest } = k.daySum(d);
        day[key(d)] = rest;
      }
      const salary = k.EX.filter(e => e.staff).map(e => {
        const days = +e.staff.days || 30;
        return { days, nets: (e.staff.list || []).map(x => k.stNet(x, days)) };
      });
      const out = { stock, partners, fund: k.fundBal(), cap: k.capInfo(), realCap: k.realCap(), pnl, day, salary };
      // Đưa về đúng dạng JSON (Infinity → null…) để so được với file ảnh chụp.
      return JSON.parse(JSON.stringify(out));
    });
    return { ...snap, errors: app.errors };
  } finally { await app.close(); }
}
