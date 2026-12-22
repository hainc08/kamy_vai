# CR-025: Trang chủ đưa Nhập vải, Bán vải lên trên; kênh bán của người giao như màn Bán vải; bỏ khổ vải

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã duyệt 22/12/2026, đã cập nhật spec
- **Gộp qua dev**: đã, 22/12/2026

## Nguyên văn yêu cầu

> kênh bán giống như giao diện bán hàng của cửa hàng chí là được, phần size bỏ qua,
> Ở giao diện chính đổi vị trí cho thu chi và bàn giao xuống dưới, đẩy thanh công cụ nhập vải và bán vải lên

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Kênh bán như màn bán hàng của cửa hàng chính | CR-024: người giao lập đơn phải chọn kênh, ô để trống | Ô Kênh bán của người giao giống màn Bán vải: có sẵn kênh đầu danh sách (Tại shop), đổi được, không bắt chọn. Danh sách kênh giữ như CR-024, chủ shop sửa ở Cài đặt | Không (đã hỏi, chủ dự án chọn "Như Bán vải") |
| 2 | Phần size bỏ qua | CR-024: hiện khổ vải khi chọn vải và trong kết quả tìm | Bỏ hẳn: không hiện khổ ở màn người giao, server không gửi khổ cho máy người giao | Không |
| 3 | Đổi chỗ Thu chi, Bàn giao xuống dưới; Nhập vải, Bán vải lên | Trang chủ: 3 nút to Thu chi, Chi nhánh, Bàn giao; Nhập vải, Bán vải ở thanh menu (điện thoại: thanh dưới cùng; máy tính: thanh trên) | Đổi chỗ hẳn: nút to đầu trang chủ là **Nhập vải**, **Bán vải** (Chi nhánh cửa hàng giữ nguyên chỗ); thanh menu có **Thu chi**, **Bàn giao** đứng ở chỗ cũ của Nhập vải, Bán vải. Số đơn chờ, tin chưa đọc của Bàn giao hiện trên nút ở thanh menu | Không (đã hỏi, chủ dự án chọn "Đổi chỗ hẳn") |

Người viết CR tự chọn, chủ dự án sửa được:
- Người không có quyền nhập hay bán thì không thấy nút to tương ứng, như thanh menu trước đây; không có quyền Thu chi, Bàn giao thì không thấy nút ở thanh menu.
- Việc này đảo lại một phần CR-018 (hồi đó Thu chi lên trang chủ, Nhập, Bán ở thanh menu). Test của CR-018 đã sửa theo bố cục mới.
- Ô đếm của Bàn giao (đơn chờ, việc cắt, tin chưa đọc) trên điện thoại xếp dọc ở góc phải trên nút, trên máy tính đứng sau chữ; cập nhật ở mọi màn, không chỉ ở trang chủ.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.1, 4.13
- Công thức, golden master số liệu: không đổi
- Ảnh chụp giao diện (golden master): đổi đúng trang chủ và thanh menu, màn khác không đổi
- Quyền: không đổi chỗ ghi; `server/giao.mjs` bỏ khổ trong dữ liệu tồn của người giao
- Giao diện: `web/index.html`, `web/app.css`, `web/js/86-nhan-vien-phan-quyen.js`, `29-ban-giao.js`, `87-man-don-giao.js`, hướng dẫn `66-…`
- Test: các test bấm Nhập vải, Bán vải ở thanh menu chuyển sang mở màn

## Nghiệm thu

- [x] Trang chủ: hai nút to Nhập vải, Bán vải ở đầu, bấm vào đúng màn; Chi nhánh cửa hàng ngay dưới
- [x] Thanh menu (điện thoại, máy tính): Kho vải, Thu chi, Bàn giao, Khách, Phiếu, Báo cáo, Tài khoản; Bàn giao có số đơn chờ
- [x] Nhân viên không có quyền: không thấy nút tương ứng
- [x] Người giao lập đơn: ô Kênh bán có sẵn Tại shop, gửi được không cần chọn; đổi kênh thì đơn lưu kênh đã đổi
- [x] Màn người giao không còn chữ "Khổ"

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | merge feat/cr-025-trang-chu-kenh-ban | 22/12/2026 | 612/612 test; review độc lập: không có lỗi nặng; đã sửa lời hướng dẫn Thu chi, nút Chi nhánh để ô trống khi nhân viên chỉ có một quyền. Để sau: điện thoại có đủ 3 ô đếm (đơn, việc cắt, tin) thì che bớt chữ Bàn giao |
| prod | | | |
