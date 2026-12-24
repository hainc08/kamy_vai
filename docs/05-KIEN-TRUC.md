# 05 – Kiến trúc

Mô tả hệ thống **đang chạy** (nhánh `dev`, 18/12/2026) và **đích** sau kế hoạch 2–4. Quyết định gốc ở [spec web service](superpowers/specs/2026-12-18-kamy-web-service-design.md) mục 5.

## Sơ đồ

```
Trình duyệt
  web/index.html  trang khung (HTML các màn)
  /app.css        = web/app.css
  /app.js         = web/js/*.js ghép theo tên thành một khối { … }
                    (00-nen, 10-cong-thuc, 12-nen-giao-dien, 20…88 từng khu)
  /kamy-shim.js  tạo window.claude: db (giống Firestore), user, assets, downloads
      │  HTTP (fetch) + SSE (/api/events)
      ▼
Server Node: server/server.mjs  (Node thuần, không framework)
  ├─ đăng nhập tên tài khoản + mật khẩu, cookie kamy_sid
  ├─ quyền theo vai (tai-khoan.mjs, quyen.mjs)
  ├─ phát thay đổi cho mọi máy đang mở (SSE)
  └─ server/store.mjs: MySQL (bảng docs JSON) | file JSON (dự phòng, test)
      ▼
MySQL 8.4: Docker trên máy (local/docker-compose.yml) / MySQL của Hostinger trên mạng
```

Toàn bộ dữ liệu được nạp vào bộ nhớ server khi khởi động; mỗi lần ghi, server ghi xuống store, thành công mới đổi bộ nhớ và phát thay đổi cho các máy.

**Ghi trọn gói, kiểm phiên bản.** Các lệnh `db.doc(…).set/delete` gọi liền nhau trong một lần bấm được shim gom thành một gói `/api/batch`: server ghi tất cả (một giao dịch MySQL) hoặc không ghi gì. Mỗi bản ghi có phiên bản; trình duyệt gửi kèm phiên bản nó đang thấy, khác với server (máy khác vừa đổi) thì cả gói bị từ chối `409 conflict`, app báo người dùng kiểm tra lại. Hộp thoại giữ số từ lúc mở (chốt đơn, lưu phiếu, hủy phiếu) phải đọc lại bản ghi ngay trước khi ghi: phiên bản không phát hiện được số cũ nằm trong biến của hộp thoại.

**Mất trả lời giữa đường (LT-009).** Không nhận được trả lời chưa chắc là chưa ghi. Mỗi gói có mã `rid`; shim tự gửi lại đúng gói đó tới 4 lần (cách nhau tổng khoảng 5,5 giây; mỗi lần chờ trả lời tối đa 20 giây; `again: 1`), server nhớ 5.000 mã gần nhất trong bộ nhớ và trả lời như lần đầu, không ghi lần hai. Vẫn không được thì shim nhớ gói (sessionStorage), lần ghi sau hỏi `{rid, check: 1, probe}` trước: đã vào sổ mà người dùng lưu lại y hệt (`sigOf`: cùng người, tiền, dòng hàng, không kể cắt từ cây nào) thì báo `sent-before`; chưa vào thì server bỏ mã đó, gói có đến muộn cũng 409. `probe` = `[bảng, id]` của một bản ghi mới trong gói, để nhận ra gói đã ghi sau khi server khởi động lại.

## Thư mục

| Hiện tại | Đích (kế hoạch 2) | Nội dung |
|---|---|---|
| `web/index.html`, `web/app.css`, `web/js/*.js` | giữ; dần đổi sang ES module khi tách màn (kế hoạch 3 trở đi) | Giao diện và nghiệp vụ (xem mục dưới) |
| `server/` | giữ | `server.mjs` (HTTP, SSE), `cau-hinh.mjs` (cấu hình, chốt chặn bản thật), `store.mjs` (lưu trữ), `quyen.mjs`, `noi-lam.mjs` (lọc dữ liệu, chặn ghi theo nơi làm việc, CR-047), `gioi-han.mjs`, `sao-luu.mjs`, `khoi-phuc.mjs`, `kamy-shim.js`, `db/` (cấu trúc DB) |
| `local/` | giữ | Chỉ cho máy phát triển: Docker MySQL, `.env`, dữ liệu, ảnh |
| `test/` | giữ | `helpers/` (bật server, mở app, nạp công thức), `fixtures/` (dữ liệu mẫu), `golden/` (số liệu, ảnh chụp giao diện), `core/` (unit test công thức), `features/`, test API |
| `docs/` | giữ | Spec, công thức, dữ liệu, kiểm thử, kiến trúc, sổ góp ý |
| `mau-code/` | giữ (tham khảo) | Mẫu luật Firestore, shim Firebase, proxy AI: không dùng nguyên văn |

