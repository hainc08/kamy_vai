# CR-010: Từng mã hàng hiện tổng tồn ở cửa hàng chính và chi nhánh

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã có trên dev
- **Gộp qua dev**: đã, 20/12/2026

## Nguyên văn yêu cầu

> giao diện từng mã hàng của chi nhánh và cửa hàng chính đều thể hiện được tổng hàng đang ở cả 2 nơi đầy đủ

Cùng tin nhắn này còn [CR-007](CR-007-thanh-toan-rieng-ncc-van-chuyen.md), [CR-008](CR-008-bat-buoc-du-thong-tin-phieu.md), [CR-009](CR-009-khong-trung-ma-hang.md).

## Hiện trạng

- Bấm vào một mã vải: đã có bảng **🏪 Hàng ở các nơi** (từng màu, từng nơi, cột Tổng), ở cả cửa hàng chính và chi nhánh. Bảng chỉ hiện khi đã tạo chi nhánh.
- Số lớn ở đầu trang mã vải và danh sách ngoài trang Kho chỉ tính hàng ở **nơi đang làm**, nên phải bấm vào từng mã mới thấy tổng.
- Hàng đang chuyển (đã rời nơi gửi, nơi nhận chưa nhập kho) không nằm ở nơi nào trong bảng, nên tổng bị thiếu đúng số đang đi đường.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Tổng ở trang một mã hàng | Đầu trang hiện **tồn nơi đang làm** và **tổng mọi nơi**, số cây và số mét. Xem từ nơi nào thì tổng cũng như nhau. Giữ bảng từng màu, từng nơi | Không |
| 2 | Tổng ở danh sách Kho | Mỗi thẻ mã vải thêm một dòng ngắn, ví dụ: `Cửa hàng chính 320 m · Chi nhánh A 80 m · Tổng 400 m`. Các số cũ của nơi đang làm giữ nguyên | Không |
| 3 | "Cả 2 nơi" | Tính cửa hàng chính và **mọi** chi nhánh, không chỉ hai nơi | Không |
| 4 | Hàng đang chuyển | Hiện riêng **Đang chuyển** và cộng vào tổng, để tổng không hụt trong lúc chờ duyệt. Đơn chốt hoặc hủy thì phần này về 0 | Không |
| 5 | Hết hàng ở nơi đang làm nhưng nơi khác còn | Vẫn ghi Hết hàng cho nơi đang làm, kèm số còn ở nơi khác. Cảnh báo Sắp hết vẫn tính theo nơi đang làm | Không |
| 6 | Bán hàng | Chỉ bán được hàng của nơi đang làm, như hiện nay. Tổng chỉ để xem | Không |
| 7 | Giá vốn | Phần tổng chỉ có số lượng, không hiện giá vốn của nơi khác | Không |

## Trả lời của khách (20/12/2026)

> Hàng đang chuyển vẫn tính vào tổng tồn và ghi riêng: Làm theo đê xuất

Ý 2 (hiện tổng ở cả danh sách Kho và trang từng mã) không hỏi khách, làm theo đề xuất đã báo chủ dự án.

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 4.1, 4.11; `docs/02-NGHIEP-VU-CONG-THUC.md` mục 2, 14 (tổng mọi nơi = tồn từng nơi + đang chuyển)
- Công thức: thêm một hàm tính tổng mọi nơi, có unit test trước. Tồn, giá vốn, vốn, lãi lỗ của từng nơi không đổi
- Golden master số liệu không đổi; ảnh chụp giao diện trang Kho sẽ đổi, là cố ý
- Mã cần sửa (dev): `web/js/10-cong-thuc.js`, `20-kho.js`, `28-chi-nhanh.js`, `web/app.css`
- Dữ liệu lưu: không đổi, máy đã nhận đủ dữ liệu mọi nơi
- Quyền: mọi nhân viên vào được Kho sẽ thấy số lượng ở các nơi, như bảng hiện có. Việc giới hạn nhân viên xem chi nhánh khác vẫn đang chờ chủ dự án quyết định

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Khách đã trả lời |
| spec (dev) | cùng commit với code | 20/12/2026 | 01 mục 4.1; 02 mục 2 |
| dev | nhánh `feat/cr-010-tong-ton` | 20/12/2026 | Test: `test/core/ton-moi-noi.test.mjs`, `test/features/ton-moi-noi.test.mjs`. Dòng tổng chỉ ghi nơi còn hàng. Ảnh chụp giao diện trang Kho đổi: mỗi mã thêm một dòng |
| prod | | | |

## Kiểm thử

Test tự động cần có:

1. Cửa hàng chính 320 m, chi nhánh 80 m: xem từ hai nơi đều ra tổng 400 m.
2. Chuyển 50 m, chưa duyệt: cửa hàng chính 270 m, chi nhánh 80 m, đang chuyển 50 m, tổng 400 m.
3. Nơi nhận duyệt và nơi gửi chốt: đang chuyển 0, tổng 400 m. Nhận thiếu hoặc hủy đơn: tổng vẫn 400 m.
4. Ba nơi trở lên, có màu chỉ còn ở một nơi, có tồn kỳ trước không chia cây: tổng đúng.
5. Chưa có chi nhánh: giao diện như cũ.

Kiểm tay trên site dev: xem danh sách Kho và trang một mã trên điện thoại, dòng tổng không bị cắt chữ.
