// Nạp công thức của app trong Node (không trình duyệt) để unit test và đối chiếu golden master.
// Ghép web/js/00-nen.js + web/js/10-cong-thuc.js thành một khối { … } như server làm, chạy trong vm riêng,
// rồi dựng trạng thái từ dữ liệu bảng giống phần "KẾT NỐI DỮ LIỆU" (web/js/88-ket-noi-du-lieu.js).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const JS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../web/js');
export const CORE_FILES = ['00-nen.js', '10-cong-thuc.js'];
const NAMES = ['stockOf', 'balance', 'cnyBal', 'pnl', 'fundBal', 'realCap', 'capInfo', 'cash0', 'daySum', 'dkey', 'stNet', 'lastSale', 'paidOf', 'scope'];

const EXPORT = `;globalThis.__core = {
  set(s) {
    const st = s.settings || {};
    F = s.fabrics || {};
    RAW.RL = { ...(s.rolls || {}) }; RAW.PA = { ...(s.partners || {}) }; RAW.H = { ...(s.holds || {}) };
    const arr = o => Object.entries(o || {}).map(([id, d]) => ({ ...d, id }));
    RAW.MV = arr(s.moves).sort((a, b) => (b.at || 0) - (a.at || 0));
    RAW.PY = arr(s.payments); RAW.EX = arr(s.expenses); RAW.FU = arr(s.funds);
    COSTA = st.costs || { items: [] }; if (!Array.isArray(COSTA.items)) COSTA.items = [];
    BRS = Array.isArray(st.branches?.list) ? st.branches.list.filter(b => b && b.id) : [];
    BR = s.br || ''; if (BR && !BRS.some(b => b.id === BR)) BR = '';
    SHOP = st.shop || {};
    scope();
  },
  set BP(v) { BP = v; },
  get F() { return F }, get PA() { return PA }, get MV() { return MV }, get EX() { return EX }, get RL() { return RL }, get BR() { return BR },
  ${NAMES.join(', ')}
};\n`;

/** @returns {{ set(tables: object): void, k: object }} k: các hàm và biến như window.__kamy */
export function loadCore() {
  process.env.TZ = 'Asia/Ho_Chi_Minh'; // ngày giờ như trình duyệt của test
  const src = '{\n' + CORE_FILES.map(f => fs.readFileSync(path.join(JS, f), 'utf8')).join('\n') + EXPORT + '}\n';
  const ctx = vm.createContext({ console });
  vm.runInContext(src, ctx, { filename: 'core.js' });
  const k = ctx.__core;
  return { set: t => k.set(t), k };
}

/** Đọc thư mục db/ (mỗi bảng một file {id: bản ghi}) thành { fabrics, rolls, …, settings }. */
export function readTables(dir) {
  const out = {};
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.json')) out[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  return out;
}
