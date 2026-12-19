// Quyền ghi của nhân viên kiểm ở server (server/quyen.mjs). Vai trò như ROLES trong web/js/00-nen.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rightsOf, canWriteDoc, needsPin, RIGHT_KEYS } from '../../server/quyen.mjs';

const ROLE = {
  viewer: [],
  sales: ['b_out', 'p_view', 'd_view'],
  stock: ['k_edit', 'n_in', 'n_ret', 'd_view'],
  cashier: ['b_out', 'b_price', 'p_view', 'p_edit', 'p_pay', 'd_view', 'r_view', 'k_cost', 'e_edit'],
};
const nv = (list, uid = 'u1') => ({ uid, owner: false, member: true, rights: Object.fromEntries(RIGHT_KEYS.map(k => [k, list.includes(k)])) });
const CHU = { uid: 'chu', owner: true, member: true, rights: Object.fromEntries(RIGHT_KEYS.map(k => [k, true])) };
const LA = { uid: 'la', owner: false, member: false, rights: {} };
const set = (w, c, id, data, prev) => canWriteDoc(w, c, id, data, prev, false);
const del = (w, c, id, prev) => canWriteDoc(w, c, id, undefined, prev, true);

test('chủ ghi mọi bảng, người lạ không ghi gì', () => {
  for (const c of ['fabrics', 'moves', 'settings', 'staff', 'invites', 'bang-la']) {
    assert.equal(set(CHU, c, 'x', { type: 'in' }), true, c);
    assert.equal(set(LA, c, 'x', { type: 'in' }), false, c);
  }
  assert.equal(set(LA, 'members', 'la', {}), false);
  assert.equal(set(LA, 'logs', 'l1', {}), false);
});

test('rightsOf: staff thắng invite, chỉ có invite thì dùng invite', () => {
  const db = { staff: { u1: { rights: { b_out: true } } }, invites: { 'a@x.vn': { rights: { n_in: true } }, 'b@x.vn': { rights: { n_in: true } } } };
  const a = rightsOf(db, { uid: 'u1', email: 'a@x.vn', owner: false });
  assert.equal(a.member, true); assert.equal(a.rights.b_out, true); assert.equal(!!a.rights.n_in, false);
  const b = rightsOf(db, { uid: 'u2', email: 'b@x.vn', owner: false });
  assert.equal(b.rights.n_in, true);
  assert.equal(rightsOf(db, { uid: 'u3', email: 'c@x.vn', owner: false }).member, false);
  const o = rightsOf(db, { uid: 'u9', email: 'o@x.vn', owner: true });
  assert.equal(o.owner, true); assert.ok(RIGHT_KEYS.every(k => o.rights[k]));
});

test('bán hàng ghi được một phiếu bán', () => {
  const w = nv(ROLE.sales);
  assert.equal(set(w, 'moves', 'm1', { type: 'out' }), true);
  assert.equal(set(w, 'moves', 't1', { type: 'tr' }), true);
  for (const c of ['rolls', 'payments', 'expenses', 'holds', 'partners', 'logs']) assert.equal(set(w, c, 'x', { a: 1 }), true, c);
});

test('bán hàng không nhập hàng, không đụng quỹ, cài đặt, không xóa phiếu hay khách', () => {
  const w = nv(ROLE.sales);
  assert.equal(set(w, 'moves', 'm1', { type: 'in' }), false);
  assert.equal(set(w, 'funds', 'f1', { kind: 'add' }), false);
  assert.equal(set(w, 'settings', 'shop', { name: 'x' }), false);
  assert.equal(del(w, 'moves', 'm1', { type: 'out' }), false);
  assert.equal(del(w, 'partners', 'k1', {}), false);
  assert.equal(set(w, 'fabrics', 'f1', {}), false);
});

test('thủ kho nhập, trả, kiểm kho, sửa mẫu; không bán, không xóa khoản tiền', () => {
  const w = nv(ROLE.stock);
  for (const type of ['in', 'ret', 'adj', 'open', 'rs']) assert.equal(set(w, 'moves', 'm', { type }), true, type);
  assert.equal(set(w, 'fabrics', 'f1', {}), true);
  assert.equal(del(w, 'fabrics', 'f1', {}), true);
  assert.equal(del(w, 'moves', 'o1', { type: 'open' }), true);
  assert.equal(set(w, 'moves', 'm', { type: 'out' }), false);
  assert.equal(del(w, 'payments', 'p1', {}), false);
  assert.equal(del(w, 'moves', 'm1', { type: 'in' }), false);
});

