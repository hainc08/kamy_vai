# Thiết kế CR-004: tài khoản, phân quyền, việc cắt và đơn giao

- **Yêu cầu gốc**: [CR-004](../../change-requests/CR-004-tai-khoan-phan-quyen-viec-cat-giao.md) (các ý 1–17, bảng quyền, nghiệm thu)
- **Trạng thái**: chờ chủ dự án duyệt. Chưa code.

## 1. Mục đích

Chủ shop cần mỗi người làm vào bằng tài khoản riêng, chỉ thấy và làm đúng phần việc của mình, và biết việc cắt, giao đang tới đâu.

- **Phải đạt**: server tự chặn sai quyền; người cắt, người giao không nhận được giá, công nợ; chủ shop cấp và thu hồi tài khoản mà không cần người làm phần mềm.
- **Không làm**: gửi email, quên mật khẩu, tài khoản theo chi nhánh, thu hộ tiền, lương theo mét cắt.
- **Coi là hỏng nếu**: người bán phải bấm nhiều hơn hẳn khi bán lẻ bình thường, hoặc số tồn, tiền, công nợ đổi theo trạng thái cắt, giao.

## 2. Các cách làm

### 2.1. Làm trên demo bằng cách nào

Demo đang chạy mã cũ (`local/server.mjs`, một file `index.html`): không kiểm PIN, không kiểm quyền chi tiết ở server, không khóa khi đoán sai mật khẩu. Chức năng hai bên đã ngang nhau (CR-001 đến CR-003 có ở cả hai).

| Cách | Được | Mất |
|---|---|---|
| **A. Đưa mã `dev` sang `demo`, rồi làm CR trên đó (đề xuất)** | Viết một lần; bản khách duyệt chính là bản sẽ chạy thật; demo có ngay các lớp bảo vệ ở server | Demo đổi file chạy một lần trên Hostinger; DB demo tự nâng cấp (có sao lưu trước) |
| B. Viết riêng trên mã cũ của demo, sau đó viết lại trên `dev` | Không đổi cấu hình demo | Viết hai lần, phải vá thêm PIN, quyền, khóa đăng nhập vào mã sắp bỏ; hai bản dễ lệch nhau |

Với cách A, thứ tự "demo ok rồi mới sang dev" giữ nguyên: nhánh `feat/cr-004-…` tách từ `dev`, đẩy lên `demo`, chủ dự án báo ok thì mới gộp vào `dev`.

### 2.2. Lưu tài khoản

Chọn cách A của CR: tài khoản ở bảng riêng trên server. Tạo bảng **mới** thay vì sửa bảng `users`, để không đụng dữ liệu cũ. Tài khoản email cũ không dùng tiếp: hiện chỉ có dữ liệu thử, chưa có bản thật.

## 3. Tài khoản và đăng nhập (đợt 1)

### 3.1. Dữ liệu

`server/db/003-tai-khoan.sql`:

| Bảng | Cột |
|---|---|
| `accounts` | `uid` (khóa), `username` (duy nhất, chữ thường), `name`, `email`, `role`, `locked`, `salt`, `hash`, `created_at`, `created_by` |
| `account_sessions` | `token` (khóa), `uid`, `created_at` |

- `role`: `admin`, `owner` (chủ shop), `sales`, `stock`, `cutter`, `shipper`.
- Quyền chi tiết của `sales`, `stock` vẫn ở `staff/<uid>.rights`, để máy nhân viên tự cập nhật như hiện nay. `staff` chỉ được ghi qua API tài khoản; ghi thẳng bị từ chối với mọi vai. Bỏ `invites`.
- Kho file (`KAMY_DB=file`, dùng cho test) và sao lưu hằng ngày có cùng dữ liệu này. Sao lưu Excel không có tài khoản.

### 3.2. Quy tắc

- Tên tài khoản: `^[a-z0-9][a-z0-9._-]{2,29}$` sau khi bỏ khoảng trắng hai đầu và đổi sang chữ thường. Không đổi được sau khi tạo.
- Mật khẩu: 6–200 ký tự, lưu dạng băm như hiện nay. Email: bắt buộc, đúng dạng, được trùng.
- Đăng nhập sai: cùng một câu "Sai tài khoản hoặc mật khẩu" cho tên không có, mật khẩu sai và tài khoản bị khóa. Giữ mức khóa hiện có (5 lần/15 phút).
- Khóa hoặc đặt lại mật khẩu: xóa mọi phiên, đóng kết nối đang mở; máy đó về màn đăng nhập.
- Không ai tự khóa được mình. Vai admin không tạo được từ giao diện.

### 3.3. Admin đầu tiên

