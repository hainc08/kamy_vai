# CR-033: Giá lẻ, giá sỉ theo nhóm khách

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án (chọn từ danh sách gợi ý, mục 8)
- **Trạng thái**: đã duyệt 22/12/2026, đã cập nhật spec
- **Gộp qua dev**: 22/12/2026

## Nguyên văn yêu cầu

> Việc nhỏ
>  1 . Làm
> 2  . Tôi sẽ vận hành rồi sửa sau
> 3. Viêc trên cho hiện lên giao diện chính
> 4.làm theo
> 5 . Làm
> 6 .làm
> 7. Làm
> 8 . Làm
> 9. Làm
> 10  làm
> 11. Để tự điền tự do theo tên gọi riêng
> 12 vẫn làm vậy, công thức giá vốn lúc nào cũng ở con số sấp xỉ, vì thường nhập nợ lâu lâu mới trả tỉ giá tệ thay đổi theo ngày, chấp nhận việc sai số này trừ khi trả tiền luôn sẽ ko có sai số
> 13 . Làm sau khi vận hành

(Trả lời danh sách gợi ý so sánh với kamy_home, 22/12/2026. Số thứ tự theo danh sách gợi ý.)

Hiện nay: mỗi mẫu vải có một giá bán (`fabrics.price`); app nhớ giá lần bán gần nhất của từng khách; khách mới để trống ô giá.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Mỗi mẫu vải có giá lẻ và giá sỉ | Một giá bán | Giá bán hiện có thành **Giá lẻ**, thêm ô **Giá sỉ** (`fabrics.priceSi`), không bắt buộc | Không |
| 2 | Khách thuộc nhóm Lẻ hoặc Sỉ | Không có nhóm | Khách hàng có ô **Nhóm giá**: Chưa chọn, Khách lẻ, Khách sỉ (`partners.tier`) | Không |
| 3 | Tự điền giá theo nhóm | Chỉ nhớ giá lần trước | Thứ tự: giá lần bán gần nhất cho đúng khách đó → giá theo nhóm → để trống như cũ. Đổi khách thì điền lại; người bán đã sửa tay thì giữ | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Khách chưa chọn nhóm (gồm mọi khách cũ và Khách lẻ không tên) giữ nguyên cách làm hiện nay, không tự điền gì mới.
- Khách sỉ mà mẫu chưa có giá sỉ thì để trống, không lấy giá lẻ, kẻo tính nhầm.
- Người không có quyền sửa giá (`b_price`): khách sỉ lấy giá sỉ, còn lại lấy giá lẻ như giá niêm yết hiện nay.
- Giá dùng chung mọi chi nhánh như giá bán hiện nay.
- Giá máy tự điền đổi theo khi mẫu vải đổi giá hoặc khách đổi nhóm lúc phiếu còn mở. Giá trên phiếu cũ đang sửa, phần hàng khách đã giữ thì không đổi.
- Khách trả lại: khách có nhóm thì gợi ý giá đã bán gần nhất cho khách đó, rồi giá theo nhóm; khách chưa chọn nhóm vẫn gợi ý giá lẻ.
- Người không có quyền sửa khách (`p_edit`) lẫn sửa giá (`b_price`) thì không đặt được nhóm giá khi tạo khách mới, kẻo tự lấy được giá sỉ. Server cũng chặn.
- Nhóm giá ghi riêng cho tên ở từng nơi; nối hai tên không chép nhóm giá.
- Tạo mẫu mới ngay ở màn Nhập vải chỉ có ô Giá lẻ; giá sỉ ghi ở Kho, sửa mẫu vải. File xuất tồn kho chỉ có giá lẻ.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.1, 4.3, 4.5; `docs/02` (thứ tự gợi ý giá); `docs/03`
- Công thức: thêm hàm chọn giá, không đổi số đã lưu
- Quyền: `server/quyen.mjs` chặn đổi `partners.tier` khi thiếu cả `p_edit` và `b_price`
- Giao diện: `20-kho`, `22-doi-tac`, `24-nhap-vai`, `26-ban-vai`

## Nghiệm thu

- [x] Khách sỉ mới: ô giá tự điền giá sỉ; đã từng mua thì điền giá lần trước
- [x] Khách sỉ, mẫu không có giá sỉ: để trống
- [x] Khách chưa chọn nhóm: y như cũ
- [x] Khách sỉ trả lại vải: gợi ý giá đã bán, không phải giá lẻ

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | nhánh `feat/cr-033-gia-le-si` | 22/12/2026 | Test `test/core/gia-si.test.mjs`, `test/features/gia-si.test.mjs`, `test/server/quyen.test.mjs` |
| prod | | | |
