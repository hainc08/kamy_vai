# CR-018: Trang chủ thay hai nút Nhập, Bán bằng Thu chi, Bàn giao; màn Thu chi

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã có trên dev 21/12/2026 ([kế hoạch](../superpowers/plans/2026-12-21-cr-018-thu-chi.md)); nút Bàn giao đi cùng CR-019
- **Gộp qua dev**: đã, 21/12/2026

## Nguyên văn yêu cầu

Phần còn lại của cùng tin nhắn nằm ở [CR-019](CR-019-ban-giao-bao-hang-phieu-giao.md).

> ở giao diện chính của màn hình chính đang thừa 2 tính năng nhập vài và bán vải ( đã có ở giao diện chính rồi) bỏ đi thê 2 tính năng mới
> 1 thu chi cập nhập các công năng tương tự như bên thu chi của kamyhome những gì cần thiết cho gian hàng vải bổ sung đầy đủ,

## Hiện trạng

- Trang chủ có hai nút lớn **Bán vải cho khách**, **Nhập vải về kho**, trùng với mục Bán vải, Nhập vải ở thanh menu. Dưới đó là nút **Chi nhánh cửa hàng**.
- kamy_home không có màn tên "Thu chi". Các việc này nằm ở màn **Thanh toán** (lịch sử thu, trả) và phần **Chi phí, đầu tư, vốn**.
- Kamy vải đã có phần lớn, nhưng nằm rải rác:

| Việc | kamy_home | Kamy vải |
|---|---|---|
| Danh sách tiền thu, trả; lọc loại, tiền mặt hay chuyển khoản, thời gian; tổng thu, tổng chi | Có | Chỉ có bộ lọc Thu chi ở màn Phiếu |
| Ghi chi phí, trả ngay hoặc ghi nợ | Có | Có, ở Khách, công nợ → Chi phí cửa hàng |
| Lương nhân viên | Có | Có, cùng chỗ |
| Chi phí cố định hằng tháng | Không | Có, cùng chỗ |
| Ghi nhiều khoản chi một lần | Có | Chưa |
| Chi đầu tư (máy móc, sửa sang, kệ tủ) tách khỏi chi phí hoạt động | Có | Chưa |
| Góp vốn, rút quỹ, tồn quỹ | Có | Có, ở Báo cáo |
| Công nợ đơn vị vận chuyển | Chưa | Có, ở Khách, công nợ → Chi phí |
| Ảnh chứng từ chuyển khoản | Có | Có |

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Bỏ hai nút ở trang chủ | Bỏ hai nút lớn Bán vải, Nhập vải. Mục cùng tên ở thanh menu giữ nguyên. Nút Chi nhánh giữ nguyên | Không |
| 2 | Hai nút mới | Đúng chỗ đó đặt **Thu chi** và **Bàn giao** (CR-019). Ai không có quyền thì không thấy nút | Không |
| 3 | Màn Thu chi | Gom về một màn: tổng thu, tổng chi, tồn quỹ; danh sách mọi khoản; các nút Thu tiền, Trả tiền, Ghi chi phí, Lương, Chi phí cố định, Góp và rút quỹ | Không |
| 4 | Bộ lọc | Loại (khách trả, trả NCC, trả vận chuyển và hoa hồng, hoàn tiền, chi phí, góp và rút quỹ), tiền mặt hay chuyển khoản, thời gian, tìm theo tên. Xuất PDF, Excel | Không |
| 5 | Bù phần thiếu | Thêm ghi nhiều khoản chi một lần, và loại **Chi đầu tư**: trừ quỹ, không tính vào chi phí hoạt động. Có dòng riêng trong báo cáo; vốn thực tế giảm đúng số tiền đã chi, không cộng lại giá trị máy móc | Không |
| 6 | Không đưa sang | Tiền công xưởng, mua nguyên phụ liệu, giá thành của kamy_home, vì cửa hàng vải không dùng | Không |
| 7 | Chỗ cũ | Các nút cũ ở Khách, công nợ và Báo cáo vẫn dùng được, cùng một dữ liệu nên không có hai sổ | Không |
| 8 | Thu khác | Khoản thu không phải từ bán vải, ví dụ bán phế liệu. Cả hai app đều chưa có. Cộng vào quỹ và lợi nhuận ròng, không tính vào doanh thu bán vải | Không (khách: có) |

## Trả lời của khách (21/12/2026)

Câu hỏi: Thu chi có cần ghi khoản thu khác ngoài tiền bán hàng (ví dụ bán phế liệu) không?

> 6 có nhé

## Ảnh hưởng

- Spec tổng: `docs/01` mục trang chủ, 4.5, 4.7 và mục mới Thu chi; `docs/02` (chi đầu tư, thu khác nếu có); `docs/03` mục `expenses`. Đã cập nhật 21/12/2026: `docs/01` mục 4.1, 4.12; `docs/02` mục 9, 9.1; `docs/03` mục 6
- Golden master số liệu: dữ liệu cũ không đổi. Ảnh chụp giao diện: đổi ở trang chủ
- Mã cần sửa (dev): `web/index.html`, `web/js/10-cong-thuc.js`, `46-sua-so-luong-ton.js`, `86-nhan-vien-phan-quyen.js`, file mới cho màn Thu chi, `server/quyen.mjs`, hướng dẫn `66-…`, `80-…`

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 |  |
| spec (dev) | commit ghi trả lời | 21/12/2026 | Kèm kế hoạch |
| dev | aed49c9 | 21/12/2026 | Nút Bàn giao ở trang chủ đi cùng CR-019. Sửa thêm: khoản "Trả ngay" sửa, xóa theo khoản chi |
| prod | | | |

## Kiểm thử

- [ ] Trang chủ không còn hai nút Bán vải, Nhập vải; có Thu chi, Bàn giao; menu vẫn vào được Bán vải, Nhập vải
- [x] Tổng thu, tổng chi ở Thu chi khớp lịch sử quỹ của cùng kỳ
- [x] Ghi chi phí ở màn Thu chi hay ở chỗ cũ đều ra cùng một khoản, không ghi hai lần
- [x] Chi đầu tư trừ quỹ, không làm giảm lãi trong kỳ
- [x] Nhân viên không có quyền tiền không thấy nút và không mở được màn
- [ ] Xem tốt trên điện thoại, tablet, máy tính
