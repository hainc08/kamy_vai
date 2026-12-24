# CR-046: Khổ × gam/m², cước 1 mét, giá vốn chuẩn, kiểm số kg lô nhập

- **Ngày nhận**: 24/12/2026
- **Người yêu cầu**: khách, qua chủ dự án
- **Trạng thái**: xong trên dev, chủ dự án duyệt thiết kế 24/12/2026
- **Gộp qua dev**: đã, 24/12/2026

## Yêu cầu (tóm lại)

1. Màn **Thêm mẫu vải mới**: dưới ô Chất liệu có một hàng liền: khổ vải × gam/m² = kg/m, giá cước, tiền cước cho 1 m. Phần giá nhập có Đơn vị nhập (Yard, Mét, Kg), Quy đổi 1 y = ? mét chính phẩm, Giá theo tệ hoặc Giá tiền Việt, như màn Nhập vải.
2. Màn **Nhập vải**, phần cước: thêm 5 ô đó nằm ngang, không bắt buộc điền.
3. Mã mới có điền thì có **giá vốn chuẩn** dùng cho tồn đầu kỳ.
4. Mã đã có thông tin: nhập lô mới chỉ cần số mét, dưới ô số kg hiện số kg chuẩn tương ứng. Số kg thật nhiều hơn thì đỏ, ít hơn thì xanh lam, ghi rõ lệch bao nhiêu, để báo bên vận chuyển hoặc NCC.

## Phương án

- **Chọn**: số chuẩn lưu ở mẫu vải, chỉ để tham khảo và so. Tiền cước, công nợ, giá vốn từng cây vẫn theo số kg thật.
- Không chọn: tự lấy số kg chuẩn làm cước khi để trống số kg. Cước là khoản nợ thật, máy tự ghi thì sai công nợ bên vận chuyển.

## Quyết định

| Ý | Quyết định |
|---|---|
| Ô khổ | Vẫn là chữ tự do. Hiểu `1m6`, `1,6`, `160`, `160cm`, `60"`. Không hiểu thì nhắc cách ghi, không tính |
| Lô nhập sau | Không đổi giá vốn chuẩn. Mã đã có khổ, gam/m² mà chưa có giá thì phiếu nhập kế tiếp đặt giá. Sửa phiếu đã đặt giá thì giá chuẩn sửa theo, trừ khi đã sửa ở thẻ mẫu vải |
| Nhập yard | Số kg chuẩn tính theo 1 y = 0,9144 m, không theo hệ số chính phẩm |
| Mã tính kho bằng kg | Không so lệch |
| Mã đã đủ khổ và gam/m² | Ở màn Nhập chỉ xem; sửa ở thẻ mẫu vải. Mã chưa có thì điền ngay ở phiếu nhập, lưu vào mã |
| Ô "Giá nhập / đơn vị" | Thay bằng khối giá. Mã đã có cây hoặc phiếu: sửa khối giá chỉ đổi giá vốn chuẩn, không đổi giá nhập gần nhất |
| Kết quả lệch | Lưu vào phiếu nhập, hiện khi mở lại phiếu và khi Copy gửi Zalo |
| Điện thoại | Hàng 5 ô xuống thành hai hàng |

## Ảnh hưởng

- Spec: `docs/01` mục 4.1, 4.2; `docs/02` mục 3; `docs/03` mục 1, 3
- Công thức: thêm mới, không đổi số cũ
- Mã: `10-cong-thuc`, `20-kho`, `24-nhap-vai`, `34`, `66`, `82`; server không đổi

## Nghiệm thu

- [x] Khổ 1m6, 200 g/m², cước 35.000 đ/kg: 0,32 kg/m, 11.200 đ/m
- [x] Giá 12,5 tệ/y × 3.650, 1 y = 0,9144 m: giá vốn chuẩn 61.096 đ/m
- [x] Tồn đầu kỳ của mã đó điền sẵn 61.096
- [x] Nhập 500 m, 172 kg: đỏ, nhiều hơn chuẩn 12 kg (7,5%); 150 kg: xanh lam, ít hơn 10 kg
- [x] Bỏ trống 5 ô: phiếu và số tiền như trước

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR, spec (dev) | commit thêm CR này | 24/12/2026 | |
| dev | `0222001` | 24/12/2026 | có test tự động cho từng ý nghiệm thu; đã soát độc lập và sửa |
| prod | | | |
