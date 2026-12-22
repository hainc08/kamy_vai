# CR-036: Ứng lương nhân viên

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: đã làm xong trên dev 22/12/2026
- **Gộp qua dev**: 22/12/2026

## Nguyên văn yêu cầu

> 10           mục lương nhân viên thêm ô ứng lương, mỗi 1 lần bấm số tiền ấn vào sẽ xác nhận xong và ẩn đi các lần sau cũng thế, số tiền ngày ứng sẽ chú thích nhở ở dưới tên nhân viên ứng lương, tổng tiền cuối tháng sẽ trừ đi khoản này sau mới đên số tiền còn lại nếu âm lương sẽ hiện mầu đỏ và phím - đằng trước

Hiện nay: khung 👥 Lương nhân viên (`web/js/48-luong-nhan-vien.js`) chỉ có lương tháng, ngày nghỉ, còn lại; còn lại không bao giờ âm.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Ô ứng lương cho từng nhân viên | Không có | Mỗi người có ô **Ứng lương**: gõ số tiền, bấm **Xác nhận ứng**, hỏi lại một lần rồi lưu ngay; ô ẩn đi, lần sau bấm **💵 Ứng lương** để mở lại | Không |
| 2 | Chú thích dưới tên | Không có | Dưới tên có dòng chữ nhỏ cho từng lần: ngày và số tiền, ví dụ "Ứng 05/12: 500.000 đ". Mỗi dòng có nút bỏ khi ghi nhầm (hỏi mật mã như mọi việc xóa) | Không |
| 3 | Cuối tháng trừ tiền ứng | Không có | Còn lại = lương tháng − ngày nghỉ × lương ngày − tổng đã ứng chưa trừ | Không |
| 4 | Âm thì hiện đỏ, có dấu − | Còn lại nhỏ nhất là 0 | Còn lại âm hiện chữ đỏ, dấu − ở trước | Phần âm tháng sau tính thế nào: xem dưới |

Người viết CR tự chọn, chủ dự án sửa được:
- Mỗi lần ứng là một khoản chi lương ghi **đúng ngày ứng**, chọn tiền mặt hoặc chuyển khoản, nên quỹ giảm ngay hôm đó. Khoản lương cuối tháng chỉ ghi phần còn lại, nên tổng chi lương vẫn đúng, không trừ hai lần.
- Người bị âm thì tháng này không nhận thêm; phần âm **chuyển sang trừ vào lương tháng sau**, có dòng "Âm tháng trước". Không lấy phần âm của người này trừ vào tiền trả người khác.
- Khoản ứng được trừ ở lần ghi lương kế tiếp. Xóa khoản lương đó thì các khoản ứng trở lại "chưa trừ".
- Nhận người theo tên. Đổi tên nhân viên khi còn tiền ứng chưa trừ thì app nhắc, không tự bỏ khoản ứng.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.5; `docs/02` mục 10; `docs/03` mục 6
- Công thức: thêm tiền ứng, phần âm vào "còn lại"; quỹ và lãi lỗ giữ công thức cũ; không có tiền ứng thì mọi số như cũ
- Quyền: không đổi (`e_edit` ghi chi phí; xóa cần mật mã)
- Giao diện: `web/js/48-luong-nhan-vien.js`

## Nghiệm thu

- [ ] Ứng hai lần: dưới tên có đủ hai dòng, ô nhập ẩn đi sau mỗi lần, quỹ giảm ngay
- [ ] Ghi lương tháng: số tiền bằng lương trừ ngày nghỉ, trừ tiền ứng; tổng chi lương của tháng đúng bằng lương phải trả
- [ ] Ứng quá lương: còn lại đỏ, có dấu −; tháng sau trừ tiếp đúng một lần
- [ ] Xóa khoản lương thì tiền ứng trở lại chưa trừ

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | nhánh `feat/cr-036-ung-luong` | 22/12/2026 | Test `test/core/ung-luong.test.mjs`, `test/features/ung-luong.test.mjs` |
| prod | | | |
