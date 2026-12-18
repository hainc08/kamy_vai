/*
 * MẪU (template) – máy chủ trung gian AI cho Kamy vải.
 * Trình duyệt gửi { prompt, modelTier, images[] } kèm Firebase ID token;
 * server kiểm tra đăng nhập, gọi Claude API, trả { result: <JSON> } hoặc { error: <code> }.
 *
 * Cài:   npm install @anthropic-ai/sdk firebase-admin
 * Chạy:  ANTHROPIC_API_KEY=... GOOGLE_APPLICATION_CREDENTIALS=... node ai-proxy-server.mjs
 * Khóa API chỉ đặt trong biến môi trường của server. Không bao giờ đưa vào index.html hay git.
 * Đặt server sau HTTPS, cùng tên miền với web (đường dẫn /api/ai), hoặc bật CORS cho đúng tên miền.
 */
import http from "node:http";
import Anthropic from "@anthropic-ai/sdk";
import admin from "firebase-admin";

admin.initializeApp(); // đọc GOOGLE_APPLICATION_CREDENTIALS
const client = new Anthropic(); // đọc ANTHROPIC_API_KEY

// 'default' cho đọc ảnh phiếu, lệnh phức tạp; 'quick' cho việc nhanh.
// Có thể đặt cả hai là claude-opus-5-5 nếu muốn chất lượng như nhau.
const MODELS = { default: "claude-opus-5-5", quick: "claude-haiku-5-5" };
const SYSTEM =
  "Bạn là trợ lý của phần mềm bán vải Kamy vải. Làm đúng yêu cầu trong tin nhắn. " +
  "Chỉ trả về MỘT giá trị JSON hợp lệ, không thêm chữ, không dùng ```.";

const LIMIT_PER_HOUR = 200; // giới hạn số lần gọi mỗi người mỗi giờ (đơn giản, trong bộ nhớ)
const hits = new Map();

function parseJson(text) {
  const t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
  try { return JSON.parse(t); } catch {}
  const m = t.match(/[\[{][\s\S]*[\]}]/);
  if (m) { try { return JSON.parse(m[0]); } catch {} }
  return undefined;
}

async function callClaude({ prompt, modelTier, images }) {
  const model = MODELS[modelTier] || MODELS.default;
  const content = [
    ...(images || []).map((im) => ({
      type: "image",
      source: { type: "base64", media_type: im.media_type, data: im.data },
    })),
    { type: "text", text: String(prompt) },
  ];
  const params = { model, max_tokens: 16000, system: SYSTEM, messages: [{ role: "user", content }] };
  // Claude Opus 5.5: bật dự phòng phía server khi yêu cầu bị từ chối (refusal).
  const response = model === "claude-opus-5-5"
    ? await client.beta.messages.create({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
    : await client.messages.create(params);
  if (response.stop_reason === "refusal") throw Object.assign(new Error("refusal"), { code: "upstream_error" });
  const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  const result = parseJson(text);
  if (result === undefined) throw Object.assign(new Error("bad json"), { code: "invalid_json" });
  return result;
}

const send = (res, status, obj) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
};

http.createServer(async (req, res) => {
  if (req.method !== "POST" || req.url !== "/api/ai") return send(res, 404, { error: "not_found" });
  // 1) Kiểm tra đăng nhập
  let uid;
  try {
    const token = (req.headers.authorization || "").replace(/^Bearer /, "");
    uid = (await admin.auth().verifyIdToken(token)).uid;
  } catch { return send(res, 401, { error: "session_expired" }); }
  // (Nên kiểm tra thêm: uid là chủ hoặc thành viên của cửa hàng.)

  // 2) Giới hạn lượt gọi
  const now = Date.now(), h = (hits.get(uid) || []).filter((t) => now - t < 3600e3);
  if (h.length >= LIMIT_PER_HOUR) return send(res, 429, { error: "rate_limited" });
  h.push(now); hits.set(uid, h);

  // 3) Đọc thân yêu cầu (tối đa ~25 MB vì có ảnh)
  let raw = "";
  for await (const chunk of req) { raw += chunk; if (raw.length > 25e6) return send(res, 413, { error: "upstream_error" }); }
  let body;
  try { body = JSON.parse(raw); } catch { return send(res, 400, { error: "upstream_error" }); }

  // 4) Gọi Claude
  try {
    send(res, 200, { result: await callClaude(body) });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return send(res, 429, { error: "rate_limited" });
    if (e?.code === "invalid_json") return send(res, 200, { error: "invalid_json" });
    console.error(e);
    send(res, 502, { error: "upstream_error" });
  }
}).listen(process.env.PORT || 8787);
