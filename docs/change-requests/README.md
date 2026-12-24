# Change request (yêu cầu thay đổi)

Mỗi yêu cầu thay đổi của khách hoặc chủ dự án ghi thành **một file** trong thư mục này, rồi đưa lên git. Dùng file này để cập nhật [spec tổng](../01-SPEC-CHUC-NANG.md) (và [công thức](../02-NGHIEP-VU-CONG-THUC.md) nếu đổi số liệu), sau đó nhánh `dev` làm theo.

## Quy trình

1. **Ghi CR**: tạo `CR-NNN-<ten-ngan>.md` theo mẫu dưới đây, số tăng dần. Chép nguyên văn lời yêu cầu, không sửa chữ. Không ghi tên, số điện thoại, địa chỉ thật (repo công khai).
2. **Hiểu và quyết định**: tách từng ý, ghi cách hiểu, chỗ còn mơ hồ và quyết định đã chọn.
3. **Cập nhật spec tổng** trước khi code: ghi mục spec đã sửa vào CR.
4. **Làm thẳng trên `dev`** theo TDD (skill `kamy-dev`). Từ 19/12/2026 không qua `demo` nữa: chủ dự án đã chốt với khách. CR-001 đến CR-003 làm theo thứ tự cũ (demo trước, dev sau).
5. **Cập nhật trạng thái** trong CR và bảng dưới đây sau mỗi bước, kèm commit.

Mỗi CR có dòng **Gộp qua dev**: **chưa** / **một phần** (ghi ý nào đã, ý nào chưa) / **đã** (kèm commit trên `dev`). Gộp xong thì sửa dòng này, cột cùng tên trong bảng dưới và bảng **Chưa gộp qua dev**.

Trạng thái: **mới** → **đã cập nhật spec** → **đã có trên dev** → **đã lên prod**. Hoặc **giữ** / **để sau** (ghi lý do).

## Chưa gộp qua dev

- CR-040 … CR-047: xong.
- CR-039: xong.
- CR-038: xong.
- CR-026 … CR-031: xong trên dev 22/12/2026.
- CR-036: xong trên dev 22/12/2026.
- CR-035, CR-037: xong trên dev 22/12/2026.
- CR-033: xong trên dev 22/12/2026.
- CR-032, CR-034: xong trên dev 22/12/2026.
- CR-025: đã lên dev 22/12/2026.
- CR-024: đã lên dev 22/12/2026.
- CR-023: đã lên dev 22/12/2026.
- CR-022: đã lên dev 21/12/2026.
- CR-004: đợt 1 (tài khoản, quyền) đã lên dev; đơn giao đã làm ở CR-019; việc cắt ([kế hoạch](../superpowers/plans/2026-12-21-cr-004-viec-cat.md)) đã lên dev 21/12/2026.
- CR-005: đã lên dev, gồm xóa tài khoản, sửa tên đăng nhập, email chỉ bắt buộc với chủ shop.
- CR-014: đã lên dev 20/12/2026.
- CR-015: đã lên dev 20/12/2026.
- CR-017: đã lên dev 20/12/2026.
- CR-019: đã lên dev 21/12/2026.
- CR-009, CR-010, CR-011, CR-012, CR-016: đã lên dev 20/12/2026; phần tổng nợ toàn hệ thống của CR-016 làm cùng CR-014, cũng đã lên dev.

## Danh sách

