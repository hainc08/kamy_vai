# Kamy vải: đặc tả chức năng (spec)

Bản app: **1797493711-8ea8** (17/12/2026), file `index.html` trong bộ này.
Đọc cùng: `02-NGHIEP-VU-CONG-THUC.md` (cách tính), `03-MO-HINH-DU-LIEU.md` (dữ liệu), `../HUONG-DAN-IT.md` (triển khai), `04-KIEM-THU.md` (kiểm thử).

## 1. Mục đích

Phần mềm quản lý cửa hàng bán vải (bán buôn, bán lẻ), dùng trên điện thoại và máy tính, nhiều người dùng chung một kho dữ liệu, cập nhật trực tiếp.

Quản lý: kho vải **theo từng cây** (mỗi cây có số mét và giá vốn riêng) và **tồn kỳ trước** (tổng số mét, không chia cây); nhập hàng từ nhà cung cấp (NCC, có giá tệ + tỷ giá, cước); bán hàng; khách trả, trả NCC; kiểm kê; giữ hàng, đặt cọc; công nợ khách, NCC, đơn vị chi phí; chi phí cửa hàng, lương; tồn quỹ tiền mặt, tài khoản; vốn ban đầu, vốn thực tế; lãi lỗ; chốt sổ cuối ngày; chi nhánh; phân quyền nhân viên; AI điền phiếu từ câu gõ, giọng nói, ảnh, PDF, Excel.

Toàn bộ giao diện tiếng Việt, tiền VND (có hiển thị ¥ cho NCC tính theo tệ).

## 2. Người dùng, quyền, mật mã chung

### 2.1. Loại người dùng
Ai cũng đăng nhập bằng **tên tài khoản** và mật khẩu, không tự đăng ký ([CR-004](change-requests/CR-004-tai-khoan-phan-quyen-viec-cat-giao.md)).
- **Admin** (chủ phần mềm; trong mã: `isOwn`): mọi quyền. Một mình admin đổi mật mã chung, khôi phục, xóa toàn bộ dữ liệu, tạo tài khoản Chủ shop. Tài khoản admin đầu tiên tạo từ biến môi trường của server.
- **Chủ shop** (`full` mà không phải `isOwn`): mọi việc của cửa hàng; tạo, phân quyền, khóa, đặt lại mật khẩu cho nhân viên. Không thấy và không đụng được tài khoản admin, chủ shop khác.
- **Quản lý** (`manager`): như chủ shop, trừ mọi việc tài khoản; không thấy danh sách, quyền, nhật ký tài khoản.
- **Quản lý chi nhánh** (`brman`, [CR-047](change-requests/CR-047-tai-khoan-chi-nhanh.md)): mọi việc trong đúng một chi nhánh; không có tài khoản, thông tin cửa hàng, thêm hoặc sửa chi nhánh, sao lưu, báo cáo tổng, dọn tin nhắn nhóm.
- **Nhân viên** (Bán hàng, Thủ kho, Kế toán): theo quyền chi tiết ở mục 2.2, lưu tại `staff/{uid}`. Riêng **Nhân viên giao**, **Nhân viên cắt** có quyền cố định: một màn việc của mình (mục 4.13, 4.14); **Chỉ xem kho** chỉ có màn Kho vải.

**Nơi làm việc** (CR-047, `staff/{uid}.place`): Cửa hàng chính, một chi nhánh, hoặc Mọi nơi. Chủ shop, admin, Quản lý luôn là mọi nơi. Người gắn một nơi: vào thẳng nơi đó, không đổi được; máy chỉ nhận dữ liệu của nơi đó, cộng số lượng tồn (không giá vốn) của nơi khác và công nợ của khách đã nối tên; server từ chối ghi vào nơi khác.

### 2.2. Danh sách quyền (key trong code)
| Nhóm | Key | Ý nghĩa |
|---|---|---|
| Kho vải | `k_edit` | Thêm, sửa mẫu vải, kiểm kho |
| | `k_cost` | Xem giá nhập, vốn, lãi |
| Nhập vải | `n_in` | Nhập vải từ NCC |
| | `n_ret` | Nhận khách trả vải |
| | `n_po` | Đơn đặt hàng NCC (CR-047) |
| Bán vải | `b_out` | Bán vải |
| | `b_price` | Sửa giá bán, cho chiết khấu; server kiểm (CR-047) |
| | `b_hold` | Giữ hàng, đặt cọc (CR-047) |
| | `b_liq` | Thanh lý, bán dưới giá vốn (CR-047) |
| Chuyển hàng, giao hàng | `t_send` | Chuyển hàng, duyệt hàng chuyển (CR-047) |
| | `g_deliv` | Lập đơn bàn giao (CR-047) |
| Khách, công nợ | `p_view` | Xem khách, công nợ |
| | `p_edit` | Thêm, sửa, xóa khách và NCC |
| | `p_pay` | Thu tiền, trả tiền |
| | `q_fund` | Bổ sung, rút quỹ (CR-047) |
| | `c_close` | Chốt sổ cuối ngày (CR-047) |
| Phiếu | `d_view` | Xem danh sách phiếu |
| | `d_edit` | Sửa phiếu (CR-047) |
| | `d_cancel` | Hủy, khôi phục phiếu |
| Chi phí, báo cáo, cài đặt | `e_edit` | Ghi chi phí |
| | `e_sal` | Lương, ứng lương (CR-047) |
| | `r_view` | Xem báo cáo |
| | `r_all` | Xem báo cáo tổng hợp mọi nơi (cần có cả `r_view`; mặc định tắt, chủ shop bật cho từng người; admin, chủ shop luôn có). Chỉ ẩn ở giao diện |
| | `a_shop` | Sửa thông tin cửa hàng |

### 2.3. Vai trò mẫu
| Vai trò | Quyền |
|---|---|
| Bán hàng (`sales`) | b_out, b_hold, b_liq, t_send, g_deliv, p_view, d_view |
| Thủ kho (`stock`) | k_edit, n_in, n_ret, n_po, t_send, d_view |
| Kế toán (`accountant`, CR-034) | k_cost, p_view, p_edit, p_pay, q_fund, c_close, d_view, e_edit, e_sal, r_view |
| Quản lý (`manager`, CR-034) | Cố định: như chủ shop, trừ mọi việc tài khoản |
| Quản lý chi nhánh (`brman`, CR-047) | Cố định: mọi quyền trong chi nhánh của mình, trừ `r_all`, `a_shop` |
| Chỉ xem kho (`viewer`, CR-034) | Cố định: chỉ màn Kho vải, không giá vốn; máy không nhận khách, phiếu, tiền |

Tài khoản lập trước CR-047 chưa có ô mới thì ô đó lấy theo quyền cũ tương ứng (bảng trong CR-047).

Chọn vai là có quyền mẫu, rồi tích thêm hoặc bớt từng quyền. Ai cũng xem được tồn kho. Đổi quyền áp dụng ngay trên máy nhân viên; đổi vai thì máy đó tự tải lại app.

### 2.4. Mật mã chung (PIN)
Một mật mã cho cả shop, lưu dạng SHA-256 (tiền tố `kv:`) ở `settings/shop.liqh`. Bắt buộc nhập khi: sửa, hủy, khôi phục phiếu (kể cả yêu cầu hủy đơn chuyển hàng); xóa bất cứ thứ gì; dừng hoặc mở lại kinh doanh một mã vải; bán dưới giá vốn (thanh lý); đổi số dư kỳ trước đã nhập; sửa số lượng tồn kho lý do "đầu kỳ"; khôi phục, xóa toàn bộ dữ liệu. Chỉ admin đổi được mật mã, hoặc đặt lại bằng "Quên mật mã?".

