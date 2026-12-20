# CR-009: Không cho nhập trùng mã hàng

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: mới, chờ chủ dự án trả lời câu hỏi; chưa sửa spec tổng, chưa code
- **Gộp qua dev**: chưa

## Nguyên văn yêu cầu

> Không cho phép nhập trùng mã hàng

Cùng tin nhắn này còn [CR-007](CR-007-thanh-toan-rieng-ncc-van-chuyen.md), [CR-008](CR-008-bat-buoc-du-thong-tin-phieu.md), [CR-010](CR-010-tong-ton-moi-noi.md).

## Hiện trạng

- Thêm mẫu vải ở Kho: đã chặn mã trùng (không phân biệt hoa thường, dấu), nhưng `K01` và `K-01` vẫn được coi là hai mã.
- Nhập vải: gõ mã đã có thì app **tự cộng hàng vào mã cũ**, không báo rõ. Cách so ở đây bỏ qua khoảng trắng, dấu chấm, gạch. Gõ trùng **tên** một mẫu cũng bị hiểu là mẫu đó.
- Trong một phiếu nhập: đã chặn cùng một mã ở hai khối, và cùng một màu ghi hai lần.
- Server không kiểm trùng: hai máy cùng tạo một mã một lúc thì ra hai mẫu cùng mã.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Không tạo hai mẫu cùng mã | Mỗi mã chỉ có một mẫu vải, dùng chung cho cửa hàng chính và mọi chi nhánh. So mã bỏ qua hoa thường, dấu, khoảng trắng, chấm, gạch, áp dụng giống nhau ở mọi chỗ tạo mã: Kho, Nhập vải, AI điền nhanh, nhập tồn đầu kỳ | Không |
| 2 | Nhập thêm hàng cho mã đã có | Đề xuất: vẫn được, nhưng phải cố ý. Gõ mã đã có thì hiện "Mã K01 đã có", kèm tên, ảnh, tồn hiện tại và hai nút **Nhập thêm vào mã này** / **Đổi mã khác**. Chưa chọn thì không lưu được. Vào từ nút "Nhập thêm" ở thẻ vải thì coi như đã chọn | **Câu 1** |
| 3 | Gõ trùng tên mẫu | Ô Mã vải chỉ so theo mã, không tự đổi sang mẫu có tên trùng | Không |
| 4 | Hai máy tạo cùng lúc | Server từ chối mẫu mới có mã đã tồn tại; app báo mã vừa được máy khác tạo, không lưu phiếu dở dang | Không |
| 5 | Mã trùng có sẵn | Không tự gộp. Trước khi làm, đếm các mã trùng trong dữ liệu và báo lại. Vẫn sửa được thông tin khác của mẫu đang bị trùng | Câu 2, nếu có |

## Câu hỏi cần chốt

1. "Không cho phép nhập trùng" là cách nào?
   - **A (đề xuất)**: không tạo mẫu mới trùng mã; nhập thêm hàng cho mã cũ thì phải bấm xác nhận.
   - **B**: mỗi mã chỉ nhập một lần, lô sau phải dùng mã khác. Cách này làm mất chức năng "Nhập thêm" và việc theo dõi giá vốn nhiều đợt của một mã.
2. Nếu dữ liệu thật đã có mã trùng thì gộp hay đổi tên? Chỉ hỏi khi tìm thấy.

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 4.1, 4.2, 4.9; `docs/03-MO-HINH-DU-LIEU.md` (mã là duy nhất)
- Công thức, golden master: không đổi
- Mã cần sửa (dev): `web/js/20-kho.js`, `24-nhap-vai.js`, `30-o-lenh-nhanh-ai.js`, `82-so-du-dau-ky.js`; `server/server.mjs` (kiểm trùng khi ghi `fabrics`)
- Lưu phiếu nhập hiện ghi mẫu vải, cây và phiếu bằng các lệnh riêng, chạy cùng lúc. Phải ghi mẫu mới xong mới ghi phần còn lại, để khi bị từ chối không sót cây hay phiếu
- Khôi phục sao lưu cũ có mã trùng: không được làm hỏng việc khôi phục
- Dữ liệu lưu: không thêm trường

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Chờ trả lời câu 1 |
| spec (dev) | | | |
| dev | | | |
| prod | | | |

## Kiểm thử

Test tự động cần có (theo cách A):

1. Có `K01`, thêm mẫu `k-01` ở Kho: bị chặn.
2. Gõ `K01` ở Nhập vải: hiện thông tin mã cũ, chưa chọn thì không lưu được; bấm Nhập thêm thì hàng cộng vào mã cũ, số mẫu vải không tăng.
3. Mã tạo ở cửa hàng chính thì chi nhánh không tạo trùng được.
4. Hai máy tạo cùng một mã: một máy thành công, máy kia báo lỗi, không có cây hay phiếu mồ côi.
5. Sửa tên, giá của mẫu mà không đổi mã: lưu được.
6. AI điền nhanh và nhập tồn đầu kỳ không tạo ra mã trùng.

Kiểm tay trên site dev: làm ca 2 trên điện thoại.