| Mã | Ngày | Nội dung | Trạng thái | Gộp qua dev |
|---|---|---|---|---|
| [CR-001](CR-001-phieu-ban-ngon-ngu-co-chu.md) | 18/12/2026 | Tạo mã tiếp khi nhập vải; nhớ giá theo khách; ngôn ngữ (Anh, Trung) và cỡ chữ phiếu bán | Đã có trên dev | đã (`c5d5528`) |
| [CR-002](CR-002-chuyen-hang-chi-nhanh-duyet-don.md) | 18/12/2026 | Mục chi nhánh ở trang chủ; chuyển, trả hàng giữa các nơi có duyệt hai bước; chi phí và công nợ đơn vị vận chuyển | Đã có trên dev | đã (`c5d5528`) |
| [CR-003](CR-003-sua-bo-cuc-bi-lech.md) | 19/12/2026 | Sửa bố cục trang bị xô lệch trên máy tính và điện thoại | Đã có trên dev | đã (`7e96f42`) |
| [CR-004](CR-004-tai-khoan-phan-quyen-viec-cat-giao.md) | 19/12/2026 | Tài khoản đăng nhập bằng tên, phân quyền Admin, Chủ shop, 4 vai member; việc cắt, đơn giao | Đã có trên dev | đã |
| [CR-005](CR-005-man-tai-khoan-giong-kamy-home.md) | 19/12/2026 | Màn Tài khoản trình bày giống app kamy-home: nhóm theo vai trò, chi tiết hai cột, lưu từng khối | Đã có trên dev | đã |
| [CR-006](CR-006-bo-cuc-moi-co-man-hinh.md) | 19/12/2026 | Sửa bố cục để app dùng tốt trên điện thoại, tablet, máy tính; giữ nguyên cách bày hiện tại | Đã có trên dev, khách đã duyệt | đã (`b0d52f3`) |
| [CR-007](CR-007-thanh-toan-rieng-ncc-van-chuyen.md) | 20/12/2026 | Nhập vải: hai ô thanh toán riêng cho bên bán vải và bên vận chuyển | Đã có trên dev | đã |
| [CR-008](CR-008-bat-buoc-du-thong-tin-phieu.md) | 20/12/2026 | Phiếu phải đủ tên, giá mới cho xác nhận; báo hết các điểm còn thiếu; mặc định chưa thanh toán | Đã có trên dev | đã |
| [CR-009](CR-009-khong-trung-ma-hang.md) | 20/12/2026 | Không cho nhập trùng mã hàng | Đã có trên dev | đã |
| [CR-010](CR-010-tong-ton-moi-noi.md) | 20/12/2026 | Từng mã hàng hiện tổng tồn ở cửa hàng chính và mọi chi nhánh | Đã có trên dev | đã |
| [CR-011](CR-011-canh-bao-trang-chu-huy-hai-ben.md) | 20/12/2026 | Đơn chuyển hàng chờ duyệt ở đầu trang chủ nơi nhận; nơi gửi hủy đơn phải được nơi nhận xác nhận | Đã có trên dev | đã |
| [CR-012](CR-012-ly-do-huy-phieu.md) | 20/12/2026 | Hủy phiếu phải ghi lý do, ở cửa hàng chính và mọi chi nhánh | Đã có trên dev | đã |
| [CR-013](CR-013-ton-quy-tu-chay.md) | 20/12/2026 | Tiền bán hàng hiện ngay ở tồn quỹ, kể cả khi chưa nhập số dư đầu | Đã có trên dev | đã |
| [CR-014](CR-014-bao-cao-tong-hop-chi-nhanh.md) | 20/12/2026 | Báo cáo riêng từng chi nhánh; cửa hàng chính có thêm khung tổng hợp mọi nơi | Đã có trên dev | đã |
| [CR-015](CR-015-khoi-phuc-phieu-da-huy.md) | 20/12/2026 | Xem và khôi phục phiếu đã hủy; kho, tiền, công nợ về đúng như trước khi hủy | Đã có trên dev | đã |
| [CR-016](CR-016-doi-tac-rieng-tung-noi-khong-trung-ten.md) | 20/12/2026 | Khách, nhà cung cấp, đơn vị vận chuyển riêng từng nơi; không cho đặt trùng tên; xem chéo công nợ của cùng một người | Đã có trên dev | đã |
| [CR-017](CR-017-dung-kinh-doanh-ma-vai.md) | 20/12/2026 | Không đổi, không xóa mã vải; dừng kinh doanh mã đã hết hàng, có mục lưu trữ trong Cài đặt | Đã có trên dev | đã |
| [CR-018](CR-018-trang-chu-thu-chi.md) | 20/12/2026 | Trang chủ thay hai nút Nhập, Bán bằng Thu chi, Bàn giao; màn Thu chi gom mọi khoản thu, chi | Đã có trên dev (nút Bàn giao: CR-019) | đã |
| [CR-019](CR-019-ban-giao-bao-hang-phieu-giao.md) | 20/12/2026 | Bàn giao: báo hàng trở cho khách hoặc chi nhánh, phiếu giao hàng, lịch sử; cước ghi nợ bên vận chuyển | Đã có trên dev | đã |
| [CR-020](CR-020-don-tin-nhan-nhom.md) | 21/12/2026 | Chủ shop xóa hết tin nhắn nhóm, hẹn ngày tự xóa | Đã có trên dev | đã |
| [CR-021](CR-021-ban-giao-chon-nguoi-giao-nguoi-giao-lap-don.md) | 21/12/2026 | Bàn giao phải chọn người giao; người giao tự lập đơn cho chủ shop duyệt | Đã có trên dev | đã |
| [CR-022](CR-022-chinh-sau-chay-thu.md) | 21/12/2026 | Chỉnh sau đợt chạy thử: sửa phiếu giữ ngày gốc, trả NCC theo giá vải, chốt sổ tự cộng ngày quên, vốn trừ tiền khách trả trước, khôi phục sao lưu | Đã có trên dev | đã |
| [CR-023](CR-023-canh-bao-phieu-loi-ra-soat.md) | 22/12/2026 | Vốn có tiền trả trước NCC, dải cảnh báo phiếu lưu lỗi, rà soát phiếu không ra công nợ hay số lượng, mất mạng và hết phiên, nhập Excel nhầm cột, tốc độ khi dữ liệu lớn | Đã có trên dev | đã |
| [CR-024](CR-024-nguoi-giao-tim-hang-kenh-ban.md) | 22/12/2026 | Người giao tìm mã hàng xem tồn, vị trí; đơn giao có kênh bán; khổ vải | Đã có trên dev | đã |
| [CR-025](CR-025-trang-chu-nhap-ban-len-tren.md) | 22/12/2026 | Trang chủ: Nhập vải, Bán vải lên đầu; Thu chi, Bàn giao xuống thanh menu; kênh bán người giao như màn Bán vải; bỏ khổ vải | Đã có trên dev | đã |
| [CR-026](CR-026-rut-tien-co-ly-do.md) | 22/12/2026 | Rút tiền khỏi quỹ chọn lý do, tổng đã rút | Xong trên dev | 22/12/2026 |
| [CR-027](CR-027-nut-nhanh-trang-chu.md) | 22/12/2026 | Nút nhanh Khách trả lại, Trả vải lỗi NCC, Chốt sổ ở trang chủ | Xong trên dev | 22/12/2026 |
| [CR-028](CR-028-sap-xep-ton-kho.md) | 22/12/2026 | Sắp xếp bảng tồn kho | Xong trên dev | 22/12/2026 |
| [CR-029](CR-029-nhac-nhap-lai.md) | 22/12/2026 | Nhắc nhập lại mã bán chạy sắp hết | Xong trên dev | 22/12/2026 |
| [CR-030](CR-030-xoa-ma-vai-tao-nham.md) | 22/12/2026 | Xóa mẫu vải tạo nhầm khi chưa dùng | Xong trên dev | 22/12/2026 |
| [CR-031](CR-031-vi-tri-de-hang.md) | 22/12/2026 | Ô vị trí để hàng ghi tự do | Xong trên dev | 22/12/2026 |
| [CR-032](CR-032-in-nhiet-hoa-don-tem.md) | 22/12/2026 | In hóa đơn, tem gói bằng máy in nhiệt K80, K58 | Xong trên dev | 22/12/2026 |
| [CR-033](CR-033-gia-le-gia-si.md) | 22/12/2026 | Giá lẻ, giá sỉ theo nhóm khách | Xong trên dev | 22/12/2026 |
| [CR-034](CR-034-vai-quan-ly-ke-toan-xem-kho.md) | 22/12/2026 | Vai trò Quản lý, Kế toán, Chỉ xem kho | Xong trên dev | 22/12/2026 |
| [CR-035](CR-035-nguoi-cat-ghi-so-met-that.md) | 22/12/2026 | Người cắt ghi số mét cắt thật | Xong trên dev | 22/12/2026 |
| [CR-036](CR-036-ung-luong.md) | 22/12/2026 | Ứng lương nhân viên, trừ vào lương cuối tháng | Xong trên dev | 22/12/2026 |
| [CR-037](CR-037-lich-su-khach-le.md) | 22/12/2026 | Lịch sử khách lẻ, sửa phiếu đã bán từ lịch sử | Xong trên dev | 22/12/2026 |
| [CR-038](CR-038-lenh-khach-tra-lai.md) | 22/12/2026 | Lệnh "khách trả lại" lập phiếu khách trả ở mọi ô lệnh | Xong trên dev | đã, 22/12/2026 |
| [CR-039](CR-039-lenh-ban-o-man-nhap.md) | 22/12/2026 | Lệnh "bán cho …" gõ ở màn Nhập vải mở phiếu bán | Xong trên dev | đã, 22/12/2026 |
| [CR-040](CR-040-chon-ma-vai-nhanh.md) | 23/12/2026 | Chọn mã vải nhanh: 50 mã đầu, gõ để tìm | Xong trên dev | đã, 23/12/2026 |
| [CR-041](CR-041-luu-phieu-an-toan.md) | 23/12/2026 | Lưu phiếu an toàn: đọc lại tồn, phiếu sửa dở, hàng giữ, ngày đã chốt | Xong trên dev | đã, 23/12/2026 |
| [CR-042](CR-042-ngay-phieu-ban.md) | 23/12/2026 | Chọn ngày cho phiếu bán | Xong trên dev | đã, 23/12/2026 |
| [CR-043](CR-043-tem-qr-cay-vai.md) | 23/12/2026 | Tem QR dán cây vải, quét khi bán và kiểm kê | Xong trên dev | đã, 23/12/2026 |
| [CR-044](CR-044-don-dat-hang-ncc.md) | 23/12/2026 | Đơn đặt hàng nhà cung cấp, theo dõi hàng đang về | Xong trên dev | đã, 23/12/2026 |
| [CR-045](CR-045-tro-chuyen-chi-duong.md) | 23/12/2026 | Trò chuyện AI: gõ hoặc nói là hiện mục bấm tới đúng chỗ | Xong trên dev | đã, 23/12/2026 |
| [CR-046](CR-046-kg-met-cuoc-gia-von-chuan.md) | 24/12/2026 | Khổ × gam/m², cước 1 mét, giá vốn chuẩn, kiểm số kg lô nhập | Xong trên dev | đã, 24/12/2026 |
| [CR-047](CR-047-tai-khoan-chi-nhanh.md) | 24/12/2026 | Tài khoản riêng từng chi nhánh, tách quyền cho đủ các việc | Xong trên dev | đã, 24/12/2026 |

## Mẫu

```markdown
# CR-NNN: <tên ngắn>

- **Ngày nhận**: dd/mm/yyyy
- **Người yêu cầu**: khách / chủ dự án (không ghi tên thật)
- **Trạng thái**: mới
- **Gộp qua dev**: chưa

## Nguyên văn yêu cầu

> (chép nguyên văn)

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | | | |

## Ảnh hưởng

- Spec tổng: mục … (`docs/01-SPEC-CHUC-NANG.md`)
- Công thức, golden master: có / không
- Mã cần sửa (dev): `web/js/…`
- Dữ liệu lưu: …

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| spec (dev) | | | |
| dev | | | |
| prod | | | |

## Kiểm thử

- Test tự động: `test/…`
- Kiểm tay trên site dev: …
```