test('chỉ xem: không ghi bảng nghiệp vụ, vẫn ghi nhật ký và lần vào app của mình', () => {
  const w = nv(ROLE.viewer);
  for (const c of ['fabrics', 'rolls', 'moves', 'partners', 'payments', 'expenses', 'holds', 'funds', 'closings']) assert.equal(set(w, c, 'x', { type: 'out' }), false, c);
  assert.equal(set(w, 'logs', 'l1', {}), true);
  assert.equal(set(w, 'members', 'u1', {}), true);
  assert.equal(set(w, 'members', 'u2', {}), false);
  assert.equal(set(w, 'staff', 'u1', {}), false);
  assert.equal(set(w, 'invites', 'a@x.vn', {}), false);
});

test('đổi nợ đầu kỳ cần quyền thu chi (p_pay)', () => {
  assert.equal(set(nv(ROLE.sales), 'partners', 'k1', { name: 'A', ob: 500000 }, { name: 'A', ob: 0 }), false);
  assert.equal(set(nv(ROLE.cashier), 'partners', 'k1', { name: 'A', ob: 500000 }, { name: 'A', ob: 0 }), true);
  assert.equal(set(nv(ROLE.sales), 'partners', 'k2', { name: 'Khách mới' }), true);
  assert.equal(set(nv(['p_edit']), 'partners', 'k3', { name: 'B', ob: 0 }, { name: 'C' }), true, 'thiếu ob coi là 0');
  assert.equal(set(nv(ROLE.sales), 'partners', 'k3', { name: 'C', ob: 0 }, { name: 'C' }), true, 'không đổi gì: thiếu ob coi là 0');
});

test('chỉ đổi ảnh chứng từ của phiếu', () => {
  const prev = { type: 'in', total: 100, imgs: [] };
  assert.equal(set(nv(ROLE.sales), 'moves', 'm1', { ...prev, imgs: ['a'] }, prev), true);
  assert.equal(set(nv(ROLE.sales), 'moves', 'm1', { ...prev, total: 200, imgs: ['a'] }, prev), false);
  assert.equal(set(nv(ROLE.viewer), 'moves', 'm1', { ...prev, imgs: ['a'] }, prev), false);
});

test('thông tin cửa hàng, chi phí cố định, chi nhánh', () => {
  assert.equal(set(nv(['a_shop']), 'settings', 'shop', { name: 'Shop' }, { name: 'Cũ', liqh: 'h1' }), true);
  assert.equal(set(nv(['a_shop']), 'settings', 'shop', { name: 'Shop', liqh: 'h2' }, { name: 'Cũ', liqh: 'h1' }), false);
  assert.equal(set(nv(['a_shop']), 'settings', 'shop', { name: 'Shop', liqh: 'h1' }, { name: 'Cũ', liqh: 'h1' }), true);
  assert.equal(set(nv(['e_edit']), 'settings', 'costs', { items: [] }), true);
  assert.equal(set(nv(ROLE.cashier.concat('a_shop')), 'settings', 'branches', { list: [] }), false);
});

test('phiếu loại lạ chỉ chủ ghi', () => {
  assert.equal(set(nv(RIGHT_KEYS), 'moves', 'm1', { type: 'xyz' }), false);
  assert.equal(set(nv(RIGHT_KEYS), 'moves', 'm1', {}), false);
});

test('tạo khách mới kèm nợ đầu kỳ cũng cần p_pay', () => {
  assert.equal(set(nv(ROLE.sales), 'partners', 'k9', { name: 'Mới', ob: 300000 }), false);
  assert.equal(set(nv(ROLE.sales), 'partners', 'k9', { name: 'Mới', obCny: 10 }), false);
  assert.equal(set(nv(ROLE.cashier), 'partners', 'k9', { name: 'Mới', ob: 300000 }), true);
});

