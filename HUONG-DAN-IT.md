# Hướng dẫn IT: đưa Kamy vải lên web riêng

Bản app: **1797493711-8ea8** (17/12/2026), file `index.html` trong gói này.
Đọc kèm: `docs/01-SPEC-CHUC-NANG.md`, `docs/02-NGHIEP-VU-CONG-THUC.md`, `docs/03-MO-HINH-DU-LIEU.md`, `docs/04-KIEM-THU.md`, thư mục `mau-code/`.

Gói này không chứa mật khẩu, mã PIN, khóa API hay dữ liệu khách hàng.

---

## 1. Hiện trạng

- App là **một file HTML** (HTML + CSS + JS thuần, không build, không framework). Toàn bộ giao diện và nghiệp vụ chạy trên trình duyệt.
- App đang chạy trên claude.ai và lấy mọi dịch vụ nền qua đối tượng `window.claude` (cơ sở dữ liệu, đăng nhập, AI, lưu ảnh, tải file, đọc giọng nói).
- Mở file ngoài claude.ai thì app hiện "Hãy mở phần mềm này trên claude.ai…" vì không có `window.claude`.
- **Việc chính của IT:** viết một file "shim" `kamy-shim.js` tạo ra `window.claude` với đúng các hàm dưới đây, nạp **trước** script chính của app. Không cần sửa logic nghiệp vụ.

Thư viện tải từ CDN (cần mạng, hoặc tải về tự host): xlsx 0.18.5, jspdf 2.5.1, html2canvas 1.4.1, pdf.js 3.11.174 (cdnjs), Google Fonts.

## 2. Các dịch vụ app cần (`window.claude.use(tên)`)

| Tên | App dùng để | Thay bằng (gợi ý) |
|---|---|---|
| `db` | Lưu toàn bộ dữ liệu, đồng bộ thời gian thực giữa các máy | Firebase Firestore (khớp gần 1:1), hoặc DB riêng + API + WebSocket |
| `user` | Ai đang dùng, chủ cửa hàng hay nhân viên, có quyền ghi không | Firebase Auth / đăng nhập riêng |
| `sample` | Gọi AI: đọc ảnh phiếu, câu lệnh tự nhiên, trợ giúp | Máy chủ trung gian gọi Claude API (khóa API chỉ nằm ở server) |
| `assets` | Lưu ảnh chứng từ, ảnh vải | Firebase Storage / S3 / thư mục trên server |
| `downloads` | Tải file Excel, PDF về máy | Tạo Blob và tải bằng thẻ `<a download>` |
| `dictation` | Nói thay gõ | Web Speech API, hoặc trả `null` (app tự ẩn nút micro) |

`window.claude.use(tên)` trả về **Promise** của đối tượng dịch vụ (hoặc `null` nếu không có). Các hàm của `user` có thể trả giá trị thường hoặc Promise (app đều `await`). Nếu `use('db')` trả `null`, app báo cần đăng nhập.

Mẫu đầy đủ: `mau-code/kamy-shim.firebase.js`.

### 2.1 `db`, giống Firestore

App gọi:
- `db.doc('tên-bảng/id')` (dùng nhiều nhất, khoảng 66 chỗ) và `db.collection(tên)` → `.doc(id)` → `.set(obj)`, `.get()`, `.delete()`; `.collection(tên).doc()` không truyền id thì phải tự sinh id mới (app dùng nhiều).
- `db.collection(tên).orderBy('at','desc').onSnapshot(cb, errCb)` và `db.collection(tên).onSnapshot(cb, errCb)`.
- Snapshot trả về `{ docs: [{ id, data() }], metadata: { fromCache } }`. App chờ snapshot có `fromCache === false` mới coi là đã tải xong.
- `set(obj)` luôn ghi **cả bản ghi** (không dùng merge). Giữ nguyên hành vi đó.
- `get()` của một doc trả `{ exists, id, data() }`; snapshot của bảng có `docs` (dùng `forEach`, `map`) và `size`. App không dùng `where`, `limit`, `update`, `batch` hay transaction.

Danh sách bảng (collection) và trường: `docs/03-MO-HINH-DU-LIEU.md`.
Chi nhánh: app tự gắn trường `br` vào bản ghi và lọc ở trình duyệt, nên DB không cần tách bảng theo chi nhánh.

