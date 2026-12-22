// CR-023: vốn thực tế cộng tiền shop trả trước NCC, đơn vị chi phí; rà soát dữ liệu (audit).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../helpers/core.mjs';

const D = (d, h = 9) => new Date(2026, 11, d, h).getTime();

test('vốn thực tế: trả trước NCC rồi hàng về, vốn không đổi ở cả hai bước', () => {
  const { set, k } = loadCore();
  const P = { ncc: { kind: 'supplier', name: 'NCC A' }, xe: { kind: 'service', role: 'ship', name: 'Xe B' } };
  const F = { fabrics: { f1: { code: 'K01', unit: 'm' } } };
  const tien = { q: { acc: 'cash', kind: 'in', amount: 20000000, at: D(1) } };
  set({ ...F, partners: P, funds: tien }); const dau = k.realCap();
  set({ ...F, partners: P, funds: tien, payments: { t: { partner: 'ncc', dir: 'out', amount: 10000000, method: 'cash', at: D(2) }, x: { partner: 'xe', dir: 'out', amount: 500000, method: 'cash', at: D(2) } } });
  const tra = k.realCap();
  assert.deepEqual([tra.cash, tra.ap, tra.sd, tra.net], [9500000, 10500000, 0, dau.net]);
  set({ ...F, partners: P, funds: tien,
    payments: { t: { partner: 'ncc', dir: 'out', amount: 10000000, method: 'cash', at: D(2) } },
    moves: { n: { type: 'in', no: 'N1', partner: 'ncc', total: 10000000, at: D(3), lines: [{ fab: 'f1', color: '', qty: 100, price: 100000, cost: 100000, rolls: ['r1'] }] } },
    rolls: { r1: { fab: 'f1', color: '', len: 100, left: 100, cost: 100000, src: 'n', at: D(3) } } });
  const ve = k.realCap();
  assert.deepEqual([ve.sv, ve.ap, ve.sd, ve.net], [10000000, 0, 0, dau.net]);
});