> Code có sẵn một mã băm mặc định (`LIQH0`) dùng khi shop chưa đặt mật mã. Khi triển khai: admin đặt mật mã mới ngay lần đầu. Từ kế hoạch 3, PIN kiểm ở máy chủ (`POST /api/pin`); trình duyệt không còn nhận mã băm. Chủ shop, nhân viên làm thao tác cần PIN mà chưa nhập PIN trong 2 phút thì máy chủ từ chối, kể cả khi gọi thẳng API. Chỉ admin không bị máy chủ đòi PIN (giao diện vẫn hỏi). Nhập sai 5 lần trong 15 phút thì khóa PIN của người đó 15 phút.
- **Ngày đã chốt sổ** ([CR-041](change-requests/CR-041-luu-phieu-an-toan.md)): ghi thêm phiếu, thu chi vào một ngày đã qua và đã chốt cũng cần mật mã, server kiểm. Hộp mật mã khi sửa, hủy nói rõ ngày đã chốt.
- **Hàng đang giữ cho khách khác** ([CR-041](change-requests/CR-041-luu-phieu-an-toan.md)): bán, chuyển, báo hàng lấn vào phải có mật mã, server kiểm.

## 3. Bố cục chung

- **Thanh dưới (7 mục)**: Kho vải (trang chủ) · Nhập vải · Bán vải · Khách, công nợ · Phiếu · Báo cáo · Tài khoản. Mục nào không có quyền thì ẩn.
- **Trên cùng**: logo "kamyvải" (về trang chủ), tên người đang dùng (bấm để **Đăng xuất**), ⚙ Cài đặt, ? Hướng dẫn, thanh chọn **chi nhánh** (nếu có chi nhánh; màu vàng khi đang ở chi nhánh).
- Hộp thoại dạng tấm trượt (sheet) có nút ‹ Quay lại, ⌂ Trang chủ.
- Gõ tiền nhanh: `85k` = 85.000, `1tr2` = 1.200.000, `2tr` = 2.000.000.
- Công cụ phụ (mở chồng lên việc đang làm): máy tính, nghe nhạc (lưu nhạc trên máy, IndexedDB `kamyvai-nhac`), mở nhanh ứng dụng ngoài (Zalo, Messenger, ChatGPT, Gemini, Drive…), hướng dẫn có hỏi AI, hướng dẫn từng bước (tour).
- Phiếu đang làm dở tự lưu nháp trên máy (localStorage `kv_draft_<uid>`), mở lại app thì hỏi khôi phục.
- **Dải cảnh báo đầu trang** ([CR-023](change-requests/CR-023-canh-bao-phieu-loi-ra-soat.md)):
  - Mất kết nối máy chủ: dải đỏ "Mất kết nối, đang thử lại", nối lại thì tự ẩn.
  - Phiếu lưu không được, vì bất kỳ lý do gì: dải "Có N phiếu chưa lưu được". Mở ra từng phiếu: loại, khách hay NCC, số tiền, giờ, lý do; nút **Làm lại** (mở lại phiếu điền sẵn; khoản thu chi, quỹ, chốt sổ thì mở đúng màn) và **Bỏ** (xác nhận). Phiếu nhớ trên máy đó (localStorage `kv_fail_<uid>`), tải lại trang vẫn còn, lưu được thì tự mất. Mất mạng giữa chừng: ghi "chưa rõ đã vào sổ chưa, xem danh sách phiếu trước khi làm lại".
  - Rà soát dữ liệu (admin, chủ shop, người có quyền hủy phiếu): "Có N mục cần rà soát", mở ra danh sách mục và nút xem phiếu ([02](02-NGHIEP-VU-CONG-THUC.md) mục 17).
- Hết phiên đăng nhập: hiện khung đăng nhập ngay trên màn đang làm, không tải lại trang, phần đang gõ giữ nguyên. Đăng nhập lại đúng tài khoản thì lưu tiếp được; tài khoản khác thì tải lại trang.
- Nhập Excel: cột nhận theo cả chữ của tiêu đề, không theo một phần chữ ("Màu" không bị nhận là "Mã"); mỗi cột chỉ dùng cho một ô.

## 4. Màn hình và chức năng