### 2.2 `user`

- `user.id()` → id cố định của người dùng.
- `user.me()` → `{ name, email }`.
- `user.isOwner()` → `true` với chủ cửa hàng.
- `user.canEdit()`, `user.can('data.write')` → có được ghi dữ liệu không. Nếu `false`, app chỉ cho xem.

Phân quyền chi tiết (vai trò, mã quyền k_edit, b_out, p_pay…) app tự quản lý: chủ mời nhân viên theo email (`invites/<email>`), cấp quyền (`staff/<uid>`), mỗi người tự ghi `members/<uid>` khi mở app (xem doc 01 mục 2, doc 03 mục 11). Shim chỉ cần cho biết ai là chủ, ai đăng nhập, và có được ghi không.

Với luật mẫu `firestore.rules`, người đăng nhập mà chưa được mời sẽ **không xem được gì**. Nếu muốn ai đăng nhập cũng xem được kho, nới quyền đọc tương ứng.

### 2.3 `sample` (AI)

App gọi `sample.json(prompt, { modelTier: 'quick' | 'default', images?: Blob[], cache?: boolean })` và chờ **một đối tượng JSON đã parse**.
- `modelTier: 'quick'` dùng cho việc nhanh, `'default'` cho đọc ảnh và lệnh phức tạp.
- Lỗi phải ném ra `Error` có `code`: `upstream_error`, `invalid_json` (app tự thử lại 1 lần), `rate_limited` (có `reason: 'usage_limit'`), `not_granted`, `sampling_disabled`, `session_expired`.
- **Không bao giờ để khóa API trong trình duyệt.** Shim gửi prompt + ảnh (base64) lên server của bạn, server gọi Claude API. Mẫu: `mau-code/ai-proxy-server.mjs`.

### 2.4 `assets` (ảnh)

- `assets.upload(blob)` → `{ id }`. App đã tự thu nhỏ ảnh còn tối đa 1600px trước khi gửi.
- App hiển thị ảnh bằng đường dẫn **`/_blob/` + encodeURIComponent(id)**. Cách đơn giản: cho route `/_blob/:id` trên server chuyển hướng (302) sang URL thật của ảnh, hoặc trả thẳng file ảnh.

### 2.5 `downloads`

- `downloads.save({ filename, data: Uint8Array })` → trả `{ status: 'saved' }` (người dùng hủy thì ném lỗi `code: 'declined'`). Dùng cho Excel, PDF, file sao lưu.

### 2.6 `dictation`

- Có thể trả `null` → app ẩn nút micro.
- Nếu làm: đối tượng có `start()` (trả Promise; lỗi micro bị chặn ném `code: 'not_granted'`), `stop()`, `onPartial(cb({text}))`, `onFinal(cb({text}))`, `onState(cb({state}))`. Khi nói xong phải báo `state: 'idle'`.

## 3. Chỗ cần sửa trong `index.html`

1. Thêm `<script src="kamy-shim.js"></script>` (và SDK Firebase nếu dùng) **trước** thẻ script chính.
2. Nút "Copy link" (`#slink`) đang chép link claude.ai cũ → đổi sang địa chỉ web mới.
3. Một vài câu thông báo nhắc "claude.ai" → đổi chữ cho hợp (tìm chuỗi `claude.ai` trong file).
4. Không cần sửa gì khác. Khi Anthropic cập nhật app, IT lấy file mới và lặp lại 3 bước trên.

## 4. Kiến trúc đề xuất

```
Trình duyệt (index.html + kamy-shim.js)
   ├─ Firebase Auth ........ đăng nhập
   ├─ Firestore ............ dữ liệu, realtime
   ├─ Firebase Storage ..... ảnh  (route /_blob/:id)
   └─ HTTPS → /api/ai ...... server nhỏ (Cloud Function / Node) → Claude API
```

