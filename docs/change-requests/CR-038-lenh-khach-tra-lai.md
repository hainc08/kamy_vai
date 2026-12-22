# CR-038: Lệnh "khách trả lại" lập phiếu khách trả ở mọi ô lệnh

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: xong trên dev
- **Gộp qua dev**: đã, 22/12/2026

## Nguyên văn yêu cầu

> okie

Chủ dự án đồng ý với đề xuất làm việc còn để lại ở CR-023 (mục 11): lệnh "khách trả lại" gõ ở màn Bán vải tạo dòng bán chứ không phải dòng trả.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Gõ "khách trả lại …" ở màn Bán vải | Thành dòng bán: kho trừ thêm, khách nợ thêm | Chuyển sang **Nhập vải › Khách trả lại**, điền sẵn khách, mã, màu, số mét, giá trả. Chưa lưu gì, người dùng xem lại rồi bấm Lưu. Phần đang bán dở giữ nguyên | Không |
| 2 | Gõ lệnh đó ở màn Nhập khi đang chọn "Nhập từ NCC" | Thành phiếu nhập, đi tìm tên khách trong danh sách nhà cung cấp | Tự đổi sang Khách trả lại rồi điền. Ngược lại, đang ở Khách trả lại mà gõ "nhập …" thì đổi sang Nhập từ NCC. Gõ "nhập …" ở màn Bán cũng sang màn Nhập | Không |
| 3 | Đang nhập dở phiếu loại kia | Hai loại bị trộn vào một phiếu | Hỏi trước: bỏ phần đang dở hay thôi. Đang sửa một phiếu cũ thì không cho chuyển, nhắc lưu xong đã | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Máy hiểu là khách trả khi câu có "trả lại", "trả hàng", hoặc "khách … trả" trước số mét. Trả tiền, trả nợ thì không tính. Câu bắt đầu bằng "bán" vẫn là bán. Khách tên Trà không bị nhầm.
- Câu nhắc tới "NCC", "nhà cung cấp" thì mở khung Trả vải lỗi cho NCC, không lập phiếu khách trả. "Xuất trả …" cũng vậy.
- Ô lệnh màn Nhập còn ảnh, file hay câu lệnh chưa điền thì cũng hỏi trước khi bỏ. Đổi loại phiếu thì ngày, ghi chú, cách trả tiền về mặc định.
- Người không có quyền nhận khách trả thì báo chưa được cấp quyền, không điền gì.
- "2 cây" mà không ghi số mét từng cây: không tự điền thành cây 2 m, nhắc ghi số mét. "2 cây 45 48" thì hiểu là hai cây 45 m và 48 m. Áp dụng cho cả lệnh nhập.
- Sửa kèm: khách tên Trà, Hằng, Tú, Nhã gõ có dấu trong câu lệnh trước đây bị bỏ qua (trùng "trả", "hàng", "từ", "nhà"), nay nhận đúng, cả ở lệnh bán.
- Phiếu trả đang dở của khách này mà gõ lệnh cho khách khác: vẫn điền chung một phiếu như trước, có báo đã đổi khách.
- Khách lẻ trả: nhắc chọn khách, vì phiếu trả phải có tên.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.1, 4.2, 4.3
- Công thức, dữ liệu, quyền: không đổi
- Giao diện: `30-o-lenh-nhanh-ai`, `32-lenh-ghim`, `24-nhap-vai`

## Nghiệm thu

- [x] Ở Bán vải gõ "khách trả lại Lan K01 đen 12": mở phiếu Khách trả lại có khách Lan, 12 m; phiếu bán đang dở còn nguyên; lưu xong kho cộng 12 m, nợ của Lan giảm
- [x] Ở Nhập vải đang chọn NCC gõ lệnh đó: ra phiếu khách trả, không ra phiếu nhập
- [x] Đang nhập dở từ NCC: hỏi trước, bấm Không thì không mất gì

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | fc501c2 | 22/12/2026 | 15 ca test riêng; toàn bộ 321 + 385 test qua; đã soát độc lập, sửa các lỗi tìm ra |
| prod | | | |
