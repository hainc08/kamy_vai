# Kamy vải thành web service: thiết kế

Ngày: 18/12/2026 · Trạng thái: chờ duyệt

## 1. Mục đích, lý do

Kamy vải là phần mềm quản lý cửa hàng vải (kho theo cây, nhập, bán, công nợ, quỹ, vốn, lãi lỗ, nhân viên, chi nhánh), ban đầu làm bằng Claude artifact trên điện thoại. Artifact không đủ để làm hệ thống thật. Chủ dự án muốn có một **web service chạy trên Hostinger**, dữ liệu trong **MySQL**, mã nguồn **đọc và sửa được**, rồi phát triển tiếp lâu dài.

Song song: khách hàng soát nghiệp vụ trên **bản demo** (`https://fabric.manabihub.me`, nhánh `demo`). Góp ý của khách đi vào spec. Dự án thật làm theo spec.

## 2. Mục tiêu, không làm, coi là thất bại

**Mục tiêu**
- Web service trên Hostinger (Node.js + MySQL, HTTPS), dữ liệu khôi phục được từ file 💾 Sao lưu của app cũ.
- Mã nguồn tách khỏi `index.html` nén 560 KB thành các file nhỏ, đọc được, có test.
- Server kiểm tra quyền từng thao tác (k_edit, p_pay…) và mã PIN. Không tin trình duyệt.

**Không làm trong đợt chuyển này**
- Tính năng mới (trừ những gì khách duyệt qua sổ góp ý và được đưa vào spec).
- AI (đọc ảnh phiếu, lệnh tự nhiên): để sau, server trả `sample = null`, app tự ẩn.
- Nhiều cửa hàng (multi-tenant).
- Đổi giao diện.

**Coi là thất bại dù app vẫn chạy**
- Số tồn kho, công nợ, tồn quỹ, vốn, lãi lỗ, lương **lệch** so với app cũ trên cùng một bộ dữ liệu.
- Người không có quyền ghi được dữ liệu khi gọi thẳng API.

## 3. Hiện trạng (18/12/2026)

| Phần | Ở đâu | Tình trạng |
|---|---|---|
| App (giao diện + toàn bộ nghiệp vụ) | `index.html` (3.237 dòng, 1 thẻ `<style>`, 1 thẻ `<script>` từ dòng 406) | Chạy được, mã nén |
| Shim `window.claude` | `local/kamy-shim.js` | db, user, assets, downloads, dictation; `sample = null` |
| Server | `local/server.mjs`, `local/store.mjs` | Node thuần + `mysql2`, SSE, đăng nhập email + mật khẩu, quyền theo `mau-code/firestore.rules`, chế độ `KAMY_AUTH=none`, `KAMY_SIGNUP=invite` |
| DB trên máy | `local/docker-compose.yml` (MySQL 8.4), `local/mysql-init/01-schema.sql` | Bảng `docs(coll,id,data JSON)`, `users`, `sessions`, `meta` |
| Demo | Hostinger `fabric.manabihub.me`, auto-deploy nhánh `demo` | Không đăng nhập, dữ liệu giả |
| Spec nghiệp vụ | `docs/01`…`docs/04` | Đủ, là nền cho mọi kế hoạch |
| Test | `test/` (`npm test`, không cần MySQL) | Có từ kế hoạch 1: API server, golden master, 2 tính năng mới, tài liệu |
| Nhánh git | `main` (để nguyên), `demo` (khách xác nhận bản mẫu, tự deploy), `dev` (phát triển), `prod` (bản thật), `redesign` (giao diện, tạm gác) | Tạo 18/12/2026 |

## 4. Các hướng đã cân nhắc

| Hướng | Được | Mất |
|---|---|---|
| 1. Vẫn sửa trên artifact, repo chỉ lo server | Nhanh | File nén không sửa tay được; quyền và PIN chỉ ở trình duyệt |
| **2. Repo này là gốc, tách `index.html` thành mã nguồn, dần chuyển kiểm tra lên server** (đã chọn) | Phát triển lâu dài, bảo mật đúng chuẩn | Tốn công tách lúc đầu, phải kiểm thử kỹ để không lệch số |
| 3. Viết lại từ đầu bằng framework, API REST, bảng chuẩn hóa | Sạch nhất | Lâu nhất, dễ lệch công thức đang đúng |

