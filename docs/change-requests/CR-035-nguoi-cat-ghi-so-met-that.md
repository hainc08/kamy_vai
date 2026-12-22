# CR-035: Người cắt ghi số mét cắt thật trước khi bấm xong

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án (chọn từ danh sách gợi ý, mục 10)
- **Trạng thái**: đã duyệt 22/12/2026, đã cập nhật spec
- **Gộp qua dev**: chưa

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

Hiện nay: người cắt chỉ bấm Bắt đầu, Đã cắt xong và ghi chú, không sửa số mét ([CR-004](CR-004-tai-khoan-phan-quyen-viec-cat-giao.md)); việc cắt không đổi kho, tiền.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Ghi số thật | Chỉ ghi chú chữ | Lúc Đang cắt, mỗi phần cắt có ô số điền sẵn số phải cắt; cắt lệch thì sửa, rồi Đã cắt xong. Lưu cả số giao và số thật | Không |
| 2 | Đơn bàn giao chưa giao | Người giao tự sửa số thực tế | Số cắt thật điền sẵn vào ô số thực tế của người giao; người giao vẫn sửa được. Kho trừ lúc Hoàn thành như cũ | Không |
| 3 | Phiếu bán, phiếu chuyển lập thẳng | Kho và tiền đã tính lúc lưu phiếu | Không tự đổi tiền, công nợ của khách. Phiếu hiện **⚠ Cắt lệch: phiếu 10 m, cắt thật 9,5 m**, và chủ shop thấy ở Bàn giao → Việc cắt; chủ shop bấm Sửa phiếu (mật mã) để sửa theo số thật, hoặc bấm Đã xem để bỏ nhắc | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Số thật phải lớn hơn 0 và không quá số còn của cây cộng phần đang cắt; server kiểm.
- Tiền của khách chỉ đổi khi chủ shop đồng ý, vì khách có thể đã trả tiền hoặc nhận phiếu.
- Chủ shop mở lại việc cắt thì số thật cũ bỏ đi.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.14; `docs/03` mục 7d (`cuts.real`)
- Công thức: không đổi
- Quyền: `server/cat.mjs`, `server/giao.mjs`, kèm test
- Giao diện: `33-viec-cat`, `87-man-viec-cat`, `87-man-don-giao`

## Nghiệm thu

- [ ] Cắt lệch ở đơn bàn giao: người giao thấy sẵn số thật
- [ ] Cắt lệch ở phiếu lập thẳng: chủ shop được nhắc, tiền không tự đổi
- [ ] Số thật quá số còn của cây bị từ chối

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | | | |
| prod | | | |
