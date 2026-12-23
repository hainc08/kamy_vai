# CR-044: Đơn đặt hàng nhà cung cấp, theo dõi hàng đang về

- **Ngày nhận**: 23/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: xong trên dev
- **Gộp qua dev**: đã, 23/12/2026

## Nguyên văn yêu cầu

> Đơn đặt hàng NCC để theo dõi hàng đang về.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Lập đơn đặt | Chưa có | Nút **Đơn đặt hàng NCC** ở Nhập vải: chọn NCC, từng dòng mã (có sẵn hoặc mã mới), màu, số lượng, giá nếu biết, ngày hẹn về, ghi chú | Không |
| 2 | Theo dõi | Chưa có | Danh sách đơn đang về, quá hẹn tô đỏ; mỗi dòng ghi đặt bao nhiêu, đã về bao nhiêu, còn bao nhiêu. Thẻ mẫu vải ghi số đang về | Không |
| 3 | Hàng về | Chưa có | Bấm **Hàng về, lập phiếu nhập**: phiếu nhập điền sẵn NCC, mã, màu, giá; người nhập gõ số từng cây. Về nhiều lần được | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Đơn đặt không đổi tồn kho, công nợ, quỹ, vốn. Chỉ phiếu nhập mới đổi.
- Số đã về tính từ các phiếu nhập gắn với đơn, nên hủy phiếu nhập thì số tự lùi lại.
- Về đủ thì đơn tự sang mục Đã đủ; về thiếu mà thôi không chờ nữa thì bấm **Đóng đơn**.
- Quyền: ai được Nhập vải thì lập, sửa, đóng đơn được. Mỗi nơi một danh sách riêng.
- Tiền đặt cọc cho NCC vẫn ghi ở Trả tiền NCC như hiện nay.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.2; `docs/03` mục 7e (bảng `porders`, trường `po` ở phiếu nhập)
- Công thức: `poLeft` mới, các công thức cũ không đổi
- Server: `quyen.mjs`; sao lưu, khôi phục có thêm bảng
- Giao diện: file mới `57-don-dat-hang`; `20-kho`, `24-nhap-vai`

## Nghiệm thu

- [x] Đặt 100 m, nhập 60 m: đơn còn 40 m; hủy phiếu nhập thì còn 100 m
- [x] Đơn quá ngày hẹn tô đỏ
- [x] Đơn đặt không làm đổi tồn, nợ, vốn
- [x] Người không có quyền nhập: server không nhận

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR, spec (dev) | commit thêm CR này | 23/12/2026 | |
| dev | nhánh `feat/cr-040-045` | 23/12/2026 | có test tự động cho từng ý nghiệm thu |
| dev | nhánh `feat/cr-040-045` | 23/12/2026 | sửa sau soát độc lập: server từ chối đơn có ngày hẹn hay dòng vải sai dạng (tránh chèn mã độc vào màn Kho); mẫu tính theo yard đếm đúng số đã về; + Mới nhà cung cấp không làm mất phần đã gõ; một mã có các màu khác giá thì phiếu nhập để trống giá và báo |
| prod | | | |
