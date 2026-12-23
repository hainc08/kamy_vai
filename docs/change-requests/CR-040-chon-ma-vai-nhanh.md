# CR-040: Chọn mã vải nhanh: 50 mã đầu, gõ để tìm

- **Ngày nhận**: 23/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: xong trên dev
- **Gộp qua dev**: đã, 23/12/2026

## Nguyên văn yêu cầu

> Khi bấm vào mã hàng chỉ hiện 50 mã đầu rồi tải thêm, và tìm mã bằng cách gõ mã, cho đỡ load lâu

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Ô chọn mẫu vải ở Bán vải | Danh sách xổ xuống chứa mọi mã, dòng nào cũng vẽ lại đủ | Bấm vào ô mở khung chọn: ô gõ tìm (mã, tên, màu; không cần dấu), 50 mã đầu, nút **Xem thêm 50 mã**. Mã còn hàng đứng trước | Không |
| 2 | Danh sách mẫu vải ở Kho | Vẽ hết mọi thẻ mỗi lần mở | 50 thẻ đầu, nút **Xem thêm**. Tìm, lọc, sắp xếp vẫn chạy trên toàn bộ kho | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Mỗi dòng trong khung chọn có mã, tên và số đang còn ở nơi đang xem.
- Dùng chung cho bán, chuyển hàng, báo hàng.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.1, 4.3
- Công thức, dữ liệu, quyền: không đổi
- Giao diện: `20-kho`, `24-nhap-vai`, `26-ban-vai`

## Nghiệm thu

- [x] Kho 120 mã: khung chọn hiện 50, bấm xem thêm ra 100 rồi 120
- [x] Gõ một phần mã ra đúng mã nằm ngoài 50 mã đầu
- [x] Kho hiện 50 thẻ đầu, tìm ra được thẻ ở cuối

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR, spec (dev) | commit thêm CR này | 23/12/2026 | |
| dev | nhánh `feat/cr-040-045` | 23/12/2026 | có test tự động cho từng ý nghiệm thu |
| prod | | | |
