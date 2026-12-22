# CR-037: Lịch sử khách lẻ, sửa phiếu đã bán từ lịch sử

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: đã cập nhật spec
- **Gộp qua dev**: 22/12/2026

## Nguyên văn yêu cầu

> Người quyết định cuối cùng xác nhận chính là quyết định đơn hàng cuối cùng, mấy cái kia không quan trọng vì chỉ khi số lượng và tiền khớp , người xác nhận  cuối cùng mới xác nhận, sẽ ko có sai số, và quan trọng hơn có thể sửa lại phiếu được  du đã bán rôi ở trong phần lịch sử của từng khách hàng cũng như khách lẻ,

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Sửa phiếu đã bán từ lịch sử của khách | Đã có: Khách, công nợ → tên khách → bấm phiếu → Sửa phiếu (mật mã) | Giữ nguyên, thêm test, gồm cả phiếu chốt từ đơn bàn giao | Không |
| 2 | Khách lẻ cũng vậy | Khách lẻ không có trang riêng, phải tìm trong màn Phiếu | Danh sách khách có dòng **Khách lẻ** ở đầu khi đã có phiếu không ghi tên. Bấm vào thấy lịch sử phiếu bán, phiếu trả; bấm phiếu rồi Sửa phiếu | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Trang Khách lẻ có chọn thời gian, tìm theo số phiếu, mã vải, ghi chú; hiện 100 phiếu một lần, bấm Xem thêm.
- Khách lẻ phải trả đủ nên không có công nợ, nhắc nợ, sao kê. Không tính vào số khách.
- Quyền không đổi: sửa phiếu vẫn cần quyền và mật mã.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.5
- Công thức, dữ liệu, quyền: không đổi
- Giao diện: `36-khach-ncc-cong-no`, ảnh chụp giao diện màn Khách có thêm một dòng

## Nghiệm thu

- [x] Mở Khách lẻ, sửa giá một phiếu cũ: tổng tiền, kho đúng, phiếu vẫn là của khách lẻ
- [x] Sửa phiếu đã chốt từ lịch sử của khách có tên: kho, công nợ đúng

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | nhánh `feat/cr-035-037-cat-that-khach-le` | 22/12/2026 | Test `test/features/khach-le.test.mjs` |
| prod | | | |
