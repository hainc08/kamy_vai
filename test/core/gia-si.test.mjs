// CR-033: giá gợi ý theo nhóm khách.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../helpers/core.mjs';

test('giá theo nhóm: sỉ lấy giá sỉ, lẻ lấy giá lẻ, chưa chọn nhóm hay khách lẻ không tên thì không gợi ý', () => {
  const { set, k } = loadCore();
  set({ fabrics: { a: { code: 'A', price: 60000, priceSi: 52000 }, b: { code: 'B', price: 60000 } }, partners: { si: { kind: 'customer', name: 'S', tier: 'si' }, le: { kind: 'customer', name: 'L', tier: 'le' }, ko: { kind: 'customer', name: 'K' } } });
  const g = (fab, pid) => [k.tierPrice(fab, pid), k.listPrice(fab, pid)];
  assert.deepEqual(g('a', 'si'), [52000, 52000]);
  assert.deepEqual(g('b', 'si'), [0, 0], 'chưa có giá sỉ: để trống, không lấy giá lẻ');
  assert.deepEqual(g('a', 'le'), [60000, 60000]);
  assert.deepEqual(g('a', 'ko'), [0, 60000]);
  assert.deepEqual(g('a', ''), [0, 60000]);
  assert.deepEqual(g('x', 'si'), [0, 0]);
});
