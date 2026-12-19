// Cấu hình chung của server.mjs và khoi-phuc.mjs: đọc local/.env, biến môi trường, config.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fileStore, mysqlStore } from "./store.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const CODE_DIR = path.join(HERE, "..");
const LOCAL = path.join(CODE_DIR, "local"); // .env và dữ liệu khi chạy trên máy
const emails = (list) => list.map((e) => String(e).trim().toLowerCase()).filter(Boolean);

export function loadConfig() {
  let file = {};
  try { file = JSON.parse(fs.readFileSync(path.join(HERE, "config.json"), "utf8")); } catch {}
  const envFile = path.join(LOCAL, ".env");
  if (typeof process.loadEnvFile === "function" && fs.existsSync(envFile)) process.loadEnvFile(envFile); // không đè biến đã đặt
  const env = process.env;
  const fromEnv = emails(String(env.OWNER_EMAILS || "").split(","));
  return {
    env: env.KAMY_ENV || "",
    prod: env.KAMY_ENV === "prod",
    port: +(env.PORT || file.port || 8080),
    host: env.HOST || file.host || "127.0.0.1",
    // invite: chỉ chủ (OWNER_EMAILS) và người đã được mời mới tạo được tài khoản. Bắt buộc khi đưa lên mạng.
    signup: env.KAMY_SIGNUP || file.signup || "open",
    // none: bản demo không đăng nhập – mọi người vào là chủ shop "Demo". KHÔNG dùng cho bản thật.
    auth: env.KAMY_AUTH || file.auth || "password",
    noindex: env.KAMY_NOINDEX === "1",
    db: env.KAMY_DB || file.db || "mysql",
    // OWNER_EMAILS có giá trị thì thay hẳn danh sách trong config.json
    owners: fromEnv.length ? fromEnv : emails(file.ownerEmails || []),
    // Mật khẩu mà chủ phải gõ ở lần đăng nhập đầu tiên (lúc chưa có tài khoản)
    ownerPassword: env.KAMY_OWNER_PASSWORD || "",
    // Thư mục ảnh, sao lưu (và dữ liệu khi db=file); trên hosting đặt ngoài thư mục code
    dataDir: env.KAMY_DATA_DIR || "",
    codeDir: CODE_DIR,
  };
}
export const dataDirOf = (cfg) => cfg.dataDir || path.join(LOCAL, "data");
export const openStore = async (cfg) => (cfg.db === "mysql" ? mysqlStore(process.env) : fileStore(dataDirOf(cfg)));

/** Giá trị KAMY_ENV được nhận. Viết sai (production…) mà cứ chạy là lặng lẽ bỏ hết chốt chặn của bản thật. */
export const ENVS = ["", "dev", "demo", "prod"];

/** Các chỗ hở của cấu hình khi chạy bản thật (KAMY_ENV=prod); rỗng = chạy được. */
export function prodProblems(c) {
  const p = [];
  if (c.auth !== "password") p.push("KAMY_AUTH phải là password (đang cho vào không cần đăng nhập)");
  if (c.signup !== "invite") p.push("KAMY_SIGNUP phải là invite (đang cho người lạ tự đăng ký)");
  if (!c.owners.length) p.push("OWNER_EMAILS chưa có email chủ cửa hàng");
  if (c.ownerPassword.length < 12) p.push("KAMY_OWNER_PASSWORD cần ít nhất 12 ký tự (mật khẩu đầu tiên của chủ)");
  if (c.db !== "mysql") p.push("KAMY_DB phải là mysql");
  const rel = c.dataDir && path.relative(path.resolve(c.codeDir), path.resolve(c.dataDir));
  const inside = !!c.dataDir && !(rel.startsWith("..") || path.isAbsolute(rel));
  if (!c.dataDir || inside) p.push("KAMY_DATA_DIR phải là thư mục ngoài thư mục code (deploy lại là mất ảnh, bản sao lưu)");
  return p;
}
