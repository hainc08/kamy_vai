# CR-024: Người giao tìm mã hàng xem tồn, đơn giao có kênh bán

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã duyệt 22/12/2026, đã cập nhật spec
- **Gộp qua dev**: đã, 22/12/2026

## Nguyên văn yêu cầu

> ở giao diện của nhân viên giao hàng, phải có thanh tim kiếm như giao diện chính, tìm kiếm mã hàng thông tin số lượng mã hàng tồn bao nhiêu cái vị trí ở đâu phải thấy được hết vì đã cho phép nhân viên giao hàng được viết phiếu sắp hàng chờ bán rồi, ở giao diện phiếu sắp hàng chờ bán bỏ qua thao tác điền giá, chỉ cần chọn kênh bán , điền số lượng mầu , size như bình thường, cho phép tìm kiếm mã hàng như giao diện chính để biết thông tin số lượng hàng tồn đang năm các vị trí và không chỉnh sửa được. Làm phiếu xong thao tác chuyển thành phiếu bán hàng của chủ shop hoặc người được uỷ quyền sẽ viết nốt giá vào và chỉnh sủa lần cuối nếu có, giai đoạn chuyển giao này như đã nói đều có cảnh báo ở giao diện chính khi 1 bên chuyên giao cho nhau, nhưng khi xác nhận xong đơn hơn chuyển thành phiếu bán xong người được uỷ quyền xác nhận chính thức hoàn thành đơn hàng, số lượng, công nợ về đúng giá chị xác nhân phiếu

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Thanh tìm kiếm ở màn người giao | Chưa có. Máy người giao chỉ tải tồn khi bấm + Lập đơn giao | Màn Đơn giao có ô **Tìm mã hàng** như trang chủ: gõ mã hoặc tên, ra từng màu: còn bao nhiêu, ở nơi nào (cửa hàng chính, chi nhánh), lô, cây số mấy, khổ; phần đang giữ cho khách, đang chờ giao trừ riêng. Chỉ xem, không sửa được. Không có giá, giá vốn | Không |
| 2 | Phiếu sắp hàng chờ bán không điền giá | Đã có (CR-021): đơn người giao lập không có ô giá | Giữ nguyên. Trong màn lập đơn cũng có ô tìm mã như mục 1 | Không |
| 3 | Chọn kênh bán | Chưa có | Đơn giao có ô **Kênh bán**, bắt buộc chọn. Kênh đi theo sang phiếu bán khi chủ shop chốt, hiện trên phiếu, sửa được lúc chốt | Không |
| 4 | Điền số lượng, màu, size | Có số lượng, màu. Chưa có size | "Size" là **khổ vải**: hiện khổ của mẫu vải khi chọn hàng và trong kết quả tìm, không bắt điền | Không |
| 5 | Chủ shop, người được ủy quyền điền giá, sửa lần cuối, chốt; có cảnh báo ở trang chính khi hai bên chuyển cho nhau; chốt xong số lượng, công nợ theo giá đã chốt | Đã có (CR-019, CR-021) | Giữ nguyên, kiểm lại bằng test: chốt xong thì công nợ khách bằng tổng tiền theo giá chủ shop điền | Không |

Câu hỏi đã hỏi và được duyệt ("okie", 22/12/2026): kênh bán mặc định 6 kênh, chủ shop sửa được; size là khổ; vị trí là nơi, lô, cây (không thêm ô kệ); người giao không thấy giá, giá vốn.

Người viết CR tự chọn, chủ dự án sửa được:
- Kênh mặc định: Tại shop, Zalo, Facebook, TikTok, Shopee, Khác. Chủ shop sửa danh sách ở Cài đặt. Kênh đã dùng trên phiếu cũ vẫn giữ tên dù bị bỏ khỏi danh sách.
- Phiếu bán lập thẳng ở màn Bán vải cũng có ô Kênh bán, không bắt buộc (mặc định Tại shop).
- **Báo cáo doanh thu theo kênh để sau**, làm khi chủ dự án yêu cầu.
- Máy người giao tải tồn mọi nơi lúc gõ vào ô tìm (như khi lập đơn), giữ số đó 60 giây rồi tải lại; không kèm giá, giá vốn, tên khách đang giữ.
- Ô Kênh bán bắt buộc ở màn lập đơn của người giao (máy báo "Chưa chọn kênh bán."). Server lưu kênh nhưng không chặn đơn thiếu kênh, để đơn báo hàng của chủ shop và đơn cũ vẫn chạy như trước.
- Màn Bán vải: kênh nằm ngay dưới ô khách hàng, ẩn khi chuyển hàng đi chi nhánh. Chốt đơn giao hay sửa phiếu cũ thì ô kênh lấy theo đơn, phiếu đó.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.13; `docs/03` (`deliv.chan`, `moves.chan`, `settings/shop.chans`)
- Công thức, golden master số liệu: không đổi
- Quyền: `server/giao.mjs` (đơn người giao lập nhận `chan`; dữ liệu tồn thêm khổ), `server/quyen.mjs` nếu đổi chỗ ghi
- Ảnh chụp giao diện (golden master): đổi đúng một chỗ, màn Bán vải có thêm ô Kênh bán
- Giao diện: `web/js/87-man-don-giao.js`, `29-ban-giao.js`, `26-ban-vai.js`, `50-cai-dat-cua-hang.js`, `34-xem-phieu-hoa-don.js`, hướng dẫn `66-…`

## Nghiệm thu

- [x] Người giao gõ mã ở màn Đơn giao: thấy từng màu còn bao nhiêu, ở nơi nào, lô, cây, khổ, phần đang giữ, đang chờ giao; không có giá; không có nút sửa
- [x] Người giao lập đơn: phải chọn kênh bán, không có ô giá; tìm mã được ngay trong màn lập đơn
- [x] Chủ shop chốt đơn: điền giá, kênh bán đi theo sang phiếu bán; công nợ khách bằng tổng tiền theo giá đã điền
- [x] Chủ shop sửa danh sách kênh ở Cài đặt; phiếu cũ giữ kênh cũ

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | merge feat/cr-024-nguoi-giao-tim-hang | 22/12/2026 | 609/609 test; review độc lập: 3 lỗi đã sửa (kênh bán mất khi tải lại trang hoặc mở lại phiếu lỗi, giữ hàng xong phiếu sau vẫn giữ kênh cũ, ô tìm mã còn số cũ tới 60 giây sau khi gửi đơn). Để sau: xóa dữ liệu, khôi phục sao lưu chưa đưa ô kênh về mặc định; ô tìm mã chưa đánh dấu cây thất lạc; lưu Cài đặt ghi luôn 6 kênh mặc định vào cửa hàng |
| prod | | | |
