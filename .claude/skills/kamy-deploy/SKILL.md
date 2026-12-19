---
name: kamy-deploy
description: Dùng khi deploy Kamy vải lên Hostinger (bản demo fabric.manabihub.me hoặc bản thật), đẩy code lên nhánh demo/prod, hoặc đổi biến môi trường, database của site Hostinger. Nêu site và nhánh, luồng dev → demo → prod cần chủ dự án đồng ý, quy tắc thay cả bộ biến môi trường và cách kiểm tra sau deploy.
---

# Deploy Kamy vải lên Hostinger

Kiến trúc và biến môi trường: [docs/05-KIEN-TRUC.md](../../../docs/05-KIEN-TRUC.md).

## Site và nhánh

| Site | Nhánh | Ghi chú |
|---|---|---|
| `fabric.manabihub.me` (demo) | `demo` | Node.js, file chạy `local/server.mjs`, Node 22, MySQL của Hostinger. Push nhánh `demo` là Hostinger tự build lại. Không đăng nhập (`KAMY_AUTH=none`), `KAMY_NOINDEX=1`, chỉ dữ liệu giả |
| `kamy-vai-dev.manabihub.me` (dev) | `dev` | File chạy `server/server.mjs`, Node 22, MySQL riêng. Push nhánh `dev` là Hostinger tự build lại. `KAMY_ENV=dev`, không đăng nhập (`KAMY_AUTH=none`), `KAMY_NOINDEX=1`, chỉ dữ liệu giả |
| Bản thật | `prod` | Chưa có site ([kế hoạch 4](../../../docs/superpowers/plans/2026-12-19-kamy-04-ban-that.md), phần cần chủ dự án). File chạy `server/server.mjs`, `KAMY_ENV=prod`. Tên miền do chủ dự án quyết định |

Từ kế hoạch 4, `dev` chạy `server/server.mjs`; nhánh `demo` vẫn là bản cũ chạy `local/server.mjs`. Đưa mã `dev` lên một site thì phải đổi file chạy của site đó.

## Luồng

`dev` (phát triển, tự lên site dev) → `prod` (bản thật). `demo` đứng yên từ 19/12/2026: chủ dự án đã chốt với khách, không làm trên demo nữa.

**Mỗi bước sang `demo` hay `prod` cần chủ dự án đồng ý rõ ràng trong cuộc trò chuyện**, kể cả khi đã đồng ý lần trước. Không bao giờ commit hay push `main`.

Trước khi đẩy: `npm test` xanh trên đúng commit sẽ đẩy. Nhánh `demo` đứng yên về nghiệp vụ: chỉ đưa lên sửa lỗi làm khách không soát tiếp được, hoặc bản mẫu mới chủ dự án muốn khách xem.

## Biến môi trường

- Công cụ đổi biến môi trường của Hostinger **thay cả bộ**, và giá trị đọc về bị che (`********`). Biến nào không gửi là bị xóa.
- Luôn gửi **đủ mọi biến** từ `local/.env.hostinger-<site>` (ví dụ `local/.env.hostinger-demo`), sửa file đó trước rồi gửi cả bộ. Không bao giờ gửi lại giá trị `********`.
- File `local/.env.hostinger-*` chứa mật khẩu MySQL: không đưa lên git, không nhắc lại giá trị trong chat hay tài liệu.
- Không chạy lại công cụ tạo database tự động (`hosting_databases_setup-website`) cho site đã có: nó sinh mật khẩu mới không đọc lại được và đòi xóa biến `DB_*` trước.

## Bản thật: trước khi mở cho người dùng

- Server không chạy nếu cấu hình hở, log build ghi rõ biến nào thiếu ([05](../../../docs/05-KIEN-TRUC.md) mục biến môi trường).
- Admin đăng nhập bằng `KAMY_ADMIN_USER`, `KAMY_ADMIN_PASSWORD`, tạo tài khoản chủ shop, rồi đổi mật mã (PIN) mặc định trong Cài đặt.
- Thử khôi phục một file sao lưu vào DB khác trước khi tin vào sao lưu ([06](../../../docs/06-THIET-KE-DB.md)).
- Chỉ chạy một tiến trình cho mỗi DB.

## Kiểm tra sau deploy

1. Trạng thái build: `hosting_get-deployment` với tên miền, chờ tới `completed` (hoặc đọc log nếu `failed`).
2. `curl -s -o /dev/null -w "%{http_code}" https://<site>/` → `200`, và trang có chữ của app (ví dụ `Kamy`).
3. `curl -s https://<site>/api/me` → demo trả JSON có `"owner":true` (không đăng nhập); dev và bản thật trả `401` khi chưa đăng nhập.
4. Demo, dev: `curl -s -D - -o /dev/null https://<site>/` có header `X-Robots-Tag: noindex, nofollow`.
5. Mở trang bằng trình duyệt, không có lỗi console.

Báo lại cho chủ dự án: nhánh, commit đã đẩy, kết quả từng bước trên.
