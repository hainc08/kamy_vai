# Kamy vải

Phần mềm quản lý cửa hàng vải (kho theo cây, nhập, bán, công nợ, quỹ, vốn, lãi lỗ, lương, chi nhánh). Bản gốc là một Claude artifact (`index.html`, mã nén, ~560 KB). Đã tách thành mã nguồn trong `web/`; đang chuyển thành web service Node.js + MySQL trên Hostinger. Trả lời chủ dự án bằng tiếng Việt.

## Đọc trước khi làm

1. [docs/00-TONG-QUAN.md](docs/00-TONG-QUAN.md): mục đích, phạm vi, lộ trình 4 kế hoạch.
2. [docs/05-KIEN-TRUC.md](docs/05-KIEN-TRUC.md): server, API, MySQL, biến môi trường, nhánh, triển khai.
3. [Spec web service](docs/superpowers/specs/2026-12-18-kamy-web-service-design.md) và kế hoạch đang làm trong `docs/superpowers/plans/`.
4. [docs/06-THIET-KE-DB.md](docs/06-THIET-KE-DB.md): bảng, lịch sử, VIEW, nâng cấp cấu trúc, sao lưu.
5. Nghiệp vụ: `docs/01` (chức năng), `docs/02` (công thức), `docs/03` (dữ liệu), `docs/04` (kiểm thử).

## Mã nằm đâu

App đã tách khỏi `index.html` (kế hoạch 2). Sửa app trong `web/`:

| File | Nội dung |
|---|---|
| `web/index.html` | Trang khung: `<head>`, HTML các màn, nạp `/app.css` và `/app.js` |
| `web/app.css` | Toàn bộ CSS |
| `web/js/10-cong-thuc.js` | **Công thức**: tồn kho, công nợ (VND, tệ), lãi lỗ, quỹ, vốn, lương, chốt ngày, nhớ giá. Chỉ đọc biến trạng thái, không đụng giao diện |
| `web/js/00-nen.js` | Hàm nền thuần (định dạng số, ngày, biến trạng thái) |
| `web/js/NN-<khu>.js` | Giao diện và thao tác từng khu (`20-kho`, `26-ban-vai`…) |

Server ghép `web/js/*.js` theo thứ tự tên thành **một** khối `{ … }` ở `/app.js`, giống hệt khối script cũ: hàm ở file nào cũng gọi được, nhưng mã chạy ngay lúc nạp chỉ thấy biến `let/const` của file đứng trước. File mới đặt tên `NN-<khu>.js`, `NN` quyết định chỗ ghép.

## Lệnh

```
cd local && docker compose up -d     # MySQL 8.4 trên máy (cần local/.env, chép từ .env.example)
npm start                            # server http://127.0.0.1:8090
npm test                             # toàn bộ test (server, golden master, tính năng, tài liệu)
npm run test:db                      # kho MySQL trên MySQL 8.4 và MariaDB (container tạm, cần Docker) — khi sửa server/store.mjs, server/db
npm run test:golden                  # chỉ golden master (số liệu + ảnh chụp giao diện)
node --test "test/core/*.test.mjs"   # chỉ unit test công thức (Node, không trình duyệt, < 1 giây)
npm run golden:update                # chụp lại số liệu chuẩn — CHỈ khi thay đổi số là cố ý
```

Test không cần MySQL hay Docker: luôn chạy server thật với `KAMY_DB=file` và thư mục tạm.

## Làm tính năng theo TDD

1. Viết test:
   - công thức: unit test trong `test/core/`, nạp `web/js/10-cong-thuc.js` bằng `loadCore()` (`test/helpers/core.mjs`), `set({ fabrics, rolls, … })` rồi gọi `k.balance(…)`, `k.pnl(…)`… (mẫu: `test/core/cong-thuc.test.mjs`);
   - tính năng: trong `test/features/`,
   - gọi hàm nghiệp vụ: `openApp(url)` (trong `test/helpers/app.mjs`) rồi `page.evaluate(() => window.__kamy.<hàm>(...))`;
   - hoặc thao tác giao diện bằng Playwright, chọn phần tử bằng id có sẵn trong `web/index.html`.
   - Dữ liệu: ghi qua `api(url, '/api/set', …)` (xem `test/features/seed.mjs`) hoặc dùng bộ mẫu `test/fixtures/shop-basic`.
2. Chạy, **thấy đỏ** đúng lý do.
3. Sửa mã trong `web/` (công thức ở `web/js/10-cong-thuc.js`) hoặc server.
4. Chạy lại: xanh. Golden master vẫn xanh.
5. Cần gọi một hàm/biến chưa có trong móc: thêm tên vào `HOOK_NAMES` và `HOOK` trong `test/helpers/app.mjs` (test `app.hook.test.mjs` sẽ báo nếu quên).

Móc `window.__kamy` do test chèn vào cuối `/app.js` lúc tải trang, mã trong `web/` không chứa nó.

## Quy tắc cứng

- Làm trên nhánh `feat/<tên>` tách từ `dev`; xong gộp vào `dev`.
- **Không commit vào `main`.** Không push `demo` hay `prod` khi chủ dự án chưa đồng ý.
- Mọi thay đổi công thức (tồn, giá vốn, công nợ, quỹ, vốn, lãi lỗ, lương) phải có test trước.
- Thêm hay đổi chỗ ghi dữ liệu trong `web/js` (bảng mới, `type` phiếu mới, thao tác mới cần PIN): cập nhật bảng quyền và `needsPin` trong `server/quyen.mjs` cùng `test/server/quyen.test.mjs`, không thì server chặn nhân viên.
- Golden master phải xanh trước khi commit. Chỉ cập nhật ảnh chụp khi thay đổi số là cố ý và đã ghi vào `docs/02` + `docs/PHAN-HOI-KHACH.md`.
- Repo GitHub **công khai**: không commit `.env*`, `*.xlsx`, file sao lưu hay bất kỳ tên, số điện thoại, địa chỉ, email, số tài khoản thật. Test và tài liệu chỉ dùng dữ liệu giả.
- **Mọi yêu cầu thay đổi** (của khách hay chủ dự án) lập một file change request `docs/change-requests/CR-NNN-<ten>.md` theo mẫu trong [docs/change-requests/README.md](docs/change-requests/README.md), thêm dòng vào bảng của README đó và dòng PH-… trong [docs/PHAN-HOI-KHACH.md](docs/PHAN-HOI-KHACH.md), commit và đẩy lên git (`dev`) trước khi code. Sửa spec tổng trước, rồi mới code; cập nhật tiến độ trong CR sau mỗi bước (dev, prod). Từ 19/12/2026 làm **thẳng trên `dev`**, không qua `demo` nữa (chủ dự án đã chốt với khách).
- Không đổi giao diện trong đợt chuyển này (bản thiết kế lại gác ở nhánh `redesign`).

## Skill của dự án

- [kamy-dev](.claude/skills/kamy-dev/SKILL.md): sửa code, thêm tính năng, sửa lỗi.
- [kamy-deploy](.claude/skills/kamy-deploy/SKILL.md): deploy demo hoặc bản thật lên Hostinger, đổi biến môi trường.