`KAMY_ADMIN_USER`, `KAMY_ADMIN_PASSWORD`, `KAMY_ADMIN_EMAIL`: lúc khởi động, chưa có admin thì tạo. Quên mật khẩu admin: đổi `KAMY_ADMIN_PASSWORD`, đặt `KAMY_ADMIN_RESET=1`, khởi động lại, rồi bỏ biến đó. Bỏ `OWNER_EMAILS`, `KAMY_OWNER_PASSWORD`, `KAMY_SIGNUP`. `KAMY_ENV=prod` đòi đủ ba biến admin, mật khẩu ≥ 12 ký tự.

### 3.4. API

| Đường dẫn | Ai | Việc |
|---|---|---|
| `POST /api/login` `{username,password}` | – | Đăng nhập |
| `GET /api/me` | đã đăng nhập | `{uid,username,name,role}` |
| `GET /api/accounts` | admin, chủ shop | Danh sách, không có `salt`, `hash`. Chủ shop chỉ nhận member |
| `POST /api/accounts` | admin, chủ shop | Tạo |
| `POST /api/accounts/<uid>` | như trên | Đổi tên hiển thị, email, vai, quyền, khóa, mở khóa |
| `POST /api/accounts/<uid>/password` | như trên | Đặt lại mật khẩu; admin đổi được của chính mình, phải gõ mật khẩu cũ |

Chủ shop gọi vào tài khoản admin hay chủ shop: 403. Mỗi thao tác do server ghi vào nhật ký, không kèm mật khẩu. Đổi vai sang cắt, giao khi còn việc dở thì báo lỗi, yêu cầu giao lại việc trước.

### 3.5. Màn Tài khoản (thay màn Nhân viên)

```
Tài khoản                              [+ Tạo tài khoản]
┌──────────────────────────────────────────────────────┐
│ Nhân viên cắt 1   nv_cat      [Nhân viên cắt]        │
│ mở lần cuối 10:20   [Sửa] [Đặt lại mật khẩu] [Khóa]  │
│ Bán hàng 1        banhang1    [Bán hàng]  Đã khóa    │
└──────────────────────────────────────────────────────┘
```

Tạo: tên tài khoản, tên hiển thị, email, vai, mật khẩu (có nút hiện). Vai Bán hàng, Thủ kho có thêm các ô quyền đang có. Màn đăng nhập chỉ còn hai ô và dòng "Quên mật khẩu thì báo chủ shop".

### 3.6. PIN

- Chỉ admin đổi, đặt lại PIN. Server từ chối mọi lệnh ghi `settings/shop` làm đổi PIN nếu không phải admin.
- Server đòi PIN với chủ shop giống nhân viên (`needsPin`), chỉ admin được miễn.
- Khôi phục từ file và xóa toàn bộ dữ liệu: chỉ admin, server kiểm bằng API riêng cho hai việc này. Nút chỉ hiện với admin.

## 4. Việc cắt và đơn giao (đợt 2)

### 4.1. Dữ liệu: bảng `jobs`

Mã `<mã phiếu>-cut` hoặc `<mã phiếu>-ship`: mỗi phiếu tối đa một việc cắt, một đơn giao.

| Trường | Ý nghĩa |
|---|---|
| `kind`, `move`, `no`, `br` | Loại việc, phiếu, số phiếu, nơi bán |
| `to`, `toName` | Người nhận; rỗng = chưa giao cho ai |
| `st` | Cắt: `wait` → `doing` → `done`. Giao: `wait` → `done`. Hủy phiếu: `cancel` |
| `lines` | Mã, tên vải, màu, số lượng, đơn vị, cây cần cắt. **Không có giá** |
| `note` | Ghi chú cho người cắt, người giao; ô riêng, vì ghi chú phiếu có thể nói chuyện tiền nợ |
| `cust`, `phone`, `addr` | Chỉ ở đơn giao |
| `waitCut` | Đơn giao đang chờ cắt; do server tự tính |
| `at`, `by`, `startAt`, `doneAt` | Thời điểm, người lập |

### 4.2. Luật ở server

- Người cắt, người giao chỉ đọc được `jobs` có `to` là mình, trạng thái khác `cancel`, và tên cửa hàng. Không đọc bảng khác, không xem ảnh.
- Họ chỉ ghi được bước kế tiếp của việc mình. Đơn giao còn `waitCut` thì chưa sang `done` được.
- `to` chỉ admin, chủ shop đặt, đổi, và chỉ khi việc chưa `done`. Đổi người lúc đang cắt thì việc về `wait`. Người cũ mất việc khỏi màn hình ngay.
- Chỉ giao được cho tài khoản đúng vai và không bị khóa.
- Việc được tạo cùng gói ghi với phiếu bán, hủy cùng gói với lệnh hủy phiếu: không có phiếu thiếu việc hay việc mồ côi.
- Sửa phiếu: việc mới giữ người nhận của việc vừa bị hủy, kể cả khi Bán hàng là người sửa; trạng thái bắt đầu lại từ `wait`.

