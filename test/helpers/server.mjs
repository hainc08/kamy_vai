// Khởi động server thật (server/server.mjs) cho test: cổng trống, dữ liệu file trong thư mục tạm.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SERVER = path.join(ROOT, 'server', 'server.mjs');

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
  });
}

// Môi trường sạch: bỏ mọi biến KAMY_*, OWNER_EMAILS, MYSQL_*, DB_* của máy đang chạy test, rồi đặt rõ
// cấu hình mặc định. Phải đặt rõ vì server còn đọc local/.env (chỉ điền biến chưa có) và server/config.json.
export function baseEnv() {
  const env = { ...process.env };
  for (const k of Object.keys(env)) if (/^(KAMY_|OWNER_EMAILS$|MYSQL_|DB_|PORT$|HOST$)/.test(k)) delete env[k];
  return { ...env, KAMY_AUTH: 'password', KAMY_SIGNUP: 'open', OWNER_EMAILS: '', KAMY_NOINDEX: '', HOST: '127.0.0.1' };
}

/**
 * @param {{ env?: Record<string,string>, seedDir?: string, cwd?: string, script?: string }} [opts]  cwd: thư mục chạy server (mặc định gốc repo); script: file server khác (mặc định server/server.mjs)
 * @returns {Promise<{ url: string, dataDir: string, stop: () => Promise<void> }>}
 */
export async function startServer({ env = {}, seedDir, cwd = ROOT, script = SERVER } = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kamy-test-'));
  if (seedDir) {
    fs.mkdirSync(path.join(dataDir, 'db'), { recursive: true });
    for (const f of fs.readdirSync(seedDir)) if (f.endsWith('.json')) fs.copyFileSync(path.join(seedDir, f), path.join(dataDir, 'db', f));
  }
  const port = await freePort();
  const child = spawn(process.execPath, [script], {
    cwd,
    env: { ...baseEnv(), PORT: String(port), KAMY_DB: 'file', KAMY_DATA_DIR: dataDir, KAMY_THEME: 'old', ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  child.stdout.on('data', d => { log += d; });
  child.stderr.on('data', d => { log += d; });
  const exited = new Promise(r => child.once('exit', r));
  const url = `http://127.0.0.1:${port}`;

  const stop = async () => {
    if (child.exitCode === null) { child.kill('SIGTERM'); await exited; }
    fs.rmSync(dataDir, { recursive: true, force: true });
  };

  const deadline = Date.now() + 10_000;
  for (;;) {
    if (child.exitCode !== null) { await stop(); throw new Error('Server thoát sớm:\n' + log); }
    try { if ((await fetch(url + '/')).status === 200) break; } catch { /* chưa sẵn sàng */ }
    if (Date.now() > deadline) { await stop(); throw new Error('Server không lên sau 10 giây:\n' + log); }
    await new Promise(r => setTimeout(r, 100));
  }
  return { url, dataDir, stop };
}

/**
 * POST JSON khi có body, GET khi không.
 * @returns {Promise<{ status: number, json: any, cookie: string|null }>}
 */
export async function api(url, p, { body, cookie } = {}) {
  const headers = {};
  if (cookie) headers.cookie = cookie;
  if (body !== undefined) headers['content-type'] = 'application/json';
  const r = await fetch(url + p, { method: body !== undefined ? 'POST' : 'GET', headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let json = null;
  try { json = JSON.parse(text); } catch { json = text; }
  const sc = r.headers.get('set-cookie') || '';
  const m = sc.match(/kamy_sid=[^;]*/);
  return { status: r.status, json, cookie: m ? m[0] : null };
}
