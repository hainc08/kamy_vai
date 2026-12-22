# CR-030: Xóa mẫu vải tạo nhầm khi chưa từng dùng

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án (chọn từ danh sách gợi ý, mục 6)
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

Hiện nay: chỉ dừng kinh doanh được (`docs/change-requests/CR-017-dung-kinh-doanh-ma-vai.md`).

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Xóa mẫu tạo nhầm | CR-017: không xóa hẳn được, chỉ dừng kinh doanh khi hết hàng | Thẻ mẫu vải có nút **🗑 Xóa mẫu này** khi mẫu chưa từng có cây vải, phiếu (kể cả phiếu đã hủy), phần giữ hàng, đơn giao, việc cắt. Cần mật mã chung. Đã dùng rồi thì không có nút, vẫn dừng kinh doanh như CR-017 | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Server cũng kiểm: mẫu đã dùng thì từ chối xóa (mã lỗi `fab-del`), để máy cũ hay hai máy cùng lúc không xóa nhầm.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.1
- Quyền: `server/quyen.mjs` chặn xóa mẫu đã dùng; test `test/server/quyen.test.mjs`
- Giao diện: thẻ mẫu vải (`20-kho.js`)

## Nghiệm thu

- [ ] Mẫu mới tạo chưa nhập cây: xóa được sau khi nhập mật mã
- [ ] Mẫu đã có cây hoặc phiếu: không có nút xóa; gọi thẳng server cũng bị từ chối

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | nhánh `feat/cr-026-031-viec-nho` | 22/12/2026 | Có test `test/features/cr-026-031.test.mjs`, `test/core/cr-026-029.test.mjs` |
| prod | | | |