### 4.3. Ở hộp Tính tiền của phiếu bán

```
✂ Cắt vải (phiếu có 2 dòng cắt lẻ)   Người cắt: [Chưa giao cho ai ▾]
☐ Cần giao hàng                      Người giao: [Chưa giao cho ai ▾]
   Địa chỉ giao: [……]   Ghi chú cho người cắt, giao: [……]
```

- Phần cắt chỉ hiện khi có dòng cắt lẻ. Bán hàng thấy "Chủ shop sẽ giao việc" thay cho ô chọn người.
- Không chọn gì thì bấm lưu như cũ, không thêm bước nào.
- Phiếu nguyên cây, không giao: không sinh việc.

### 4.4. Giao việc và theo dõi

- Trang chủ của chủ shop hiện khung "Có N việc chưa giao cho ai" khi có; bấm vào là danh sách để chọn người.
- Phiếu bán và danh sách phiếu có nhãn: Chờ cắt, Đang cắt, Đã cắt, Chờ giao, Đã giao.
- Hủy hoặc sửa phiếu đang cắt, đã cắt hay đã giao: câu hỏi PIN nói rõ trạng thái đó.

### 4.5. Màn của người cắt, người giao

```
✂ Việc cắt — Nhân viên cắt 1        🚚 Đơn giao — Nhân viên giao
[Tổng cần làm 3][Đang 1][Chưa 2]    [Tổng 5][Chưa giao 3][Đã giao 2]
B261219-101500                      B261219-101500   Chờ cắt
K01 Kaki · Đen · 12,5 m             Khách A · 📞 gọi · địa chỉ
  cắt từ cây 3                      K01 Kaki · Đen · 12,5 m
[Bắt đầu cắt]                       [Đã giao]
▸ Đã cắt hôm nay (4)
```

- Bấm vào một con số thì lọc theo số đó. Việc cũ nhất nằm trên cùng.
- Không có thanh menu dưới; chỉ có nút đăng xuất. Việc mới tự hiện ra.
- "Hôm nay" theo giờ Việt Nam, tính từ `doneAt`.
- Bấm nhầm: người làm không lùi được; chủ shop mở lại việc từ phiếu.

## 5. Đưa lên demo

1. Sao lưu DB demo.
2. Đặt biến môi trường: bỏ `KAMY_AUTH=none`, thêm ba biến admin, `KAMY_ENV=demo`. Giữ `KAMY_NOINDEX=1`.
3. Đổi file chạy sang `server/server.mjs`, đẩy nhánh `demo` **khi chủ dự án đồng ý**.
4. Admin tạo tài khoản mẫu ngay trên demo. Mật khẩu gửi riêng.

Quay lại: trả nhánh `demo` về commit trước và file chạy cũ. Bảng mới không ảnh hưởng mã cũ.

## 6. Kiểm thử

- Server: bảng vai × thao tác; chủ shop động vào admin; PIN với chủ shop; mất phiên khi khóa, đặt lại; tên hoa/thường, trùng; dữ liệu gửi cho vai cắt, giao được so **toàn bộ**, không chỉ vài trường.
- Giao diện: tạo tài khoản, đăng nhập từng vai, bán có cắt và giao, hai người cắt, sửa và hủy phiếu giữa chừng, ở khung 375 và 1366.
- DB: nâng cấp từ cấu trúc hiện tại trên MySQL 8.4 và MariaDB (`npm run test:db`).
- Golden master số liệu không đổi. Ảnh chụp giao diện đổi ở màn Tài khoản, soát từng thay đổi.
- Test cũ đăng nhập bằng email chuyển sang tên tài khoản.
- `/security-review` trước khi gộp vào `dev`.

## 7. Cần chủ dự án quyết định

1. **Cách làm trên demo** (mục 2.1): đề xuất A.
2. **LT-002**: vai Bán hàng hiện không lưu được phiếu cho khách mới, vì ô giá bị khóa mà chưa có giá lần trước. Đề xuất: tự điền giá niêm yết của mẫu vải; mẫu chưa có giá niêm yết thì báo nhờ chủ shop. Không xử lý thì tài khoản Bán hàng gần như không bán được cho khách mới.

## 8. Giới hạn đã biết

- Hostinger chịu khoảng 12 kết nối cùng lúc. Demo ít người thì đủ; phải sửa trước bản thật ([05](../../05-KIEN-TRUC.md)).
- Bán hàng, Thủ kho vẫn tải về giá vốn, giao diện chỉ ẩn đi.
