// Chụp số liệu nghiệp vụ của app (qua móc window.__kamy) để làm golden master.
// Kế hoạch 2 gọi lại hàm này với bản đã tách để so với ảnh chụp của app cũ.
import { openApp } from '../helpers/app.mjs';

/**
 * Tính ảnh chụp số liệu từ k (window.__kamy trong trình duyệt, hoặc loadCore().k trong Node).
 * Hàm thuần: chỉ dùng k, Date (giờ địa phương) và JSON — chạy được ở cả hai nơi.
 */
export function snapshotNumbers(k) {
  const DAY = 864e5;
  // Khoản của CR-018 (thu khác, chi đầu tư): bộ mẫu không có nên bằng 0, bỏ ra để so được với ảnh chụp cũ. Khác 0 thì vẫn hiện.
  const lean = (o, ...keys) => Object.fromEntries(Object.entries(o).filter(([x, v]) => v !== 0 || !keys.includes(x)));
  // 0 giờ (giờ trình duyệt = Asia/Ho_Chi_Minh) của ngày chứa t
  const day0 = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
  const key = t => { const d = new Date(t); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };
  const sortObj = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));

  const stock = sortObj(Object.fromEntries(Object.keys(k.F).map(id => [id, k.stockOf(id)])));
  const partners = sortObj(Object.fromEntries(Object.keys(k.PA).map(id => [id, { balance: k.balance(id), cny: k.cnyBal(id) }])));
  const ats = k.MV.map(m => +m.at).filter(Boolean);
  const days = [...new Set(ats.map(day0))].sort((a, b) => a - b);
  const pnl = { all: ats.length ? lean(k.pnl(Math.min(...ats), Math.max(...ats) + 1), 'oi', 'inv') : null };
  const day = {};
  for (const d of days) {
    pnl[key(d)] = lean(k.pnl(d, d + DAY), 'oi', 'inv');
    const { rows, ...rest } = k.daySum(d);
    day[key(d)] = lean(rest, 'oiC', 'oiT', 'ivC', 'ivT');
  }
  const salary = k.EX.filter(e => e.staff).map(e => {
    const days = +e.staff.days || 30;
    return { days, nets: (e.staff.list || []).map(x => k.stNet(x, days)) };
  });
  const out = { stock, partners, fund: k.fundBal(), cap: k.capInfo(), realCap: k.realCap(), pnl, day, salary };
  // Đưa về đúng dạng JSON (Infinity → null…) để so được với file ảnh chụp.
  return JSON.parse(JSON.stringify(out));
}

/**
 * @param {string} url
 * @param {{ branch: string }} opts  '' = cửa hàng chính, hoặc id chi nhánh
 * @returns {Promise<object>} Snapshot: stock, partners, fund, cap, realCap, pnl, day, salary, errors
 */
export async function captureNumbers(url, { branch }) {
  const app = await openApp(url, { branch });
  try {
    const snap = await app.page.evaluate(`(${snapshotNumbers})(window.__kamy)`);
    return { ...snap, errors: app.errors };
  } finally { await app.close(); }
}
