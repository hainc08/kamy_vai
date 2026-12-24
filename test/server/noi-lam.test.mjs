// CR-047: người gắn một nơi chỉ thấy, chỉ ghi được dữ liệu của nơi đó (server/noi-lam.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeOf, lens, guard } from '../../server/noi-lam.mjs';

const cut = (o) => ({ roll: 'r1', qty: 20, cost: 40000, ...o });
const tr = (o = {}, c = {}) => ({ type: 'tr', no: 'CK1', br: '', to: 'b1', partner: '', st: 'wait', cost: 800000, lines: [{ fab: 'f1', color: 'Đen', qty: 20, cost: 800000, cuts: [cut(c)] }], ...o });
const DB = () => ({
  staff: { a: { role: 'sales', place: 'b1' }, b: { role: 'sales', place: '' }, c: { role: 'sales' }, d: { role: 'brman' }, e: { role: 'sales', place: 'mat' }, f: { role: 'manager', place: 'b1' } },
  settings: { branches: { list: [{ id: 'b1', name: 'CN1' }, { id: 'b2', name: 'CN2' }] }, shop: { name: 'S' }, costs: { items: [{ key: 'k1', name: 'Nhà chính' }, { key: 'k2', name: 'Nhà CN1', br: 'b1' }], staff: { _: { list: [{ name: 'A', sal: 9 }] }, b1: { list: [{ name: 'B', sal: 5 }] } } } },
  fabrics: { f1: { code: 'K01' } },
  rolls: { r1: { fab: 'f1', color: 'Đen', n: 1, len: 50, left: 30, cost: 40000, src: 'm0' }, r2: { fab: 'f1', color: 'Đen', n: 2, len: 10, left: 10, cost: 40000, br: 'b1' } },
  partners: { k1: { kind: 'customer', name: 'Lan', phone: '1', same: 's1' }, k2: { kind: 'customer', name: 'Lan CN1', br: 'b1', same: 's1' }, k3: { kind: 'customer', name: 'Người lạ' } },
  moves: { m1: { type: 'out', partner: 'k1', total: 5, cost: 3, lines: [{ fab: 'f1', qty: 1, cost: 3, cuts: [cut()] }] }, m2: { type: 'out', partner: 'k3', total: 5 }, m3: { type: 'out', partner: 'k2', br: 'b1', total: 5 }, t1: tr(), t2: tr({ to: 'b2', ship: 7 }) },
  payments: { p1: { partner: 'k1', amount: 1 }, p2: { partner: 'k3', amount: 1 }, p3: { br: 'b1', amount: 1 } },
  expenses: { x1: { cat: 'ship', move: 't1', amount: 9 }, x2: { cat: 'rent', amount: 9 } },
  funds: { u1: { amount: 1 }, u2: { amount: 1, br: 'b1' } },
  logs: { l0: { what: 'cũ' }, l1: { what: 'CN1', br: 'b1' }, l2: { what: 'chính', br: '' } },
  chat: { c0: { text: 'chung' }, c1: { text: 'đơn cũ', auto: 1 }, c2: { text: 'CN1', br: 'b1' }, c3: { text: 'đi CN1', auto: 1, br: '', to: 'b1' }, c4: { text: 'chính', br: '' } },
});
const see = (db, place) => { const L = lens(db, place); return (c) => Object.fromEntries(Object.entries(db[c] || {}).map(([id, d]) => [id, L(c, id, d)]).filter(([, d]) => d)); };
const set = (c, id, data) => ({ type: 'set', c, id, data }), del = (c, id) => ({ type: 'del', c, id });

test('nơi làm việc: gắn chi nhánh, cửa hàng chính, mọi nơi; chi nhánh không còn thì không vào được đâu', () => {
  const db = DB(), p = (uid) => placeOf(db, { uid, role: db.staff[uid].role });
  assert.deepEqual([p('a'), p('b'), p('c'), p('d'), p('e'), p('f')], ['b1', '', undefined, null, null, undefined]);
  assert.equal(placeOf(db, { uid: 'z', role: 'admin' }), undefined);
});