### 4.1. Kho vải (trang chủ)
- Hai nút to đầu trang: **⬇ Nhập vải**, **✂ Bán vải** ([CR-025](change-requests/CR-025-trang-chu-nhap-ban-len-tren.md)); ai không có quyền thì không thấy nút đó. Thanh menu (điện thoại ở dưới cùng, máy tính ở trên): Kho vải, **💰 Thu chi** (mục 4.12, [CR-018](change-requests/CR-018-trang-chu-thu-chi.md)), **🚚 Bàn giao** kèm số đơn đang chờ và số tin chưa đọc (mục 4.13), Khách, Phiếu, Báo cáo, Tài khoản. Nút **🏪 Chi nhánh cửa hàng** (danh sách cửa hàng chính và các chi nhánh, tồn kho từng nơi, đơn chuyển đang chờ; bấm để làm ở nơi đó) ([CR-002](change-requests/CR-002-chuyen-hang-chi-nhanh-duyet-don.md)).
- Dưới hai nút to, hàng nút nhỏ: **↩ Khách trả lại** (mở Nhập vải ở chế độ khách trả, n_ret), **⚠ Trả vải lỗi NCC** (n_in), **🔒 Chốt sổ** (p_pay hoặc r_view) ([CR-027](change-requests/CR-027-nut-nhanh-trang-chu.md)). Thiếu quyền thì ẩn nút.
- Trên cùng, trước các nút: khung **đỏ** đơn chuyển hàng mới cần duyệt (số phiếu, nơi gửi, tổng số lượng, giờ; nhiều đơn thì hiện số đơn và mở danh sách) và khung đỏ "… yêu cầu hủy đơn CK…" kèm lý do ([CR-011](change-requests/CR-011-canh-bao-trang-chu-huy-hai-ben.md)). Nơi gửi thấy khung báo khi nơi nhận không đồng ý hủy.
- Dưới đó, khung **cam nhấp nháy** "Có N đơn hàng từ chi nhánh chờ xác nhận" khi nơi nhận đã xác nhận hoặc hủy đơn chuyển của nơi đang xem; bấm để chốt (mục 4.11).
- Ô tổng: số mẫu vải, số cây, tổng mét, tiền vốn trong kho (cần k_cost). Ô đỏ: sắp hết, cây mất số, khách nợ quá hạn (bấm để xem).
- Tìm vải (mã, tên, màu); lọc Tất cả / Còn hàng / Sắp hết / Hết hàng / **Nên nhập** ([CR-029](change-requests/CR-029-nhac-nhap-lai.md): bán từ 10 trong 30 ngày, còn đủ bán 15 ngày trở xuống; thẻ mã ghi bán 30 ngày, còn đủ mấy ngày, gợi ý nhập thêm). **Xếp theo**: Mã, Tồn ít → nhiều, Tồn nhiều → ít, máy nhớ lựa chọn ([CR-028](change-requests/CR-028-sap-xep-ton-kho.md)).
- **📍 Vị trí để hàng** ([CR-031](change-requests/CR-031-vi-tri-de-hang.md)): mỗi mẫu một ô ghi tự do cho từng nơi (VD: Kệ A2), tối đa 60 chữ, sửa ở thẻ mẫu vải không hỏi mật mã. Hiện trên thẻ mã, thẻ mẫu vải, màn Bán vải khi chọn mã, ô Tìm mã hàng của người giao.
- Bảng kho theo mã + màu: **Theo cây** (số cây + số mét), **📦 Tồn kỳ trước** (cột cam; bấm để nhập/sửa tổng mét + giá vốn; cho nhiều màu một lần; gõ 0 để bỏ; cột tự ẩn khi đã bán hết), **Tổng còn**.
- Có chi nhánh thì mỗi mã có thêm dòng **tổng mọi nơi**: số còn ở từng nơi, hàng đang chuyển, Tổng ([CR-010](change-requests/CR-010-tong-ton-moi-noi.md)). Hết hàng, Sắp hết vẫn tính theo nơi đang làm.
- Ô lệnh AI (gõ, nói, đính kèm) + hàng 📌 lệnh ghim (lưu theo máy). Ở Kho, Nhập vải, Bán vải, lệnh "khách trả lại …" luôn mở phiếu **Khách trả lại**, "nhập …" mở phiếu nhập từ NCC, điền sẵn để xem lại rồi mới lưu; đang nhập dở phiếu loại kia thì hỏi trước ([CR-038](change-requests/CR-038-lenh-khach-tra-lai.md)). "bán cho …" luôn mở Bán vải, kể cả gõ ở Nhập vải; Bán vải đang sửa phiếu cũ thì không chuyển, đang làm dở việc khác (đơn giao, chuyển kho, lấy hàng giữ) thì hỏi trước ([CR-039](change-requests/CR-039-lenh-ban-o-man-nhap.md)).
- Nút **📥 Số dư kỳ trước** (mở trung tâm số dư kỳ trước, xem 4.9).
- **Thẻ mẫu vải** (fabView): mã, tên, giá bán, số cây, số mét từng màu, giá vốn trung bình; danh sách từng cây (lô, số thứ tự, số mét còn, giá vốn, mất số); giá vốn **từng đợt nhập**; ô **tổng mọi nơi** và bảng "🏪 Hàng ở các nơi" (có cột Đang chuyển) khi có chi nhánh, chỉ số lượng, không có giá vốn nơi khác; nút Sửa thông tin, Kiểm kê, Kiểm 1 cây, Trả NCC, 📦 Tồn kỳ trước, **✏️ Sửa số lượng tồn kho**.
- **Thêm, sửa mẫu vải**: mã, tên, chất liệu, khổ, đơn vị (m, yd, kg), giá nhập, giá lẻ, giá sỉ (không bắt buộc, CR-033), các màu, mức báo sắp hết, ảnh. Mã đã có phiếu, cây vải hoặc phần giữ hàng (kể cả phiếu đã hủy) thì khóa, không sửa được; không có nút xóa mẫu vải, server cũng từ chối ([CR-017](change-requests/CR-017-dung-kinh-doanh-ma-vai.md)).
- **Kg/m, cước 1 m, giá vốn chuẩn** ([CR-046](change-requests/CR-046-kg-met-cuoc-gia-von-chuan.md)): form mẫu vải có hàng khổ × gam/m² = kg/m, × giá cước 1 kg = cước 1 m; khối giá có đơn vị nhập, quy đổi yard, giá tệ hoặc tiền Việt. Ra **giá vốn chuẩn** 1 đơn vị kho, điền sẵn khi nhập tồn đầu kỳ, tồn kỳ trước (sửa được). Lô nhập sau không đổi giá vốn chuẩn.
- **🗑 Xóa mẫu này** ([CR-030](change-requests/CR-030-xoa-ma-vai-tao-nham.md)): chỉ khi mẫu chưa từng có cây vải, phiếu (kể cả đã hủy), giữ hàng, đơn giao, việc cắt; cần PIN; server cũng chặn.
- **Dừng kinh doanh mã này** (k_edit, cần PIN): chỉ khi hết hàng ở mọi nơi, không còn hàng đang chuyển, không còn phần khách đang giữ; chưa đủ thì báo còn bao nhiêu, ở đâu. Mã đã dừng không còn ở Kho, các ô chọn mã, gợi ý AI, file tồn kho; phiếu cũ, báo cáo, công nợ không đổi. Riêng phiếu Khách trả vẫn chọn được mã đã dừng. Hàng quay về (khách trả, hủy phiếu bán, khôi phục phiếu nhập) thì mã tự kinh doanh lại và app báo.
- **Mã vải không trùng** ([CR-009](change-requests/CR-009-khong-trung-ma-hang.md)): mỗi mã một mẫu, dùng chung mọi nơi. So mã bỏ qua hoa thường, dấu, khoảng trắng, chấm, gạch (`K01` = `k-01`). Áp dụng ở Kho, Nhập vải, AI điền nhanh, số dư kỳ trước; server từ chối cả gói nếu hai máy cùng tạo một mã. Mẫu đã trùng từ trước không bị gộp, vẫn sửa được thông tin khác; khôi phục sao lưu (admin) không kiểm trùng.
- **Kiểm kê**: cả mẫu (bỏ tích cây không còn, gõ số đo thực tế, chọn lý do) hoặc 1 cây (số đo mới / cây đã hết). Sinh phiếu kiểm kho (`adj`).
- **Cây mất tem / mất số**: đánh dấu mất số (cây hiện đỏ, vẫn bán được), sau ghi số đo, app gợi ý cây mất số có số cũ gần nhất; lệch ghi phiếu kiểm kho.
- **✏️ Sửa số lượng tồn kho**: chọn Tăng/Giảm, số mét từng màu (tăng thì gõ giá vốn), chọn lý do: "Phát sinh thêm hàng tồn kho đầu kỳ" (vào Vốn ban đầu, không vào lãi lỗ, cần PIN) hoặc "Phát sinh bình thường" (vào lãi lỗ). Có phiếu ghi lại, hủy phiếu là trả về số cũ.
- **Phiếu đang sửa dở** ([CR-041](change-requests/CR-041-luu-phieu-an-toan.md)): dải đỏ, nút **Sửa tiếp** và **Đưa về như cũ** (mật mã).
- Danh sách mẫu vải hiện 50 thẻ đầu, **Xem thêm** từng 50 ([CR-040](change-requests/CR-040-chon-ma-vai-nhanh.md)).
- **Tem QR cây vải** ([CR-043](change-requests/CR-043-tem-qr-cay-vai.md)): in tem từng cây từ thẻ mẫu vải; **Kiểm kê bằng tem** quét từng cây, báo cây còn thiếu, không tự đổi tồn.

### 4.2. Nhập vải
Ba chế độ: **Nhập từ NCC**, **Khách trả lại**, (trả NCC đi từ trang NCC/thẻ vải).
- Khung **AI điền nhanh** (gõ, nói, 📎 ảnh tem, phiếu giao hàng, PDF, Excel).
- Gõ (hoặc AI đọc ra) mã đã có: hiện khung "Mã K01 đã có" kèm tên, ảnh, tồn; phải bấm **Nhập thêm vào mã này** hoặc **Đổi mã khác** mới lưu được. Mở từ nút Nhập thêm ở thẻ mẫu vải và phiếu khách trả thì không hỏi ([CR-009](change-requests/CR-009-khong-trung-ma-hang.md)). Mã đã dừng kinh doanh: báo rõ, không cho nhập tới khi mở lại (CR-017).
- Mỗi khối mẫu vải: mã (mã mới tự tạo mẫu), tên, ảnh, đơn vị Yard/Mét/Kg; mỗi màu gõ số từng cây (`50 48 52` = 3 cây).
- Giá 1 đơn vị bằng VND, hoặc **tệ + tỷ giá**; **cước**: số kg × giá 1 kg (hoặc gõ thẳng). Giá vốn 1 mét tự tính, đã gồm cước. Yard tự đổi ra mét (hệ số mặc định 0,9144, sửa được).
- **Kiểm số kg** ([CR-046](change-requests/CR-046-kg-met-cuoc-gia-von-chuan.md)): phần cước có 5 ô khổ, gam/m², kg/m, giá cước, cước 1 m, không bắt buộc. Mã chưa có thông tin thì điền ở đây và lưu vào mã; mã đã có thì hiện sẵn, sửa ở thẻ mẫu vải. Dưới ô số kg hiện số kg chuẩn của số mét đang nhập; số thật nhiều hơn thì **đỏ**, ít hơn thì **xanh lam**, kèm số kg và % lệch. Chỉ để so, không tự ghi cước. Phiếu nhập lưu và hiện lại kết quả này.
- "+ Thêm mẫu vải khác vào phiếu". Chọn NCC (+ Mới), số tiền đã trả ngay (Chưa trả / Trả đủ / số), tiền mặt hay chuyển khoản, ngày nhập, ghi chú. Phiếu mới luôn mở ở **chưa trả, tiền mặt** (CR-022).
- **Cước vận chuyển ghi nợ cho**: đơn vị vận chuyển (tab Chi phí) hoặc NCC khác. Khi đó có **hai ô thanh toán riêng**: Trả bên bán vải và Trả bên vận chuyển, mỗi ô có cách trả và số còn nợ riêng; để trống là chưa trả. Trả vận chuyển quá tiền cước thì chặn. Trả bên bán vải nhiều hơn tiền phiếu (kể cả khi chỉ có một ô) thì cảnh báo, vẫn tiếp tục thì phần dư trừ vào nợ cũ ([CR-007](change-requests/CR-007-thanh-toan-rieng-ncc-van-chuyen.md)).
- **Phải đủ tên và giá** ([CR-008](change-requests/CR-008-bat-buoc-du-thong-tin-phieu.md)): mỗi mẫu vải có mã, số cây, giá lớn hơn 0 (giá tệ thì có tỷ giá); phiếu có NCC (khách trả thì có khách). Có cước mà chưa có NCC thì phải chọn đơn vị vận chuyển. Thiếu thì không tới bước kiểm tra: hiện một danh sách đủ mọi điểm thiếu, ô thiếu viền đỏ, bấm dòng nào tới ô đó, điền tới đâu danh sách bớt tới đó. Áp dụng cả phiếu AI điền, phiếu đang sửa, phiếu trả NCC, phiếu bán và phiếu chuyển. Phiếu cũ thiếu thông tin vẫn xem, in được. Tồn đầu kỳ không áp dụng.
- Bước kiểm tra → Lưu. Tiền hiện ¥ trước, VND bên cạnh khi có giá tệ.
- **Tạo mã liên tục**: lưu xong một phiếu nhập từ NCC có tạo ít nhất 1 mã mới thì app hỏi "Đã tạo mã [MÃ]. Bạn có muốn tạo mã mới tiếp không?" (hộp hỏi của app, không dùng hộp thoại trình duyệt). Không áp dụng cho Khách trả lại và phiếu chỉ nhập thêm mã có sẵn (vẫn hiện hóa đơn như mục 4.4).
  - **Có, tạo mã tiếp**: mở phiếu nhập mới, giữ nguyên thông tin phiếu vừa lưu (tên vải, đơn vị nhập, hệ số quy đổi, các màu, số từng cây, giá, tệ/tỷ giá, cước, giá bán, lô, NCC, đơn vị vận chuyển, ngày, ghi chú); **để trống ô Mã vải, ảnh vải và tiền đã trả**, con trỏ đặt sẵn ở ô Mã vải. Chỉ giữ các khối là mã mới. Lưu tiếp thành phiếu riêng (số phiếu mới, không ghi đè phiếu trước).
  - **Không, về trang chủ**: về Kho vải.
  - **Xem phiếu vừa lưu**: mở hóa đơn phiếu vừa lưu (PDF, Zalo, sửa, hủy như mục 4.4).
