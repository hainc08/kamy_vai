// CR-047: tài khoản gắn nơi làm việc, gọi thẳng API không qua giao diện.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, api, admin, taoTk } from './helpers/server.mjs';

/** Đọc bản chụp đầu và các sự kiện sau đó từ /api/events. */
async function nghe(s, cookie) {
  const ac = new AbortController(), r = await fetch(s.url + '/api/events', { headers: { cookie }, signal: ac.signal }), o = { raw: '', dong: () => ac.abort() };
  (async () => { try { for await (const b of r.body.pipeThrough(new TextDecoderStream())) o.raw += b; } catch {} })();
  o.evs = () => o.raw.split('\n\n').slice(0, -1).map((x) => [/^event: (.*)$/m.exec(x)?.[1], /^data: (.*)$/m.exec(x)?.[1]]).filter((x) => x[0]).map(([ev, d]) => ({ ev, data: JSON.parse(d) }));
  o.doi = async (dk) => { for (let i = 0; i < 100; i++) { if (dk(o.evs())) return; await new Promise((x) => setTimeout(x, 50)); } throw new Error('chờ quá lâu'); };
  await o.doi((e) => e.length); return o;
}
const line = (qty, more = {}, cut = {}) => ({ fab: 'f1', color: 'Đen', qty, price: 60000, amt: qty * 60000, cost: qty * 41000, cuts: [{ roll: 'r1', qty, cost: 41000, ...cut }], ...more });
async function shop(fn) {
  const s = await startServer(), mo = [];
  try {
    const ad = await admin(s), acc = (p, body, cookie = ad) => api(s.url, '/api/accounts' + p, { cookie, body });
    const ghi = (ck, c, id, data) => api(s.url, '/api/set', { cookie: ck, body: { c, id, data } }), goi = (ck, ...ops) => api(s.url, '/api/batch', { cookie: ck, body: { ops } });
    const ok = async (c, id, data) => { const r = await ghi(ad, c, id, data); assert.equal(r.status, 200, c + '/' + id + JSON.stringify(r.json)); };
    await ok('settings', 'branches', { list: [{ id: 'b1', name: 'CN Một' }, { id: 'b2', name: 'CN Hai' }] });
    await ok('fabrics', 'f1', { code: 'K01', name: 'Kate', unit: 'm', colors: ['Đen'], cost: 40000, price: 60000 });
    await ok('rolls', 'r1', { fab: 'f1', color: 'Đen', n: 1, len: 50, left: 50, cost: 41000, unit: 'm', at: 1 });
    await ok('rolls', 'r2', { fab: 'f1', color: 'Đen', n: 2, len: 50, left: 50, cost: 42000, unit: 'm', at: 1, br: 'b1' });
    await ok('partners', 'kc', { kind: 'customer', name: 'BIMAT-chinh', at: 1 });
    await ok('partners', 'k1', { kind: 'customer', name: 'Khách Một', at: 1, br: 'b1' });
    await ok('payments', 'pc', { partner: 'kc', dir: 'in', amount: 987654, method: 'cash', at: 1 });
    await ok('funds', 'qc', { acc: 'cash', kind: 'add', amount: 987655, at: 1 });
    const tk = (username, role, place, rights) => taoTk(s, ad, { username, role, place, ...(rights ? { rights } : {}) });
    await fn({ s, ad, acc, ghi, goi, ok, tk, nghe: async (ck) => { const n = await nghe(s, ck); mo.push(n); return n; } });
  } finally { mo.forEach((n) => n.dong()); await s.stop(); }
}
const set = (c, id, data) => ({ type: 'set', c, id, data }), del = (c, id) => ({ type: 'del', c, id });