## Mã app trong `web/`

| File | Nội dung |
|---|---|
| `web/index.html` | Trang khung. Server chèn `<script src="/kamy-shim.js">` ngay trước `<script src="/app.js">` |
| `web/app.css` | Toàn bộ CSS |
| `web/js/00-nen.js` | Nền thuần: định dạng số và ngày, biến trạng thái (`F`, `RL`, `MV`, `PA`…), phân quyền, chi nhánh |
| `web/js/10-cong-thuc.js` | Công thức: `stockOf`, `balance`, `cnyBal`, `pnl`, `fundBal`, `realCap`, `capInfo`, `cash0`, `stNet`, `daySum`, `dkey`, `lastSale`, `paidOf`. Không đụng DOM |
| `web/js/12-nen-giao-dien.js` | Hộp thoại, điều hướng, khoảng thời gian |
| `web/js/20-kho.js` … `88-ket-noi-du-lieu.js` | Từng khu theo dấu `/* ===== … ===== */` của file cũ |
| `web/js/90-vua-chu.js` | Thu nhỏ chữ của ô tổng hợp khi số quá dài (CR-006) |

**Vì sao ghép thành một khối mà chưa dùng ES module:** khối script cũ dựa vào việc mọi hàm thấy nhau và thấy chung biến `let`. Ghép nguyên văn giữ đúng ngữ nghĩa đó, nên golden master và ảnh chụp giao diện khớp 100% mà không sửa một dòng logic. Đổi sang module làm dần, từng màn, khi có test.

**Thứ tự ghép là thứ tự tên file.** Hàm khai báo ở đâu cũng gọi được (hoisting trong khối), nhưng mã chạy ngay lúc nạp chỉ thấy biến `let/const` đã khai báo ở file đứng trước.

**Test công thức không cần trình duyệt:** `loadCore()` (`test/helpers/core.mjs`) ghép `00-nen.js` + `10-cong-thuc.js`, chạy trong `node:vm` (giờ Việt Nam), `set(bảng)` dựng trạng thái giống app. `test/core/nap.test.mjs` chứng minh công thức trong Node ra đúng toàn bộ golden master.

## API server

Đúng như test [server.api.test.mjs](../test/server.api.test.mjs) đang khóa.

