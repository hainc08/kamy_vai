# Kamy vải – bộ spec và cấu trúc triển khai lên web riêng

Phiên bản app: **1797493711-8ea8** (17/12/2026).

## Đọc theo thứ tự
1. `HUONG-DAN-IT.md`: app cần gì để chạy ngoài claude.ai, kiến trúc đề xuất, bảo mật, chuyển dữ liệu, các bước làm.
2. `docs/01-SPEC-CHUC-NANG.md`: mục đích, người dùng và phân quyền, PIN, từng màn hình và chức năng.
3. `docs/02-NGHIEP-VU-CONG-THUC.md`: quy tắc nghiệp vụ và công thức (tồn theo cây và tồn kỳ trước, giá vốn gồm cước, nợ tệ/VND, công nợ, vốn ban đầu, vốn thực tế, tồn quỹ, chi nhánh, lãi lỗ, hòa vốn, lương).
4. `docs/03-MO-HINH-DU-LIEU.md`: từng bảng dữ liệu và trường.
5. `docs/04-KIEM-THU.md`: danh sách kiểm thử và so khớp số sau khi chuyển.

## Cấu trúc gói
```
kamyvai-web/
├─ README.md                 (file này)
├─ HUONG-DAN-IT.md           hướng dẫn triển khai
├─ web/                      app: index.html (trang khung), app.css, js/ (mã theo khu; công thức ở js/10-cong-thuc.js)
├─ local/                    server Node, shim, MySQL Docker
├─ test/                     test server, golden master, unit test công thức, tính năng
├─ docs/                     spec, công thức, dữ liệu, kiểm thử
└─ mau-code/                 mẫu để IT sửa lại, KHÔNG dùng nguyên văn
   ├─ kamy-shim.firebase.js  tạo window.claude trên Firebase
   ├─ ai-proxy-server.mjs    server trung gian gọi Claude API
   ├─ firestore.rules        luật bảo mật dữ liệu
   ├─ storage.rules          luật bảo mật ảnh
   └─ blob-route.md          cách làm đường dẫn ảnh /_blob/
```

## Lưu ý
- Gói không chứa mật khẩu, mã PIN, khóa API hay dữ liệu khách hàng.
- Chủ cửa hàng đổi PIN ngay lần đầu dùng trên web mới.
- Dữ liệu thật chuyển bằng ⚙ → 💾 Sao lưu (app cũ) → ♻ Khôi phục (web mới).

## Chạy trên máy (MySQL bằng Docker)
```
cd local
copy .env.example .env      # điền mật khẩu MySQL
docker compose up -d        # MySQL 8.4
cd .. && npm install
npm start                   # http://127.0.0.1:8090
```
- `server/server.mjs`: server Node (thay claude.ai), `server/kamy-shim.js`: tạo `window.claude` trong trình duyệt, `server/store.mjs`: lưu MySQL hoặc file JSON (`server/config.json` → `db`).
- Biến môi trường khi đưa lên mạng: xem `local/.env.example`.

## Nhánh
- `main`: bản gốc, để nguyên.
- `dev`: phát triển; mỗi việc tách `feat/<tên>` từ `dev` rồi gộp lại.
- `demo`: bản demo cho khách soát nghiệp vụ, tự deploy lên Hostinger (fabric.manabihub.me).
- `prod`: bản thật (chưa có site).
- `redesign`: giao diện mới, tạm gác.

## Tài liệu
- [docs/00-TONG-QUAN.md](docs/00-TONG-QUAN.md): dự án là gì, phạm vi, lộ trình 4 kế hoạch.
- [docs/05-KIEN-TRUC.md](docs/05-KIEN-TRUC.md): server, API, MySQL, biến môi trường, nhánh, triển khai.
- [docs/PHAN-HOI-KHACH.md](docs/PHAN-HOI-KHACH.md): sổ góp ý của khách và lỗi phát hiện khi viết test.
- [CLAUDE.md](CLAUDE.md): hướng dẫn cho Claude Code (lệnh, cách làm TDD, quy tắc cứng).
- Test: `npm test` (không cần MySQL); golden master ở `test/golden/`.