Chủ dự án chọn **hướng 2**.

## 5. Kiến trúc đích

```
Trình duyệt: web/ (HTML, CSS, module JS thuần, không build)
   │  window.claude (shim) ── giữ giao diện db/user giống Firestore để tách dần
   ▼
Server Node (server/): HTTP + SSE
   ├─ /api/login, /api/me, /api/logout
   ├─ /api/events (SSE: snapshot + op)
   ├─ /api/set, /api/delete  → kiểm tra quyền theo bảng + quyền chi tiết + PIN
   ├─ /api/assets, /_blob/:id (ảnh, thư mục KAMY_DATA_DIR)
   └─ store: MySQL (docs JSON) | file JSON (dự phòng, test)
MySQL: docker trên máy / Hostinger trên mạng
```

Quyết định:
- **Giữ lưu "mỗi bản ghi một dòng JSON"** (`docs`): app ghi nguyên bản ghi và hay thêm trường. Báo cáo SQL làm bằng VIEW khi cần.
- **Giữ giao diện `window.claude`** trong suốt giai đoạn tách, để mỗi bước tách so được với bản cũ. Bỏ shim chỉ khi mọi màn đã tách.
- **Không framework, không bước build** ở trình duyệt: dùng ES module gốc của trình duyệt. Lý do: app hiện là JS thuần; thêm framework là viết lại (hướng 3).
- **Kế hoạch 2 tách bằng cách ghép file cổ điển, chưa dùng ES module:** server ghép `web/js/*.js` theo tên thành một khối `{ … }` ở `/app.js`. Khối script cũ dựa vào việc mọi hàm thấy nhau và chung biến `let`; ghép nguyên văn giữ đúng ngữ nghĩa đó nên golden master và ảnh chụp giao diện khớp 100% mà không sửa logic. ES module làm dần từng màn ở các kế hoạch sau, khi đã có test cho màn đó.
- **Đồng bộ thời gian thực bằng SSE.** Đã chạy được trên Hostinger (demo). Nếu Hostinger cắt kết nối dài, chuyển sang hỏi định kỳ.
- **Biến môi trường** (Hostinger thay cả bộ một lần, giá trị bị che): bộ đầy đủ của từng site lưu ở `local/.env.hostinger-<site>` trên máy chủ dự án, không lên git.

## 6. Mô hình phát triển

| Loại việc | Cách làm |
|---|---|
| Chuyển code đã có (tách `index.html`) | **Golden master**: chạy app cũ trên bộ dữ liệu mẫu, ghi lại số liệu (tồn, công nợ, quỹ, vốn, lãi lỗ, chốt sổ, lương) thành ảnh chụp chuẩn. Bản mới phải ra y hệt. Hàm tách ra có thêm unit test. |
| Code mới (quyền phía server, PIN server, tính năng khách duyệt) | **TDD**: test đỏ → code → xanh → dọn. Tính năng trong `index.html` test qua `openApp` (Playwright mở app thật, gọi hàm nghiệp vụ qua `window.__kamy` do test chèn vào) hoặc qua thao tác giao diện. |
| Sửa lỗi | Test tái hiện lỗi trước, rồi sửa. |

Công cụ: `node:test` (có sẵn), Playwright (chạy app trong Chromium thật cho golden master).

Nhánh: mỗi đầu việc tách nhánh `feat/<tên>` từ `dev`, xong gộp lại `dev`. Lên `demo` hay `prod` chỉ khi chủ dự án đồng ý. Không commit vào `main`.

Quy trình mỗi đầu việc (superpowers): `brainstorming` → `writing-plans` → nhánh riêng từ `dev` (`using-git-worktrees`) → `subagent-driven-development` hoặc `executing-plans` → `requesting-code-review` → `verification-before-completion` → `finishing-a-development-branch`.

Cổng review bắt buộc: `/code-review` sau mỗi task tách code; `/security-review` trước khi bản thật lên mạng (kế hoạch 3).

## 7. Demo và góp ý của khách

