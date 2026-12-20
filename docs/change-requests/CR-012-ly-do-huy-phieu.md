# CR-012: Hủy phiếu phải ghi lý do

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã có trên dev
- **Gộp qua dev**: đã, 20/12/2026

## Nguyên văn yêu cầu

> khi bấm vào ô huỷ phiếu của bất cứ đơn vị nào đều có mục ghi chú huỷ phiếu để làm rõ lý do huỷ phiếu

Cùng tin nhắn này còn [CR-011](CR-011-canh-bao-trang-chu-huy-hai-ben.md).

## Hiện trạng

- Hủy phiếu chỉ hỏi mật mã, không hỏi lý do.
- Phiếu bị hủy thì **bị xóa** khỏi danh sách. Nhật ký chỉ còn số phiếu, tên khách hoặc NCC, số tiền, người hủy. Riêng đơn chuyển hàng bị nơi nhận hủy thì vẫn giữ, ghi Đã hủy.
- Nơi nhận hủy đơn chuyển hàng: có ô ghi chú chung, không bắt buộc.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | "Bất cứ đơn vị nào" | Cửa hàng chính và mọi chi nhánh, với **mọi loại phiếu** có nút hủy: nhập, bán, thanh lý, khách trả, trả NCC, kiểm kho, đầu kỳ, chuyển hàng. Áp dụng cả cho hủy giữ hàng | Không |
| 2 | Ô lý do | Hộp xác nhận hủy có ô **Lý do hủy phiếu**, kèm vài lý do bấm nhanh (nhập sai, khách đổi ý, hàng lỗi, trùng phiếu) và chỗ gõ thêm | Không |
| 3 | Bắt buộc hay không | **Bắt buộc**, trống thì không hủy được | Không |
| 4 | Xem lại lý do | Lý do, người hủy, giờ hủy ghi vào Nhật ký. Đơn chuyển hàng hiện thêm lý do ngay trên phiếu và trong khung chờ xác nhận ở CR-011 | Không |
| 5 | Phiếu đã hủy xem lại và khôi phục được | Tách thành [CR-015](CR-015-khoi-phuc-phieu-da-huy.md): mục Đã hủy ở màn Phiếu, xem đủ nội dung và khôi phục | Không |
| 6 | Sửa phiếu | Bên trong, sửa phiếu là hủy phiếu cũ rồi lập phiếu mới, nhưng người dùng không bấm Hủy nên **không** hỏi lý do | Không |

## Trả lời của khách (20/12/2026)

> Lý do hủy phiếu bắt buộc: làm theo đề xuất
>
> Phiếu đã hủy: được phép xem và có thể khôi phục lại, và mọi giá trị và tôn đều cộng trừ phù hợp và logic

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 2.4, 4.3 (giữ hàng), 4.4, 4.6, 4.11; `docs/03-MO-HINH-DU-LIEU.md` (dòng nhật ký hủy phiếu)
- Công thức, golden master: không đổi, vì phiếu hủy vẫn bị xóa khỏi dữ liệu tính toán như hiện nay
- Mã cần sửa (dev): `web/js/34-xem-phieu-hoa-don.js`, `52-mat-ma-nhat-ky.js`, `56-dat-coc-giu-hang.js`, `27-chuyen-hang.js`
- Dữ liệu lưu: dòng nhật ký hủy thêm lý do. Nhật ký cũ không có thì hiện như cũ. Nội dung phiếu đã hủy lưu ở bảng riêng của CR-015
- Giá vốn của phiếu đã hủy: theo CR-015
- Ghi nhật ký trước khi xóa phiếu, để không mất lý do khi mạng lỗi giữa chừng

Nên làm cùng CR-011, vì hai CR dùng chung hộp hủy phiếu.

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Khách đã trả lời |
| spec (dev) | cùng commit với code | 20/12/2026 | 01, 02, 03, 04, 05 |
| dev | nhánh `feat/cr-011-012` | 20/12/2026 | Làm cùng CR-011. Test: `test/features/huy-phieu.test.mjs`. Lý do tối đa 200 ký tự; ghi chung một gói với lệnh hủy nên không thể hủy mà mất lý do |
| prod | | | |

## Kiểm thử

Test tự động cần có:

1. Hủy từng loại phiếu mà không ghi lý do: không hủy được, dữ liệu giữ nguyên.
2. Ghi lý do rồi hủy: kho, tiền, công nợ về đúng như trước khi có phiếu; nhật ký có lý do, người hủy.
3. Hủy ở chi nhánh cũng hỏi lý do như cửa hàng chính.
4. Hủy đơn chuyển hàng: bên kia đọc được lý do.
5. Hủy giữ hàng: có lý do trong nhật ký.
6. Sửa phiếu: không hỏi lý do, hoạt động như cũ.

Kiểm tay trên site dev: hủy một phiếu bán trên điện thoại rồi mở Nhật ký xem lại.
