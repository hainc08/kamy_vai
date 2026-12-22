# CR-032: In hóa đơn và tem dán gói vải bằng máy in nhiệt K80, K58

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án (chọn từ danh sách gợi ý, mục 7)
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

Hiện nay: hóa đơn chỉ có PDF, Excel, Copy gửi Zalo (`web/js/84-xuat-file-pdf-excel.js`), không in được khổ giấy nhiệt.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | In hóa đơn khổ K80, K58 | Không có | Trang phiếu bán, khách trả có nút **🖨 In nhiệt**: chọn khổ K80 (80 mm) hoặc K58 (58 mm), xem trước, rồi **In**. Máy nhớ khổ đã chọn | Không |
| 2 | Tem dán gói vải | Không có | Cũng ở nút đó, chọn **Tem gói**: tên shop, khách, điện thoại, địa chỉ, số phiếu, ngày, từng mã, màu, số mét và số cây. **Không có giá, tiền, công nợ** | Không |
| 3 | In từ điện thoại không gắn máy in | Không có | Có thêm **Lưu ảnh** và **Lưu PDF** đúng khổ, để mở bằng app của máy in Bluetooth | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- In bằng hộp in của trình duyệt, không cần cài thêm phần mềm.
- Hóa đơn nhiệt gồm: tên shop, điện thoại, địa chỉ; số phiếu, ngày, khách; từng dòng mã, màu, số mét × giá = tiền; tổng, đã trả, còn nợ của phiếu. Không in giá vốn.
- Không tự hỏi in sau mỗi lần bán; bấm khi cần.
- Hóa đơn theo ngôn ngữ phiếu bán trong Cài đặt, có số mét từng cây, ghi chú và lời chào cuối phiếu như phiếu trên màn hình. Tem luôn tiếng Việt, không có ghi chú phiếu (ghi chú có thể nhắc giá).
- Phiếu lập từ đơn bàn giao: tem lấy điện thoại, địa chỉ giao của đơn; không có thì lấy của khách. Sửa phiếu xong vẫn vậy; đổi sang khách khác thì lấy của khách mới.
- Tem đếm riêng cây nguyên, khúc cắt, và số lượng tồn kỳ trước không chia cây.
- Giấy ngắn hơn khổ ngang thì chừa trắng cho dài hơn một chút, để máy in không tự xoay trang.
- Ai xem được phiếu thì in được, không thêm quyền mới.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.4, 5
- Công thức, dữ liệu, quyền: không đổi
- Giao diện: file mới `web/js/85-in-nhiet.js`, trang phiếu `34-…`

## Nghiệm thu

- [x] In K80, K58 ra đúng khổ, chữ không tràn; tên hàng dài tự xuống dòng
- [x] Tem gói không có giá, tiền
- [x] Khổ đã chọn được nhớ trên máy

Đã thử bằng hộp in của Chrome ra PDF; **chưa thử trên máy in nhiệt thật và hộp in của điện thoại**.

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | nhánh `feat/cr-032-in-nhiet` | 22/12/2026 | `web/js/85-in-nhiet.js`, test `test/features/in-nhiet.test.mjs` |
| prod | | | |