- Nhánh `demo` **đứng yên** về nghiệp vụ: chỉ sửa lỗi làm khách không soát tiếp được.
- Mỗi góp ý ghi vào `docs/PHAN-HOI-KHACH.md`: mã (PH-001…), ngày, màn hình, khách nói gì, quyết định (sửa / giữ / để sau), mục spec đã cập nhật.
- Góp ý được duyệt → sửa `docs/01`…`docs/03` → thành ca kiểm thử cho dự án thật.

## 8. Lộ trình: 4 kế hoạch, mỗi kế hoạch ra phần mềm chạy được

| # | Kế hoạch | Xong khi |
|---|---|---|
| 1 ✅ | **Nền tảng TDD + golden master** (xong 18/12/2026) (`docs/superpowers/plans/2026-12-18-kamy-01-nen-tang.md`) | `npm test` chạy test server, golden master của app cũ, test 2 tính năng mới (tạo mã liên tục, nhớ giá theo khách), xanh; có tài liệu dự án, CLAUDE.md, 2 skill; gộp vào `dev` |
| 2 ✅ | **Tách `index.html`** thành `web/` (trang khung, CSS, file JS theo khu, công thức ở `web/js/10-cong-thuc.js`) (xong 18/12/2026) (`docs/superpowers/plans/2026-12-18-kamy-02-tach-index.md`). Dời `local/` → `server/` chuyển sang kế hoạch 4 | Golden master và ảnh chụp giao diện của bản tách khớp 100% bản cũ; công thức nạp được trong Node, có unit test; demo không bị ảnh hưởng |
| 3 ✅ | **Bảo mật phía server** (xong 18/12/2026, `docs/superpowers/plans/2026-12-18-kamy-03-bao-mat-server.md`; thiết kế: mục "Kế hoạch 3" dưới đây): quyền chi tiết theo `staff/<uid>.rights`, PIN kiểm tra ở server, giới hạn tần suất đăng nhập | Test API chứng minh nhân viên thiếu quyền bị chặn khi gọi thẳng API; `/security-review` không còn mục nghiêm trọng |
| 4 (mã xong 19/12/2026, chờ dựng site) | **Bản thật trên Hostinger**: dời `local/` → `server/`, site riêng, MySQL riêng, sao lưu theo lịch, chuyển dữ liệu thật ([kế hoạch](../plans/2026-12-19-kamy-04-ban-that.md)) | Khôi phục file sao lưu thật, đối chiếu `docs/04-KIEM-THU.md` mục H khớp số; chạy song song vài ngày |

### Kế hoạch 1 để lại gì cho kế hoạch 2

- **Golden master** (`test/golden/`) chụp: tồn từng mẫu, công nợ (VND và tệ), quỹ, `capInfo`, `realCap`, lãi lỗ cả kỳ và từng ngày, `daySum` từng ngày, lương; trên dữ liệu mẫu `shop-basic` (cửa hàng chính và chi nhánh) và cửa hàng rỗng. Bản tách gọi lại `captureNumbers` (`test/golden/capture.mjs`) và phải ra y hệt.
- **Móc `window.__kamy`** (`test/helpers/app.mjs`) chèn vào cuối khối script chính lúc tải trang. Khi tách `index.html`, móc phải trỏ được vào các hàm ở module mới (cùng tên trong `HOOK_NAMES`); nếu cuối trang đổi dạng, `injectHook` báo lỗi ngay.
- **Khó gọi từ ngoài:** `closeDay`, `calc()` của màn chốt sổ (tiền mặt dự kiến = đầu ngày + `netC`) chỉ chạy trong giao diện, golden chưa chụp số này. Nên tách thành hàm thuần ở kế hoạch 2 rồi thêm vào ảnh chụp.
- **Đầu ngày** tính theo giờ máy (`new Date(y,m,d)`) và khóa ngày `dkey`: test `ranh-gioi-ngay` canh phiếu 23:30 và 00:30. Giữ nguyên cách này khi tách, hoặc đổi có chủ ý kèm test.
- **Dữ liệu mẫu** tạo bằng chính app theo `test/fixtures/shop-basic/KICH-BAN.md` (số đã đối chiếu tay). Mở rộng thì làm lại kịch bản bằng app, không sửa tay file JSON.
- **Lỗi tìm thấy:** LT-001 lệch 8 đ do làm tròn khi trả nhà cung cấp (`docs/PHAN-HOI-KHACH.md`), chờ chủ dự án quyết định. Hai tính năng mới (tạo mã liên tục, nhớ giá theo khách) đúng spec.
- **Server:** `ownerEmails` trong `local/config.json` luôn được cộng vào, biến môi trường không ghi đè được: khi dời sang `server/` nên cho `OWNER_EMAILS` ghi đè.

