/*
 * Kamy vải – server chạy trên máy (thay cho claude.ai), không cần cài thêm gói npm.
 * - Phục vụ ../web/: trang khung web/index.html (tự chèn <script src="/kamy-shim.js"> trước /app.js), /app.css,
 *   /app.js (web/js/*.js ghép thành một khối) và file tĩnh khác trong web/.
 * - Dữ liệu: MySQL (store.mjs) hoặc file JSON; ảnh, sao lưu hằng ngày: KAMY_DATA_DIR (trên máy: local/data).
 * - Đồng bộ thời gian thực qua Server-Sent Events (/api/events).
 * - Phân quyền, PIN: quyen.mjs.
 * Chạy:  npm start   (cổng trong config.json, đổi bằng biến PORT). Cấu hình: cau-hinh.mjs.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { loadConfig, dataDirOf, openStore, prodProblems, ENVS } from "./cau-hinh.mjs";
import { startDaily } from "./sao-luu.mjs";
import { makeLimiter } from "./gioi-han.mjs";
import { rightsOf, canWriteDoc, needsPin } from "./quyen.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP_HTML = path.join(HERE, "..", "web", "index.html");
// Mã nguồn giao diện (CSS, JS, ảnh). Tính theo vị trí file server, không theo thư mục đang chạy.
const WEB_DIR = path.join(HERE, "..", "web");
// Chỉ phục vụ tên file phẳng trong web/ (không thư mục con, không "..").
const STATIC_NAME = /^[a-z0-9][a-z0-9_.-]*\.(css|js|png|svg|ico|webmanifest)$/i;
const STATIC_TYPE = { css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", png: "image/png", svg: "image/svg+xml", ico: "image/x-icon", webmanifest: "application/manifest+json" };
const SHIM = path.join(HERE, "kamy-shim.js");

const CFG = loadConfig();
const NO_AUTH = CFG.auth === "none";
const DEMO_EMAIL = "demo@kamy.local";
if (!ENVS.includes(CFG.env)) { console.error(`KAMY_ENV=${CFG.env} không hợp lệ (bản thật: prod), server không chạy.`); process.exit(1); }
if (CFG.prod) {
  const bad = prodProblems(CFG);
  if (bad.length) { console.error("KAMY_ENV=prod: cấu hình chưa an toàn, server không chạy.\n- " + bad.join("\n- ")); process.exit(1); }
}
const DATA = dataDirOf(CFG);
const ASSET_DIR = path.join(DATA, "assets");
fs.mkdirSync(ASSET_DIR, { recursive: true });

/* ---------- nơi lưu: MySQL (mặc định) hoặc file JSON ---------- */
const store = await openStore(CFG);
let state;
for (let i = 1; ; i++) {
  try { state = await store.init(); break; }
  catch (e) {
    if (i >= 30) { console.error("Không kết nối được nơi lưu dữ liệu:", e.message); process.exit(1); }
    console.log(`Đang chờ MySQL... (${e.code || e.message})`);
    await new Promise((r) => setTimeout(r, 2000));
  }
}
// Chủ cửa hàng: OWNER_EMAILS hoặc config.json, nếu trống thì người đăng ký đầu tiên.
const ownerEmails = () => {
  const list = NO_AUTH ? [...CFG.owners, DEMO_EMAIL] : CFG.owners;
  return list.length ? list : state.owners;
};

/* ---------- tài khoản & phiên ---------- */
const users = state.users; // email -> { uid, name, salt, hash }
if (NO_AUTH) users[DEMO_EMAIL] ||= { uid: "demo-owner", name: "Demo", salt: "", hash: "" }; // chỉ trong bộ nhớ
const SESSION_DAYS = 180;
const sessions = state.sessions; // token -> { email, at }
const loginLimit = makeLimiter(); // 5 lần sai / 15 phút với cùng email từ cùng địa chỉ → khóa cặp đó 15 phút
const emailLimit = makeLimiter({ max: 50 }); // 50 lần sai từ mọi địa chỉ → khóa email với địa chỉ chưa từng vào đúng
const knownFrom = new Set(); // "email|địa chỉ" đã đăng nhập đúng: người lạ đoán mò không khóa được chủ
// Sau proxy của hosting, địa chỉ thật là mục CUỐI của X-Forwarded-For (các mục trước do người gọi tự khai được).
function ipOf(req) {
  const peer = (req.socket.remoteAddress || "").replace(/^::ffff:/, "");
  const local = !peer || peer === "::1" || /^(127|10)\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./.test(peer);
  return (local && String(req.headers["x-forwarded-for"] || "").split(",").pop().trim()) || peer;
}
const lockedMsg = (ms) => `Đăng nhập sai quá nhiều lần. Thử lại sau ${Math.ceil(ms / 60e3)} phút.`;
const hashPw = (pw, salt) => crypto.scryptSync(String(pw), salt, 32).toString("hex");
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();
const sameText = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const newId = (n = 20) => {
  const a = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const b = crypto.randomBytes(n);
  let s = ""; for (let i = 0; i < n; i++) s += a[b[i] % a.length];
  return s;
};
const cookieOf = (req, k) => {
  const m = (req.headers.cookie || "").split(/;\s*/).find((c) => c.startsWith(k + "="));
  return m ? decodeURIComponent(m.slice(k.length + 1)) : "";
};
function who(req) {
  if (NO_AUTH) return { uid: "demo-owner", email: DEMO_EMAIL, name: "Demo", owner: true };
  const s = sessions[cookieOf(req, "kamy_sid")];
  if (!s || !users[s.email] || Date.now() - s.at > SESSION_DAYS * 864e5) return null;
  const u = users[s.email];
  return { uid: u.uid, email: s.email, name: u.name || "", owner: ownerEmails().includes(s.email) };
}