test('tạo tài khoản cho từng nơi; vai Quản lý chi nhánh bắt buộc có chi nhánh', () => shop(async ({ s, acc, tk }) => {
  const a = await tk('banmot', 'sales', 'b1'), me = async (ck) => (await api(s.url, '/api/me', { cookie: ck })).json;
  assert.equal((await me(a.cookie)).place, 'b1');
  assert.equal((await me((await tk('banchinh', 'sales', '')).cookie)).place, '');
  assert.equal('place' in (await me((await tk('moinoi', 'sales')).cookie)), false);
  const moi = (role, place) => acc('', { username: 'x' + Math.random().toString(36).slice(2, 8), name: 'X', role, password: '123456', place });
  assert.deepEqual([(await moi('brman')).status, (await moi('brman', '')).status, (await moi('sales', 'la')).status, (await moi('brman', 'b2')).status], [400, 400, 400, 200]);
  const q = await tk('qlmot', 'brman', 'b1'), m = await me(q.cookie);
  assert.deepEqual([m.owner, m.boss, m.member, m.place, m.accounts], [false, true, true, 'b1', false]);
  assert.equal((await acc('', { username: 'len', name: 'L', role: 'sales', password: '123456' }, q.cookie)).status, 403, 'quản lý chi nhánh không tạo tài khoản');
  assert.equal((await acc('/' + a.uid, { place: 'b2' })).status, 200);
  assert.equal((await me(a.cookie)).place, 'b2');
  assert.equal((await acc('/' + a.uid, { name: 'Đổi tên' })).status, 200);
  assert.equal((await me(a.cookie)).place, 'b2', 'sửa việc khác không làm mất nơi làm việc');
  assert.equal((await acc('/' + a.uid, { place: null })).status, 200);
  assert.equal('place' in (await me(a.cookie)), false);
}));

test('máy ở chi nhánh không nhận tiền, khách, giá vốn của nơi khác, cả lúc tải về lẫn lúc có thay đổi', () => shop(async ({ ok, tk, nghe }) => {
  for (const [ten, role] of [['banmot', 'sales'], ['qlmot', 'brman']]) {
    const n = await nghe((await tk(ten, role, 'b1')).cookie), d = n.evs()[0].data;
    assert.deepEqual(Object.keys(d.partners), ['k1']);
    assert.deepEqual([d.payments, d.funds], [{}, {}]);
    assert.deepEqual([d.rolls.r1.left, d.rolls.r1.cost, d.rolls.r2.cost], [ten === 'qlmot' ? 40 : 50, undefined, 42000]);
    await ok('partners', 'kc', { kind: 'customer', name: 'BIMAT-chinh ' + ten, at: 1 });
    await ok('payments', 'pm' + ten, { partner: 'kc', dir: 'in', amount: 987656, method: 'cash', at: 2 });
    await ok('expenses', 'e' + ten, { cat: 'rent', amount: 987657, method: 'cash', at: 2 });
    await ok('rolls', 'r1', { fab: 'f1', color: 'Đen', n: 1, len: 50, left: ten === 'qlmot' ? 30 : 40, cost: 41000, unit: 'm', at: 1 });
    await n.doi((e) => e.some((x) => [x.data].flat().some((o) => o.c === 'rolls' && o.id === 'r1')));
    assert.doesNotMatch(n.raw, /BIMAT|98765|41000|liqh/);
  }
}));

test('chi nhánh không ghi được vào nơi khác, không đụng cài đặt chung', () => shop(async ({ s, tk, ghi }) => {
  const ck = (await tk('qlmot', 'brman', 'b1')).cookie, st = async (...a) => { const r = await ghi(ck, ...a); return r.status === 200 ? 200 : r.json.error; };
  assert.equal(await st('expenses', 'e1', { cat: 'rent', amount: 5, method: 'cash', at: 1, br: 'b1' }), 200);
  assert.equal(await st('expenses', 'e2', { cat: 'rent', amount: 5, method: 'cash', at: 1 }), 'place');
  assert.equal(await st('rolls', 'r1', { fab: 'f1', left: 0 }), 'place');
  assert.equal(await st('partners', 'kc', { kind: 'customer', name: 'x', br: 'b1' }), 'place');
  assert.equal(await st('settings', 'shop', { name: 'x' }), 'place');
  assert.equal(await st('settings', 'branches', { list: [] }), 'place');
  assert.equal((await api(s.url, '/api/chat-clean', { cookie: ck, body: { act: 'all' } })).status, 403);
  assert.equal((await api(s.url, '/api/deliv/moi', { cookie: ck, body: { act: 'self', br: '', partner: 'kc', lines: [] } })).json.error, 'place');
}));

