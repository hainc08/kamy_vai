# 06 – Thiết kế DB

MySQL 8.4 trên máy (Docker), MariaDB trên Hostinger. Mọi câu SQL phải chạy được trên cả hai: `npm run test:db` bật tạm hai máy chủ này bằng Docker và chạy cùng một bộ test.

## Quyết định

| Câu hỏi | Chọn | Vì sao |
|---|---|---|
| Bảng chuẩn hóa (phiếu, dòng phiếu, cây…) hay JSON | **JSON**, mỗi bản ghi một dòng trong `docs` | App ghi đè cả bản ghi và hay thêm trường (CR-002 thêm 12 trường mà không phải đổi bảng). Chuẩn hóa là viết lại app, dễ lệch số. Đã chốt ở [spec web service](superpowers/specs/2026-12-18-kamy-web-service-design.md) mục 5 |
| Làm báo cáo SQL thế nào | VIEW đọc từ `docs` | Có cột rõ ràng để truy vấn mà không giữ hai bản dữ liệu |
| Số công nợ, vốn, lãi lỗ tính ở đâu | Chỉ ở `web/js/10-cong-thuc.js` | Một nguồn công thức, có golden master canh. VIEW không tính lại các số này |
| Một thao tác ghi nhiều bản ghi (phiếu, cây, tiền, phí) | Một giao dịch, qua `/api/batch` | Không có phiếu lưu thiếu nửa chừng; hai máy cùng sửa thì máy sau bị từ chối ([05](05-KIEN-TRUC.md)) |
| Lỡ ghi đè, xóa nhầm | Bảng `doc_history` | App ghi đè cả bản ghi nên phải giữ bản cũ kèm người sửa |

## Bảng

| Bảng | Khóa | Cột | Ghi chú |
|---|---|---|---|
| `docs` | `(coll, id)` | `data` JSON, `updated_at` | Dữ liệu của app, từng `coll` ở [03](03-MO-HINH-DU-LIEU.md) |
| `doc_history` | `seq` tự tăng; chỉ mục `(coll, id, seq)`, `(at)` | `op` (`set`, `del`), `data` = bản **trước** khi đổi, `by_uid`, `by_name`, `at` | Ghi cùng giao dịch với `docs`. Không ghi cho `logs`, `members`. Giữ 180 ngày. Tạo mới không sinh dòng (chưa có bản cũ) |
| `accounts` | `uid`; `username` duy nhất | `name`, `email`, `role` (`admin`, `owner`, `manager`, `accountant`, `sales`, `stock`, `viewer`, `cutter`, `shipper`), `locked`, `salt`, `hash` (scrypt), `created_at`, `created_by` | Từ CR-004 |
| `account_sessions` | `token` | `uid`, `created_at` | Hết hạn sau 180 ngày, server dọn hằng ngày |
| `users`, `sessions`, `meta` | – | – | Đăng nhập bằng email của bản trước CR-004. Giữ nguyên, không dùng nữa |
| `schema_migrations` | `name` | `applied_at` | File đã chạy trong `server/db/` |

```
accounts.uid ─< account_sessions.uid
docs(coll='staff'|'members').id = accounts.uid
docs.rolls.data.fab → fabrics.id                 docs.moves.data.partner → partners.id
docs.payments.data.move / expenses.data.move → moves.id
docs(coll,id) ─< doc_history(coll,id)
```

Quan hệ giữa các bản ghi trong `docs` do app giữ, DB không có khóa ngoại.

## VIEW báo cáo

`server/db/bao-cao.sql`, tạo lại mỗi lần server khởi động. Không tạo được (thiếu quyền, bản DB cũ) thì server chỉ ghi cảnh báo, app vẫn chạy. Cột `chi_nhanh` rỗng là cửa hàng chính; giờ là giờ Việt Nam.

| VIEW | Một dòng là |
|---|---|
| `v_mau_vai` | mẫu vải |
| `v_cay_vai` | cây vải |
| `v_ton_kho` | tồn theo chi nhánh, mẫu, màu (số cây, số lượng, giá trị vốn) |
| `v_doi_tac` | khách, nhà cung cấp, đơn vị dịch vụ |
| `v_phieu` | phiếu |
| `v_phieu_dong` | dòng hàng của phiếu |
| `v_thu_chi` | khoản thu, trả |
| `v_chi_phi` | mọi dòng bảng `expenses`. Tính riêng chi phí thì lọc `loai NOT IN ('inc','inv')`: `inc` là thu khác (số âm), `inv` là chi đầu tư |

## Nâng cấp cấu trúc

Thêm file `server/db/NNN-<ten>.sql`, số tăng dần. Khi khởi động, server khóa (`GET_LOCK`) rồi chạy lần lượt các file chưa có trong `schema_migrations`. Không sửa file đã chạy ở bản thật. Dùng `IF NOT EXISTS`: lệnh tạo bảng của MySQL không hoàn tác được, file hỏng giữa chừng phải chạy lại được. Không dùng dấu `;` bên trong chuỗi hay ghi chú.

## Sao lưu, khôi phục

- Mỗi ngày một file `KAMY_DATA_DIR/backup/kamy-YYYYMMDD.json.gz` (dữ liệu, tài khoản; không có phiên đăng nhập). Giữ 30 ngày gần nhất và bản đầu tiên của mỗi tháng trong 12 tháng.
- Khôi phục: dừng app, chạy `node server/khoi-phuc.mjs <file>`, bật lại. DB đang có dữ liệu thì phải thêm `--ghi-de`; lệnh tự lưu bản hiện tại trước khi ghi đè. Tài khoản thay bằng bản trong file, mọi người phải đăng nhập lại; file cũ không có tài khoản thì giữ tài khoản đang có.
- Ảnh nằm ở `KAMY_DATA_DIR/assets`, **không** nằm trong file này. File sao lưu ở cùng máy chủ với app: cần tải định kỳ cả `backup/` và `assets/` về nơi khác.

## Giới hạn đã biết

- Server giữ toàn bộ dữ liệu và phiên bản bản ghi trong bộ nhớ: chỉ chạy **một** tiến trình cho mỗi DB.