/* ---------- dữ liệu ---------- */
const SAFE = /^[A-Za-z0-9_\-@.+]{1,200}$/;
const okName = (s) => typeof s === "string" && SAFE.test(s) && s !== "." && s !== ".." && s !== "prototype" && !(s in Object.prototype);
const db = state.docs; // bảng -> { id: data }
// Hằng ngày: sao lưu ra file, dọn lịch sử và phiên quá hạn.
startDaily(path.join(DATA, "backup"), state, () => store.purge(SESSION_DAYS));
if (CFG.prod && !db.settings?.shop?.liqh) console.warn("Cửa hàng đang dùng mật mã (PIN) mặc định: chủ vào Cài đặt đổi ngay.");
const stop = async () => { try { await store.close(); } finally { process.exit(0); } };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

// Luật quyền giống mau-code/firestore.rules
const isMember = (u) => !!u && (u.owner || !!db.staff?.[u.uid] || !!db.invites?.[u.email]);
function canRead(u, c, id) {
  if (!u) return false;
  if (isMember(u)) return true;
  // Người chưa được mời: chỉ thấy lời mời / quyền của chính mình (để app biết trạng thái).
  return (c === "invites" && id === u.email) || (c === "staff" && id === u.uid);
}
// Quyền ghi: chủ mọi thứ; nhân viên theo quyền chi tiết (server/quyen.mjs), đọc lại staff/invites mỗi lần ghi (applyOps).

/* ---------- ghi: từng gói một, kiểm phiên bản, trọn gói ---------- */
// Mỗi lần ghi một bản ghi tăng phiên bản (tăng dần qua các lần khởi động). Trình duyệt gửi kèm phiên bản nó đang thấy (base);
// khác với server nghĩa là máy khác vừa đổi → 409, không ghi gì. Bản ghi chưa đổi từ lúc khởi động dùng mốc START.
const START = Date.now() * 1000;
let seq = START;
const versions = new Map(); // "bảng/id" -> phiên bản; giữ cả bản ghi đã xóa
const verOf = (key) => versions.get(key) ?? START;
const versionsFor = (u) => ({ start: START, docs: Object.fromEntries([...versions].filter(([k]) => { const i = k.indexOf("/"); return canRead(u, k.slice(0, i), k.slice(i + 1)); })) });
const isObj = (d) => !!d && typeof d === "object" && !Array.isArray(d);
let turn = Promise.resolve();
/** Ghi một gói lệnh { type: "set"|"del", c, id, data?, base? }: tất cả hoặc không lệnh nào. Trả { status, ...nội dung trả lời }. */
function writeOps(u, ops, origin) {
  const p = turn.then(() => applyOps(u, ops, origin));
  turn = p.catch(() => {});
  return p;
}
async function applyOps(u, ops, origin) {
  const w = rightsOf(db, u), pin = u.owner || pinUntil.get(u.uid) > Date.now();
  const now = new Map(), list = []; // now: bản ghi sau các lệnh đứng trước trong gói
  for (const o of ops) {
    const { c, id } = o, key = c + "/" + id, del = o.type === "del";
    if (o.base !== undefined && !now.has(key) && o.base !== verOf(key)) return { status: 409, error: "conflict" };
    const prev = now.has(key) ? now.get(key) : db[c]?.[id];
    let data = del ? undefined : o.data;
    if (!canWriteDoc(w, c, id, data, prev, del, db.rolls)) return { status: 403, error: "permission-denied" };
    if (!pin && needsPin(c, data, prev, del, db.rolls)) return { status: 403, error: "pin-required" };
    // Trình duyệt không có mã băm PIN nên lưu thông tin cửa hàng thiếu trường này: giữ mã cũ.
    if (!del && c === "settings" && id === "shop" && data.liqh === undefined && prev?.liqh) data = { ...data, liqh: prev.liqh };
    now.set(key, data);
    list.push({ type: o.type, c, id, data });
  }
  // Ghi xuống nơi lưu trước, thành công mới cập nhật bộ nhớ và báo cho các máy.
  try { await store.apply(list, u); }
  catch (e) { console.error("Lỗi ghi DB:", e.message); return { status: 503, error: "unavailable" }; }
  for (const o of list) {
    if (o.type === "set") (db[o.c] ||= {})[o.id] = o.data; else if (db[o.c]) delete db[o.c][o.id];
    versions.set(o.c + "/" + o.id, (o.v = ++seq));
  }
  broadcast(list, origin);
  return { status: 200, ok: true, v: list.map((o) => o.v) };
}