test('chuyển hàng giữa hai tài khoản hai nơi: mỗi bên đúng phần mình, tồn và giá vốn đúng', () => shop(async ({ tk, goi, nghe }) => {
  const g = (await tk('gui', 'sales', '')).cookie, n = (await tk('nhan', 'sales', 'b1')).cookie, ba = await nghe((await tk('nguoiba', 'sales', 'b2')).cookie), nn = await nghe(n);
  const L = line(20, { price: 0, amt: 0 }), m = { type: 'tr', no: 'CK1', br: '', to: 'b1', partner: '', lines: [L], sub: 0, disc: 0, total: 0, cost: 820000, ship: 0, st: 'wait', at: 5, by: 'A' }, r1 = { fab: 'f1', color: 'Đen', n: 1, len: 50, left: 30, cost: 41000, unit: 'm', at: 1 };
  let r = await goi(g, set('moves', 't1', m), set('rolls', 'r1', r1));
  assert.equal(r.status, 200, JSON.stringify(r.json));
  await nn.doi((e) => JSON.stringify(e).includes('CK1'));
  const nhan = { ...m, st: 'recv', recvAt: 6, recvBy: 'B', recvNote: '', lines: [{ ...L, cuts: [{ ...L.cuts[0], rq: 20 }] }] };
  assert.equal((await goi(g, set('moves', 't1', nhan))).json.error, 'place', 'người gửi không tự nhận');
  r = await goi(n, set('moves', 't1', nhan));
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const xong = { ...nhan, st: 'done', doneAt: 7, doneBy: 'A', lines: [{ ...L, cuts: [{ ...L.cuts[0], rq: 20, sq: 20, nr: 'n1' }] }] }, n1 = { fab: 'f1', color: 'Đen', n: 1, len: 20, left: 20, cost: 41000, unit: 'm', at: 7, src: 't1', tr: 1, br: 'b1' };
  assert.equal((await goi(n, set('moves', 't1', xong), set('rolls', 'n1', n1))).json.error, 'place', 'người nhận không tự chốt');
  assert.equal((await goi(g, set('moves', 't1', xong), set('rolls', 'n1', { ...n1, cost: 1 }))).json.error, 'place');
  r = await goi(g, set('moves', 't1', xong), set('rolls', 'n1', n1));
  assert.equal(r.status, 200, JSON.stringify(r.json));
  await nn.doi((e) => JSON.stringify(e).includes('"n1"'));
  await ba.doi((e) => e.some((x) => [x.data].flat().some((o) => o.id === 'n1')));
  assert.doesNotMatch(ba.raw, /CK1|41000|820000/, 'nơi thứ ba không thấy đơn, giá vốn');
}));

test('đổi nơi làm việc: máy nhận ngay dữ liệu nơi mới; còn việc ở nơi cũ thì chưa đổi được', () => shop(async ({ s, ad, acc, tk, nghe }) => {
  const a = await tk('banmot', 'sales', 'b1'), n = await nghe(a.cookie);
  await acc('/' + a.uid, { place: '' });
  await n.doi((e) => e.filter((x) => x.ev === 'snapshot').length > 1);
  const d = n.evs().filter((x) => x.ev === 'snapshot').at(-1).data;
  assert.deepEqual([Object.keys(d.partners), d.staff[a.uid].place], [['kc'], '']);
  const g = await tk('giao', 'shipper', ''), don = { partner: 'kc', lines: [line(5)], who: g.uid };
  const r = await api(s.url, '/api/set', { cookie: ad, body: { c: 'deliv', id: 'd1', data: don } });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal((await acc('/' + g.uid, { place: 'b1' })).status, 409);
  assert.equal((await acc('/' + g.uid, { place: null })).status, 200);
  const h = await tk('giaomot', 'shipper', 'b1');
  assert.equal((await api(s.url, '/api/set', { cookie: ad, body: { c: 'deliv', id: 'd2', data: { ...don, who: h.uid } } })).json.error, 'giao-who', 'người giao của chi nhánh không nhận đơn cửa hàng chính');
  const f = (await api(s.url, '/api/deliv-form', { cookie: h.cookie })).json;
  assert.deepEqual([f.places.map((x) => x.id), f.customers.map((x) => x.id), f.rolls.map((x) => x.id)], [['b1'], ['k1'], ['r2']]);
}));

