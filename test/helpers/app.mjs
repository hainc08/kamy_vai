// Mở app Kamy vải trong Chromium cho test, chèn móc window.__kamy.
// Script chính của index.html nằm trong một khối { … } nên hàm nghiệp vụ không gọi được từ ngoài.
// Khi tải trang, test chặn yêu cầu HTML và chèn móc vào cuối khối đó (không sửa index.html).
import { chromium } from 'playwright';

export const HOOK_NAMES = [
  'loaded', 'F', 'MV', 'PA', 'RL', 'EX', 'BR', 'BP', 'SL',
  'scope', 'balance', 'cnyBal', 'stockOf', 'pnl', 'fundBal', 'realCap', 'capInfo', 'daySum', 'dkey', 'stNet', 'lastSale', 'autoPrice',
];

// Biến bị gán lại (MV=…, F=… khi đổi chi nhánh) nên phải là getter.
const HOOK = ';window.__kamy={get loaded(){return loaded},get F(){return F},get MV(){return MV},get PA(){return PA},get RL(){return RL},get EX(){return EX},'
  + 'get BR(){return BR},get BP(){return BP},set BP(v){BP=v},get SL(){return SL},'
  + 'scope,balance,cnyBal,stockOf,pnl,fundBal,realCap,capInfo,daySum,dkey,stNet,lastSale,autoPrice};\n';

// Khối script chính kết thúc bằng "}" ngay trước </script></body> cuối trang.
const END = /\}(\s*<\/script>\s*<\/body>\s*<\/html>\s*)$/;

export function injectHook(html) {
  if (!END.test(html)) throw new Error('Không chèn được móc test: cuối index.html không còn dạng "}</script></body></html>"');
  return html.replace(END, HOOK + '}$1');
}

// Lỗi tải tài nguyên ngoài (máy không có mạng) không phải lỗi của app.
const EXTERNAL = /cdnjs|fonts\.googleapis|fonts\.gstatic|cdn\.jsdelivr|unpkg/;

/**
 * @param {string} url  địa chỉ server (không có / ở cuối)
 * @param {{ branch?: string, viewport?: {width:number,height:number}, clock?: number, blockFonts?: boolean }} [opts]
 *   clock: giữ đồng hồ trình duyệt cố định ở mốc này (ms); blockFonts: chặn font Google để chữ dự phòng luôn như nhau
 * @returns {Promise<{ page: import('playwright').Page, errors: string[], close: () => Promise<void> }>}
 */
export async function openApp(url, { branch = '', viewport = { width: 1280, height: 860 }, clock, blockFonts = false } = {}) {
  const browser = await chromium.launch();
  const context = await browser.newContext({ timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN', viewport });
  const page = await context.newPage();
  if (clock != null) await page.clock.setFixedTime(clock);
  if (blockFonts) await page.route(/fonts\.googleapis|fonts\.gstatic/, r => r.abort());
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !EXTERNAL.test(m.text() + ' ' + (m.location()?.url || ''))) errors.push(m.text()); });
  page.on('requestfailed', r => { if (!EXTERNAL.test(r.url())) errors.push('requestfailed ' + r.url()); });
  // App đọc chi nhánh đang xem từ localStorage.kv_br.
  await context.addInitScript(b => { try { localStorage.setItem('kv_br', b); } catch {} }, branch);
  await page.route(u => { const x = new URL(u); return x.origin === url && (x.pathname === '/' || x.pathname === '/index.html'); }, async route => {
    const res = await route.fetch();
    route.fulfill({ response: res, body: injectHook(await res.text()) });
  });
  const close = () => browser.close();
  try {
    await page.goto(url + '/');
    await page.waitForFunction(() => window.__kamy && window.__kamy.loaded === true, null, { timeout: 15_000 });
    await page.waitForTimeout(500); // scope() chạy sau khi nạp
  } catch (e) { await close(); throw e; }
  return { page, errors, close };
}
