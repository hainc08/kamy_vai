// Khổ × gam/m², cước 1 mét, giá vốn chuẩn, số kg chuẩn của lô nhập (CR-046; docs/02 mục 3)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../helpers/core.mjs';

const { k } = loadCore();
const plain = (x) => JSON.parse(JSON.stringify(x));

test('đọc khổ vải ra mét, không đoán khi ghi mơ hồ', () => {
  for (const [v, m] of [['1m6', 1.6], ['1m55', 1.55], ['1m05', 1.05], ['1,6', 1.6], ['1.6 m', 1.6], ['160', 1.6], ['155cm', 1.55], ['Khổ 1m6', 1.6], ['60"', 1.524], ['60”', 1.524], ['60″', 1.524], ['2', 2],
    ['58', 0], ['1m5/1m6', 0], ['150-160', 0], ['rộng', 0], ['', 0], [undefined, 0]]) assert.equal(k.widM(v), m, String(v));
});

test('kg/m = khổ × gam/m² / 1000', () => {
  assert.equal(k.kgM('1m6', '200'), 0.32);
  assert.equal(k.kgM('1m55', '185'), 0.28675);
  assert.equal(k.kgM('1m6', ''), 0);
  assert.equal(k.kgM('', 200), 0);
});

test('giá vốn chuẩn 1 đơn vị kho theo từng cách nhập', () => {
  const c = (o) => { const x = k.stdCalc({ kgm: 0.32, kgp: 35000, su: 'm', u: 'm', cur: 'vnd', price: '50000', k: '', ...o }); return x && plain(x); };
  assert.deepEqual(c({ u: 'yd', cur: 'cny', cny: '12,5', rate: '3.650', k: '0,9144' }), { goods: 49896, ship: 11200, cost: 61096 });
  assert.deepEqual(c({}), { goods: 50000, ship: 11200, cost: 61200 });
  assert.deepEqual(c({ u: 'kg', price: '100k' }), { goods: 32000, ship: 11200, cost: 43200 });
  assert.deepEqual(c({ u: 'kg', su: 'kg', price: '100k', kgm: 0 }), { goods: 100000, ship: 35000, cost: 135000 });
  assert.deepEqual(c({ u: 'm', su: 'yd' }), { goods: 45720, ship: 10241, cost: 55961 });
  assert.equal(c({ u: 'kg', kgm: 0 }), null); // thiếu khổ, gam/m² thì không đổi kg ra mét được
  assert.equal(c({ price: '' }), null);
});

test('giá vốn chuẩn khớp giá vốn phiếu nhập khi số kg thật đúng chuẩn, kể cả hệ số chính phẩm khác', () => {
  const q = 1000, K = 0.9, kg = k.stdKg('yd', q, 0.32).kg;
  assert.equal(kg, 292.61);
  const slip = (q * 45625 + kg * 35000) / (q * K);
  assert.ok(Math.abs(k.stdCalc({ kgm: 0.32, kgp: 35000, su: 'm', u: 'yd', cur: 'vnd', price: '45625', k: K }).cost - slip) < 1);
});

test('số kg chuẩn và lệch', () => {
  assert.deepEqual(plain(k.stdKg('m', 500, 0.32)), { m: 500, kgm: 0.32, kg: 160 });
  assert.equal(k.stdKg('kg', 500, 0.32), null);
  assert.equal(k.stdKg('m', 0, 0.32), null);
  assert.equal(k.stdKg('m', 500, 0), null);
  assert.deepEqual(plain(k.wtGap(172, 160)), { d: 12, pct: 7.5 });
  assert.deepEqual(plain(k.wtGap(150, 160)), { d: -10, pct: 6.3 });
});