// ---------- lệnh ghi cần PIN (chỉ xét với nhân viên) ----------
const pinSet = (c, data, prev) => needsPin(c, data, prev, false);
const pinDel = (c, prev) => needsPin(c, undefined, prev, true);

test('PIN: xóa mẫu vải', () => {
  assert.equal(pinDel('fabrics', { code: 'A' }), true);
  assert.equal(pinSet('fabrics', { code: 'A', name: 'mới' }, { code: 'A' }), false);
});

test('PIN: phiếu thanh lý, bán thường thì không', () => {
  assert.equal(pinSet('moves', { type: 'out', liq: 1 }), true);
  assert.equal(pinSet('moves', { type: 'out' }), false);
  assert.equal(pinSet('moves', { type: 'out', liq: 1, imgs: ['a'] }, { type: 'out', liq: 1 }), false, 'thêm ảnh cho phiếu thanh lý đã có');
});

test('PIN: tồn đầu kỳ qua sửa số lượng (qa), kiểm kho thường thì không', () => {
  assert.equal(pinSet('moves', { type: 'open', qa: 1 }), true);
  assert.equal(pinSet('moves', { type: 'adj', qa: 1, ob: 1 }), true);
  assert.equal(pinSet('moves', { type: 'adj', qa: 1 }), false);
  assert.equal(pinSet('moves', { type: 'open' }), false, 'nhập tồn kỳ trước theo cây');
});

test('PIN: hủy phiếu (xóa moves), trừ dòng tồn kỳ trước', () => {
  assert.equal(pinDel('moves', { type: 'out' }), true);
  assert.equal(pinDel('moves', { type: 'open', qa: 1 }), false, 'sửa tồn kỳ trước hàng loạt xóa phiếu khi hết dòng');
  assert.equal(pinDel('moves', { type: 'open' }), false);
});

test('PIN: xóa cây vải, trừ cây tồn kỳ trước', () => {
  assert.equal(pinDel('rolls', { fab: 'f' }), true);
  assert.equal(pinDel('rolls', { fab: 'f', open: 1 }), false);
});

test('PIN: khách, nợ đầu kỳ', () => {
  assert.equal(pinDel('partners', { name: 'A' }), true);
  assert.equal(pinSet('partners', { name: 'A', ob: 500 }, { name: 'A' }), false, 'nợ đầu kỳ lần đầu');
  assert.equal(pinSet('partners', { name: 'A', ob: 500 }, { name: 'A', ob: 0 }), false, 'ob 0 coi như chưa có');
  assert.equal(pinSet('partners', { name: 'A', ob: 500 }, { name: 'A', ob: 300 }), true, 'đổi nợ đầu kỳ đã có');
  assert.equal(pinSet('partners', { name: 'B', ob: 300 }, { name: 'A', ob: 300 }), false, 'đổi tên');
});

test('PIN: khoản tiền', () => {
  const p = { partner: 'k', dir: 'in', amount: 100, method: 'cash' };
  assert.equal(pinDel('payments', p), true);
  assert.equal(pinSet('payments', { ...p, amount: 200 }, p), true);
  assert.equal(pinSet('payments', { ...p, method: 'transfer' }, p), true);
  assert.equal(pinSet('payments', { ...p, move: 'm1' }, p), false, 'gán khoản cọc vào phiếu');
  assert.equal(pinSet('payments', p), false, 'khoản mới');
});

test('PIN: chi phí', () => {
  const e = { amount: 100, cat: 'ship' };
  assert.equal(pinDel('expenses', e), true);
  assert.equal(pinSet('expenses', { ...e, amount: 50 }, e), true);
  assert.equal(pinSet('expenses', { ...e, note: 'x' }, e), false);
  assert.equal(pinSet('expenses', e), false);
});

test('PIN: hủy giữ hàng', () => {
  assert.equal(pinSet('holds', { status: 'cancel' }, { status: 'open' }), true);
  assert.equal(pinSet('holds', { status: 'done', move: 'm' }, { status: 'open' }), false, 'khách lấy hàng');
  assert.equal(pinSet('holds', { status: 'cancel', note: 'x' }, { status: 'cancel' }), false);
});