- **Đơn đặt hàng NCC** ([CR-044](change-requests/CR-044-don-dat-hang-ncc.md)): lập đơn (NCC, mã, màu, số lượng, giá, ngày hẹn), theo dõi đã về bao nhiêu, quá hẹn tô đỏ; **Hàng về, lập phiếu nhập** điền sẵn. Không đổi tồn, nợ, vốn cho tới khi có phiếu nhập.
- Phiếu nhập vừa lưu có nút in tem QR từng cây ([CR-043](change-requests/CR-043-tem-qr-cay-vai.md)).

### 4.3. Bán vải
- Chế độ **Bán cho khách** / **🚚 Chuyển hàng đi chi nhánh** (ở chi nhánh: **↩ Trả hàng, chuyển hàng**), chỉ hiện khi có chi nhánh. Chọn khách (+ Mới), hoặc tự chọn **Khách lẻ** (không chọn sẵn; phải trả đủ); chưa chọn thì không lưu được; hoặc **🏪 nơi nhận** (chuyển hàng nội bộ, giá 0, chỉ số lượng; luồng duyệt ở mục 4.11). Có khung cam "đơn hàng từ chi nhánh chờ xác nhận" như trang chủ.
- Thêm vải bằng lệnh (`K01 đen 12,5`, `K01 đen 2 cây`, câu tự nhiên cho AI) hoặc chọn mẫu → màu (chọn nhiều màu một lần).
- Mặc định **bán nguyên cây** (tích từng cây, "✓ Xong, thu gọn"); **Cắt lẻ**: gõ số mét, app chọn cây ngắn nhất đủ dài. Có thể bán từ **tồn kỳ trước** (ô cam "📦 TỒN KỲ TRƯỚC", ước "≈ N cây", 95 yard/cây).
- **Số m thực tế từng cây** sửa được: thiếu → hao hụt, dư → lợi nhuận phát sinh.
- Giá bán bắt buộc gõ (gợi ý mờ; khách cũ tự điền giá lần trước). Người không có quyền **Sửa giá bán**: ô giá khóa, tự điền giá lần trước của khách, khách mới hoặc khách lẻ thì giá niêm yết (giá lẻ) của mẫu, khách sỉ thì giá sỉ. Mẫu chưa có giá thì app nhắc báo chủ shop.
- **Nhớ giá theo khách**: chọn khách và mã vải (màu) thì giá tự điền là giá của **lần bán hoặc lần sửa phiếu gần nhất** của đúng mã đó cho đúng khách đó (theo thời điểm lưu phiếu; phiếu sửa giữ ngày gốc nhưng ghi thêm lúc sửa `edAt`, nên giá đã sửa thành giá nhớ mới). Giá này dùng cho mọi phiếu sau tới khi có lần bán/sửa mới hơn. Ưu tiên cùng màu, không có thì cùng mã khác màu. Bỏ qua phiếu thanh lý, dòng giá 0 và phiếu chuyển hàng nội bộ. Khách mới để trống, trừ khi khách có nhóm giá (dòng dưới). Người bán sửa tay trên phiếu đang làm thì giữ số đã sửa; đổi sang khách khác thì giá tự điền cũ bị xóa và điền lại theo khách mới.
- **Giá lẻ, giá sỉ** ([CR-033](change-requests/CR-033-gia-le-gia-si.md)): mẫu vải có giá lẻ (`price`) và giá sỉ (`priceSi`); khách có nhóm giá Lẻ hoặc Sỉ. Tự điền: giá lần gần nhất của khách → giá theo nhóm → để trống. Khách sỉ mà mẫu chưa có giá sỉ thì để trống. Khách chưa chọn nhóm: như cũ. Giá tự điền đổi theo khi giá mẫu vải hay nhóm khách đổi lúc phiếu đang mở. Khách trả lại: khách có nhóm gợi ý giá đã bán gần nhất → giá theo nhóm; khách khác gợi ý giá lẻ.
- Áp dụng ở cả cửa hàng chính (xưởng) và từng chi nhánh: mỗi nơi nhớ giá theo phiếu bán và khách của nơi đó (mục 4.11). Giá bán theo khách của từng đơn vị là riêng, không dùng chung giữa xưởng và chi nhánh, chỉ lưu giá lần bán gần nhất (chốt 18/12/2026, [CR-001](change-requests/CR-001-phieu-ban-ngon-ngu-co-chu.md)).
- Phí **🚚 vận chuyển**, **🤝 hoa hồng (cò)**: số tiền, người nhận, mặc định **ghi nợ**, đổi được sang trả ngay. Trống cả tên và tiền thì bỏ qua; có một thì phải đủ cả hai (áp dụng cả phiếu chuyển hàng).
- Tính tiền: chiết khấu, **Khách đưa** (để trống = ghi nợ cả phiếu; "Khách trả đủ"), tiền mặt/chuyển khoản (+ ảnh chứng từ).
- Bán **dưới giá vốn** bị chặn, nhập PIN để lưu thành phiếu **Thanh lý**.
- **📌 Đặt cọc, giữ hàng**: tiền cọc, cách trả, ngày hẹn lấy; kho báo "đang giữ"; khách lấy → làm phiếu bán, cọc tự trừ; hủy giữ (PIN, lý do): trả cọc / giữ cọc / khách bỏ cọc.
- **Ô chọn mẫu vải** ([CR-040](change-requests/CR-040-chon-ma-vai-nhanh.md)): khung chọn có ô gõ tìm, 50 mã đầu, xem thêm từng 50.
- **Ngày bán** ([CR-042](change-requests/CR-042-ngay-phieu-ban.md)): mặc định hôm nay, chọn được ngày trước; phiếu, tiền, phí cùng ngày đó.
- **Quét tem** ([CR-043](change-requests/CR-043-tem-qr-cay-vai.md)): quét QR trên cây để thêm nguyên cây vào phiếu.
- Bấm lưu thì đọc lại số mét mới nhất từ server; thiếu thì báo mã nào còn bao nhiêu ([CR-041](change-requests/CR-041-luu-phieu-an-toan.md)).

