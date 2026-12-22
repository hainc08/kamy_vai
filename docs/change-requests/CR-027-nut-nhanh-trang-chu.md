# CR-027: Trang chủ có nút nhanh Khách trả lại, Trả vải lỗi NCC, Chốt sổ

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án (chọn từ danh sách gợi ý, mục 3)
- **Trạng thái**: đã làm xong trên dev 22/12/2026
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

Hiện nay: ba việc này phải vào sâu trong các màn khác.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Khách trả, trả NCC, chốt sổ lên giao diện chính | Khách trả nằm trong Nhập vải; Trả vải lỗi ở trang NCC; Chốt sổ ở Báo cáo | Dưới hai nút to Nhập vải, Bán vải có một hàng nút nhỏ: **↩ Khách trả lại** (mở Nhập vải ở chế độ khách trả, quyền n_ret), **⚠ Trả vải lỗi NCC** (mở phiếu trả NCC, chọn NCC trong phiếu, quyền n_in), **🔒 Chốt sổ** (như nút Chốt sổ cuối ngày ở Báo cáo, quyền p_pay hoặc r_view) | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Nút nào không có quyền thì ẩn; cả hàng ẩn khi không còn nút nào.
- Lối cũ giữ nguyên.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.1
- Công thức: không đổi
- Quyền: không đổi
- Giao diện: `web/index.html`, `web/app.css`, `86-…`, ảnh chụp giao diện trang chủ đổi

## Nghiệm thu

- [ ] Ba nút hiện dưới Nhập vải, Bán vải, bấm mở đúng việc
- [ ] Nhân viên thiếu quyền không thấy nút tương ứng

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | nhánh `feat/cr-026-031-viec-nho` | 22/12/2026 | Có test `test/features/cr-026-031.test.mjs`, `test/core/cr-026-029.test.mjs` |
| prod | | | |
