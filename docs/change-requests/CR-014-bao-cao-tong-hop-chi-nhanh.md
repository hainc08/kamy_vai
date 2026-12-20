# CR-014: Báo cáo riêng từng chi nhánh, cửa hàng chính xem được tổng thể

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã có trên dev, chưa lên prod
- **Gộp qua dev**: đã

## Nguyên văn yêu cầu

> Ở phần báo cáo của chi nhánh, phản ánh thực tế mọi thứ riêng của chi nhanh thôi, đầy đủ và các tính toán logic như bên của hàng chính, ở phần của hàng chính phần báo cáo, thể hiện thêm đầy đủ , của bên chi nhánh vào để quan sát tổng thể đầy đủ chi tiết ngắn gọn dex nhìn ở đó

Cùng tin nhắn này còn [CR-013](CR-013-ton-quy-tu-chay.md).

## Hiện trạng, đã chạy thử ngày 20/12/2026

- Báo cáo chi nhánh đã tính **riêng** chi nhánh, cùng công thức với cửa hàng chính: doanh thu, lãi lỗ, dòng tiền, công nợ, quỹ, vốn.
- Báo cáo cửa hàng chính chỉ có số của cửa hàng chính. Chưa có chỗ nào xem tổng các nơi.
- **Hàng đang chuyển bị hụt khỏi vốn**: chuyển một cây giá vốn 400.000, trong lúc chờ duyệt thì vốn cửa hàng chính giảm 400.000 mà chi nhánh chưa tăng. Cộng hai nơi lại thiếu 400.000.
- **Vốn chi nhánh trông như lãi**: nhận xong cây hàng đó, vốn thực tế chi nhánh tăng 400.000 còn vốn ban đầu vẫn 0, nên báo cáo hiện tăng 400.000 so với vốn ban đầu. Cửa hàng chính thì hiện giảm 400.000. Đây là hàng chuyển nội bộ, không phải lãi lỗ. Bảng lãi lỗ của hai nơi không bị ảnh hưởng.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Báo cáo chi nhánh | Chỉ số của chi nhánh, đủ các khung như cửa hàng chính. Giữ như hiện nay, thêm hai phần sửa ở ý 5, 6 | Không |
| 2 | Nút chọn ở cửa hàng chính | Đầu trang Báo cáo có nút **Tất cả** / **Chỉ cửa hàng chính**. Chọn bên nào thì mọi khung bên dưới (vốn và quỹ, lãi lỗ, dòng tiền, công nợ, hòa vốn, bán chạy, khách mua nhiều) tính theo bên đó, và ghi rõ đang xem phạm vi nào. Mở lên mặc định là **Tất cả**, app nhớ lựa chọn theo máy | Không |
| 3 | Tổng luôn nổi bật | Trên cùng có khung **🏢 Toàn hệ thống**, số lớn, dễ thấy, **luôn hiện ở cả hai chế độ**: doanh thu, lợi nhuận ròng, tồn quỹ, vốn hàng. Dưới số tổng là bảng ngắn, mỗi nơi một dòng và dòng Tổng; trên điện thoại mỗi nơi là một thẻ gọn. Bấm tên nơi nào thì mở báo cáo đầy đủ của nơi đó | Không |
| 4 | Thao tác khi xem Tất cả | Chế độ Tất cả chỉ để xem. Nhập, rút quỹ, sửa số dư kỳ trước, chốt sổ cuối ngày vẫn làm ở từng nơi; bấm vào thì app hỏi chọn nơi. Doanh thu, chi phí, lợi nhuận theo thời gian đang chọn; quỹ, hàng, công nợ là số hiện tại | Không |
| 5 | Hàng đang chuyển | Khung tổng hợp có dòng **Hàng đang chuyển** tính theo giá vốn và cộng vào tổng, để tổng vốn không hụt. Cùng cách hiểu với CR-010 | Không |
| 6 | Vốn do chuyển hàng nội bộ | Phần so sánh với vốn ban đầu của mỗi nơi tách riêng **Hàng nhận từ nơi khác** và **Hàng chuyển đi**, không tính là tăng hay giảm vốn. Ở tổng hợp hai phần này triệt tiêu nhau | Không |
| 7 | Không cộng trùng | Phiếu chuyển hàng không phải doanh thu. Phí vận chuyển chỉ tính ở nơi gửi. Khách hoặc NCC có ở nhiều nơi thì công nợ cộng theo từng nơi | Không |
| 8 | Ai được xem tổng hợp | Thêm quyền **Xem báo cáo tổng hợp mọi nơi** ở mục phân quyền, chủ shop tự bật, tắt cho từng người. Mặc định tắt, kể cả nhân viên đang có quyền Xem báo cáo. Admin và chủ shop luôn xem được. Không có quyền thì không thấy nút Tất cả và khung tổng | Không |
| 9 | Xuất file | PDF, Excel báo cáo của cửa hàng chính có thêm phần tổng hợp | Không |

