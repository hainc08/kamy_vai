# CR-035: Người cắt ghi số mét cắt thật trước khi bấm xong

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án (chọn từ danh sách gợi ý, mục 10)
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

Chủ dự án nói rõ thêm 22/12/2026, khi được hỏi cắt lệch thì tiền có tự đổi không:

> Người quyết định cuối cùng xác nhận chính là quyết định đơn hàng cuối cùng, mấy cái kia không quan trọng vì chỉ khi số lượng và tiền khớp , người xác nhận  cuối cùng mới xác nhận, sẽ ko có sai số, và quan trọng hơn có thể sửa lại phiếu được  du đã bán rôi ở trong phần lịch sử của từng khách hàng cũng như khách lẻ,

Vì vậy bỏ phần nhắc "Cắt lệch" và nút "Đã xem" đã ghi trước đó. Phần sửa phiếu đã bán từ lịch sử khách: [CR-037](CR-037-lich-su-khach-le.md).

Hiện nay: người cắt chỉ bấm Bắt đầu, Đã cắt xong và ghi chú, không sửa số mét ([CR-004](CR-004-tai-khoan-phan-quyen-viec-cat-giao.md)); việc cắt không đổi kho, tiền.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Ghi số thật | Chỉ ghi chú chữ | Lúc Đang cắt, mỗi phần cắt có ô số điền sẵn số phải cắt; cắt lệch thì sửa, rồi Đã cắt xong. Lưu cả số giao và số thật | Không |
| 2 | Đơn bàn giao chưa giao | Người giao tự sửa số thực tế | Số cắt thật điền sẵn vào ô số thực tế của người giao; người giao vẫn sửa được. Kho trừ lúc Hoàn thành như cũ | Không |
| 3 | Phiếu bán, phiếu chuyển lập thẳng | Kho và tiền đã tính lúc lưu phiếu | Số trên phiếu là số chốt, không đổi theo số cắt. Phiếu chỉ ghi thêm số cắt thật để đối chiếu, không báo lệch, không có nút Đã xem. Cần đổi thì bấm Sửa phiếu như thường | Không |
| 4 | Ai quyết định | Chủ shop chốt đơn | Người xác nhận cuối cùng (chủ shop chốt đơn) quyết định số lượng, tiền. Số của người cắt, người giao chỉ điền sẵn hoặc để đối chiếu | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Số thật phải lớn hơn 0 và không quá số còn của cây cộng phần đang cắt; server kiểm.
- Đơn chưa giao mà chủ shop chốt luôn thì màn chốt cũng điền sẵn số cắt thật, sửa được.
- Chủ shop mở lại việc cắt thì số thật cũ bỏ đi.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.14; `docs/03` mục 7d (`cuts.real`)
- Công thức: không đổi
- Quyền: `server/cat.mjs`, `server/giao.mjs`, kèm test
- Giao diện: `33-viec-cat`, `87-man-viec-cat`, `87-man-don-giao`

## Nghiệm thu

- [x] Cắt lệch ở đơn bàn giao: người giao thấy sẵn số thật
- [x] Cắt lệch ở phiếu lập thẳng: phiếu ghi số cắt thật, số lượng và tiền không đổi
- [x] Chủ shop chốt số khác số cắt thật: phiếu theo số chủ shop chốt
- [x] Số thật quá số còn của cây bị từ chối

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | nhánh `feat/cr-035-037-cat-that-khach-le` | 22/12/2026 | Test `cat`, `viec-cat`, `man-viec-cat`. Sau rà: sửa phiếu theo đúng số đã cắt thì không sinh việc cắt lại; số đang gõ không mất khi máy khác ghi; màn chốt đang mở tự điền số cắt thật vào ô chưa sửa và ghi rõ "Người cắt ghi" |
| prod | | | |
