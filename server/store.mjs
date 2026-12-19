/*
 * Lớp lưu trữ cho server.mjs. Hai loại:
 *  - "mysql": MySQL 8 (docker-compose.yml) hoặc MariaDB (Hostinger), bảng docs/users/sessions/meta (db/001-bang-goc.sql).
 *    SQL chỉ dùng cú pháp chung của hai bên: không CAST(? AS JSON), không "VALUES (...) AS n" (MariaDB không có).
 *  - "file":  file JSON trong data/ (dự phòng, không cần MySQL)
 * Cả hai có chung giao diện: init() nạp toàn bộ lên bộ nhớ; apply(ops, by) ghi một gói bản ghi (MySQL: một giao dịch),
 * không đụng bộ nhớ của server; các hàm saveX / delX ghi tài khoản, phiên.
 */
import fs from "node:fs";
import path from "node:path";

const readJson = (f, def) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return def; } };
const writeJson = (f, v) => { const t = f + ".tmp"; fs.writeFileSync(t, JSON.stringify(v)); fs.renameSync(t, f); };

export function fileStore(DATA) {
  const DB_DIR = path.join(DATA, "db");
  fs.mkdirSync(DB_DIR, { recursive: true });
  const F = { users: path.join(DATA, "users.json"), sessions: path.join(DATA, "sessions.json"), owner: path.join(DATA, "owner.json") };
  let st;
  return {
    kind: "file",
    async init() {
      const docs = {};
      for (const f of fs.readdirSync(DB_DIR)) if (f.endsWith(".json")) docs[f.slice(0, -5)] = readJson(path.join(DB_DIR, f), {});
      st = { docs, users: readJson(F.users, {}), sessions: readJson(F.sessions, {}), owners: readJson(F.owner, []) };
      return st;
    },
    async apply(ops) {
      const next = {};
      for (const o of ops) {
        const t = (next[o.c] ||= { ...st.docs[o.c] });
        if (o.type === "set") t[o.id] = o.data; else delete t[o.id];
      }
      for (const [c, t] of Object.entries(next)) writeJson(path.join(DB_DIR, c + ".json"), t);
    },
    async saveUser() { writeJson(F.users, st.users); },
    async saveSession() { writeJson(F.sessions, st.sessions); },
    async delSession() { writeJson(F.sessions, st.sessions); },
    async setOwners(list) { writeJson(F.owner, list); },
    async replaceAll({ docs, users = {}, owners = [] }) {
      for (const c of new Set([...Object.keys(st.docs), ...Object.keys(docs)])) writeJson(path.join(DB_DIR, c + ".json"), docs[c] || {});
      writeJson(F.users, { ...st.users, ...users });
      writeJson(F.owner, owners);
    },
    async purge() {}, // kho file không có lịch sử
    async close() {},
  };
}

const DB_SQL = new URL("./db/", import.meta.url);
const NO_HISTORY = new Set(["logs", "members"]); // nhật ký không bị sửa; members ghi lại mỗi lần mở app
const SAVE_USER = "INSERT INTO users (email, uid, name, salt, hash) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE uid = VALUES(uid), name = VALUES(name), salt = VALUES(salt), hash = VALUES(hash)";
const userArgs = (email, u) => [email, u.uid, u.name || "", u.salt, u.hash];
const SAVE_OWNERS = "INSERT INTO meta (k, v) VALUES ('owners', ?) ON DUPLICATE KEY UPDATE v = VALUES(v)";

/** Các câu lệnh trong một file SQL của server/db (bỏ dòng ghi chú; không có dấu ; trong chuỗi). */
const statements = (name) => fs.readFileSync(new URL(name, DB_SQL), "utf8")
  .split("\n").filter((l) => !l.trim().startsWith("--")).join("\n").split(";").map((x) => x.trim()).filter(Boolean);