test('PIN: xóa ảnh chứng từ', () => {
  for (const c of ['moves', 'payments', 'expenses']) {
    assert.equal(pinSet(c, { type: 'out', imgs: ['a'] }, { type: 'out', imgs: ['a', 'b'] }), true, c);
    assert.equal(pinSet(c, { type: 'out', imgs: ['a', 'b'] }, { type: 'out', imgs: ['a'] }), false, c);
  }
});

test('PIN: xóa dòng quỹ', () => {
  assert.equal(pinDel('funds', { kind: 'add' }), true);
  assert.equal(pinSet('funds', { kind: 'add' }), false);
});

// ---------- review cuối nhánh: ghi đè bản ghi đã có ----------
test('không ghi đè phiếu đã có thay cho hủy/sửa phiếu (cần d_cancel + quyền loại cũ và mới)', () => {
  const nhap = { type: 'in', partner: 'n', total: 1000, lines: [{ q: 1 }] };
  const ban = { type: 'out', partner: 'k', total: 500, lines: [{ q: 1 }] };
  assert.equal(set(nv(ROLE.sales), 'moves', 'm1', { type: 'out', total: 0, lines: [] }, nhap), false, 'bán hàng biến phiếu nhập thành phiếu rỗng');
  assert.equal(set(nv(ROLE.sales), 'moves', 'm2', { ...ban, total: 100 }, ban), false, 'bán hàng hạ tiền phiếu bán cũ');
  assert.equal(set(nv(ROLE.stock), 'moves', 'm2', { ...ban, type: 'in' }, ban), false, 'thủ kho biến phiếu bán thành phiếu nhập');
  assert.equal(set(nv([...ROLE.sales, 'd_cancel']), 'moves', 'm2', { ...ban, total: 100 }, ban), true, 'có quyền hủy phiếu (kèm PIN)');
  assert.equal(set(nv([...ROLE.sales, 'd_cancel']), 'moves', 'm1', { ...nhap, type: 'out' }, nhap), false, 'thiếu quyền của loại cũ (in)');
  assert.equal(needsPin('moves', { ...ban, total: 100 }, ban, false), true, 'sửa phiếu tại chỗ cần PIN');
});

test('sửa tồn kỳ trước (open → open) không cần d_cancel hay PIN, kể cả phiếu qa', () => {
  const dk = { type: 'open', qa: 1, total: 900, lines: [{ q: 1 }, { q: 2 }] };
  assert.equal(set(nv(ROLE.stock), 'moves', 'o1', { ...dk, total: 300, lines: [{ q: 1 }] }, dk), true);
  assert.equal(needsPin('moves', { ...dk, total: 300, lines: [{ q: 1 }] }, dk, false), false);
  assert.equal(needsPin('moves', undefined, dk, true), false, 'xóa phiếu tồn kỳ trước khi hết dòng');
  assert.equal(set(nv(ROLE.stock), 'moves', 'o1', { ...dk, type: 'adj' }, dk), false, 'đổi loại thì không');
  assert.equal(needsPin('moves', { type: 'open', qa: 1 }, undefined, false), true, 'tạo tồn đầu kỳ mới vẫn cần PIN');
});

test('sửa khách đã có cần p_edit; bán/nhập chỉ được tạo khách mới', () => {
  const k = { name: 'A', kind: 'customer', phone: '1' };
  assert.equal(set(nv(ROLE.sales), 'partners', 'k1', { name: 'B', kind: 'customer' }, k), false);
  assert.equal(set(nv(['n_in']), 'partners', 'k1', {}, k), false);
  assert.equal(set(nv(['p_edit']), 'partners', 'k1', { ...k, name: 'B' }, k), true);
  assert.equal(set(nv(['p_pay']), 'partners', 'k1', { ...k, ob: 5, obAt: 1 }, k), true, 'thu chi nhập nợ đầu kỳ');
  assert.equal(set(nv(['p_pay']), 'partners', 'k1', { ...k, name: 'B' }, k), false, 'thu chi không đổi tên');
  assert.equal(set(nv(['p_pay']), 'partners', 'k1', { ...k, ob: 5, obNote: 'sổ cũ' }, k), true, 'kèm ghi chú nợ đầu kỳ');
  const khongSo = { name: 'A', kind: 'customer' };
  assert.equal(set(nv(['p_pay']), 'partners', 'k1', { ...khongSo, ob: 5, phone: '9' }, khongSo), true, 'điền số điện thoại đang trống');
  assert.equal(set(nv(['p_pay']), 'partners', 'k1', { ...k, ob: 5, phone: '9' }, k), false, 'không đổi số đã có');
  assert.equal(set(nv(ROLE.sales), 'partners', 'k2', { name: 'Mới' }), true);
});

