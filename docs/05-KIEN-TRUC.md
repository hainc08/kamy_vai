# 05 – Kiến trúc

Mô tả hệ thống **đang chạy** (nhánh `dev`, 18/12/2026) và **đích** sau kế hoạch 2–4. Quyết định gốc ở [spec web service](superpowers/specs/2026-12-18-kamy-web-service-design.md) mục 5.

## Sơ đồ

```
Trình duyệt
  index.html  (giao diện + toàn bộ nghiệp vụ, một file)
  /kamy-shim.js  tạo window.claude: db (giống Firestore), user, assets, downloads
      │  HTTP (fetch) + SSE (/api/events)
      ▼
Server Node: local/server.mjs  (Node thuần, không framework)
  ├─ đăng nhập email + mật khẩu, cookie kamy_sid
  ├─ quyền theo bảng (owner / member), chép từ mau-code/firestore.rules
  ├─ phát thay đổi cho mọi máy đang mở (SSE)
  └─ local/store.mjs: MySQL (bảng docs JSON) | file JSON (dự phòng, test)
      ▼
MySQL 8.4: Docker trên máy (local/docker-compose.yml) / MySQL của Hostinger trên mạng
```

Toàn bộ dữ liệu được nạp vào bộ nhớ server khi khởi động; mỗi lần ghi, server ghi xuống store rồi phát `op` cho các máy khác.

## Thư mục

| Hiện tại | Đích (kế hoạch 2) | Nội dung |
|---|---|---|
| `index.html` | `web/` (HTML, CSS, module JS thuần, không bước build) | Giao diện và nghiệp vụ |
| `local/server.mjs`, `local/store.mjs`, `local/kamy-shim.js` | `server/` | Server, lưu trữ, shim |
| `local/docker-compose.yml`, `local/mysql-init/` | giữ | MySQL trên máy |
| `test/` | giữ | `helpers/` (bật server, mở app), `fixtures/` (dữ liệu mẫu), `golden/`, `features/`, test API |
| `docs/` | giữ | Spec, công thức, dữ liệu, kiểm thử, kiến trúc, sổ góp ý |
| `mau-code/` | giữ (tham khảo) | Mẫu luật Firestore, shim Firebase, proxy AI: không dùng nguyên văn |

## API server

Đúng như test [server.api.test.mjs](../test/server.api.test.mjs) đang khóa.

| Đường dẫn | Cần | Trả về / mã lỗi |
|---|---|---|
| `GET /`, `/index.html` | – | Trang app có chèn shim. `KAMY_NOINDEX=1` gắn header `X-Robots-Tag: noindex, nofollow` cho mọi phản hồi |
| `GET /kamy-shim.js`, `/robots.txt` | – | Shim; `robots.txt` là `Disallow: /` khi `KAMY_NOINDEX=1`, ngược lại `Allow: /` |
| `POST /api/login` `{email,password}` | – | 200 + cookie. 400 email sai dạng hoặc mật khẩu dưới 6 ký tự; 401 sai mật khẩu; 403 chế độ mời mà email chưa được mời. Email lần đầu = tự đăng ký; chế độ mở thì người đầu tiên là chủ |
| `/api/logout` | – | Xóa phiên |
| `GET /api/me` | đăng nhập | `{uid,email,name,owner,member}`; 401 khi chưa đăng nhập |
| `GET /api/events` | đăng nhập | SSE: `snapshot` (chỉ dữ liệu người đó được đọc; người chưa được mời nhận rỗng), sau đó `op` mỗi lần có ghi |
| `POST /api/set` `{c,id,data}` | quyền ghi bảng `c` | 200; 400 tên bảng/id lạ (`/^[A-Za-z0-9_\-@.+]{1,200}$/`) hoặc `data` không phải object; 403 không có quyền; 503 lỗi DB (đã hoàn tác bộ nhớ) |
| `POST /api/delete` `{c,id}` | như trên | như trên |
| `POST /api/assets`, `GET /_blob/<id>` | thành viên | Ảnh, lưu ở `KAMY_DATA_DIR`; 403 không phải thành viên; 404 không có ảnh |
| `/api/*`, `/_blob/*` khi chưa đăng nhập | – | 401 `session_expired` |

Quyền ghi (`canWrite`): chủ ghi mọi bảng. Thành viên (nhân viên được mời) ghi bảng nghiệp vụ, **không** ghi `settings`, `staff`, `invites`; bảng `members` chỉ ghi bản ghi của chính mình. `KAMY_AUTH=none` biến mọi người thành chủ `Demo`.

## MySQL

Theo `local/mysql-init/01-schema.sql`:

