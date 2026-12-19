# Kế hoạch 4: bản thật trên Hostinger

**Mục tiêu:** mã trên `dev` sẵn sàng chạy bản thật: cấu trúc DB có phiên bản, có lịch sử, sao lưu, khôi phục, và không chạy được với cấu hình hở.

**Spec:** [web service](../specs/2026-12-18-kamy-web-service-design.md) mục 5, 8; [thiết kế DB](../../06-THIET-KE-DB.md).

## Ràng buộc

- Không đẩy `prod`, không tạo site, không nạp dữ liệu thật khi chủ dự án chưa đồng ý.
- `npm test` không cần Docker. Test trên DB thật chạy riêng: `npm run test:db`.
- Nhánh `demo` không đổi (vẫn chạy `local/server.mjs` của nó).

## Phần mã

| # | Việc | Test |
|---|---|---|
| 1 | Dời mã server `local/` → `server/`; `local/` còn Docker, `.env`, dữ liệu máy | Bộ test cũ |
| 2 | DB: `schema_migrations`, `doc_history`, VIEW báo cáo | `test/db/mysql.dbtest.mjs` (MySQL 8.4 và MariaDB) |
| 3 | Sao lưu hằng ngày, dọn bản cũ, lệnh khôi phục | `test/server/sao-luu.test.mjs` |
| 4 | `KAMY_ENV=prod` từ chối cấu hình hở; `OWNER_EMAILS` thay danh sách trong `config.json`; mật khẩu đầu tiên của chủ phải đúng `KAMY_OWNER_PASSWORD`; phiên hết hạn; header bảo mật | `test/server.prod.test.mjs` |
| 5 | Sau review: ghi trọn gói có kiểm phiên bản (`/api/batch`), chặn hai máy làm tăng khống tồn kho, siết PIN và quyền, khóa đăng nhập theo địa chỉ | `test/server/ghi-lo.test.mjs`, `test/features/hai-may.test.mjs`, `test/server/quyen.test.mjs` |

## Còn phải làm trước khi mở bản thật

- [ ] Giới hạn khoảng 12 kết nối cùng lúc của Hostinger ([05](../../05-KIEN-TRUC.md), mục Triển khai Hostinger): thay kết nối giữ mãi bằng hỏi định kỳ, hoặc dùng chỗ chạy không có giới hạn này.

## Phần cần chủ dự án

1. Tên miền, gói Hostinger; email chủ và mật khẩu đầu tiên (gửi riêng, không qua git).
2. Tạo site nhánh `prod`, MySQL riêng, biến môi trường (mẫu ở `local/.env.example`), `KAMY_DATA_DIR` ngoài thư mục code.
3. Đồng ý đẩy `prod`.
4. Khôi phục dữ liệu thật, đối chiếu [kiểm thử](../../04-KIEM-THU.md) mục H, đổi PIN, mời nhân viên.
5. Chạy song song vài ngày.