| Đường dẫn | Cần | Trả về / mã lỗi |
|---|---|---|
| `GET /`, `/index.html` | – | `web/index.html` có chèn shim. `KAMY_NOINDEX=1` gắn header `X-Robots-Tag: noindex, nofollow` cho mọi phản hồi |
| `GET /app.js` | – | `web/js/*.js` ghép theo tên thành một khối `{ … }`; server bỏ BOM và `\r` khi ghép |
| `GET /app.css` và file tĩnh khác trong `web/` (`.css .js .png .svg .ico .webmanifest`) | – | Chỉ file nằm thẳng trong `web/`; đường dẫn lạ (`..`, `%2e%2e`, `\`) trả 404. Mọi file của app gắn `Cache-Control: no-cache` và `ETag` theo nội dung: mở lại trang, mã không đổi thì server trả 304, không tải lại |
| `GET /kamy-shim.js`, `/robots.txt` | – | Shim; `robots.txt` là `Disallow: /` khi `KAMY_NOINDEX=1`, ngược lại `Allow: /` |
| `POST /api/login` `{username,password}` | – | 200 + cookie. 401 cùng một câu khi sai tên, sai mật khẩu hay tài khoản bị khóa; 429 sai 5 lần trong 15 phút với cùng tên từ cùng địa chỉ IP, hoặc 50 lần từ mọi địa chỉ (địa chỉ từng đăng nhập đúng không bị khóa theo mức này); khóa 15 phút, có `Retry-After`. Không tự đăng ký |
| `/api/logout` | – | Xóa phiên |
| `GET /api/me` | đăng nhập | `{uid,username,name,role,admin,owner,accounts,member,boss,place}`; `boss` là làm được mọi việc trong phạm vi của mình, `place` là nơi làm việc (không có = mọi nơi, `''` = cửa hàng chính, `null` = nơi không còn nữa nên không vào được); 401 khi chưa đăng nhập |
| `GET /api/accounts` | admin, chủ shop | `{list:[{uid,username,name,email,role,locked,rights,at,by}]}`; chủ shop chỉ thấy nhân viên |
| `POST /api/accounts` `{username,name,email,role,password,rights?}` | như trên | Tạo. 400 dữ liệu sai (email chỉ bắt buộc với chủ shop); 403 vai không được tạo; 409 trùng tên |
| `POST /api/accounts/<uid>` `{username?,name?,email?,role?,rights?,locked?}` | như trên | Sửa, khóa. Đổi vai mà không gửi `rights` thì về quyền mẫu. Khóa thì mất mọi phiên, đóng SSE. 403, 404, 409 trùng tên |
| `POST /api/accounts/<uid>/delete` `{}` | như trên | Xóa tài khoản, mọi phiên và quyền của người đó. 403 `pin-required` khi chủ shop chưa nhập PIN trong 2 phút; không xóa được admin |
| `POST /api/accounts/<uid>/password` `{password,old?}` | như trên | Đặt lại mật khẩu, mất mọi phiên của người đó. Admin đổi của mình cần `old`, giữ phiên đang dùng |
| `GET /api/events` | đăng nhập | SSE: `snapshot`, sau đó `op` (một bản ghi) hoặc `ops` (cả gói) mỗi lần có ghi. `snapshot.$v` và `v` trong sự kiện là phiên bản bản ghi. Không bao giờ có dữ liệu tài khoản |
| `POST /api/deliv/<id>` `{act, from?, to?, real?, why?}` | theo bước (server/giao.mjs) | Một bước của đơn bàn giao: `assign`, `sent`, `ask`, `keep`, `back`, `cancel`. `from` = số dòng lịch sử máy đó đang thấy, khác thì 409 `conflict`. `self` lập đơn tự giao: người giao, hoặc nhân viên có `b_out`; kho trừ ngay. Đơn, kho, phiếu chuyển, cước ghi một gói. Chốt đơn đi khách không qua đây: phiếu bán và đơn ghi cùng một gói `/api/batch` |
| `GET /api/deliv-form` | nhân viên giao | `{places, customers:[{id,name,br}], rolls:[{id,br,fab,name,color,roll,left,unit}], busy:[{br,fab,color,q}] (tổng đang giữ, chờ giao)}` để lập đơn tự giao; không giá, không số điện thoại |
| `POST /api/chat-clean` `{act:'all'}` hoặc `{act:'keep',days}` | admin, chủ shop | Xóa hết tin nhắn nhóm; đặt hạn tự xóa 0, 1, 3, 7, 30, 90 ngày |
| `POST /api/cut/<id>` `{act, from?, to?, say?}` | người cắt được giao: `start`, `done`; admin, chủ shop: `assign`, `done`, `reopen` | Một bước của việc cắt (`server/cat.mjs`). `from` như trên; 409 `conflict`, 400 `cat-who` khi người nhận không phải tài khoản cắt. Lập, sửa, hủy việc đi cùng gói với đơn, phiếu; không ai ghi thẳng bảng `cutjobs`, trừ admin khôi phục sao lưu. Người giao bấm `sent` khi chưa cắt xong: 409 `giao-cut` |
| `POST /api/batch` `{ops:[{type:"set"\|"del",c,id,data,base}]}` | quyền ghi từng lệnh | 200 `{ok,v:[…]}` phiên bản mới; 409 `conflict` khi `base` khác phiên bản hiện tại; mã lỗi khác như `/api/set`. Một lệnh lỗi thì không lệnh nào được ghi. `base` bỏ trống = không kiểm. App chỉ dùng đường này |
| `POST /api/set` `{c,id,data}` | quyền ghi (xem dưới) | 200; 400 tên bảng/id lạ (`/^[A-Za-z0-9_\-@.+]{1,200}$/`) hoặc `data` không phải object; 403 `permission-denied` không có quyền; 403 `pin-required` lệnh cần PIN mà người gọi (không phải admin) chưa nhập PIN trong 2 phút; 503 lỗi DB (không đổi gì) |
| `POST /api/left` `{ids}` | thành viên | `{left:{id: số còn lại, hoặc null khi không còn cây}}`, tối đa 5.000 cây; app hỏi ngay trước khi lưu phiếu lấy hàng (CR-041) |
| `POST /api/pin` `{pin}` | thành viên | `{ok:true}` PIN đúng (mở các lệnh cần PIN 2 phút); `{ok:false}` sai; 429 sai 5 lần trong 15 phút (khóa 15 phút); 403 không phải thành viên |
| `POST /api/delete` `{c,id}` | như trên | như trên |
| `POST /api/assets`, `GET /_blob/<id>` | thành viên | Ảnh, lưu ở `KAMY_DATA_DIR`; 403 không phải thành viên (vai Chỉ xem kho chỉ mở được ảnh mẫu vải); 404 không có ảnh |
| `/api/*`, `/_blob/*` khi chưa đăng nhập | – | 401 `session_expired`. Shim không tải lại trang: hiện khung đăng nhập chồng lên app, đăng nhập lại thì nối SSE lại; khác tài khoản thì tải lại (CR-023) |

**Máy của vai Chỉ xem kho** (`viewer`, CR-034) chỉ nhận `snapshot` gồm mẫu vải, cây còn hàng, tên cửa hàng, tên chi nhánh, lọc từng trường ở `server/xem-kho.mjs`; không phải thành viên nên mọi đường ghi, PIN, gửi ảnh đều 403, `GET /_blob` chỉ mở ảnh mẫu vải. **Quản lý** (`manager`): `owner` là true nhưng `accounts` là false, `/api/accounts` trả 403. Nhật ký tài khoản (`logs` có `act: "account"`) và quyền của người khác trong `staff` chỉ gửi cho admin, chủ shop.

**Máy của nhân viên giao** chỉ nhận `snapshot` gồm bảng `work` (đơn của mình còn phải giao và đơn đã giao trong ngày, lọc từng trường ở `workView`, `server/giao.mjs`) và vai của chính mình; không nhận `op`, không có giá, công nợ, cước, tin nhắn, đơn người khác. Ẩn trang thì máy này ngắt kết nối. **Máy của nhân viên cắt** cũng vậy, `work` lọc ở `cutView` (`server/cat.mjs`): số phiếu, nơi, mã vải, màu, cây, số mét, lời dặn.

Quyền ghi: admin ghi mọi bảng; chủ shop, Quản lý cũng vậy, trừ mã PIN (`settings/shop.liqh`), xóa `settings/shop`, sửa hay xóa `logs`. Không ai ghi thẳng `staff`, `invites`: quyền chỉ đổi qua `/api/accounts`. Nhân viên ghi theo **quyền chi tiết** (`staff/<uid>.rights`), kiểm ở server bằng `server/quyen.mjs`: ghi một bảng khi có ít nhất một quyền mà giao diện dùng để ghi bảng đó (`moves` xét theo `type`; đổi nợ đầu kỳ cần `p_pay`; `settings/shop` cần `a_shop`, `settings/costs` cần `e_edit`; `settings` khác chỉ chủ shop, admin). `members` chỉ bản ghi của chính mình; `logs` mọi thành viên thêm được, không ai là nhân viên sửa được. Phiếu chuyển hàng mới phải ở bước `wait`. Phiếu tồn kỳ trước chỉ sửa tại chỗ được dòng không chia cây và chưa bán. Quyền đọc lại mỗi lần ghi: thu hồi là có hiệu lực ngay. Gửi `liqh` mà không phải admin luôn bị từ chối, kể cả khi đúng mã, để không dò được PIN. `KAMY_AUTH=none` biến mọi người thành admin `Demo`.

**Phiếu thiếu tên, giá**: phiếu `in`, `out`, `ret`, `rs` mới của chủ shop, nhân viên mà thiếu tên hoặc giá thì 400 `incomplete`, cả gói không ghi (`slipLack` trong `server/quyen.mjs`, CR-008).

**Mã vải trùng**: ghi `fabrics` mới hoặc đổi mã mà mã trùng mẫu khác (kể cả mẫu trong cùng gói) thì 409 `dup-code`, cả gói không ghi (`dupCode` trong `server/quyen.mjs`, CR-009). Lệnh có `raw: true` của admin được bỏ qua kiểm trùng, dùng cho khôi phục sao lưu; người khác gửi `raw` thì vẫn bị kiểm.

**Tên đối tác trùng**: cùng cách với mã vải, mã lỗi 409 `dup-name` (`dupName`, CR-016). So trên toàn bộ bảng `partners`, mọi nơi, mọi loại. Server chỉ kiểm khi tên mới hoặc đổi; bắt người dùng đổi tên đã trùng sẵn là việc của giao diện.

**Đơn chuyển hàng đang làm dở** chỉ đi từng bước (`trStep`, `trAsk` trong `server/quyen.mjs`): không nhân viên hay chủ shop nào xóa thẳng hoặc nhảy bước được; riêng admin không bị chặn vì khôi phục sao lưu. Gói chốt hủy đơn được xóa chi phí vận chuyển có cùng `move` mà không cần quyền hủy phiếu hay PIN.

**Hàng đang giữ, ngày đã chốt** (CR-041, `server/an-toan.mjs`): lệnh ghi làm phần còn lại nhỏ hơn số đang giữ hoặc chờ giao thì trả 403 `held-stock`; ghi, sửa, xóa phiếu, tiền, chi phí, quỹ vào ngày đã chốt của nơi đó thì trả 403 `closed-day`. Vừa nhập đúng PIN (2 phút) thì cho qua. Người giao tự lập đơn hàng đã giao không bị hỏi PIN; chủ shop soát lúc chốt đơn.

**PIN** (mật mã chung): mã băm `settings/shop.liqh` không bao giờ gửi xuống trình duyệt; trình duyệt hỏi `POST /api/pin`. Lệnh ghi cần PIN của chủ shop, Quản lý, nhân viên (`needsPin` trong `server/quyen.mjs`: xóa mẫu vải, phiếu thanh lý, hủy/sửa phiếu, sửa khoản tiền, chi phí (trừ thêm ảnh, ghi chú), xóa khoản tiền, chi phí, khách, đổi nợ đầu kỳ đã có, hủy giữ hàng, tồn đầu kỳ, xóa ảnh chứng từ, xóa dòng quỹ) bị chặn nếu chưa nhập PIN trong 2 phút. Chỉ admin không bị server đòi PIN (giao diện vẫn hỏi).

## MySQL

Bảng, lịch sử bản ghi, VIEW báo cáo, nâng cấp cấu trúc, sao lưu và khôi phục: [06 – Thiết kế DB](06-THIET-KE-DB.md). Cấu trúc nằm ở `server/db/`, server tự nâng cấp khi khởi động.

## Biến môi trường

Mẫu ở `local/.env.example`. Server tự đọc `local/.env` khi chạy trên máy.

| Biến | Ý nghĩa |
|---|---|
| `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` | Kết nối MySQL (trên Hostinger: `127.0.0.1`) |
| `MYSQL_ROOT_PASSWORD` | Chỉ cho Docker trên máy |
| `KAMY_DB` | `mysql` hoặc `file` (file JSON; test luôn dùng `file`) |
| `KAMY_DATA_DIR` | Thư mục ảnh (`assets/`), sao lưu hằng ngày (`backup/`) và dữ liệu khi `KAMY_DB=file`; trên hosting đặt ngoài thư mục code |
| `KAMY_ADMIN_USER`, `KAMY_ADMIN_PASSWORD`, `KAMY_ADMIN_EMAIL` | Tài khoản admin, tạo lúc khởi động khi DB chưa có admin. Đã có thì không đè. Admin đổi tên đăng nhập trong app thì sửa `KAMY_ADMIN_USER` theo, để sau này `KAMY_ADMIN_RESET=1` đúng tên |
| `KAMY_ADMIN_RESET` | `1`: quên mật khẩu admin. Khởi động là đặt lại tên, mật khẩu, email admin theo ba biến trên và đăng xuất các máy của admin. Xong phải bỏ biến này |
| `KAMY_ENV` | Để trống, `dev`, `demo` hoặc `prod`; giá trị khác thì server không chạy. `prod`: bản thật. Server không chạy nếu cho vào không đăng nhập, thiếu tài khoản admin (mật khẩu ≥ 12 ký tự), không dùng MySQL, hoặc `KAMY_DATA_DIR` nằm trong thư mục code |
| `KAMY_AUTH` | `none`: chỉ cho máy phát triển và test, không đăng nhập, ai vào cũng là admin |
| `KAMY_NOINDEX` | `1`: chặn công cụ tìm kiếm (demo) |
| `PORT`, `HOST` | Cổng, địa chỉ lắng nghe (mặc định trong `server/config.json`) |
| `KAMY_THEME` | Chỉ có trên nhánh `redesign` (giao diện mới, đang gác): chọn file CSS giao diện. Nhánh `dev` không dùng |

Không đưa file `.env*` lên git. Bộ biến đầy đủ của từng site Hostinger lưu ở `local/.env.hostinger-<site>` trên máy chủ dự án.

## Bảo mật: đang hở gì

| Điều đang hở | Vá ở |
|---|---|
| Quyền chi tiết, PIN, số lần đăng nhập sai | Đã vá ở kế hoạch 3 (mục API ở trên) |
| Nhân viên vẫn nhận mọi dữ liệu, kể cả giá vốn, lãi (`k_cost` chỉ ẩn trên giao diện) | Để sau |
| PIN băm SHA-256 không muối (4 số) trong DB: ai đọc được DB là đoán ra PIN | Để sau (cần đổi định dạng sao lưu) |
| Khóa đăng nhập / PIN nằm trong bộ nhớ: khởi động lại server là mở | Chấp nhận ở giai đoạn này |
| Không phân quyền theo chi nhánh | CR-047: `server/noi-lam.mjs` lọc dữ liệu gửi đi và chặn ghi theo nơi làm việc |
| Demo chạy không đăng nhập: ai có đường dẫn cũng là chủ | Có chủ ý; site chỉ chứa dữ liệu giả |
| Server không kiểm giá bán trên phiếu: nhân viên không có quyền sửa giá vẫn gửi được giá khác nếu gọi thẳng API | CR-047: `priceLock` trong `server/quyen.mjs` |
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
| `kamy-vai-dev.manabihub.me` (dev) | `dev` | Ứng dụng Node.js, file chạy `server/server.mjs`, Node 22, MySQL riêng. Mỗi lần push nhánh `dev` Hostinger tự build lại. Có đăng nhập (CR-004), chỉ dữ liệu giả |
| `fabric.manabihub.me` (demo) | `demo` | Ứng dụng Node.js, file chạy `local/server.mjs`, Node 22, MySQL của Hostinger. Mỗi lần push nhánh `demo` Hostinger tự build lại |
| Bản thật | `prod` | Chưa có, làm ở kế hoạch 4 |

Quy tắc:
- Đổi biến môi trường trên Hostinger là **thay cả bộ** và Hostinger che giá trị cũ: luôn gửi đủ mọi biến từ `local/.env.hostinger-<site>`, thiếu biến nào là mất biến đó.
- Không chạy lại công cụ tạo database tự động của Hostinger cho site đã có: nó sinh mật khẩu mới không đọc lại được.
- Sau deploy: xem trạng thái build, gọi `/api/me`, kiểm header `noindex` của demo.

Giới hạn kết nối (đo ngày 2026-12-19 trên site dev): ứng dụng chỉ phục vụ được khoảng **12 kết nối cùng lúc, tính chung mọi máy**. Mỗi tab mở app giữ một kết nối `/api/events`; đủ 12 tab thì cả site đứng, kể cả `/api/me` gọi từ mạng khác, tới khi có tab đóng. Cùng mã chạy trên máy giữ được 30 kết nối, nên giới hạn nằm ở Hostinger. Phải xử lý trước khi mở bản thật. Chưa đo site demo.

Chi tiết từng bước: skill [kamy-deploy](../.claude/skills/kamy-deploy/SKILL.md).