/* ---------- PIN (mật mã chung) kiểm ở server ---------- */
// Mã băm như pinHash trong web/js/00-nen.js; LIQH0 là mã mặc định khi shop chưa đặt.
const LIQH0 = "96a03d1c2b876afcc4f1b989a66dfded975555383dd55c2c52be2ee8863fa4fb";
const PIN_TTL = 2 * 60e3; // PIN đúng có hiệu lực 2 phút cho các lệnh cần PIN
const pinLimit = makeLimiter(); // 5 lần sai / 15 phút → khóa 15 phút, theo người dùng
const pinUntil = new Map(); // uid -> hết hạn
function pinMatches(v) {
  const a = Buffer.from(crypto.createHash("sha256").update("kv:" + String(v ?? "").trim()).digest("hex"));
  const b = Buffer.from(String(db.settings?.shop?.liqh || LIQH0));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
// Mã băm PIN không bao giờ gửi xuống trình duyệt.
const hidePin = (c, id, d) => (c === "settings" && id === "shop" && d && "liqh" in d ? (({ liqh, ...rest }) => rest)(d) : d);
function snapshotFor(u) {
  const out = {};
  for (const [c, docs] of Object.entries(db)) {
    const o = {};
    for (const [id, d] of Object.entries(docs)) if (canRead(u, c, id)) o[id] = hidePin(c, id, d);
    out[c] = o;
  }
  out.$v = versionsFor(u); // "$" không hợp lệ trong tên bảng nên không trùng bảng nào
  return out;
}

/* ---------- realtime (SSE) ---------- */
const clients = new Set(); // { res, email }
const sse = (res, ev, data) => res.write(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`);
function broadcast(list, origin) {
  const permsChanged = list.some((o) => o.c === "staff" || o.c === "invites");
  for (const cl of clients) {
    const u = userByEmail(cl.email);
    if (!u) continue;
    if (permsChanged) sse(cl.res, "snapshot", snapshotFor(u)); // quyền có thể đổi: gửi lại toàn bộ
    else {
      const ops = list.filter((o) => canRead(u, o.c, o.id)).map((o) => ({ ...o, data: hidePin(o.c, o.id, o.data), origin }));
      if (ops.length) sse(cl.res, ops.length === 1 ? "op" : "ops", ops.length === 1 ? ops[0] : ops); // cả gói một sự kiện: không máy nào thấy nửa phiếu
    }
  }
}
function userByEmail(email) {
  const x = users[email];
  return x ? { uid: x.uid, email, name: x.name || "", owner: ownerEmails().includes(email) } : null;
}
setInterval(() => { for (const cl of clients) cl.res.write(": ping\n\n"); }, 25000);

/* ---------- http ---------- */
const send = (res, status, obj, headers = {}) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers });
  res.end(JSON.stringify(obj));
};
async function body(req, limit = 30e6) {
  const chunks = []; let n = 0;
  for await (const ch of req) { n += ch.length; if (n > limit) throw new Error("too_large"); chunks.push(ch); }
  return Buffer.concat(chunks);
}
const jsonBody = async (req) => JSON.parse((await body(req)).toString("utf8") || "{}");

const MIME = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", heic: "image/heic", pdf: "application/pdf" };
const extOf = (type) => Object.entries(MIME).find(([, m]) => m === type)?.[0] || "bin";

function appHtml() {
  const html = fs.readFileSync(APP_HTML, "utf8");
  const tag = '<script src="/kamy-shim.js"></script>\n';
  // Shim phải nạp trước mã app.
  return html.replace('<script src="/app.js"></script>', tag + '<script src="/app.js"></script>');
}

// Mã app: các file web/js/*.js ghép theo tên thành MỘT khối { … }, giống hệt khối <script> của index.html cũ
// (mọi hàm trong khối dùng được ngay từ đầu, biến let/const không lọt ra ngoài). Đọc lại mỗi lần, không cần khởi động lại.
function appJs() {
  const dir = path.join(WEB_DIR, "js");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".js")).sort();
  // Bỏ BOM và \r phòng khi một file lỡ lưu kiểu Windows (.gitattributes đã giữ LF, đây là lớp chặn thứ hai).
  const read = (f) => fs.readFileSync(path.join(dir, f), "utf8").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  return "{\n" + files.map(read).join("\n") + "\n}\n";
}

// Mã app: no-cache + ETag theo nội dung. Trình duyệt hỏi lại mỗi lần mở; mã không đổi thì nhận 304, không tải lại.
function sendApp(req, res, type, body) {
  const etag = '"' + crypto.createHash("sha1").update(body).digest("base64url") + '"';
  const headers = { "Content-Type": type, "Cache-Control": "no-cache", ETag: etag };
  if (req.headers["if-none-match"] === etag) { res.writeHead(304, headers); return res.end(); }
  res.writeHead(200, headers);
  return res.end(body);
}

const isHttps = (req) => String(req.headers["x-forwarded-proto"] || "").includes("https");

const server = http.createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "same-origin");
  if (CFG.noindex) res.setHeader("X-Robots-Tag", "noindex, nofollow");
  try {
    const url = new URL(req.url, "http://x");
    const p = url.pathname;

    if (req.method === "GET" && (p === "/" || p === "/index.html")) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      return res.end(appHtml());
    }
    if (req.method === "GET" && p === "/kamy-shim.js") {
      res.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" });
      return res.end(fs.readFileSync(SHIM));
    }
    if (req.method === "GET" && p === "/app.js") {
      return sendApp(req, res, STATIC_TYPE.js, appJs());
    }
    if (req.method === "GET") {
      let name = "";
      try { name = decodeURIComponent(p.slice(1)); } catch {}
      const file = path.join(WEB_DIR, name);
      if (STATIC_NAME.test(name) && path.dirname(file) === WEB_DIR && fs.existsSync(file)) {
        return sendApp(req, res, STATIC_TYPE[name.split(".").pop().toLowerCase()], fs.readFileSync(file));
      }
    }
    if (req.method === "GET" && p === "/robots.txt") {
      res.writeHead(200, { "Content-Type": "text/plain" });
      return res.end(CFG.noindex ? "User-agent: *\nDisallow: /\n" : "User-agent: *\nAllow: /\n");
    }

    /* đăng nhập: email lần đầu = đăng ký với mật khẩu đó */
    if (req.method === "POST" && p === "/api/login") {
      const { email: e0, password, name } = await jsonBody(req);
      const email = String(e0 || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: "Email không hợp lệ" });
      if (!password || String(password).length < 6) return send(res, 400, { error: "Mật khẩu cần ít nhất 6 ký tự" });
      const from = email + "|" + ipOf(req);
      const lock = loginLimit.blocked(from) || (knownFrom.has(from) ? 0 : emailLimit.blocked(email));
      const wrong = () => { loginLimit.fail(from); if (!knownFrom.has(from)) emailLimit.fail(email); return send(res, 401, { error: "Sai mật khẩu" }); };
      if (lock) return send(res, 429, { error: lockedMsg(lock) }, { "Retry-After": String(Math.ceil(lock / 1000)) });
      let u = users[email];
      if (u) {
        if (hashPw(password, u.salt) !== u.hash) return wrong();
        loginLimit.reset(from);
        if (name && !u.name) { u.name = String(name).slice(0, 80); await store.saveUser(email, u); }
      } else {
        // Email chủ chưa có tài khoản: không để người lạ vào trước rồi tự đặt mật khẩu chiếm quyền chủ.
        if (CFG.ownerPassword && ownerEmails().includes(email) && !sameText(password, CFG.ownerPassword)) return wrong();
        if (CFG.signup === "invite" && !ownerEmails().includes(email) && !db.invites?.[email])
          return send(res, 403, { error: "Email này chưa được chủ cửa hàng mời" });
        const salt = crypto.randomBytes(16).toString("hex");
        u = { uid: newId(28), name: String(name || email.split("@")[0]).slice(0, 80), salt, hash: hashPw(password, salt) };
        await store.saveUser(email, u);
        users[email] = u;
        if (CFG.signup !== "invite" && !ownerEmails().length) {
          await store.setOwners([email]);
          state.owners = [email];
        }
      }
      knownFrom.add(from);
      const token = crypto.randomBytes(32).toString("hex");
      sessions[token] = { email, at: Date.now() };
      await store.saveSession(token, sessions[token]);
      return send(res, 200, { ok: true }, { "Set-Cookie": `kamy_sid=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${3600 * 24 * SESSION_DAYS}${isHttps(req) ? "; Secure" : ""}` });
    }
    if (p === "/api/logout" || p === "/logout") {
      const tok = cookieOf(req, "kamy_sid");
      if (sessions[tok]) { delete sessions[tok]; await store.delSession(tok); }
      res.writeHead(302, { Location: "/", "Set-Cookie": "kamy_sid=; Path=/; Max-Age=0" });
      return res.end();
    }

    const u = who(req);
    if (p === "/api/me") {
      if (!u) return send(res, 401, { error: "login" });
      return send(res, 200, { uid: u.uid, email: u.email, name: u.name, owner: u.owner, member: isMember(u) });
    }
    if (!u && (p.startsWith("/api/") || p.startsWith("/_blob/"))) return send(res, 401, { error: "session_expired" });

    if (req.method === "GET" && p === "/api/events") {
      res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" });
      const cl = { res, email: u.email };
      clients.add(cl);
      sse(res, "snapshot", snapshotFor(u));
      req.on("close", () => clients.delete(cl));
      return;
    }
    if (req.method === "POST" && p === "/api/pin") {
      if (!isMember(u)) return send(res, 403, { ok: false, error: "permission-denied" });
      const lock = pinLimit.blocked(u.uid);
      if (lock) return send(res, 429, { ok: false, error: `Nhập sai mật mã quá nhiều lần. Thử lại sau ${Math.ceil(lock / 60e3)} phút.` }, { "Retry-After": String(Math.ceil(lock / 1000)) });
      const { pin } = await jsonBody(req);
      if (!String(pin ?? "").trim() || !pinMatches(pin)) { pinLimit.fail(u.uid); return send(res, 200, { ok: false }); }
      pinLimit.reset(u.uid);
      pinUntil.set(u.uid, Date.now() + PIN_TTL);
      return send(res, 200, { ok: true });
    }
    if (req.method === "POST" && (p === "/api/batch" || p === "/api/set" || p === "/api/delete")) {
      const b = await jsonBody(req);
      const ops = p === "/api/batch" ? b?.ops : [{ ...b, type: p === "/api/set" ? "set" : "del" }];
      const okOp = (o) => isObj(o) && (o.type === "set" || o.type === "del") && okName(o.c) && okName(o.id) && (o.type === "del" || isObj(o.data));
      if (!Array.isArray(ops) || !ops.length || !ops.every(okOp)) return send(res, 400, { error: "invalid-argument" });
      const { status, ...out } = await writeOps(u, ops, b.origin);
      return send(res, status, out);
    }
    if (req.method === "POST" && p === "/api/assets") {
      if (!isMember(u)) return send(res, 403, { error: "permission-denied" });
      const buf = await body(req);
      const id = "local/" + Date.now() + "-" + newId(8) + "." + extOf(req.headers["content-type"]);
      fs.writeFileSync(path.join(ASSET_DIR, id.slice(6)), buf);
      return send(res, 200, { id });
    }
    if (req.method === "GET" && p.startsWith("/_blob/")) {
      if (!isMember(u)) return send(res, 403, { error: "permission-denied" });
      const id = decodeURIComponent(p.slice(7));
      const f = id.startsWith("local/") ? id.slice(6) : "";
      if (!okName(f)) return send(res, 404, { error: "not_found" });
      const file = path.join(ASSET_DIR, f);
      if (!fs.existsSync(file)) return send(res, 404, { error: "not_found" });
      res.writeHead(200, { "Content-Type": MIME[f.split(".").pop()] || "application/octet-stream", "Cache-Control": "private, max-age=86400" });
      return fs.createReadStream(file).pipe(res);
    }
    send(res, 404, { error: "not_found" });
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, 500, { error: "server_error" });
  }
});
// Trên hosting (Hostinger) cổng/socket do biến PORT cấp: lắng nghe đúng giá trị đó, không gắn host từ config.json.
const listenArgs = process.env.PORT ? (process.env.HOST ? [process.env.PORT, process.env.HOST] : [process.env.PORT]) : [CFG.port, CFG.host];
server.listen(...listenArgs, () => {
  console.log(`Kamy vải đang chạy: ${listenArgs.join(" ")}`);
  console.log(`Dữ liệu lưu ở: ${DATA}`);
});