### 4.4. Sau khi lưu phiếu
Hóa đơn hiện ngay: Copy gửi Zalo, 📄 PDF, 📊 Excel, **Sửa phiếu** (PIN: hủy phiếu cũ, mở phiếu mới điền sẵn; phiếu, tiền, phí **giữ ngày giờ của phiếu gốc**, số phiếu thêm `-2`, [CR-022](change-requests/CR-022-chinh-sau-chay-thu.md)), **Hủy phiếu** (PIN và **lý do bắt buộc**: chọn nhanh Nhập sai, Khách đổi ý, Hàng lỗi, Trùng phiếu hoặc gõ; vải về kho, tiền, nợ tính lại; áp dụng mọi loại phiếu, mọi nơi; sửa phiếu không hỏi lý do, [CR-012](change-requests/CR-012-ly-do-huy-phieu.md)), ảnh hóa đơn, chứng từ của phiếu (thêm vào phiếu cũ; sửa phiếu vẫn giữ ảnh). Phiếu nhập có cước của đơn vị khác: hóa đơn, PDF, Excel ghi đã trả và còn nợ riêng từng bên; sửa phiếu điền lại đúng hai ô, hủy phiếu bỏ cả hai khoản.

### 4.5. Khách, công nợ
- 4 tab: **Khách hàng**, **Nhà cung cấp**, **Chi phí** (đơn vị vận chuyển, người nhận hoa hồng, khác), **🧾 Chi phí cửa hàng**.
- Ô tổng trên cùng; bấm ô nào cũng mở **📒 Sổ công nợ**: danh sách theo người (tìm tên/SĐT, Còn nợ / Tất cả); bấm người → bên trái các đơn mua, bên phải các khoản trả, cuối trang Tổng mua / Đã trả / Còn nợ; nút Thu/Trả tiền, Sao kê PDF/Excel, + Thêm khách/NCC.
- Trang một người: nợ hiện tại, lịch sử, Thu tiền khách / Trả tiền NCC / Trả tiền, trả lại tiền khách, NCC hoàn tiền, Trả vải lỗi (NCC: giá mặc định là giá vải trên phiếu nhập, không gồm cước; ghi được chi phí vận chuyển của lần trả, CR-022), Sao kê, **Nhắc nợ** (tin soạn sẵn kèm số tài khoản; Copy, Zalo, SMS), Sửa (tên, SĐT, địa chỉ, ghi chú, nợ đầu kỳ, với NCC: **Tính nợ theo** Tiền Việt / Tệ + tỷ giá).
- Dòng **Khách lẻ** đầu danh sách khách ([CR-037](change-requests/CR-037-lich-su-khach-le.md)), có khi shop đã bán không ghi tên: mở ra lịch sử phiếu bán, phiếu trả của khách lẻ, lọc theo thời gian, tìm được. Từ lịch sử của khách nào, kể cả khách lẻ, bấm phiếu rồi **Sửa phiếu** (mật mã).
- **Tên không trùng** ([CR-016](change-requests/CR-016-doi-tac-rieng-tung-noi-khong-trung-ten.md)): tên khách, NCC, người nhận chi phí là duy nhất ở **mọi nơi, mọi loại**. So bỏ qua hoa thường, khoảng trắng, chấm, gạch; dấu tiếng Việt thì phân biệt ("Hùng", "Hưng"). Không đặt được tên "Khách lẻ". Trùng thì báo ngay dưới ô tên, chỉ nêu tên và nơi. Áp dụng ở mọi chỗ thêm, sửa tên và nhập nợ đầu kỳ (dòng trùng hiện chữ đỏ, không ghi gì cho tới khi sửa); server kiểm lại. Tên đã trùng từ trước: có nhãn "trùng tên", vẫn bán, thu tiền, nhập nợ được; sửa thông tin thì phải đổi tên.
- **Cùng một người ở hai nơi**: hai tên riêng, nối với nhau (lúc đặt tên trùng app hỏi, hoặc nút **Nối với tên ở nơi khác**; mỗi nơi một tên trong nhóm; chỉ nối cùng loại). Trang người đó và sổ công nợ có thêm khung **chỉ xem** cho từng nơi kia: số nợ, phiếu, các lần trả. Không cộng hai số nợ; báo cáo, vốn, quỹ không đọc khung này. Xem cần `p_view`, nối và bỏ nối cần thêm `p_edit`.
- **Nhóm giá** của khách: Chưa chọn, Khách lẻ, Khách sỉ (CR-033); cần `p_edit` hoặc `b_price` mới đặt được, server cũng chặn.
- Khách quá hạn nợ (mặc định 30 ngày, đổi ở ⚙) báo đỏ.
- **📥 Nhập … đầu kỳ** ở mỗi tab: số nợ cạnh từng tên, ngày chốt, thêm người mới; đổi số đã có cần PIN.
- Tab **🧾 Chi phí cửa hàng**: + Ghi chi phí (loại, số tiền, nội dung, ngày, cách trả, ảnh, trả cho ai, trả ngay hay ghi nợ), **👥 Lương nhân viên** (ngày công/tháng, mỗi người lương tháng, ngày nghỉ; danh sách nhớ theo chi nhánh), **Chi phí cố định** hằng tháng (nhắc đầu tháng, bấm một lần ghi), kỳ xem riêng, tổng, danh sách. **Ứng lương** ([CR-036](change-requests/CR-036-ung-luong.md)): mỗi nhân viên có ô ứng, xác nhận là lưu ngay thành khoản chi lương của ngày đó, ô ẩn đi; từng lần ứng ghi chữ nhỏ dưới tên; còn lại trừ tiền ứng, âm thì chữ đỏ có dấu −, chuyển trừ tháng sau.
- Khoản chuyển khoản chưa có ảnh chứng từ báo đỏ.
- AI gặp tên chưa có: nút **＋ Tạo khách "tên"** / **＋ Tạo NCC**.

### 4.6. Phiếu
Danh sách mọi phiếu, lọc loại (Nhập, Bán, Khách trả, Trả NCC, Thanh lý, Kiểm kho, Thu chi, Đầu kỳ, Chuyển kho), thời gian, tìm (số phiếu, khách, mã vải); phiếu nhập ghi riêng nợ tiền vải và nợ cước; xuất PDF/Excel; **Nhật ký** (ai hủy kèm lý do, khôi phục, sửa, xóa, giữ hàng, chốt sổ, nhắc nợ, phân quyền, sao lưu…).

**Đã hủy** ([CR-015](change-requests/CR-015-khoi-phuc-phieu-da-huy.md)): mục lọc riêng, xếp theo giờ hủy: số phiếu, loại, khách hoặc NCC, số tiền, lý do, người và giờ hủy. Bấm vào xem đủ nội dung cũ, các thay đổi sẽ xảy ra ở kho, công nợ, quỹ, và nút **Khôi phục phiếu** (quyền Hủy phiếu + PIN).
- Phiếu trở lại đúng số, ngày, nội dung, khoản tiền, chi phí cũ, rồi rời mục Đã hủy. Trọn gói: thiếu một điều kiện thì báo rõ thiếu gì và không ghi gì.
- Điều kiện: khách, NCC, mẫu vải còn; cây của phiếu bán, trả NCC, chuyển hàng còn đủ số mét; phiếu bán từ hàng cọc thì cọc còn đang giữ; phiếu kiểm kho thì số mét cây chưa đổi từ lúc hủy.
- Đơn chuyển hàng: chỉ nơi gửi khôi phục, đơn về bước chờ nơi nhận duyệt với số đã gửi, hàng lại rời kho nơi gửi.
- Bấm **Sửa phiếu** mà chưa lưu: phiếu cũ nằm ở đây với lý do "Đang sửa, chưa lưu", khôi phục được (phần đang sửa trên máy đó được bỏ). Đã lưu phiếu mới: ghi "Đã thay bằng phiếu …", chỉ xem.
- Phiếu thuộc ngày đã chốt sổ: cảnh báo nên chốt lại ngày đó. Phiếu hủy trước khi có tính năng này không có ở đây. Giữ hàng đã hủy không khôi phục được.

