# CR-023: Vốn có tiền trả trước NCC, cảnh báo phiếu lưu lỗi, rà soát phiếu, mất mạng, nhập Excel, tốc độ

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: đã có trên dev
- **Gộp qua dev**: đã, 22/12/2026

## Nguyên văn yêu cầu

> 1. Khi hoàn tất đơn hàng trả trước vốn lại tăng lên vì thanh toán bớt đi, mà số lượng vốn trong  hàng sẽ nhiều lên va khớp sổ, hệ thống tự phải cập nhập việc này đầy đủ để cân bằng vốn khi hoàn tất đơn hàng nên bắt buộc phải có để thể hiện dòng tiền thực tế đúng.
> 2. Bạn tìm cách khắc phục tình trạng chậm và lỗi để cập nhập thêm, tất cả các phiếu đang thao tác lỗi do bất kì lý do gì ko  cần hiển thị lên mục cảnh báo ở đầu trang để làm lại phiếu đó, tránh mất dấu , đống ý làm theo đề xuất
> Tất cả các phiếu đã hoàn thành được xác nhận và ra khỏi giao diện đang thao tác mà không nổi lên công nợ, không tăng giám số lượng tức là có vấn đề cần hệ thống cảnh báo và kiểm tra các hạng mục liên quan đến phiếu để rà soát lại

"Đề xuất" là đề xuất ở lượt trước: làm mục 10 (mất mạng, hết phiên) và mục 12 (nhập Excel nhầm cột) trong danh sách vấn đề sau đợt chạy thử.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Trả trước NCC | Tiền shop trả trước cho NCC, đơn vị chi phí (nợ âm) là tài sản: cộng vào **Vốn thực tế chưa trừ công nợ**, dòng "Shop trả trước NCC, chi phí". Lúc trả trước, tiền giảm và khoản này tăng bằng nhau; hàng về thì khoản này thành hàng trong kho. Vốn không đổi ở mọi bước | Không |
| 2 | Chậm | Đo trên bộ dữ liệu lớn (8.000 cây, 6.000 phiếu, máy chậm gấp 4). Mục tiêu: Kho, Khách, Báo cáo dưới 1,5 giây (nay Kho 4,7 s, Khách 2,2 s, Báo cáo 1,75 s). Không đổi số liệu, không đổi bố cục | Không |
| 3 | Phiếu đang thao tác bị lỗi | Mỗi lần lưu không được, vì bất kỳ lý do gì (mất mạng, hết phiên, máy khác vừa đổi, thiếu quyền, lỗi máy chủ), máy đó ghi lại phiếu kèm toàn bộ phần đã điền. **Đầu mọi màn** có dải cảnh báo: phiếu gì, của ai, bao nhiêu tiền, lúc nào, vì sao; nút **Làm lại** (mở lại phiếu đã điền sẵn) và **Bỏ**. Lưu được thì dải tự mất. Mất mạng giữa chừng, chưa rõ đã vào sổ chưa: ghi rõ "chưa rõ đã lưu", nút xem danh sách phiếu | Không |
| 4 | Phiếu đã lưu mà không ra công nợ, không đổi số lượng | App tự rà soát dữ liệu. Có vấn đề thì đầu trang chủ báo "Có N mục cần rà soát", mở ra danh sách từng mục, nói rõ sai gì, nút xem phiếu. Rà soát gồm: phiếu bán, trả NCC, chuyển hàng trỏ tới cây không còn; phiếu nhập, khách trả, đầu kỳ thiếu cây trong kho; cây còn số âm, còn nhiều hơn lúc vào kho, đã bán nguyên cây mà vẫn còn đủ mét; tiền, chi phí gắn với phiếu không còn; phiếu có tên khách, NCC không còn trong danh sách; tổng tiền phiếu khác cộng các dòng; giữ hàng đã lấy mà không có phiếu bán | Không |
| 5 | Mất mạng, hết phiên (mục 10) | Mất kết nối máy chủ: dải đỏ ở đầu trang "Mất kết nối, đang thử lại", nối lại thì tự ẩn. Hết phiên: hiện khung đăng nhập ngay trên màn đang làm, **không tải lại trang**, phần đang gõ giữ nguyên, đăng nhập xong thì lưu tiếp. Đăng nhập tài khoản khác thì tải lại trang | Không |
| 6 | Nhập Excel nhầm cột (mục 12) | Tìm cột theo cả chữ, không theo một phần chữ ("Màu" không còn bị nhận là "Mã", "Nội dung" không còn là "Nợ"); mỗi cột chỉ dùng cho một ô | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Dải phiếu lỗi lưu **trên máy đó**, của đúng người đó, tới khi làm lại được hoặc bấm Bỏ (Bỏ phải xác nhận). Phiếu ở màn Nhập, Bán (gồm chuyển hàng, giữ hàng): Làm lại mở lại phiếu điền sẵn. Khoản thu, chi, quỹ, chốt sổ, trả NCC: dải ghi rõ khoản đó, nút mở đúng màn để làm lại.
- Dải rà soát hiện cho admin, chủ shop và người có quyền hủy phiếu, ở nơi đang xem. Rà soát chạy khi dữ liệu đổi, không làm chậm màn đang mở.
- Mục 11 (lệnh "khách trả lại" ở màn Bán) làm ở CR-038; mục 13 chủ dự án bỏ.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 3, 4.1, 4.6, 4.7, 4.9; `docs/02` mục 8, mục mới 17 (rà soát); `docs/05` (hết phiên, mất mạng)
- Công thức: `realCap` thêm khoản trả trước, `audit` mới. Golden master: thêm trường mới bằng 0
- Mã: `server/kamy-shim.js`, `web/js/10-…`, `12-…`, `46-…`, `82-…`, file mới cho dải cảnh báo, rà soát
- Dữ liệu lưu: không thêm bảng. Phiếu lỗi lưu ở bộ nhớ của trình duyệt

## Nghiệm thu

- [x] Trả trước NCC 10 triệu rồi nhập hàng 10 triệu: vốn thực tế sau khi trừ công nợ không đổi ở cả hai bước
- [x] Lưu phiếu bán lúc mất mạng: dải cảnh báo hiện; tải lại trang vẫn còn; bấm Làm lại ra đúng phiếu; lưu được thì dải mất
- [x] Phiếu bán có cây không còn, phiếu nhập thiếu cây, cây lệch sổ, tiền mồ côi: rà soát báo đủ; dữ liệu đúng thì không báo gì
- [x] Mất mạng: dải đỏ hiện, có mạng lại thì ẩn
- [x] Hết phiên khi đang gõ chi phí: đăng nhập lại, phần đã gõ còn, lưu được
- [x] File Excel cột Màu đứng trước Mã vải, Nội dung trước Số tiền: nhận đúng
- [x] Kho, Khách, Báo cáo dưới 1,5 giây trên bộ dữ liệu lớn, máy chậm gấp 4

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | merge feat/cr-023-canh-bao-ra-soat | 22/12/2026 | 602/602 test; review độc lập: 4 lỗi đã sửa (tổng mọi nơi sai số khi có chỉ mục, rà soát báo nhầm phiếu chuyển đã hủy, phiếu lỗi bị bỏ khi lưu phiếu người khác, tên phiếu hủy). Đo: Kho 4,5 s → 0,27 s, Khách 2,5 s → 0,28 s, Báo cáo 1,5 s → 0,3 s (8.000 cây, 6.000 phiếu, máy chậm gấp 4). Mô phỏng 27 bước kinh doanh: rà soát không báo nhầm |
| prod | | | |
