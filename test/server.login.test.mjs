// Đăng nhập sai 5 lần trong 15 phút với cùng email → khóa email đó 15 phút (429).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, api } from './helpers/server.mjs';

const login = (s, email, password = '123456') => api(s.url, '/api/login', { body: { email, password } });
async function withServer(fn) { const s = await startServer(); try { return await fn(s); } finally { await s.stop(); } }

test('sai mật khẩu 5 lần thì khóa, đúng mật khẩu cũng bị chặn', () => withServer(async s => {
  assert.equal((await login(s, 'a@x.vn')).status, 200); // lần đầu = đăng ký
  for (let i = 0; i < 5; i++) assert.equal((await login(s, 'a@x.vn', 'sai-mat-khau')).status, 401);
  const r = await fetch(s.url + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'a@x.vn', password: '123456' }) });
  assert.equal(r.status, 429);
  assert.ok(+r.headers.get('retry-after') > 0, 'thiếu Retry-After');
  assert.match((await r.json()).error, /Thử lại sau/);
}));

test('khóa theo email: người khác vẫn đăng nhập được', () => withServer(async s => {
  await login(s, 'a@x.vn'); await login(s, 'b@x.vn');
  for (let i = 0; i < 5; i++) await login(s, 'a@x.vn', 'sai-mat-khau');
  assert.equal((await login(s, 'A@X.VN')).status, 429, 'email viết hoa vẫn là a@x.vn');
  assert.equal((await login(s, 'b@x.vn')).status, 200);
}));

test('đăng nhập đúng xóa đếm lần sai', () => withServer(async s => {
  await login(s, 'a@x.vn');
  for (let i = 0; i < 4; i++) await login(s, 'a@x.vn', 'sai-mat-khau');
  assert.equal((await login(s, 'a@x.vn')).status, 200);
  for (let i = 0; i < 4; i++) await login(s, 'a@x.vn', 'sai-mat-khau');
  assert.equal((await login(s, 'a@x.vn')).status, 200);
}));

const tu = (s, ip, email, password) => fetch(s.url + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip }, body: JSON.stringify({ email, password }) }).then(r => r.status);

test('người khác đoán mật khẩu từ máy khác không khóa được chủ', () => withServer(async s => {
  assert.equal(await tu(s, '10.1.1.1', 'a@x.vn', '123456'), 200);
  for (let i = 0; i < 6; i++) await tu(s, '10.2.2.2', 'a@x.vn', 'sai-mat-khau');
  assert.equal(await tu(s, '10.2.2.2', 'a@x.vn', '123456'), 429, 'máy đoán sai bị khóa');
  assert.equal(await tu(s, '10.1.1.1', 'a@x.vn', '123456'), 200);
}));

test('đoán mật khẩu từ rất nhiều địa chỉ: email bị khóa với địa chỉ lạ, địa chỉ từng vào đúng vẫn vào được', () => withServer(async s => {
  assert.equal(await tu(s, '10.1.1.1', 'a@x.vn', '123456'), 200);
  for (let i = 0; i < 50; i++) await tu(s, '10.3.0.' + i, 'a@x.vn', 'sai-mat-khau');
  assert.equal(await tu(s, '10.4.4.4', 'a@x.vn', '123456'), 429);
  assert.equal(await tu(s, '10.1.1.1', 'a@x.vn', '123456'), 200);
}));

test('địa chỉ do người gọi tự khai thêm vào X-Forwarded-For không giúp né khóa', () => withServer(async s => {
  await tu(s, '10.1.1.1', 'a@x.vn', '123456');
  for (let i = 0; i < 5; i++) await tu(s, `9.9.9.${i}, 10.2.2.2`, 'a@x.vn', 'sai-mat-khau');
  assert.equal(await tu(s, '9.9.9.99, 10.2.2.2', 'a@x.vn', '123456'), 429);
}));