/** Chạy các file NNN-*.sql chưa có trong schema_migrations, lần lượt; khóa để hai tiến trình không chạy cùng lúc. */
async function migrate(pool) {
  const cn = await pool.getConnection();
  try {
    const [[lock]] = await cn.query("SELECT GET_LOCK('kamy_migrate', 30) AS ok");
    if (+lock.ok !== 1) throw new Error("Một tiến trình khác đang nâng cấp DB");
    await cn.query("CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(120) NOT NULL PRIMARY KEY, applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    const done = new Set((await cn.query("SELECT name FROM schema_migrations"))[0].map((r) => r.name));
    for (const f of fs.readdirSync(DB_SQL).filter((f) => /^\d{3}-.*\.sql$/.test(f)).sort()) {
      if (done.has(f)) continue;
      for (const s of statements(f)) await cn.query(s);
      await cn.query("INSERT INTO schema_migrations (name) VALUES (?)", [f]);
    }
  } finally {
    await cn.query("DO RELEASE_LOCK('kamy_migrate')").catch(() => {});
    cn.release();
  }
}

/** VIEW chỉ phục vụ báo cáo: không tạo được thì cảnh báo, app vẫn chạy. */
async function createViews(pool) {
  for (const s of statements("bao-cao.sql")) {
    try { await pool.query(s); }
    catch (e) { console.error("Không tạo được VIEW báo cáo:", e.message); }
  }
}

export async function mysqlStore(env) {
  const mysql = (await import("mysql2/promise")).default;
  const host = env.MYSQL_HOST || env.DB_HOST || "127.0.0.1";
  const pool = mysql.createPool({
    // MYSQL_* (docker trên máy) hoặc DB_* (Hostinger hosting_databases_setup-website tự ghi)
    host,
    // MySQL 8 hỏi khóa công khai khi đăng nhập không TLS: chỉ cho phép khi DB ở cùng máy (không qua mạng).
    allowPublicKeyRetrieval: ["127.0.0.1", "localhost", "::1"].includes(host),
    port: +(env.MYSQL_PORT || env.DB_PORT || 3306),
    user: env.MYSQL_USER || env.DB_USER,
    password: env.MYSQL_PASSWORD || env.DB_PASSWORD,
    database: env.MYSQL_DATABASE || env.DB_NAME,
    charset: "utf8mb4",
    connectionLimit: 5,
    waitForConnections: true,
  });
  // Ghi tuần tự: hai lần ghi cùng một bản ghi luôn xuống DB đúng thứ tự.
  let chain = Promise.resolve();
  const inTurn = (fn) => {
    const p = chain.then(fn);
    chain = p.catch(() => {});
    return p;
  };
  const q = (sql, args) => inTurn(() => pool.execute(sql, args));
  const tx = (fn) => inTurn(async () => {
    const cn = await pool.getConnection();
    try { await cn.beginTransaction(); await fn(cn); await cn.commit(); }
    catch (e) { await cn.rollback().catch(() => {}); throw e; }
    finally { cn.release(); }
  });
  // Đổi một bản ghi: cất bản cũ vào doc_history rồi ghi.
  const change = async (cn, { type, c, id, data }, by) => {
    if (!NO_HISTORY.has(c)) await cn.execute("INSERT INTO doc_history (coll, id, op, data, by_uid, by_name) SELECT coll, id, ?, data, ?, ? FROM docs WHERE coll = ? AND id = ?",
      [type, by?.uid || "", String(by?.name || "").slice(0, 80), c, id]);
    if (type === "set") await cn.execute("INSERT INTO docs (coll, id, data) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)", [c, id, JSON.stringify(data)]);
    else await cn.execute("DELETE FROM docs WHERE coll = ? AND id = ?", [c, id]);
  };
  const parse = (v) => (typeof v === "string" ? JSON.parse(v) : v);
  return {
    kind: "mysql",
    async init() {
      await migrate(pool);
      await createViews(pool);
      const [d] = await pool.query("SELECT coll, id, data FROM docs");
      const docs = {};
      for (const r of d) (docs[r.coll] ||= {})[r.id] = parse(r.data);
      const [u] = await pool.query("SELECT email, uid, name, salt, hash FROM users");
      const users = {};
      for (const r of u) users[r.email] = { uid: r.uid, name: r.name, salt: r.salt, hash: r.hash };
      const [s] = await pool.query("SELECT token, email, UNIX_TIMESTAMP(created_at)*1000 AS at FROM sessions");
      const sessions = {};
      for (const r of s) sessions[r.token] = { email: r.email, at: +r.at };
      const [m] = await pool.query("SELECT v FROM meta WHERE k='owners'");
      return { docs, users, sessions, owners: m.length ? parse(m[0].v) : [] };
    },
    apply: (ops, by) => tx(async (cn) => { for (const o of ops) await change(cn, o, by); }),
    saveUser: (email, u) => q(SAVE_USER, userArgs(email, u)),
    saveSession: (token, s) => q("INSERT INTO sessions (token, email) VALUES (?, ?)", [token, s.email]),
    delSession: (token) => q("DELETE FROM sessions WHERE token = ?", [token]),
    setOwners: (list) => q(SAVE_OWNERS, [JSON.stringify(list)]),
    /** Thay toàn bộ dữ liệu bằng bản sao lưu, trọn gói. Tài khoản: thêm hoặc cập nhật, không xóa. */
    replaceAll: ({ docs, users = {}, owners = [] }) => tx(async (cn) => {
      await cn.query("DELETE FROM docs");
      for (const [c, t] of Object.entries(docs)) for (const [id, data] of Object.entries(t))
        await cn.execute("INSERT INTO docs (coll, id, data) VALUES (?, ?, ?)", [c, id, JSON.stringify(data)]);
      for (const [email, u] of Object.entries(users)) await cn.execute(SAVE_USER, userArgs(email, u));
      await cn.execute(SAVE_OWNERS, [JSON.stringify(owners)]);
    }),
    /** Dọn lịch sử và phiên đăng nhập quá `days` ngày. */
    async purge(days) {
      await q("DELETE FROM doc_history WHERE at < NOW() - INTERVAL ? DAY", [String(days)]);
      await q("DELETE FROM sessions WHERE created_at < NOW() - INTERVAL ? DAY", [String(days)]);
    },
    close: () => pool.end(),
  };
}