### 4.7. Báo cáo
Xếp thành khung:
1. **💼 Vốn, tiền**: 3 thẻ dọc: 💰 Tồn quỹ (tổng; ô tiền mặt | tài khoản; bổ sung, rút, đặt lại; lịch sử quỹ gồm cả tiền thu, chi từ phiếu; chạy ngay từ phiếu đầu tiên, chưa nhập số dư đầu thì có dòng nhắc, [CR-013](change-requests/CR-013-ton-quy-tu-chay.md)), 🏁 Vốn ban đầu (tiền + hàng kỳ trước | công nợ kỳ trước; bấm mở trung tâm số dư kỳ trước), 📊 Vốn thực tế (tiền, hàng, khách nợ; shop còn nợ; sau khi trừ công nợ; tăng/giảm so với vốn ban đầu; "Vốn thực tế tính thế nào").
   - **Rút ra** phải chọn lý do: Chi tiêu cá nhân, Chủ lấy lãi, Việc chung ngoài shop, Trả nợ riêng, Cho mượn, Khác (Khác phải ghi chú). Lịch sử quỹ có tổng **Đã rút theo lý do**; bảng Vốn thực tế có dòng "Chủ đã rút khỏi shop từ trước đến nay" chỉ để biết, không trừ thêm; lãi lỗ không đổi ([CR-026](change-requests/CR-026-rut-tien-co-ly-do.md)).
2. **📈 Kết quả kinh doanh**: chọn thời gian; 4 ô doanh thu thuần, lãi gộp, chi phí, lợi nhuận ròng; bảng lãi lỗ chi tiết; 📏 Chênh lệch số mét khi bán.
3. Dòng tiền, công nợ hiện tại (bấm mở sổ công nợ), hòa vốn, vải bán chạy, khách mua nhiều.
4. **🔐 Chốt sổ cuối ngày**: số phiếu, tiền bán, số mét, khách nợ thêm, thu, chi (tiền mặt và CK riêng), tiền mặt đầu ngày, đếm két, khớp/dư/thiếu; Copy Zalo, PDF, Excel.
5. **📷 Chứng từ CK**: gom ảnh chuyển khoản theo kỳ, hạng mục; PDF (bảng kê + 2 ảnh/trang), Excel.
Xuất PDF/Excel cho báo cáo, theo phạm vi đang xem; ở cửa hàng chính có thêm phần Toàn hệ thống.

**Báo cáo có chi nhánh** ([CR-014](change-requests/CR-014-bao-cao-tong-hop-chi-nhanh.md)):
- **Ở chi nhánh**: chỉ số của chi nhánh đó, đủ các khung như trên.
- **Ở cửa hàng chính** (cần `r_all`): trên cùng là khung **🏢 Toàn hệ thống**, luôn hiện: 4 số lớn (doanh thu thuần, lợi nhuận ròng theo thời gian chọn; tồn quỹ, vốn hàng hiện tại), mỗi nơi một dòng (điện thoại: mỗi nơi một thẻ), dòng **🚚 Hàng đang chuyển** và dòng Tổng. Không có `k_cost` thì không hiện lợi nhuận, vốn hàng. Bấm tên chi nhánh thì app chuyển sang nơi đó và mở báo cáo (đang có phiếu làm dở thì hỏi trước); bấm cửa hàng chính thì đổi sang xem riêng cửa hàng chính.
- Nút **Tất cả** (mặc định) / **Chỉ cửa hàng chính**: mọi khung bên dưới tính theo lựa chọn, tên phạm vi ghi ở đầu từng khung; nhớ theo máy (localStorage `kv:rscope`).
- Xem **Tất cả** thì chỉ xem: nhập, rút, xem lịch sử quỹ, số dư kỳ trước, chốt sổ, chứng từ CK, sổ công nợ đều hỏi **Làm ở nơi nào?** trước.
- Chưa có chi nhánh: không có khung này.

### 4.8. Tài khoản (admin, chủ shop)
- **Danh sách**: mọi tài khoản mình quản được, nhóm theo vai trò, mỗi nhóm ghi số người; tên, tên tài khoản, lần cuối mở app, nhãn Đã khóa; ô tìm khi có hơn 8 người; **+ Tạo tài khoản** ([CR-005](change-requests/CR-005-man-tai-khoan-giong-kamy-home.md)).
- **Chi tiết** (bấm vào một người): máy tính hai cột (trái: vai trò và quyền; phải: thông tin, mật khẩu, khóa), điện thoại một cột. Mỗi khối lưu riêng: **Lưu thông tin** (tên đăng nhập, tên hiển thị, email), **Lưu quyền** (vai trò, quyền; mỗi nhóm quyền ghi số đang tích), **Đặt lại mật khẩu**; **Khóa tài khoản**, mở khóa. Đặt lại mật khẩu hoặc khóa thì mọi máy của người đó bị đăng xuất ngay. Đang sửa dở mà rời màn bằng nút Danh sách thì hỏi lại.
- **Tạo tài khoản** (hộp nổi; quyền theo mẫu của vai, chỉnh ở màn chi tiết sau khi tạo): tên tài khoản (3–30 ký tự: chữ không dấu, số, `.`, `-`, `_`; không trùng), tên hiển thị, email (bắt buộc với chủ shop, được trùng), vai, **nơi làm việc** (khi đã có chi nhánh, bắt buộc chọn; CR-047), mật khẩu ban đầu (ít nhất 6 ký tự).
- Nhân viên và chủ shop không có nút đổi hay quên mật khẩu; báo người quản lý đặt lại. Admin tự đổi mật khẩu của mình, phải gõ mật khẩu đang dùng.
- **Xóa tài khoản**: hỏi mật mã, mọi máy của người đó bị đăng xuất, không khôi phục được; phiếu và nhật ký cũ vẫn giữ tên người làm. Nghỉ tạm thì khóa. Mọi thao tác ghi vào nhật ký.

### 4.9. Cài đặt ⚙
- Thông tin cửa hàng: tên, SĐT, địa chỉ, dòng cuối hóa đơn, số tài khoản, hạn nợ (ngày), …
- Đổi mật mã chung / Quên mật mã (chỉ admin thấy).
- **Phiếu bán vải** ([CR-001](change-requests/CR-001-phieu-ban-ngon-ngu-co-chu.md)):
  - **Ngôn ngữ phiếu bán**: Tiếng Việt (mặc định), English, 中文. Đổi chữ in sẵn trên phiếu bán gửi khách: tên phiếu, nhãn cột, các dòng tổng, chi tiết cây, chữ ký, đơn vị (tiếng Trung: 米, 公斤, 码), tiền ghi "VND". Áp cho xem phiếu, PDF, Excel, Copy gửi Zalo. Không dịch dữ liệu người dùng gõ (tên vải, màu, tên khách, ghi chú, dòng cuối hóa đơn), không đổi phiếu nhập/trả/chuyển/kiểm kho và màn hình thao tác. Lưu trong `settings/shop.saleLang`, dùng chung mọi máy.
  - **Cỡ chữ màn Bán vải và phiếu bán**: thanh kéo 70–160% (mặc định 100%). Phóng màn Bán vải, khung xem phiếu bán (bảng rộng thì cuộn ngang trong phiếu) và chữ trên PDF phiếu bán (trang hẹp lại rồi in phóng to, vẫn khổ A4). Lưu trong `settings/shop.saleFs` (0,7–1,6), dùng chung mọi máy.
