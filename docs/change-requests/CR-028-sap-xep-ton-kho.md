# CR-028: Sắp xếp bảng tồn kho

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án (chọn từ danh sách gợi ý, mục 4)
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

Hiện nay: bảng kho xếp theo mã (`web/js/20-kho.js` renderKho).

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Sắp xếp tồn kho | Chỉ lọc Tất cả / Còn hàng / Sắp hết / Hết hàng; luôn xếp theo mã | Thêm ô **Xếp theo**: Mã (mặc định), Tồn ít → nhiều, Tồn nhiều → ít. Máy nhớ lựa chọn | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- So số lượng theo đơn vị của từng mẫu (m, yd, kg không đổi qua lại); mẫu cùng số thì xếp theo mã.
- Có chi nhánh thì xếp theo số còn ở nơi đang xem.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.1
- Công thức: không đổi
- Giao diện: `web/index.html`, `20-kho.js`; ảnh chụp giao diện trang chủ đổi

## Nghiệm thu

- [ ] Chọn Tồn ít → nhiều thì mẫu còn ít đứng đầu; tải lại trang vẫn giữ lựa chọn

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | nhánh `feat/cr-026-031-viec-nho` | 22/12/2026 | Có test `test/features/cr-026-031.test.mjs`, `test/core/cr-026-029.test.mjs` |
| prod | | | |