test('dữ liệu gửi cho chi nhánh: đủ của mình, nơi khác chỉ có số lượng tồn', () => {
  const s = see(DB(), 'b1');
  assert.equal(s('rolls').r2.cost, 40000);
  assert.deepEqual(s('rolls').r1, { fab: 'f1', color: 'Đen', n: 1, len: 50, left: 30 });
  assert.deepEqual(Object.keys(s('partners')), ['k1', 'k2']);
  assert.equal(s('partners').k1.phone, undefined);
  assert.deepEqual(Object.keys(s('moves')), ['m1', 'm3', 't1', 't2']);
  assert.equal(JSON.stringify(s('moves').m1).includes('cost'), false);
  assert.equal(s('moves').t1.cost, 800000, 'đơn gửi tới mình thì đủ');
  assert.deepEqual([JSON.stringify(s('moves').t2).includes('cost'), s('moves').t2.ship, s('moves').t2.lines[0].cuts[0].qty], [false, undefined, 20], 'hàng đang chuyển giữa nơi khác chỉ có số lượng');
  assert.deepEqual(Object.keys(s('payments')), ['p1', 'p3']);
  assert.deepEqual(Object.keys(s('expenses')), ['x1']);
  assert.deepEqual(Object.keys(s('funds')), ['u2']);
  assert.deepEqual(Object.keys(s('logs')), ['l1']);
  assert.deepEqual(Object.keys(s('chat')), ['c0', 'c2', 'c3']);
  assert.deepEqual(s('settings').costs, { items: [{ key: 'k2', name: 'Nhà CN1', br: 'b1' }], staff: { b1: { list: [{ name: 'B', sal: 5 }] } } });
  assert.deepEqual(s('staff'), {}, 'bảng lạ mặc định không gửi');
});

test('cửa hàng chính không thấy tiền, công nợ của chi nhánh', () => {
  const s = see(DB(), '');
  assert.deepEqual(Object.keys(s('funds')), ['u1']);
  assert.equal(s('rolls').r2.cost, undefined);
  assert.deepEqual(Object.keys(s('logs')), ['l2']);
  assert.deepEqual(s('settings').costs.staff, { _: { list: [{ name: 'A', sal: 9 }] } });
});

test('ghi: chỉ nơi của mình', () => {
  const db = DB(), g = (...ops) => guard(ops, db, 'b1').error || '';
  for (const c of ['rolls', 'moves', 'partners', 'payments', 'expenses', 'holds', 'funds', 'deliv', 'porders']) {
    assert.equal(g(set(c, 'moi', { type: 'out', br: 'b1' })), '', c);
    assert.equal(g(set(c, 'moi', { type: 'out' })), 'place', c + ' vào cửa hàng chính');
    assert.equal(g(set(c, 'moi', { type: 'out', br: 'b2' })), 'place', c + ' vào chi nhánh khác');
  }
  assert.equal(g(set('rolls', 'r1', { ...db.rolls.r1, br: 'b1' })), 'place', 'không kéo cây của nơi khác về');
  assert.equal(g(set('rolls', 'r2', { ...db.rolls.r2, br: '' })), 'place');
  assert.equal(g(del('partners', 'k1')), 'place');
  assert.equal(g(set('moves', 'moi', { type: 'out', br: 'b1', partner: 'k3' })), 'place', 'không ghi nợ cho khách nơi khác');
  assert.equal(g(set('partners', 'k2', { ...db.partners.k2, same: 's2' })), 'place', 'nối tên do người ở mọi nơi làm');
  assert.equal(g(set('closings', 'b1_20261201', { br: 'b1' })), '');
  assert.equal(g(set('closings', '20261201', { br: 'b1' })), 'place');
  for (const id of ['shop', 'branches', 'chat']) assert.equal(g(set('settings', id, {})), 'place', id);
  assert.equal(guard([set('logs', 'l9', { what: 'x', br: '' })], db, 'b1').data.get(0).br, 'b1');
});