- **Hosting:** web tĩnh có HTTPS (Firebase Hosting, Cloudflare Pages, Netlify, Nginx). Bắt buộc HTTPS (micro, camera, đăng nhập).
- **DB:** Firestore là đường nhanh nhất vì cú pháp app đang dùng gần như giống hệt. Nếu dùng DB khác (PostgreSQL, MySQL…) thì phải viết lớp giả lập `collection/doc/set/get/delete/onSnapshot` và có cơ chế đẩy thay đổi (WebSocket/SSE).
- **AI:** server trung gian giữ khóa Claude API (biến môi trường), giới hạn số lần gọi theo người dùng, chỉ cho người đã đăng nhập gọi.
- **Ảnh:** bucket riêng, chỉ người đăng nhập của cửa hàng đọc được.

## 5. Bảo mật (quan trọng)

- **Quyền đang kiểm tra ở trình duyệt.** Ai biết cách mở công cụ lập trình có thể vượt qua. Trên web riêng phải thêm luật phía server: chỉ tài khoản thuộc cửa hàng mới đọc/ghi; người chỉ-xem không được ghi. Mẫu luật: `mau-code/firestore.rules`, `mau-code/storage.rules`; cách làm route ảnh: `mau-code/blob-route.md`.
- **Mã PIN** (dùng cho thanh lý, sửa số dư đầu kỳ, xóa…) lưu dạng băm SHA-256 trong `settings/shop.liqh` và kiểm tra ở trình duyệt. App có PIN mặc định cài sẵn: **ngay lần đầu chạy, chủ cửa hàng vào ⚙ đổi PIN mới.** Nếu cần chặt hơn, chuyển việc kiểm tra PIN lên server.
- Không đưa khóa API, mật khẩu, file sao lưu dữ liệu thật vào kho mã (git).
- Bật sao lưu tự động của DB (Firestore có export theo lịch) và giữ thêm bản Excel sao lưu định kỳ (mục 7).

## 6. Chuyển dữ liệu từ app cũ sang web mới

1. Trên app cũ (claude.ai): ⚙ Cài đặt → **💾 Sao lưu** → được file Excel (mỗi bảng một sheet, cột `id` và `data` dạng JSON; thêm sheet `settings` và `thong-tin`).
2. Trên web mới, đăng nhập bằng tài khoản chủ → ⚙ → **♻ Khôi phục** → chọn file đó.
3. Kiểm tra theo `docs/04-KIEM-THU.md` mục "So khớp sau khi chuyển": số tồn, công nợ, tồn quỹ, vốn, lãi lỗ phải giống app cũ.

Lưu ý:
- File sao lưu **không chứa ảnh**. Ảnh chứng từ cũ cần chuyển riêng (tải từ app cũ) hoặc chấp nhận để lại.
- File sao lưu **không chứa danh sách nhân viên** (staff/members/invites) → mời lại nhân viên trên web mới.
- Nhật ký thao tác (logs) có trong file sao lưu.
- Một ô Excel chứa tối đa 32.767 ký tự; bản ghi rất dài (phiếu nhiều dòng) vẫn nằm gọn trong mức này ở dữ liệu hiện tại, nhưng nên kiểm tra số dòng sau khôi phục.
- Trong lúc chuyển, tạm ngừng nhập liệu trên app cũ để không lệch số.

## 7. Vận hành

- Sao lưu: tự động hằng ngày ở DB + mỗi tuần tải file 💾 Sao lưu cất ở nơi khác.
- App tải **toàn bộ** dữ liệu khi mở. Với vài chục nghìn phiếu vẫn ổn; nếu dữ liệu lớn hơn nhiều, cần thêm phân trang/lọc theo kỳ (việc nâng cấp sau).
- Giám sát chi phí AI ở server trung gian.

## 8. Thứ tự làm gợi ý

1. Dựng hosting HTTPS, đưa `index.html` lên, thấy màn hình báo thiếu `window.claude`.
2. Tạo Firebase project (Auth, Firestore, Storage), điền cấu hình vào `kamy-shim.js`, nạp shim → app mở được, ghi/đọc dữ liệu.
3. Áp luật bảo mật (`firestore.rules`, luật Storage).
4. Dựng `/api/ai` và route `/_blob/:id`.
5. Sửa link `#slink` và chữ "claude.ai".
6. Chủ cửa hàng đăng nhập, đổi PIN, khôi phục dữ liệu từ file sao lưu, mời nhân viên.
7. Chạy hết danh sách kiểm thử `docs/04-KIEM-THU.md`, so số với app cũ.
8. Dùng song song vài ngày rồi chuyển hẳn.
