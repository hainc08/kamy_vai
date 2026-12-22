# CR-031: Ô vị trí để hàng cho từng mẫu vải, ghi tự do

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án (chọn từ danh sách gợi ý, mục 11)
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

Hiện nay: không có chỗ ghi kệ.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Vị trí để hàng | CR-024 chốt vị trí là nơi, lô, cây; không có ô kệ | Mỗi mẫu vải có ô **📍 Vị trí** cho từng nơi (cửa hàng chính, từng chi nhánh), ghi tự do theo tên gọi riêng của shop (VD: Kệ A2, kho sau), tối đa 60 chữ. Sửa ở thẻ mẫu vải, không hỏi mật mã. Hiện trên thẻ mã ở bảng kho, thẻ mẫu vải, màn Bán vải khi chọn mã, và ô Tìm mã hàng của người giao (theo từng nơi) | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Ai sửa được mẫu vải (quyền k_edit, n_in) thì sửa được vị trí.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.1, 4.13; `docs/03` (`fabrics.locs`)
- Quyền: không đổi chỗ ghi (vẫn bảng fabrics, không cần mật mã); `server/giao.mjs` gửi vị trí cho máy người giao
- Giao diện: `20-kho.js`, `26-ban-vai.js`, `87-man-don-giao.js`

## Nghiệm thu

- [ ] Ghi Kệ A2 cho cửa hàng chính: thẻ mã, Bán vải, ô tìm của người giao đều thấy
- [ ] Chi nhánh ghi vị trí riêng, không đè vị trí cửa hàng chính
- [ ] Sửa vị trí không hỏi mật mã

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | nhánh `feat/cr-026-031-viec-nho` | 22/12/2026 | Có test `test/features/cr-026-031.test.mjs`, `test/core/cr-026-029.test.mjs` |
| prod | | | |