- **🗂 Mã dừng kinh doanh** (CR-017): mã, tên, ảnh, ngày dừng, người dừng, có ô tìm; dùng chung mọi nơi. Bấm vào xem thông tin mẫu và các phiếu cũ của mã ở mọi nơi; nút **Kinh doanh lại** (k_edit, cần PIN).
- **🏪 Chi nhánh**: thêm, sửa (tên, địa chỉ, SĐT in trên phiếu). Mỗi chi nhánh có nút **👤 Tạo tài khoản cho …** (người quản tài khoản), mở hộp tạo tài khoản đã chọn sẵn nơi (CR-047).
- Tài khoản không có quyền `a_shop` (mọi tài khoản gắn một nơi) chỉ thấy phần Cài đặt của riêng máy, không thấy các mục trên (CR-047).
- **📥 Số dư đầu kỳ**: ngày chốt; tồn kho đầu kỳ từ Excel mẫu (mã, tên, đơn vị, màu, số mét từng cây hoặc `10x50`, giá vốn, giá bán; cột "Tồn kỳ trước" cho tổng không chia cây) hoặc ảnh sổ (AI đọc); công nợ đầu kỳ từ Excel mẫu (loại Khách/NCC/Chi phí, tên, SĐT, số nợ, ngày, ghi chú; NCC có tệ + tỷ giá).
- **📥 Số dư kỳ trước** (trung tâm): 💵 tiền mặt kỳ trước, 🏦 tài khoản kỳ trước, 📦 hàng tồn kho kỳ trước, 👥 khách nợ, 🏭 nợ NCC, 🚚 chi phí còn nợ → Vốn ban đầu.
- 💾 Sao lưu toàn bộ dữ liệu (Excel), ♻ Khôi phục (admin; chỉ khi đã xóa hết dữ liệu, CR-022), 🗑 Xóa toàn bộ dữ liệu (admin, PIN + gõ `XOA HET`; giữ thông tin cửa hàng, mật mã, tài khoản).

### 4.10. AI
- Lệnh theo mẫu chạy không cần AI (parser trong app): `K01 đen 50 48 52` (nhập 3 cây), `K01 đen 12,5` (bán 12,5 m), `K01 đen 2 cây`.
- Câu tự nhiên, giọng nói, ảnh, PDF, Excel → AI trả JSON → app **điền sẵn** phiếu, người dùng kiểm rồi mới lưu.
- Hỏi kho ("vải đen còn bao nhiêu mét?"), xuất file ("xuất excel tồn kho", "gửi pdf công nợ chị Lan").
- Đọc ảnh sổ cũ cho số dư đầu kỳ; hỏi đáp trong Hướng dẫn.
- Khi AI bận: bảng dự phòng, chép lệnh sang ChatGPT/Gemini…, dán câu trả lời về, xem trước, làm theo.
- **Trò chuyện chỉ đường** ([CR-045](change-requests/CR-045-tro-chuyen-chi-duong.md)): gõ hoặc nói tên khách, NCC, mẫu vải, số phiếu, nhân viên, chi nhánh hay tên việc thì hiện nút mở đúng trang, không cần AI. Tìm ở mọi nơi, chỉ trong quyền của người hỏi. Mọi vai đều có, kể cả người giao, người cắt (chỉ việc của mình). Không tự lưu, sửa, xóa.

### 4.11. Chi nhánh
Mỗi nơi (cửa hàng chính, từng chi nhánh) có kho, phiếu, khách, công nợ, chi phí, tồn quỹ, báo cáo riêng; mẫu vải dùng chung. Chọn nơi đang xem lưu theo máy (localStorage `kv_br`); tài khoản gắn một nơi (CR-047) thì cố định ở nơi đó. Còn tài khoản gắn với chi nhánh thì chưa xóa được chi nhánh. Bấm mã vải xem tồn từng màu ở mọi nơi; danh sách chi nhánh (🏪 ở trang chủ) có tổng tồn từng nơi.

**Quyền chuyển hàng** (CR-047): `t_send`. Chỉ có `t_send` mà không có `b_out` thì màn Bán vải mở thẳng ở chế độ chuyển hàng. Tài khoản gắn một nơi chỉ làm bước của nơi mình.

**Chuyển hàng, trả hàng giữa các nơi** ([CR-002](change-requests/CR-002-chuyen-hang-chi-nhanh-duyet-don.md)), duyệt hai bước:
1. **Nơi gửi lập phiếu** ở Bán vải, chế độ chuyển: chọn nơi nhận, chỉ số lượng (giá 0). Chi nhánh trả hàng về cửa hàng chính chọn **lý do trả** (hàng lỗi, hàng hỏng, không bán được, khác). **🚚 Chi phí vận chuyển**: đơn vị vận chuyển (chọn hoặc + Mới), số tiền, Ghi nợ đơn vị vận chuyển (mặc định) hoặc Trả ngay (tiền mặt/chuyển khoản); có tiền thì phải có tên và ngược lại; ghi vào chi phí vận chuyển của nơi gửi. Chi phí vận chuyển chỉ phát sinh ở đây, lúc nơi gửi lập phiếu (chốt 18/12/2026). Lưu: hàng **rời kho nơi gửi ngay** (đang chuyển), **chưa vào kho nơi nhận**. Trạng thái `wait`.
2. **Nơi nhận duyệt**: đầu trang chủ của nơi nhận hiện khung **đỏ** (không còn ở màn Nhập vải, CR-011) "Có N đơn chuyển hàng mới cần duyệt". Bấm: từng cây sửa **số nhận thực tế** (không quá số gửi), hoặc **↩ Trả về kho (lỗi/hỏng)**; ghi chú (không có chi phí vận chuyển ở bước này). Rồi **Xác nhận đã nhận** (`recv`) hoặc **Hủy đơn** (`rej`, bắt buộc ghi lý do).
3. **Nơi gửi chốt**: trang chủ và màn Bán vải nơi gửi hiện khung **cam nhấp nháy** "Có N đơn hàng từ chi nhánh chờ xác nhận". Bấm: so số gửi, số nhận từng cây, cây trả về, ghi chú, rồi **Xác nhận, hoàn tất đơn**. Lúc này mới cập nhật tồn: số nhận vào kho nơi nhận (cây mới cùng mã, màu, giá vốn), phần thiếu và cây trả về cộng lại cây ở nơi gửi (`done`). Đơn bị hủy: toàn bộ về lại kho nơi gửi, phiếu ghi **Đã hủy** (`cx`), chi phí vận chuyển ghi kèm bị bỏ.
- Xem phiếu chuyển hiện trạng thái và nút làm bước tiếp theo; danh sách phiếu có nhãn trạng thái.
- **Nơi gửi hủy đơn chưa xong** (CR-011): chỉ là **yêu cầu hủy** (`ask`; quyền hủy phiếu, PIN, lý do). Đơn bị khóa, tồn và tiền chưa đổi. Nơi nhận bấm khung đỏ, trả lời **Đồng ý hủy** (hàng về nơi gửi, phiếu ghi Đã hủy và vẫn nằm trong danh sách) hoặc **Không hủy, giữ đơn** (đơn về bước đang làm dở, nơi gửi được báo kèm ghi chú). Nơi gửi **rút lại** được trong lúc chờ.
- Hủy đơn chuyển, dù bên nào hủy: bỏ chi phí vận chuyển ghi kèm, cả phần đã trả và ghi nợ; app nhắc tự ghi lại ở Chi phí cửa hàng nếu xe đã chạy.
- Đơn chuyển đã hủy khôi phục được ở nơi gửi (mục 4.6), đi lại từ bước chờ duyệt.
- Phiếu đã xong hủy như cũ, không cần bên kia đồng ý: chỉ khi nơi nhận chưa bán, chuyển tiếp hay kiểm kho cây nào. Phiếu chuyển cũ (không có trạng thái) coi như đã xong.

### 4.12. Thu chi
[CR-018](change-requests/CR-018-trang-chu-thu-chi.md). Vào từ nút ở trang chủ; cần `p_pay` hoặc `e_edit`.
- Trên cùng: tổng thu, tổng chi trong kỳ, tồn quỹ tiền mặt và tài khoản.
- Danh sách mọi dòng tiền của quỹ; lọc loại (khách trả, trả NCC, trả vận chuyển và hoa hồng, hoàn tiền, chi phí, chi đầu tư, thu khác, góp và rút quỹ), tiền mặt hay chuyển khoản, thời gian, tìm tên. Xuất PDF, Excel theo bộ lọc.
- Nút: Thu tiền, Trả tiền, + Ghi chi phí, **Ghi nhiều khoản**, **+ Thu khác**, Lương, Chi phí cố định, Góp và rút quỹ. Các nút cũ ở Khách, công nợ và Báo cáo vẫn dùng được, cùng dữ liệu.
- Chỉ có `e_edit`: chỉ thấy chi phí, đầu tư, thu khác, không thấy tồn quỹ và tiền của khách, NCC.

