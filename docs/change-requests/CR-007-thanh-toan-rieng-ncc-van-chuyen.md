# CR-007: Nhập vải, thanh toán riêng cho bên bán vải và bên vận chuyển

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã có trên dev
- **Gộp qua dev**: đã

## Nguyên văn yêu cầu

> khi nhập thêm vải các số liệu đầy đủ xong, trường hợp phát sinh công nợ cùng 1 lúc với bên bán vải và bên vận chuyên bổ sung thêm 1 ô thanh toán để chọn riêng cho 2 phần này.

> mặc định giá mọi chỗ là chưa thanh toán tự điền giá thanh toán nêu không điền tức là đều là đơn chưa thanh toán

Cùng tin nhắn này còn [CR-008](CR-008-bat-buoc-du-thong-tin-phieu.md), [CR-009](CR-009-khong-trung-ma-hang.md), [CR-010](CR-010-tong-ton-moi-noi.md).

## Hiện trạng

- Phiếu nhập có **một** ô "Đã trả ngay", chỉ trả cho nhà cung cấp (NCC) vải.
- Cước chọn được đơn vị vận chuyển để **ghi nợ**, nhưng không trả ngay được. Muốn trả phải vào trang công nợ của đơn vị đó, ghi một khoản riêng.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Hai ô thanh toán | Khi phiếu có cước và cước ghi cho đơn vị khác NCC vải: hiện hai khung **Trả bên bán vải** và **Trả bên vận chuyển**. Mỗi khung có số phải trả, ô số tiền trả, nút Chưa trả / Trả đủ, tiền mặt hoặc chuyển khoản, và số còn nợ | Không |
| 2 | Chỉ có một bên nhận tiền | Không có cước, hoặc cước gộp vào NCC vải: giữ một ô như hiện nay | Không |
| 3 | Mặc định chưa thanh toán | Cả hai ô để trống. Để trống là chưa trả, ghi nợ toàn bộ. Điền một phần thì phần còn lại ghi nợ | Không |
| 4 | Trả nhiều hơn số phải trả | Với bên vận chuyển: chặn khi số trả lớn hơn tiền cước. Với NCC vải: **cảnh báo trước khi xác nhận**, ghi rõ số dư và nợ cũ còn lại sau khi trừ. Người dùng vẫn xác nhận thì phần dư trừ vào nợ cũ | Không |
| 5 | Ghi sổ | Mỗi bên một khoản tiền riêng, cùng gắn với phiếu nhập. Trả NCC chỉ giảm nợ NCC, trả vận chuyển chỉ giảm nợ đơn vị vận chuyển. Tồn quỹ giảm bằng tổng hai khoản | Không |
| 6 | Xem, sửa, hủy phiếu | Bước kiểm tra, hóa đơn, PDF, Excel, danh sách phiếu và sổ công nợ ghi riêng đã trả và còn nợ của từng bên. Sửa phiếu điền lại đúng hai ô. Hủy phiếu bỏ cả hai khoản | Không |
| 7 | "Tạo mã tiếp" | Phiếu mới để trống cả hai ô tiền trả, theo ý 3, tránh ghi trả hai lần. Đổi một phần CR-001 ý 1 | Không |

## Trả lời của khách (20/12/2026)

> Trả nhà cung cấp nhiều hơn tiền của phiếu: Cảnh báo trước khi xác nhận , nếu vẫn nhập thì là theo đê xuất

Ý 7 (tạo mã tiếp) không hỏi khách, làm theo đề xuất đã báo chủ dự án.

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 4.2, 4.4, 4.5, 4.6; `docs/02-NGHIEP-VU-CONG-THUC.md` mục 3, 5, 5.1; `docs/03-MO-HINH-DU-LIEU.md` (khoản tiền của phiếu nhập)
- Công thức: `balance` đã tính khoản tiền theo từng người nhận nên dự kiến không đổi. `paidOf` đang cộng **mọi** khoản tiền gắn với phiếu, không phân biệt người nhận; phải tách theo bên, không thì phần trả vận chuyển bị tính là đã trả NCC. Viết unit test trước
- Golden master: phiếu cũ phải giữ nguyên số
- Mã cần sửa (dev): `web/js/10-cong-thuc.js`, `24-nhap-vai.js`, `34-xem-phieu-hoa-don.js`, `38-so-cong-no.js`, `40-danh-sach-phieu.js`, `84-xuat-file-pdf-excel.js`, `web/index.html`, `web/app.css`
- Dữ liệu lưu: thêm một bản ghi `payments` cho bên vận chuyển, gắn `move` là phiếu nhập. Không cần chuyển đổi dữ liệu cũ
- Quyền: người có quyền nhập hàng đã được ghi `payments`; kiểm lại bằng test ở `test/server/quyen.test.mjs`

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Khách đã trả lời |
| spec (dev) | cùng commit với code | 20/12/2026 | 01 mục 4.2, 4.4, 4.6; 02 mục 4, 5; 03 mục 5 |
| dev | nhánh `feat/cr-007-thanh-toan-rieng` | 20/12/2026 | Test: `test/core/thanh-toan-phieu-nhap.test.mjs`, `test/features/thanh-toan-rieng.test.mjs`. Số liệu golden không đổi; ảnh giao diện đổi ở màn Phiếu: thêm dòng "nợ cước". Sửa kèm: danh sách phiếu trước đây tính cả cước ghi cho đơn vị khác vào nợ của phiếu |
| prod | | | |

## Kiểm thử

Test tự động cần có:

1. Tiền vải 10.000.000, cước 500.000 cho đơn vị vận chuyển, để trống cả hai ô: nợ NCC 10.000.000, nợ vận chuyển 500.000.
2. Trả NCC 4.000.000, trả vận chuyển 500.000: nợ NCC 6.000.000, nợ vận chuyển 0, quỹ giảm 4.500.000.
3. Chỉ trả vận chuyển: phiếu không báo NCC đã được trả.
4. Cước gộp vào NCC: một ô thanh toán, số như trước.
5. NCC tính theo tệ: nợ ¥ không bị khoản trả vận chuyển làm lệch.
6. Sửa rồi lưu lại, và hủy phiếu: công nợ và quỹ đúng ở cả hai bên.
7. Trả NCC nhiều hơn tiền phiếu: có cảnh báo; quay lại thì không ghi gì, xác nhận thì phần dư trừ vào nợ cũ.

Kiểm tay trên site dev: làm ca 2 trên điện thoại, xem hóa đơn và PDF.
