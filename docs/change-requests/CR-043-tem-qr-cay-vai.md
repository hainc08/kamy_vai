# CR-043: Tem QR dán cây vải, quét khi bán và kiểm kê

- **Ngày nhận**: 23/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: xong trên dev
- **Gộp qua dev**: đã, 23/12/2026

## Nguyên văn yêu cầu

> Tem QR dán cây vải để quét khi bán và kiểm kê.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | In tem | Có tem gói hàng (CR-032), chưa có tem cây | Mỗi cây một tem: mã QR, mã vải, tên, màu, số cây, số mét, lô. In từ thẻ mẫu vải và từ phiếu nhập vừa lưu. Khổ K80, K58 như CR-032 | Chưa thử máy in thật |
| 2 | Quét khi bán | Tích tay từng cây | Nút **Quét tem** ở Bán vải: mỗi lần quét thêm nguyên cây đó vào phiếu. Cây đã bán, ở nơi khác, đã có trong phiếu thì báo | Không |
| 3 | Quét khi kiểm kê | Đếm rồi sửa tay từng mã | Nút **Kiểm kê bằng tem** ở Kho: quét từng cây, màn hiện đã thấy bao nhiêu, còn thiếu cây nào. Bấm cây thiếu để sửa số hoặc báo thất lạc theo cách đang có | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Tem không ghi giá.
- Mã QR chỉ chứa mã số cây, người ngoài quét không đọc được gì.
- Máy quét cầm tay (loại gõ như bàn phím) dùng được: có ô để nhận mã.
- Kiểm kê không tự đổi tồn; lần kiểm đang làm dở nhớ trên máy đó.
- Tồn kỳ trước không chia cây nên không có tem.
- Cắt lẻ từ cây quét được: quét rồi đổi sang Cắt lẻ như thường.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.1, 4.2, 4.3
- Công thức, dữ liệu lưu, quyền: không đổi
- Giao diện: file mới `13-ma-qr`, `90-tem-cay-quet`; `20-kho`, `26-ban-vai`, `34`

## Nghiệm thu

- [x] Mã QR tạo ra giải ngược lại đúng mã cây
- [x] Quét một cây ở Bán vải: dòng đúng mã, màu, đúng cây
- [x] Kiểm kê: quét 2 trong 3 cây thì báo thiếu đúng cây thứ 3

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR, spec (dev) | commit thêm CR này | 23/12/2026 | |
| dev | nhánh `feat/cr-040-045` | 23/12/2026 | có test tự động cho từng ý nghiệm thu |
| dev | nhánh `feat/cr-040-045` | 23/12/2026 | sửa sau soát độc lập: quét màu thứ hai chỉ chép giá gõ tay, giá máy tự điền thì tính lại theo khách |
| prod | | | |
