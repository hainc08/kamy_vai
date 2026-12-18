/*
 * MẪU (template) – kamy-shim.js cho Kamy vải chạy trên Firebase.
 * Tạo window.claude với các dịch vụ app cần: db, user, sample, assets, downloads, dictation.
 * Nạp file này SAU SDK Firebase (compat) và TRƯỚC script chính của index.html:
 *
 *   <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script>
 *   <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js"></script>
 *   <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"></script>
 *   <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-storage-compat.js"></script>
 *   <script src="kamy-shim.js"></script>
 *
 * Điền cấu hình Firebase của cửa hàng vào FIREBASE_CONFIG (cấu hình web Firebase không phải bí mật,
 * nhưng KHÔNG đặt khóa Claude API ở đây). Kiểm tra lại toàn bộ trước khi dùng thật.
 */
(function () {
  const FIREBASE_CONFIG = {
    apiKey: "<DIEN_VAO>",
    authDomain: "<DIEN_VAO>",
    projectId: "<DIEN_VAO>",
    storageBucket: "<DIEN_VAO>",
    appId: "<DIEN_VAO>",
  };
  // Email tài khoản chủ cửa hàng (hoặc đọc từ custom claim / bảng cấu hình trên server).
  const OWNER_EMAILS = ["<email-chu-cua-hang>"];
  // Tiền tố để mọi bảng của cửa hàng nằm chung một chỗ: shops/<SHOP_ID>/<bảng>
  const SHOP_ID = "kamyvai";
  const AI_ENDPOINT = "/api/ai"; // server trung gian, xem ai-proxy-server.mjs

  firebase.initializeApp(FIREBASE_CONFIG);
  const auth = firebase.auth();
  const fs = firebase.firestore();
  fs.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  const storage = firebase.storage();

  // Chờ đăng nhập (dùng Google; đổi sang email/mật khẩu nếu muốn).
  const ready = new Promise((resolve) => {
    const off = auth.onAuthStateChanged((u) => {
      if (u) { off(); resolve(u); }
      else auth.signInWithRedirect(new firebase.auth.GoogleAuthProvider());
    });
  });

  // ---- db: Firestore đã có sẵn collection/doc/set/get/delete/orderBy/onSnapshot ----
  // Chỉ cần đặt các bảng dưới shops/<SHOP_ID> để luật bảo mật dễ viết.
  const root = () => fs.collection("shops").doc(SHOP_ID);
  // App dùng cả hai kiểu: db.collection('moves') và db.doc('moves/<id>').
  const db = {
    collection: (name) => root().collection(name),
    doc: (path) => root().doc(path),
  };

  // ---- user ----
  const user = {
    id: async () => (await ready).uid,
    me: async () => { const u = await ready; return { name: u.displayName || "", email: u.email || "" }; },
    isOwner: async () => OWNER_EMAILS.includes(((await ready).email || "").toLowerCase()),
    // Ai là thành viên được ghi: kiểm tra phía server bằng firestore.rules.
    canEdit: async () => user.isOwner(),
    can: async (perm) => {
      if (perm !== "data.write") return false;
      const u = await ready;
      if (await user.isOwner()) return true;
      // Nhân viên: được ghi nếu chủ đã mời (invites/<email>) hoặc đã cấp quyền (staff/<uid>).
      // Vai trò, quyền chi tiết do app tự đọc từ các bảng này. Luật firestore.rules phải khớp.
      const [st, inv] = await Promise.all([
        root().collection("staff").doc(u.uid).get(),
        root().collection("invites").doc((u.email || "").toLowerCase()).get(),
      ]);
      return st.exists || inv.exists;
    },
  };

  // ---- sample: gửi lên server trung gian, server gọi Claude API ----
  const blobToB64 = (b) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res({ media_type: b.type || "image/jpeg", data: String(r.result).split(",")[1] });
    r.onerror = rej; r.readAsDataURL(b);
  });
  const err = (code, extra) => Object.assign(new Error(code), { code }, extra || {});
  const sample = {
    json: async (prompt, opt = {}) => {
      const u = await ready;
      const token = await u.getIdToken();
      const images = opt.images ? await Promise.all(opt.images.map(blobToB64)) : [];
      let r;
      try {
        r = await fetch(AI_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
          body: JSON.stringify({ prompt, modelTier: opt.modelTier || "default", images }),
        });
      } catch { throw err("upstream_error"); }
      const body = await r.json().catch(() => ({}));
      if (!r.ok || body.error) {
        const code = body.error || (r.status === 429 ? "rate_limited" : r.status === 401 ? "session_expired" : "upstream_error");
        throw err(code, code === "rate_limited" ? { reason: "usage_limit" } : {});
      }
      return body.result; // đối tượng JSON đã parse
    },
  };

  // ---- assets: ảnh lên Firebase Storage; app hiển thị /_blob/<id> ----
  // Server/hosting cần route /_blob/:id → chuyển hướng sang URL tải của Storage (xem HUONG-DAN-IT.md).
  const assets = {
    upload: async (blob) => {
      await ready;
      const id = SHOP_ID + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
      await storage.ref("assets/" + id).put(blob, { contentType: blob.type || "image/jpeg" });
      return { id };
    },
  };

  // ---- downloads ----
  const downloads = {
    save: async ({ filename, data }) => {
      const url = URL.createObjectURL(new Blob([data]));
      const a = Object.assign(document.createElement("a"), { href: url, download: filename });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      return { status: "saved" };
    },
  };

  // ---- dictation: Web Speech API tiếng Việt; trả null nếu trình duyệt không hỗ trợ ----
  function makeDictation() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    const h = { partial: () => {}, final: () => {}, state: () => {} };
    let rec = null;
    return {
      onPartial: (cb) => { h.partial = cb; },
      onFinal: (cb) => { h.final = cb; },
      onState: (cb) => { h.state = cb; },
      start: async () => { // app gọi dict.start().catch(...), nên phải trả Promise
        rec = new SR(); rec.lang = "vi-VN"; rec.interimResults = true; rec.continuous = false;
        rec.onresult = (e) => {
          const r = e.results[e.results.length - 1];
          (r.isFinal ? h.final : h.partial)({ text: r[0].transcript });
        };
        rec.onstart = () => h.state({ state: "listening" });
        rec.onend = () => h.state({ state: "idle" });
        rec.onerror = () => h.state({ state: "idle" });
        rec.start();
      },
      stop: async () => { if (rec) rec.stop(); },
    };
  }

  const services = { db, user, sample, assets, downloads, dictation: makeDictation() };
  window.claude = {
    use: async (name) => { if (name === "db" || name === "user") await ready; return services[name] ?? null; },
  };
})();