| Bảng | Khóa | Nội dung |
|---|---|---|
| `docs` | `(coll, id)` | Mọi bảng của app (`fabrics`, `rolls`, `moves`, `payments`, `partners`, `settings`, `staff`, `invites`, `members`, `logs`…): `coll` = tên bảng app, `data` = cả bản ghi dạng JSON |
| `users` | `email` | Tài khoản: `uid`, tên, `salt`, `hash` mật khẩu |
| `sessions` | `token` | Phiên đăng nhập |
| `meta` | `k` | Cấu hình chung, ví dụ danh sách email chủ |

Giữ kiểu "mỗi bản ghi một dòng JSON" vì app ghi nguyên bản ghi và hay thêm trường. Báo cáo SQL làm bằng VIEW khi cần.

## Biến môi trường

Mẫu ở `local/.env.example`. Server tự đọc `local/.env` khi chạy trên máy.

| Biến | Ý nghĩa |
|---|---|
| `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` | Kết nối MySQL (trên Hostinger: `127.0.0.1`) |
| `MYSQL_ROOT_PASSWORD` | Chỉ cho Docker trên máy |
| `KAMY_DB` | `mysql` hoặc `file` (file JSON; test luôn dùng `file`) |
| `KAMY_DATA_DIR` | Thư mục dữ liệu file và ảnh, ngoài thư mục code |
| `KAMY_SIGNUP` | `invite`: chỉ chủ và người được mời tạo được tài khoản |
| `OWNER_EMAILS` | Email chủ cửa hàng, cách nhau dấu phẩy |
| `KAMY_AUTH` | `none`: **chỉ cho demo**, không đăng nhập, ai vào cũng là chủ |
| `KAMY_NOINDEX` | `1`: chặn công cụ tìm kiếm (demo) |
| `PORT`, `HOST` | Cổng, địa chỉ lắng nghe (mặc định trong `local/config.json`) |
| `KAMY_THEME` | Chỉ có trên nhánh `redesign` (giao diện mới, đang gác): chọn file CSS giao diện. Nhánh `dev` không dùng |

Không đưa file `.env*` lên git. Bộ biến đầy đủ của từng site Hostinger lưu ở `local/.env.hostinger-<site>` trên máy chủ dự án.

## Bảo mật: đang hở gì

| Điều đang hở | Vá ở |
|---|---|
| Quyền chi tiết của nhân viên (`staff/<uid>.rights`: sửa mẫu vải, thu chi…) chỉ kiểm ở trình duyệt; server chỉ phân chủ / thành viên | Kế hoạch 3 |
| Mã PIN chỉ kiểm ở trình duyệt | Kế hoạch 3 |
| Không giới hạn số lần đăng nhập sai | Kế hoạch 3 |
| Demo chạy `KAMY_AUTH=none`: ai có đường dẫn cũng là chủ | Có chủ ý; demo chỉ chứa dữ liệu giả |
| Repo GitHub công khai | Không bao giờ commit dữ liệu thật, `*.xlsx`, `.env*` |

## Nhánh git

| Nhánh | Dùng cho | Quy tắc |
|---|---|---|
| `main` | Bản gốc | Để nguyên, không commit |
| `dev` | Phát triển | Mỗi đầu việc tách `feat/<tên>` từ `dev`, xong gộp lại `dev` |
| `demo` | Khách xác nhận bản mẫu, tự deploy lên Hostinger | Đứng yên về nghiệp vụ; chỉ đẩy khi chủ dự án đồng ý |
| `prod` | Bản thật | Chưa có site; chỉ đẩy khi chủ dự án đồng ý |
| `redesign` | Giao diện mới | Tạm gác |

## Triển khai Hostinger

| Site | Nhánh | Cách |
|---|---|---|
| `fabric.manabihub.me` (demo) | `demo` | Ứng dụng Node.js, file chạy `local/server.mjs`, Node 22, MySQL của Hostinger. Mỗi lần push nhánh `demo` Hostinger tự build lại |
| Bản thật | `prod` | Chưa có, làm ở kế hoạch 4 |

Quy tắc:
- Đổi biến môi trường trên Hostinger là **thay cả bộ** và Hostinger che giá trị cũ: luôn gửi đủ mọi biến từ `local/.env.hostinger-<site>`, thiếu biến nào là mất biến đó.
- Không chạy lại công cụ tạo database tự động của Hostinger cho site đã có: nó sinh mật khẩu mới không đọc lại được.
- Sau deploy: xem trạng thái build, gọi `/api/me`, kiểm header `noindex` của demo.

Chi tiết từng bước: skill [kamy-deploy](../.claude/skills/kamy-deploy/SKILL.md).
