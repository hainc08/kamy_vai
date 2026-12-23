# CR-042: Chọn ngày cho phiếu bán

- **Ngày nhận**: 23/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: xong trên dev
- **Gộp qua dev**: đã, 23/12/2026

## Nguyên văn yêu cầu

> Chọn ngày cho phiếu bán, như phiếu nhập.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Ngày phiếu bán | Luôn là lúc bấm Lưu | Ô **Ngày bán** ở màn Bán vải, mặc định hôm nay. Chọn ngày khác thì phiếu, tiền khách đưa, phí vận chuyển, hoa hồng cùng ghi ngày đó | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Không cho chọn ngày sau hôm nay.
- Sửa phiếu cũ: ô ngày hiện ngày gốc, đổi được.
- Lưu xong, ô ngày về hôm nay.
- Chuyển hàng, báo hàng, chốt đơn bàn giao vẫn theo giờ thật, không có ô này.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.3, `docs/02` mục 4
- Công thức: không đổi
- Giao diện: `web/index.html`, `26-ban-vai`, `34`, `76`

## Nghiệm thu

- [x] Bán ghi ngày hôm qua: phiếu, tiền thu nằm ở hôm qua trong báo cáo, sổ khách
- [x] Không chọn được ngày mai
- [x] Sửa phiếu cũ giữ ngày gốc nếu không đổi

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR, spec (dev) | commit thêm CR này | 23/12/2026 | |
| dev | nhánh `feat/cr-040-045` | 23/12/2026 | có test tự động cho từng ý nghiệm thu |
| dev | nhánh `feat/cr-040-045` | 23/12/2026 | sửa sau soát độc lập: đổi chi nhánh hay bấm Khách lấy hàng thì ngày bán về hôm nay, không mang ngày đã chọn của phiếu trước |
| prod | | | |