// ---------- CR-002: chuyển hàng duyệt hai bước là sửa phiếu đã có, không phải hủy phiếu ----------
const CK = { type: 'tr', no: 'CK1', br: '', to: 'b1', st: 'wait', ship: 150, cost: 500, lines: [{ fab: 'f', color: 'Đen', qty: 50, price: 0, cost: 500, cuts: [{ roll: 'r1', qty: 50, cost: 10 }] }], at: 1, by: 'A' };
const nhan = (rq, them = {}) => ({ ...CK, st: 'recv', recvAt: 2, recvBy: 'B', recvNote: '', lines: [{ ...CK.lines[0], cuts: [{ ...CK.lines[0].cuts[0], rq, ...them }] }] });
const chot = (cu, got, st = 'done') => ({ ...cu, st, doneAt: 3, doneBy: 'A', cost: got * 10, lines: [{ ...cu.lines[0], qty: got, cost: got * 10, cuts: [{ ...cu.lines[0].cuts[0], sq: 50, qty: got, ...(got ? { nr: 'r9' } : {}) }] }] });
const ghiDe = (w, moi, cu) => set(w, 'moves', 'ck', moi, cu) && !needsPin('moves', moi, cu, false);

test('CR-002: duyệt nhận, hủy đơn, chốt đơn không cần quyền hủy hay PIN', () => {
  for (const r of [ROLE.sales, ['n_in']]) {
    assert.equal(ghiDe(nv(r), nhan(45), CK), true, 'nhận ' + r);
    assert.equal(ghiDe(nv(r), { ...CK, st: 'rej', recvAt: 2, recvBy: 'B', recvNote: 'sai hàng' }, CK), true, 'hủy đơn ' + r);
    assert.equal(ghiDe(nv(r), chot(nhan(45), 45), nhan(45)), true, 'chốt ' + r);
    const tuChoi = { ...CK, st: 'rej', recvAt: 2, recvBy: 'B', recvNote: '' };
    assert.equal(ghiDe(nv(r), chot(tuChoi, 0, 'cx'), tuChoi), true, 'chốt đơn bị hủy ' + r);
  }
  assert.equal(ghiDe(nv(ROLE.viewer), nhan(45), CK), false, 'chỉ xem');
});

test('CR-002: không lợi dụng bước duyệt để sửa phiếu', () => {
  const w = nv(ROLE.sales);
  assert.equal(ghiDe(w, nhan(51), CK), false, 'nhận nhiều hơn gửi');
  assert.equal(ghiDe(w, nhan(-1), CK), false, 'nhận số âm');
  assert.equal(ghiDe(w, nhan(45, { qty: 45 }), CK), false, 'đổi số gửi khi nhận');
  assert.equal(ghiDe(w, { ...nhan(45), ship: 0 }, CK), false, 'đổi chi phí vận chuyển');
  assert.equal(ghiDe(w, { ...nhan(45), to: 'b2' }, CK), false, 'đổi nơi nhận');
  assert.equal(ghiDe(w, { ...nhan(45), lines: [] }, CK), false, 'bỏ dòng');
  assert.equal(ghiDe(w, chot(CK, 50), CK), false, 'chốt khi nơi nhận chưa duyệt');
  assert.equal(ghiDe(w, chot(nhan(45), 50), nhan(45)), false, 'chốt khác số đã nhận');
  assert.equal(ghiDe(w, chot(nhan(45, { bad: 1 }), 45), nhan(45, { bad: 1 })), false, 'cây lỗi không vào kho nơi nhận');
  const xong = chot(nhan(45), 45);
  assert.equal(ghiDe(w, { ...xong, st: 'wait' }, xong), false, 'mở lại đơn đã xong');
});