test('chi phí cố định, danh sách lương: phần của nơi khác giữ nguyên', () => {
  const db = DB(), d = guard([set('settings', 'costs', { items: [{ key: 'k3', br: 'b1' }, { key: 'k1', name: 'sửa trộm' }], staff: { _: { list: [] }, b1: { list: [] } } })], db, 'b1').data.get(0);
  assert.deepEqual(d, { items: [{ key: 'k1', name: 'Nhà chính' }, { key: 'k3', br: 'b1' }], staff: { _: { list: [{ name: 'A', sal: 9 }] }, b1: { list: [] } } });
});

test('chuyển hàng: nơi gửi không tự nhận, nơi nhận không tự chốt', () => {
  const db = DB(), at = (st, more) => ({ ...tr(), st, ...more });
  assert.equal(guard([set('moves', 't1', at('recv'))], db, 'b1').error, undefined);
  assert.equal(guard([set('moves', 't1', at('recv'))], db, '').error, 'place');
  db.moves.t1 = at('recv');
  const lines = [{ ...tr().lines[0], cuts: [cut({ sq: 20, qty: 20, nr: 'n1' })] }], moi = { fab: 'f1', color: 'Đen', len: 20, left: 20, cost: 40000, src: 't1', br: 'b1', tr: 1 };
  const chot = (r) => [set('rolls', 'n1', r), set('moves', 't1', at('done', { lines }))];
  assert.equal(guard(chot(moi), db, '').error, undefined, 'nơi gửi chốt: tạo cây ở nơi nhận');
  assert.equal(guard(chot({ ...moi, left: 90, len: 90 }), db, '').error, 'place', 'số không khớp phiếu');
  assert.equal(guard(chot({ ...moi, cost: 1 }), db, '').error, 'place', 'giá vốn không khớp cây gốc');
  assert.equal(guard(chot({ ...moi, br: 'b2' }), db, '').error, 'place');
  assert.equal(guard([set('rolls', 'n1', moi)], db, '').error, 'place', 'không có bước chốt thì không tạo được');
  assert.equal(guard(chot(moi), db, 'b1').error, 'place');
});

test('nơi nhận đồng ý hủy: cây ở nơi gửi do server cộng lại, giữ nguyên giá vốn', () => {
  const db = DB();
  db.moves.t1 = tr({ st: 'ask', was: 'wait', askWhy: 'x' });
  const cx = tr({ st: 'cx' }), g = (P, left = 50) => guard([set('rolls', 'r1', { fab: 'f1', left }), set('moves', 't1', cx), del('expenses', 'x1'), set('voids', 't1', { type: 'tr', br: '', m: db.moves.t1 })], db, P);
  assert.deepEqual(g('b1').data.get(0), { ...db.rolls.r1, left: 50 });
  assert.deepEqual(g('b1', 999).data.get(0).left, 50);
  assert.equal(g('').error, 'place', 'nơi gửi không tự đồng ý');
  assert.equal(guard([del('expenses', 'x2')], db, 'b1').error, 'place');
});

test('hủy đơn đã xong từ nơi gửi: xóa được đúng cây đã sinh ở nơi nhận', () => {
  const db = DB();
  db.moves.t1 = tr({ st: 'done' }, { sq: 20, nr: 'r2' }); db.rolls.r2.src = 't1';
  const ve = set('rolls', 'r1', { left: 1 });
  assert.equal(guard([del('moves', 't1'), del('rolls', 'r2'), ve], db, '').error, undefined);
  assert.equal(guard([del('rolls', 'r2')], db, '').error, 'place');
  assert.deepEqual(guard([del('moves', 't1'), del('rolls', 'r2'), set('rolls', 'r1', { left: 1 })], db, 'b1').data.get(2), { ...db.rolls.r1, left: 50 });
});