## Trả lời của khách (20/12/2026)

> Báo cáo ở cửa hàng chính: làm theo B, nhưng vẫn hiên thêm giá trị tổng ở đâu đó, dẽ nhìn nổi bậy chuyên nghiệp
>
> Ai được xem phần tổng hợp: để ở mục phân quyền tự chủ shop quyết định

B: có nút chuyển qua lại giữa "Tất cả" và "Chỉ cửa hàng chính". Mặc định mở ở Tất cả và quyền mới mặc định tắt là đề xuất của bên làm.

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 4.7, 4.11, 5; `docs/02-NGHIEP-VU-CONG-THUC.md` mục 7, 8, 14, thêm mục báo cáo tổng hợp
- Công thức: thêm hàm tính theo từng nơi và tổng hợp, có unit test trước. `pnl`, `balance` không đổi. Phần so với vốn ban đầu đổi theo ý 6
- Golden master: số từng nơi giữ nguyên, trừ phần tăng giảm so với vốn ban đầu ở nơi có chuyển hàng. Ảnh chụp giao diện màn Báo cáo sẽ đổi
- Mã cần sửa (dev): `web/js/10-cong-thuc.js`, `46-sua-so-luong-ton.js` (màn Báo cáo), `84-xuat-file-pdf-excel.js`, `66-huong-dan-su-dung.js`, `web/index.html`, `web/app.css`
- Dữ liệu lưu: không đổi. Quyền mới lưu cùng chỗ với các quyền hiện có
- Quyền: thêm khóa quyền mới ở `server/quyen.mjs`, `web/js/00-nen.js`, `86-nhan-vien-phan-quyen.js`; cập nhật spec mục 2.2 và `test/server/quyen.test.mjs`
- Giới hạn đã biết: quyền này ẩn ở **giao diện**. Dữ liệu mọi nơi hiện vẫn gửi tới máy nhân viên, người rành kỹ thuật vẫn lấy ra được. Chặn hẳn từ server là việc riêng, đang chờ chủ dự án quyết định

Làm sau CR-013, vì tổng quỹ chỉ đúng khi quỹ từng nơi đã đúng. Nên làm sau CR-010 và CR-011, vì dùng chung cách tính hàng đang chuyển.

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Khách đã trả lời |
| spec (dev) | cùng commit với code | 20/12/2026 | 01 mục 2.2, 4.7, 5; 02 mục 8, 8.1 |
| dev | commit CR-014 | 20/12/2026 | Test: `test/core/bao-cao-tong.test.mjs`, `test/features/bao-cao-tong.test.mjs`. Không có quyền xem giá vốn thì khung tổng chỉ có doanh thu và tồn quỹ. Ở chế độ Tất cả, xem sổ công nợ, lịch sử quỹ, chứng từ CK cũng hỏi chọn nơi |
| prod | | | |

## Kiểm thử

Test tự động cần có:

1. Cửa hàng chính bán 1.800.000, chi nhánh bán 600.000: tổng hợp 2.400.000, báo cáo chi nhánh chỉ 600.000.
2. Tổng từng cột bằng cộng các nơi, với ba nơi trở lên và mọi khoảng thời gian.
3. Chuyển hàng giá vốn 400.000: tổng vốn không đổi ở cả ba lúc là trước khi chuyển, đang chờ duyệt, đã nhận.
4. Sau khi nhận hàng, chi nhánh không hiện tăng vốn 400.000 và cửa hàng chính không hiện giảm.
5. Phiếu chuyển không làm tăng doanh thu; phí vận chuyển chỉ tính một lần.
6. Đang ở chi nhánh thì không có nút Tất cả và khung tổng.
7. Nhân viên chưa được bật quyền: không thấy khung tổng. Chủ shop bật quyền: thấy ngay.
8. Bấm qua lại Tất cả và Chỉ cửa hàng chính: khung tổng không đổi, các khung dưới đổi đúng phạm vi.
9. Xuất PDF, Excel ra đúng phạm vi đang chọn, có phần tổng.
10. Chưa có chi nhánh: báo cáo như cũ.

Kiểm tay trên site dev: xem khung tổng hợp trên điện thoại, số không bị cắt.