### Kế hoạch 2 để lại gì cho kế hoạch 3

- **Mã:** `web/index.html`, `web/app.css`, `web/js/*.js` (36 khu + `10-cong-thuc.js` + `12-nen-giao-dien.js`). Sửa mã ở đây; `index.html` gốc chỉ còn trong lịch sử git.
- **Hai lưới an toàn khi dời mã:** golden master số liệu (trình duyệt và Node, `test/core/nap.test.mjs`) và ảnh chụp giao diện `test/golden/ui.snapshot.json` (vị trí, màu, cỡ chữ từng phần tử ở 7 màn, điện thoại và máy tính).
- **Công thức trong Node:** `loadCore()` (`test/helpers/core.mjs`). Kiểm tra quyền và PIN phía server (kế hoạch 3) có thể dùng lại cách nạp này nếu cần tính số ở server.
- **Chưa tách:** `closeDay`/`calc()` (tiền mặt dự kiến khi chốt sổ) vẫn nằm trong giao diện; `canFund` dùng `db` nên ở lại `42-bao-cao.js`.

### Kế hoạch 3: thiết kế bảo mật phía server (chốt 18/12/2026)

Mục tiêu: nhân viên gọi thẳng API cũng không làm được điều giao diện không cho làm. Giao diện giữ nguyên, nhân viên dùng đúng quyền thì không bị chặn nhầm.

- **Quyền ghi theo bảng** (`local/quyen.mjs`, hàm thuần, có unit test): chủ ghi mọi thứ. Nhân viên ghi một bảng khi có **ít nhất một** quyền mà giao diện dùng để ghi bảng đó; bảng `moves` xét theo `type`. Bảng quyền lấy từ kiểm kê mọi chỗ ghi trong `web/js` (kế hoạch 3, Task 2). Quyền của nhân viên: `staff/<uid>.rights`, chưa có thì `invites/<email>.rights`. `settings/shop` cho người có `a_shop` (sửa được lỗi hiện tại: giao diện cho nhân viên có quyền này lưu nhưng server chặn), `settings/costs` cho `e_edit`, `settings` khác, `staff`, `invites` chỉ chủ. `members/<uid>` và `logs`: mọi thành viên.
- **PIN kiểm ở server:** trình duyệt không còn nhận mã băm PIN (`settings/shop.liqh` bị bỏ khỏi dữ liệu gửi xuống, server giữ nguyên khi bản ghi gửi lên thiếu trường này). `pinOk` hỏi server qua `POST /api/pin`; đúng thì server ghi nhận "vừa nhập PIN" cho người đó trong 2 phút. Các lệnh ghi cần PIN mà server nhận ra được (xóa mẫu vải, phiếu thanh lý, hủy/sửa phiếu, xóa hay sửa khoản tiền, chi phí, khách; đổi nợ đầu kỳ đã có; hủy giữ hàng; tồn đầu kỳ; xóa ảnh chứng từ) bị từ chối nếu không có PIN trong 2 phút đó. **Chủ cửa hàng không bị server đòi PIN** (giao diện vẫn hỏi như cũ): chủ đã có toàn quyền, đòi PIN ở server không bảo vệ thêm gì mà dễ chặn nhầm các thao tác chỉ chủ làm (khôi phục, xóa toàn bộ, nhập Excel).
- **Giới hạn thử:** đăng nhập sai 5 lần trong 15 phút với cùng email → khóa email đó 15 phút (429). Nhập PIN sai 5 lần trong 15 phút → khóa PIN của người đó 15 phút. Khóa nằm trong bộ nhớ server (khởi động lại là mở).
- **Để sau:** ẩn giá vốn (`k_cost`) khỏi dữ liệu gửi cho nhân viên; quyền theo chi nhánh; PIN băm có muối (cần đổi định dạng sao lưu).

## 9. Để lại cho người làm

- Tên site, tên miền bản thật (kế hoạch 4): chủ dự án quyết định sau.
- Bật lại AI: ngoài phạm vi đợt này.