### 4.13. Bàn giao
[CR-019](change-requests/CR-019-ban-giao-bao-hang-phieu-giao.md). Vào từ nút ở trang chủ; mỗi nơi có đơn riêng.
1. **Báo hàng trở** (`g_deliv`; tài khoản gắn một nơi chỉ chọn được người giao, người cắt của nơi mình hoặc của mọi nơi, CR-047): khách hoặc chi nhánh nhận, vải, số cây hoặc mét, bên vận chuyển, cước, địa chỉ, ghi chú. Không có giá. Kho chưa trừ, kho hiện "đang chờ giao"; bán vượt thì cảnh báo.
2. **Phiếu giao hàng**: đơn hiện ngay ở đây. Người lập đơn phải chọn **người giao** hoặc **Shop tự giao** mới xác nhận được (shop chưa có tài khoản giao thì không hỏi); sau đó chỉ chủ shop đổi được. Đơn có người giao bị khóa, và đơn cũ chưa chọn, nằm ở "Chưa giao cho ai" ([CR-021](change-requests/CR-021-ban-giao-chon-nguoi-giao-nguoi-giao-lap-don.md)). Người giao sửa số thực tế, bấm **Hoàn thành** (kho trừ lúc này) hoặc **Không giao được** kèm lý do.
3. **Chốt**: đơn đi khách do chủ shop xác nhận, điền giá (gợi ý giá lần trước), sửa lần cuối, thành phiếu bán. Đơn đi chi nhánh thành phiếu chuyển ngay khi người giao hoàn thành, rồi theo mục 4.11. Không có người giao thì chủ shop chốt một bước. Cước ghi nợ bên vận chuyển lúc này.
4. **Lịch sử**: đơn bàn giao và cả phiếu bán, phiếu chuyển lập thẳng; số báo và số chốt cạnh nhau, lệch thì tô màu; ai làm, lúc nào. Hủy, trả lại đều phải ghi lý do.
5. **Tự giao, bỏ qua bước báo hàng** (CR-021), chỉ cho đơn đi khách: Nhân viên giao bấm **+ Lập đơn giao**, nhân viên bán hàng chọn **Tôi tự giao** khi báo hàng. Điền khách, vải, số lượng thật, không có giá. Lưu là kho trừ ngay, đơn vào "Chờ xác nhận" để chủ shop sửa, điền giá, chốt; chủ shop trả lại hoặc hủy thì hàng về kho. Máy người giao tự lưu nháp 48 giờ, và nhắc (không chặn) khi lấy vào hàng đang giữ hoặc chờ giao.
6. **Nhắn tin nhóm**: admin, chủ shop, Quản lý, Kế toán, Bán hàng, Thủ kho ở mọi nơi; chỉ chữ, chia theo ngày, tìm được, báo số tin chưa đọc. Người gửi xóa tin mình; chủ shop, admin xóa mọi tin, **xóa hết** một lần, hoặc đặt hạn **tự xóa** sau 1, 3, 7, 30, 90 ngày (ban đầu: không tự xóa). Xóa tin không đụng đơn, phiếu, kho, tiền ([CR-020](change-requests/CR-020-don-tin-nhan-nhom.md)).

Vai **Nhân viên giao** chỉ có màn Đơn giao của mình, không nhận giá, công nợ, cước, tin nhắn nhóm. Khi bấm lập đơn thì máy họ tải tên khách và số còn của từng cây.

**Tìm mã hàng, kênh bán** ([CR-024](change-requests/CR-024-nguoi-giao-tim-hang-kenh-ban.md)):
- Màn Đơn giao và màn lập đơn của người giao có ô **Tìm mã hàng**: gõ mã hoặc tên, ra từng màu còn bao nhiêu, ở nơi nào, lô, cây số mấy; phần đang giữ cho khách, đang chờ giao trừ riêng; vị trí để hàng từng nơi (CR-031). Chỉ xem, không có giá, giá vốn, không sửa được.
- Đơn giao có ô **Kênh bán** như màn Bán vải: có sẵn kênh đầu danh sách, đổi được, không bắt chọn ([CR-025](change-requests/CR-025-trang-chu-nhap-ban-len-tren.md)) (mặc định: Tại shop, Zalo, Facebook, TikTok, Shopee, Khác; chủ shop sửa danh sách ở Cài đặt). Chủ shop chốt thì kênh đi theo sang phiếu bán, sửa được lúc chốt. Phiếu bán lập thẳng có ô Kênh bán, mặc định Tại shop. Màn người giao không hiện khổ vải (CR-025).

### 4.14. Việc cắt
[CR-004](change-requests/CR-004-tai-khoan-phan-quyen-viec-cat-giao.md) đợt 2. Chỉ có khi shop đã tạo ít nhất một tài khoản **Nhân viên cắt**; chưa có thì mọi màn như cũ.
1. **Sinh việc**: đơn bàn giao, phiếu bán lập thẳng, phiếu chuyển lập thẳng có phần **cắt lẻ** thì có đúng một việc cắt; hàng nguyên cây thì không.
2. **Giao việc**: admin, chủ shop chọn người cắt và lời dặn lúc báo hàng, lúc tính tiền, hoặc sau đó trong đơn, trong phiếu, trong **Bàn giao → Việc cắt**. Người khác lập thì việc nằm ở "Chưa giao cho ai", nút Bàn giao ở trang chủ hiện số việc này cho chủ shop. Bán hàng, Thủ kho chỉ xem.
3. **Trạng thái**: Chờ cắt → Đang cắt → Đã cắt. Người cắt bấm Bắt đầu, rồi Đã cắt xong kèm ghi chú (không sửa số mét). Chủ shop bấm xong hộ, mở lại khi hàng chưa giao, đổi người (việc về Chờ cắt). **Số cắt thật** ([CR-035](change-requests/CR-035-nguoi-cat-ghi-so-met-that.md)): lúc Đang cắt, người cắt sửa được số mét thật từng phần. Đơn bàn giao: số này điền sẵn cho người giao và màn chốt đơn. Phiếu lập thẳng: chỉ ghi thêm để đối chiếu. Số chốt là số người xác nhận cuối cùng lưu trên phiếu.
4. **Liên quan tới đơn**: chưa cắt xong thì người giao chưa bấm Hoàn thành được. Chủ shop chốt đơn, nơi nhận nhận hàng thì việc tự xong. Đổi phần cắt lẻ của đơn thì phải cắt lại, giữ người cắt. Hủy đơn, hủy phiếu thì bỏ việc; khôi phục phiếu thì việc về bước cũ. Sửa phiếu thì giữ người cắt cũ và cây đã chọn.
5. Khóa, xóa tài khoản người cắt: việc chưa xong về "Chưa giao cho ai". Còn việc dở thì không đổi vai được.

Việc cắt không đổi kho, tiền hay công thức nào. Vai **Nhân viên cắt** chỉ có màn Việc cắt của mình (Tổng cần làm, Đang làm, Chưa làm; việc xong trong ngày), không nhận giá, tên khách, công nợ, tin nhắn nhóm.

## 5. Xuất file
PDF (jsPDF + html2canvas), Excel (SheetJS): hóa đơn, sao kê công nợ (bảng ¥ và đ cạnh nhau cho NCC tệ), tồn kho, danh sách phiếu, báo cáo (cửa hàng chính có phần Toàn hệ thống), chốt sổ, chứng từ, sao lưu. **In nhiệt** ([CR-032](change-requests/CR-032-in-nhiet-hoa-don-tem.md)): từ trang phiếu, khổ K80 hoặc K58, in hóa đơn hoặc tem dán gói (tem không có giá); in thẳng, lưu ảnh hoặc PDF đúng khổ.
