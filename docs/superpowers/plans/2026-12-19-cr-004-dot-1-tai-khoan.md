# CR-004 đợt 1: tài khoản và phân quyền

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Các bước dùng ô `- [ ]`.

**Goal:** Đăng nhập bằng tên tài khoản; admin và chủ shop tạo, phân quyền, khóa, đặt lại mật khẩu cho member; chỉ admin đổi được PIN.

**Architecture:** Tài khoản nằm ở bảng riêng `accounts` (khóa `uid`), không gửi xuống trình duyệt. `server/tai-khoan.mjs` giữ quy tắc thuần (dạng tên, ai quản được ai). Quyền chi tiết vẫn ở `staff/<uid>`, chỉ server ghi. App cũ phân biệt sẵn `isOwn` và `full`: admin là `isOwn`, chủ shop là `full`.

**Tech Stack:** Node ≥ 20 thuần, mysql2, node:test, Playwright.

**Spec:** [thiết kế](../specs/2026-12-19-cr-004-tai-khoan-viec-cat-giao-design.md) mục 3, 5, 6, 7.

## Global Constraints

- Tên tài khoản `^[a-z0-9][a-z0-9._-]{2,29}$`, đổi sang chữ thường. Mật khẩu 6–200 ký tự. Email bắt buộc, được trùng.
- Không ghi mật khẩu, `salt`, `hash` vào phản hồi, nhật ký, log, git.
- SQL chạy được cả MySQL 8.4 và MariaDB 10.11.
- Golden master số liệu không đổi. Không push `demo`, `prod`, `main`.
- Vai `cutter`, `shipper` để đợt 2: server chưa nhận.

## Review Focus

- Đăng nhập tên viết hoa, có khoảng trắng hai đầu: vẫn vào được (Task 2).
- Khóa tài khoản khi máy đó đang mở app: máy về màn đăng nhập, không treo (Task 2, 4).
- Chủ shop sửa phiếu lâu hơn 2 phút sau khi gõ PIN: bước cần PIN là lúc hủy phiếu cũ, đã xong trước khi soạn (Task 3).
- Khởi động lại server với biến admin cũ: không đè mật khẩu admin đã đổi (Task 1).
- Hai người cùng tạo một tên tài khoản: một người nhận lỗi trùng, không mất tài khoản nào (Task 2).

### Task 1: Nơi lưu và admin đầu tiên

**Files:** Create `server/db/003-tai-khoan.sql`, `server/tai-khoan.mjs`; Modify `server/store.mjs`, `server/sao-luu.mjs`, `server/khoi-phuc.mjs`, `server/cau-hinh.mjs`, `server/server.mjs`; Test `test/server/tai-khoan.test.mjs`, `test/server.prod.test.mjs`, `test/server/sao-luu.test.mjs`, `test/db/mysql.dbtest.mjs`

**Interfaces:** Produces
- `state.accounts`: `uid -> { uid, username, name, email, role, locked, salt, hash, at, by }`; `state.sessions`: `token -> { uid, at }`
- `store.saveAccount(a)`, `store.saveSession(token, s)`, `store.delSession(token)`, `store.delSessionsOf(uid, trừToken)`
- `tai-khoan.mjs`: `ROLES`, `cleanUsername(s)`, `checkInput(...)`, `canManage(u, role)`, `hashPw`, `newAccount`
- `cfg.admin`: `{ user, password, email, reset }`

- [ ] Test đỏ: server khởi động tạo admin từ biến môi trường; khởi động lại với mật khẩu khác không đè; `KAMY_ADMIN_RESET=1` thì đè và xóa phiên; `prodProblems` nêu `KAMY_ADMIN_USER`, `KAMY_ADMIN_PASSWORD`, `KAMY_ADMIN_EMAIL`; sao lưu và khôi phục giữ `accounts`
- [ ] Viết mã, chạy `node --test test/server/*.test.mjs test/server.prod.test.mjs`: xanh
- [ ] `npm run test:db`: xanh trên cả hai máy chủ DB
- [ ] Commit

### Task 2: API đăng nhập và tài khoản

**Files:** Modify `server/server.mjs`, `test/helpers/server.mjs` và các test đang đăng nhập bằng email; Create `test/server.tai-khoan.test.mjs`

**Interfaces:** Produces `POST /api/login {username,password}`, `GET /api/me {uid,username,name,role,admin,owner,member}`, `GET|POST /api/accounts`, `POST /api/accounts/<uid>`, `POST /api/accounts/<uid>/password`; trong test `dangNhap(s, username, password)`, `taoTaiKhoan(s, cookie, {...})`

- [ ] Test đỏ: bảng vai × thao tác; tên trùng 409; chủ shop động vào admin, chủ shop khác 403; mật khẩu 5 ký tự 400, 6 ký tự 200; khóa và đặt lại làm mất phiên, đóng SSE; phản hồi không có `salt`, `hash`
- [ ] Viết mã; chuyển test cũ sang tên tài khoản; `npm test` phần server xanh
- [ ] Commit

### Task 3: PIN và nhật ký

**Files:** Modify `server/quyen.mjs`, `server/server.mjs`; Test `test/server/quyen.test.mjs`, `test/server.pin.test.mjs`

- [ ] Test đỏ: chủ shop đổi `liqh` 403, sửa tên cửa hàng 200 và PIN còn nguyên; chủ shop xóa phiếu khi chưa gõ PIN 403 `pin-required`, gõ rồi 200; admin không bị đòi; không ai ghi thẳng được `staff`, `invites`; chủ shop không xóa, sửa được `logs`
- [ ] Viết mã, xanh, commit

### Task 4: Giao diện

**Files:** Modify `server/kamy-shim.js`, `web/index.html`, `web/app.css`, `web/js/00-nen.js`, `26-ban-vai.js`, `50-`, `52-`, `62-`, `66-`, `80-`, `86-`, `88-*.js`; Test `test/features/tai-khoan.test.mjs`, `test/features/nhan-vien.test.mjs`, `test/golden/ui.snapshot.json`

- [ ] Test đỏ (Playwright): đăng nhập bằng ô tên tài khoản; danh sách, bấm một người sang màn chi tiết thấy đúng quyền đang gán, đổi thông tin, quyền, mật khẩu, khóa tại đó; nhân viên không thấy mục Tài khoản; chủ shop tạo tài khoản Bán hàng qua màn Tài khoản rồi tài khoản đó đăng nhập và bán được cho khách mới bằng giá niêm yết; khóa tài khoản thì máy đang mở về màn đăng nhập; chủ shop không thấy ô đổi PIN, khôi phục, xóa hết; bố cục 375 và 1366 không tràn
- [ ] Viết mã; chụp lại `ui.snapshot.json`, soát chỉ màn Nhân viên đổi
- [ ] `npm test` xanh, commit

### Task 5: Tài liệu, review, đưa lên dev

- [ ] Cập nhật `docs/01` mục 2 và 4.8, `docs/03` mục 11, `docs/04` mục B, `docs/05`, `docs/06`, `local/.env.example`
- [ ] Review toàn nhánh bằng người đọc mới, gồm bảo mật; sửa lỗi bằng test đỏ trước
- [ ] `npm test`, `npm run test:db` xanh; gộp `dev`; đặt biến môi trường; đẩy; kiểm site