test('còn tài khoản gắn với chi nhánh thì chưa xóa được chi nhánh', () => shop(async ({ ad, acc, ghi, tk }) => {
  const a = await tk('banmot', 'sales', 'b1'), bo = () => ghi(ad, 'settings', 'branches', { list: [{ id: 'b2', name: 'CN Hai' }] });
  let r = await bo();
  assert.deepEqual([r.status, r.json.error], [409, 'br-staff']);
  await acc('/' + a.uid, { place: 'b2' });
  assert.equal((await bo()).status, 200);
}));

test('khóa giá ở server: không có quyền sửa giá thì không bán được giá khác, không chiết khấu', () => shop(async ({ tk, goi }) => {
  const ck = (await tk('ban', 'sales', '')).cookie;
  const ban = async (id, price, disc = 0) => (await goi(ck, set('moves', id, { type: 'out', no: id, partner: 'kc', lines: [line(2, { price, amt: 2 * price })], sub: 2 * price, disc, total: 2 * price - disc, at: Date.now(), by: 'A' }))).json;
  assert.equal((await ban('m1', 59000)).error, 'price-lock');
  assert.equal((await ban('m2', 60000, 1000)).error, 'price-lock');
  assert.equal((await ban('m3', 60000)).ok, true);
}));

test('sửa phiếu theo quyền Sửa phiếu, hủy phiếu theo quyền Hủy phiếu', () => shop(async ({ s, ad, ok, tk, goi }) => {
  await ok('settings', 'shop', { name: 'S', liqh: (await import('node:crypto')).createHash('sha256').update('kv:2468').digest('hex') });
  const m = { type: 'out', no: 'B1', partner: 'kc', lines: [line(2)], sub: 120000, disc: 0, total: 120000, at: 1, by: 'A' };
  const huy = (id, edit) => [del('moves', id), set('voids', id, { no: 'B1', type: 'out', br: '', why: 'x', vAt: 1, vBy: 'A', ...(edit ? { edit: 1 } : {}), m, py: [], ex: [], rl: [], ho: [] })];
  const sua = (await taoTk(s, ad, { username: 'sua', role: 'sales', rights: ['b_out', 'd_view', 'd_edit'] })).cookie, bo = (await api(s.url, '/api/accounts', { cookie: ad, body: { username: 'huy', name: 'huy', role: 'sales', password: '123456', rights: { b_out: true, d_cancel: true, d_edit: false } } }), (await api(s.url, '/api/login', { body: { username: 'huy', password: '123456' } })).cookie);
  for (const ck of [sua, bo]) await api(s.url, '/api/pin', { cookie: ck, body: { pin: '2468' } });
  await ok('moves', 'm1', m); await ok('moves', 'm2', m);
  assert.equal((await goi(sua, ...huy('m1', false))).status, 403);
  assert.equal((await goi(sua, ...huy('m1', true), del('moves', 'm2'))).status, 403, 'không kèm được phiếu khác');
  assert.equal((await goi(sua, ...huy('m1', true))).status, 200);
  assert.equal((await goi(bo, ...huy('m2', true))).status, 403);
  assert.equal((await goi(bo, ...huy('m2', false))).status, 200);
}));

test('chuyển hàng kèm phí: người chỉ có quyền chuyển hàng ghi được đúng phí của đơn đó', () => shop(async ({ ok, tk, goi }) => {
  await ok('partners', 'xe', { kind: 'service', role: 'ship', name: 'Xe', at: 1 });
  const ck = (await tk('chuyen', 'stock', '', ['t_send'])).cookie, m = { type: 'tr', no: 'CK1', br: '', to: 'b1', partner: '', lines: [line(5, { price: 0, amt: 0 })], total: 0, ship: 50000, st: 'wait', at: 5 };
  const x = { cat: 'ship', amount: 50000, method: 'cash', partner: 'xe', move: 't1', at: 5 }, y = { partner: 'xe', dir: 'out', amount: 50000, method: 'cash', move: 't1', exp: 'x1', at: 5 };
  assert.equal((await goi(ck, set('expenses', 'x1', x))).status, 403);
  assert.equal((await goi(ck, set('moves', 't1', m), set('expenses', 'x1', x), set('payments', 'y1', { ...y, amount: 9e6 }))).status, 403);
  const r = await goi(ck, set('moves', 't1', m), set('expenses', 'x1', x), set('payments', 'y1', y));
  assert.equal(r.status, 200, JSON.stringify(r.json));
}));
