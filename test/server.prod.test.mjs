// Bản thật: từ chối cấu hình hở, chủ phải có mật khẩu đầu tiên, phiên hết hạn (kế hoạch 4).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { prodProblems } from '../server/cau-hinh.mjs';
import { startServer, api } from './helpers/server.mjs';

const OK = { auth: 'password', signup: 'invite', owners: ['chu@x.vn'], ownerPassword: 'mat-khau-dau-dai', db: 'mysql', dataDir: path.join(os.tmpdir(), 'kamy-that'), codeDir: path.resolve('.') };
const login = (s, email, password) => api(s.url, '/api/login', { body: { email, password } });

test('cấu hình bản thật: từng chỗ hở bị nêu tên', () => {
  assert.deepEqual(prodProblems(OK), []);
  for (const [sai, ten] of [[{ auth: 'none' }, /KAMY_AUTH/], [{ signup: 'open' }, /KAMY_SIGNUP/], [{ owners: [] }, /OWNER_EMAILS/], [{ ownerPassword: 'ngan' }, /KAMY_OWNER_PASSWORD/], [{ ownerPassword: '' }, /KAMY_OWNER_PASSWORD/], [{ db: 'file' }, /KAMY_DB/], [{ dataDir: '' }, /KAMY_DATA_DIR/], [{ dataDir: path.resolve('local/data') }, /KAMY_DATA_DIR/]]) {
    const p = prodProblems({ ...OK, ...sai });
    assert.equal(p.length, 1, JSON.stringify(sai)); assert.match(p[0], ten);
  }
});

test('KAMY_ENV=prod với cấu hình hở thì server không chạy', async () => {
  await assert.rejects(startServer({ env: { KAMY_ENV: 'prod', KAMY_AUTH: 'none' } }), /KAMY_AUTH[\s\S]*KAMY_SIGNUP/);
});

test('KAMY_ENV viết sai (production…) thì server không chạy, không lặng lẽ bỏ chốt chặn', async () => {
  for (const v of ['production', 'PROD', 'live']) await assert.rejects(startServer({ env: { KAMY_ENV: v } }).then(s => s.stop()), /KAMY_ENV/, v);
});

test('email chủ chưa có tài khoản: chỉ mật khẩu đầu tiên đã đặt mới tạo được, sai nhiều lần thì khóa', async () => {
  const s = await startServer({ env: { KAMY_SIGNUP: 'invite', OWNER_EMAILS: 'chu@x.vn', KAMY_OWNER_PASSWORD: 'mat-khau-dau-dai' } });
  try {
    assert.equal((await login(s, 'chu@x.vn', 'ke-la-dat-bua')).status, 401);
    const r = await login(s, 'chu@x.vn', 'mat-khau-dau-dai');
    assert.equal(r.status, 200);
    assert.equal((await api(s.url, '/api/me', { cookie: r.cookie })).json.owner, true);
    assert.equal((await login(s, 'chu@x.vn', 'ke-la-dat-bua')).status, 401);
  } finally { await s.stop(); }
  const t = await startServer({ env: { KAMY_SIGNUP: 'invite', OWNER_EMAILS: 'chu@x.vn', KAMY_OWNER_PASSWORD: 'mat-khau-dau-dai' } });
  try {
    for (let i = 0; i < 5; i++) await login(t, 'chu@x.vn', 'doan-mo-' + i);
    assert.equal((await login(t, 'chu@x.vn', 'mat-khau-dau-dai')).status, 429);
  } finally { await t.stop(); }
});

test('phiên quá 180 ngày hết hiệu lực', async () => {
  const seed = (at) => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'kamy-phien-'));
    fs.writeFileSync(path.join(d, 'users.json'), JSON.stringify({ 'a@x.vn': { uid: 'u1', name: 'A', salt: 's', hash: 'h' } }));
    fs.writeFileSync(path.join(d, 'sessions.json'), JSON.stringify({ tok: { email: 'a@x.vn', at } }));
    return d;
  };
  for (const [ngay, status] of [[179, 200], [181, 401]]) {
    const d = seed(Date.now() - ngay * 864e5);
    const s = await startServer({ env: { KAMY_DATA_DIR: d } });
    try { assert.equal((await api(s.url, '/api/me', { cookie: 'kamy_sid=tok' })).status, status, ngay + ' ngày'); } finally { await s.stop(); fs.rmSync(d, { recursive: true, force: true }); }
  }
});

test('mọi phản hồi có header bảo mật', async () => {
  const s = await startServer({ env: { KAMY_AUTH: 'none' } });
  try {
    for (const p of ['/', '/app.js', '/api/me']) {
      const h = (await fetch(s.url + p)).headers;
      assert.deepEqual([h.get('x-content-type-options'), h.get('x-frame-options'), h.get('referrer-policy')], ['nosniff', 'SAMEORIGIN', 'same-origin'], p);
    }
  } finally { await s.stop(); }
});
