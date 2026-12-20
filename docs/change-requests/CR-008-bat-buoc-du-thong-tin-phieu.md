# CR-008: Phiếu phải đủ tên, giá mới cho xác nhận

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: mới, chờ chủ dự án trả lời câu hỏi; chưa sửa spec tổng, chưa code
- **Gộp qua dev**: chưa

## Nguyên văn yêu cầu

> Thiết lập các tiêu trí sau, đã điền tên nhà cung cấp nào thì phải ghi rõ giá, đã điền giá thì phải ghi tên, không cho xác nhận báo cáo chỉ định về các điểm còn thiếu. Việc xuất nhập hàng bất kì, không cho phép xác nhận lưu phiếu hay gì nếu thiếu các tiêu chi chung, giá, tên nhà cc , tên khách, chi phí phát sinh nếu bỏ trống thì cho phép xác nhận nếu đã điền tên hoặc giá mà quên ghi đày đủ chi tiết thêm, mặc định giá mọi chỗ là chưa thanh toán tự điền giá thanh toán nêu không điền tức là đều là đơn chưa thanh toán

Cùng tin nhắn này còn [CR-007](CR-007-thanh-toan-rieng-ncc-van-chuyen.md), [CR-009](CR-009-khong-trung-ma-hang.md), [CR-010](CR-010-tong-ton-moi-noi.md).

## Cách đọc câu về chi phí phát sinh

Câu gốc viết liền nên có thể hiểu nhiều cách. CR này hiểu là: chi phí phát sinh **bỏ trống cả tên và tiền** thì vẫn cho lưu; **đã điền một trong hai** thì phải điền nốt phần còn lại mới cho lưu.

## Hiện trạng

| Phiếu | Đang chặn | Đang cho qua |
|---|---|---|
| Nhập từ NCC | Thiếu mã, thiếu số lượng, thiếu tỷ giá khi có giá tệ | Không có tên NCC (coi như **đã trả đủ**, không ghi nợ); giá bằng 0 |
| Khách trả lại | Thiếu tên khách | Giá trả bằng 0 |
| Trả NCC | Thiếu tên NCC | Bỏ trống giá thì tự lấy giá vốn |
| Bán cho khách | Thiếu giá; khách lẻ trả chưa đủ | Không chọn khách (Khách lẻ) |
| Vận chuyển, hoa hồng khi bán | Đã tích mà thiếu tiền; ghi nợ mà thiếu tên | Trả ngay mà không ghi tên |
| Chuyển hàng đi chi nhánh | Có tiền, ghi nợ mà thiếu đơn vị vận chuyển | Trả ngay không ghi tên; có tên mà không có tiền |

App chỉ báo **từng lỗi một**. Vận chuyển khi bán và khi chuyển hàng đang mặc định là **trả ngay**.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Nhập từ NCC | Bắt buộc có tên NCC và giá lớn hơn 0 cho từng mẫu vải. Bỏ cách "không ghi NCC thì coi như đã trả đủ" | Câu 1 |
| 2 | Bán cho khách | Bắt buộc có giá và khách | **Câu 2** (Khách lẻ) |
| 3 | Khách trả lại, trả NCC | Bắt buộc có tên và giá. Trả NCC: bỏ trống giá vẫn lấy giá vốn hiện sẵn, nhưng giá vốn bằng 0 thì phải điền | Không |
| 4 | Chuyển hàng giữa các nơi | Bắt buộc nơi nhận và số lượng. **Không** đòi giá hay tên khách, vì chuyển nội bộ giá 0 đã chốt ở CR-002 | Không |
| 5 | Chi phí phát sinh: cước nhập, vận chuyển, hoa hồng, chi phí chuyển hàng | Trống cả tên và tiền: cho lưu. Có một trong hai: phải đủ cả hai, kể cả khi trả ngay. Cước nhập chọn "gộp vào nợ NCC" thì tên chính là NCC vải | Không |
| 6 | Báo các điểm còn thiếu | Bấm tiếp tục mà thiếu: hiện **một danh sách đủ mọi điểm thiếu**, ví dụ "Mã K01: chưa có giá", "Cước 500.000 đ: chưa chọn đơn vị vận chuyển". Bấm vào dòng nào thì đến đúng ô đó, ô thiếu viền đỏ. Chưa đủ thì không tới bước xác nhận | Không |
| 7 | Mặc định chưa thanh toán | Mọi ô tiền trả để trống. Không điền là chưa trả và ghi nợ. Vận chuyển khi bán và khi chuyển hàng đổi mặc định từ trả ngay sang **ghi nợ** | Câu 2 (Khách lẻ) |
| 8 | AI điền nhanh, sửa phiếu | Cũng phải qua kiểm tra này. Phiếu cũ thiếu thông tin vẫn xem, in được; khi sửa thì phải bổ sung mới lưu được | Không |
| 9 | Nhân viên không được sửa giá | Mẫu chưa có giá thì danh sách thiếu ghi rõ "báo chủ shop đặt giá" | Không |

