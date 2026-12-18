# Kamy vải

Phần mềm quản lý cửa hàng vải (kho theo cây, nhập, bán, công nợ, quỹ, vốn, lãi lỗ, lương, chi nhánh). Bản gốc là một Claude artifact (`index.html`, mã nén, ~560 KB). Đang chuyển thành web service Node.js + MySQL trên Hostinger. Trả lời chủ dự án bằng tiếng Việt.

## Đọc trước khi làm

1. [docs/00-TONG-QUAN.md](docs/00-TONG-QUAN.md): mục đích, phạm vi, lộ trình 4 kế hoạch.
2. [docs/05-KIEN-TRUC.md](docs/05-KIEN-TRUC.md): server, API, MySQL, biến môi trường, nhánh, triển khai.
3. [Spec web service](docs/superpowers/specs/2026-12-18-kamy-web-service-design.md) và kế hoạch đang làm trong `docs/superpowers/plans/`.
4. Nghiệp vụ: `docs/01` (chức năng), `docs/02` (công thức), `docs/03` (dữ liệu), `docs/04` (kiểm thử).

## Lệnh

```
cd local && docker compose up -d     # MySQL 8.4 trên máy (cần local/.env, chép từ .env.example)
npm start                            # server http://127.0.0.1:8090
npm test                             # toàn bộ test (server, golden master, tính năng, tài liệu)
npm run test:golden                  # chỉ golden master
npm run golden:update                # chụp lại số liệu chuẩn — CHỈ khi thay đổi số là cố ý
```

Test không cần MySQL hay Docker: luôn chạy server thật với `KAMY_DB=file` và thư mục tạm.

## Làm tính năng theo TDD

1. Viết test trong `test/features/`:
   - gọi hàm nghiệp vụ: `openApp(url)` (trong `test/helpers/app.mjs`) rồi `page.evaluate(() => window.__kamy.<hàm>(...))`;
   - hoặc thao tác giao diện bằng Playwright, chọn phần tử bằng id có sẵn trong `index.html`.
   - Dữ liệu: ghi qua `api(url, '/api/set', …)` (xem `test/features/seed.mjs`) hoặc dùng bộ mẫu `test/fixtures/shop-basic`.
2. Chạy, **thấy đỏ** đúng lý do.
3. Sửa `index.html` (hoặc server).
4. Chạy lại: xanh. Golden master vẫn xanh.
5. Cần gọi một hàm/biến chưa có trong móc: thêm tên vào `HOOK_NAMES` và `HOOK` trong `test/helpers/app.mjs` (test `app.hook.test.mjs` sẽ báo nếu quên).

Móc `window.__kamy` do test chèn vào lúc tải trang, `index.html` không chứa nó.

## Quy tắc cứng

- Làm trên nhánh `feat/<tên>` tách từ `dev`; xong gộp vào `dev`.
- **Không commit vào `main`.** Không push `demo` hay `prod` khi chủ dự án chưa đồng ý.
- Mọi thay đổi công thức (tồn, giá vốn, công nợ, quỹ, vốn, lãi lỗ, lương) phải có test trước.
- Golden master phải xanh trước khi commit. Chỉ cập nhật ảnh chụp khi thay đổi số là cố ý và đã ghi vào `docs/02` + `docs/PHAN-HOI-KHACH.md`.
- Repo GitHub **công khai**: không commit `.env*`, `*.xlsx`, file sao lưu hay bất kỳ tên, số điện thoại, địa chỉ, email, số tài khoản thật. Test và tài liệu chỉ dùng dữ liệu giả.
- Góp ý của khách trên demo ghi vào [docs/PHAN-HOI-KHACH.md](docs/PHAN-HOI-KHACH.md); được duyệt thì sửa spec trước, rồi mới code.
- Không đổi giao diện trong đợt chuyển này (bản thiết kế lại gác ở nhánh `redesign`).

## Skill của dự án

- [kamy-dev](.claude/skills/kamy-dev/SKILL.md): sửa code, thêm tính năng, sửa lỗi.
- [kamy-deploy](.claude/skills/kamy-deploy/SKILL.md): deploy demo hoặc bản thật lên Hostinger, đổi biến môi trường.
