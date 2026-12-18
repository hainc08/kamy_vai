// Quyền ghi của nhân viên kiểm ở server (local/quyen.mjs). Vai trò như ROLES trong web/js/00-nen.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rightsOf, canWriteDoc, RIGHT_KEYS } from '../../local/quyen.mjs';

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
  assert.equal(set(nv(ROLE.sales), 'partners', 'k3', { name: 'B', ob: 0 }, { name: 'C' }), true, 'thiếu ob coi là 0');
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