## Câu hỏi cần chốt

1. Hàng nhập không có giá, như hàng mẫu hay hàng tặng: có cần cho lưu giá 0 không? Đề xuất: **không**, luôn đòi giá.
2. Khách lẻ mua tại quầy thì làm thế nào?
   - **A (đề xuất)**: giữ lựa chọn "Khách lẻ", nhưng người bán phải tự chọn chứ không chọn sẵn. Khách lẻ vẫn phải trả đủ, vì không có tên thì không theo dõi nợ được. Đây là ngoại lệ duy nhất của quy tắc mặc định chưa thanh toán.
   - **B**: bỏ Khách lẻ, mọi phiếu bán đều phải có tên khách.
3. Nhập tồn đầu kỳ và tồn kỳ trước có áp dụng không? Đề xuất: **không**, vì đây là số dư cũ, không phải phiếu mua bán. Thiếu giá vốn thì vẫn hỏi lại như hiện nay.

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 4.2, 4.3, 4.11; `docs/02-NGHIEP-VU-CONG-THUC.md` mục 3, 4
- Công thức, golden master: cách tính không đổi, phiếu cũ giữ nguyên số. Bộ dữ liệu mẫu và test nào đang tạo phiếu thiếu tên hoặc thiếu giá thì phải xem lại
- Mã cần sửa (dev): `web/js/24-nhap-vai.js`, `26-ban-vai.js`, `54-tra-vai-loi-cho.js`, `30-o-lenh-nhanh-ai.js`, `web/app.css`
- Server: đề xuất chặn cả ở server với phiếu nhập, bán, trả mới bị thiếu tên hoặc giá (`server/quyen.mjs` hoặc chỗ ghi `moves`). Phiếu cũ và khôi phục sao lưu không bị chặn. Với cách A, phiếu Khách lẻ phải được cho qua
- Dữ liệu lưu: không thêm trường

Nên làm sau CR-007, vì cả hai cùng sửa phần cuối màn Nhập vải.

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Chờ trả lời câu 1 đến 3 |
| spec (dev) | | | |
| dev | | | |
| prod | | | |

## Kiểm thử

Test tự động cần có:

1. Nhập vải thiếu cả NCC, giá của một mẫu và đơn vị vận chuyển: hiện đủ ba dòng thiếu, không có gì được ghi.
2. Điền đủ thì danh sách biến mất và lưu được.
3. Có tên vận chuyển, không có tiền, và ngược lại: bị chặn, ở cả bán, nhập, chuyển hàng.
4. Trống cả tên và tiền chi phí: lưu được.
5. Không điền tiền trả: cả phiếu ghi nợ, không sinh khoản tiền nào.
6. Chuyển hàng giữa các nơi giá 0 vẫn lưu được.
7. Khách lẻ theo phương án được chốt.
8. Sửa phiếu cũ thiếu tên: xem được, lưu lại thì bị yêu cầu bổ sung.

Kiểm tay trên site dev: làm ca 1 trên điện thoại, bấm từng dòng thiếu xem có tới đúng ô không.
