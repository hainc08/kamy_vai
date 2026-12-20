# CR-014: Báo cáo riêng từng chi nhánh, cửa hàng chính xem được tổng thể

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: mới, chờ trả lời câu hỏi; chưa sửa spec tổng, chưa code
- **Gộp qua dev**: chưa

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
| 2 | Khung tổng hợp ở cửa hàng chính | Đầu trang Báo cáo của cửa hàng chính thêm khung **🏢 Toàn hệ thống**: các số tổng (doanh thu, lãi gộp, chi phí, lợi nhuận ròng, tồn quỹ, vốn hàng, khách nợ, shop nợ) | Không |
| 3 | So từng nơi | Dưới số tổng là bảng ngắn, mỗi nơi một dòng và dòng Tổng. Trên điện thoại mỗi nơi là một thẻ gọn. Bấm tên nơi nào thì mở báo cáo đầy đủ của nơi đó | Không |
| 4 | Các khung bên dưới | Các khung hiện có vẫn là số **riêng** của cửa hàng chính, ghi rõ tên nơi. Doanh thu, chi phí, lợi nhuận ở khung tổng hợp dùng chung bộ chọn thời gian; quỹ, hàng, công nợ là số hiện tại | Câu 1 |
| 5 | Hàng đang chuyển | Khung tổng hợp có dòng **Hàng đang chuyển** tính theo giá vốn và cộng vào tổng, để tổng vốn không hụt. Cùng cách hiểu với CR-010 | Không |
| 6 | Vốn do chuyển hàng nội bộ | Phần so sánh với vốn ban đầu của mỗi nơi tách riêng **Hàng nhận từ nơi khác** và **Hàng chuyển đi**, không tính là tăng hay giảm vốn. Ở tổng hợp hai phần này triệt tiêu nhau | Không |
| 7 | Không cộng trùng | Phiếu chuyển hàng không phải doanh thu. Phí vận chuyển chỉ tính ở nơi gửi. Khách hoặc NCC có ở nhiều nơi thì công nợ cộng theo từng nơi | Không |
| 8 | Ai được xem tổng hợp | Admin và chủ shop. Nhân viên có quyền xem báo cáo chỉ thấy báo cáo của nơi đang làm | Câu 2 |
| 9 | Xuất file | PDF, Excel báo cáo của cửa hàng chính có thêm phần tổng hợp | Không |

## Câu hỏi cần chốt

1. Ở cửa hàng chính, trình bày thế nào? Đề xuất: **khung tổng hợp ở trên, số riêng của cửa hàng chính ở dưới**. Cách khác: một nút chuyển qua lại giữa "Tất cả" và "Chỉ cửa hàng chính".
2. Nhân viên có được xem số tổng hợp không? Đề xuất: **chỉ chủ shop và admin**. Việc ẩn này ở giao diện, vì dữ liệu mọi nơi hiện vẫn gửi tới máy nhân viên. Chặn hẳn từ server là việc riêng, đang chờ chủ dự án quyết định.

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 4.7, 4.11, 5; `docs/02-NGHIEP-VU-CONG-THUC.md` mục 7, 8, 14, thêm mục báo cáo tổng hợp
- Công thức: thêm hàm tính theo từng nơi và tổng hợp, có unit test trước. `pnl`, `balance` không đổi. Phần so với vốn ban đầu đổi theo ý 6
- Golden master: số từng nơi giữ nguyên, trừ phần tăng giảm so với vốn ban đầu ở nơi có chuyển hàng. Ảnh chụp giao diện màn Báo cáo sẽ đổi
- Mã cần sửa (dev): `web/js/10-cong-thuc.js`, `46-sua-so-luong-ton.js` (màn Báo cáo), `84-xuat-file-pdf-excel.js`, `66-huong-dan-su-dung.js`, `web/index.html`, `web/app.css`
- Dữ liệu lưu: không đổi

Làm sau CR-013, vì tổng quỹ chỉ đúng khi quỹ từng nơi đã đúng. Nên làm sau CR-010 và CR-011, vì dùng chung cách tính hàng đang chuyển.

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Chờ trả lời câu hỏi |
| spec (dev) | | | |
| dev | | | |
| prod | | | |

## Kiểm thử

Test tự động cần có:

1. Cửa hàng chính bán 1.800.000, chi nhánh bán 600.000: tổng hợp 2.400.000, báo cáo chi nhánh chỉ 600.000.
2. Tổng từng cột bằng cộng các nơi, với ba nơi trở lên và mọi khoảng thời gian.
3. Chuyển hàng giá vốn 400.000: tổng vốn không đổi ở cả ba lúc là trước khi chuyển, đang chờ duyệt, đã nhận.
4. Sau khi nhận hàng, chi nhánh không hiện tăng vốn 400.000 và cửa hàng chính không hiện giảm.
5. Phiếu chuyển không làm tăng doanh thu; phí vận chuyển chỉ tính một lần.
6. Đang ở chi nhánh thì không có khung tổng hợp. Nhân viên không thấy khung này ở cửa hàng chính.
7. Chưa có chi nhánh: báo cáo như cũ.

Kiểm tay trên site dev: xem khung tổng hợp trên điện thoại, số không bị cắt.
