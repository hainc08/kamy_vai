# CR-015: Khôi phục phiếu đã hủy

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án), khi trả lời câu hỏi của [CR-012](CR-012-ly-do-huy-phieu.md)
- **Trạng thái**: chủ dự án đã duyệt cách hiểu 20/12/2026; đã có trên dev
- **Gộp qua dev**: đã

## Nguyên văn yêu cầu

> được phép xem và có thể khôi phục lại, và mọi giá trị và tôn đều cộng trừ phù hợp và logic

## Hiện trạng

- Hủy phiếu là xóa phiếu, các khoản tiền và chi phí đi kèm, rồi trả hàng về như trước. Không khôi phục được.
- Bấm **Sửa phiếu** thì phiếu cũ bị hủy ngay. Nếu bỏ dở, không lưu phiếu mới, thì phiếu cũ mất.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Nơi xem | Màn Phiếu thêm mục lọc **Đã hủy**: số phiếu, loại, khách hoặc NCC, số tiền, lý do, người hủy, giờ hủy. Bấm vào xem đủ nội dung và nút **Khôi phục phiếu** | Không |
| 2 | Khôi phục gồm gì | Phiếu trở lại **đúng số phiếu, ngày, nội dung cũ**, kèm khoản tiền và chi phí cũ. Tồn kho, giá vốn, công nợ, quỹ, báo cáo về như chưa từng hủy | Không |
| 3 | Xem trước khi xác nhận | Hiện các thay đổi sẽ xảy ra, ví dụ "Kho trừ 50 m K01 Đen, khách X nợ thêm 3.000.000, quỹ tiền mặt cộng 1.000.000" | Không |
| 4 | Không đủ điều kiện thì không khôi phục | Ví dụ: cây vải của phiếu bán đã bán cho người khác, hoặc khách, mẫu vải đã bị xóa. App báo rõ thiếu gì và không ghi gì cả, không để tồn kho âm, không khôi phục một phần | Không |
| 5 | Đơn chuyển hàng | Khôi phục thì đơn quay về bước **chờ nơi nhận duyệt**, hàng lại rời kho nơi gửi, hai bên xác nhận lại từ đầu. Không tự đưa hàng vào kho nơi nhận | Không |
| 6 | Phiếu đang sửa dở | Bấm Sửa mà chưa lưu thì phiếu cũ nằm trong mục Đã hủy với lý do "Đang sửa, chưa lưu" và khôi phục được. Đã lưu phiếu mới thì phiếu cũ ghi "Đã thay bằng phiếu …", chỉ xem, không khôi phục, để tránh tính hai lần | Không |
| 7 | Ai được khôi phục | Người có quyền Hủy phiếu và nhập đúng mật mã. Nhật ký ghi người và giờ khôi phục | Không |
| 8 | Khôi phục một lần | Khôi phục xong thì rời mục Đã hủy. Hai máy cùng bấm thì chỉ một máy thành công | Không |
| 9 | Phiếu thuộc ngày đã chốt sổ | Đề xuất: vẫn cho khôi phục, nhưng cảnh báo ngày đó đã chốt sổ và nên chốt lại | Không |
| 10 | Phiếu hủy trước khi có tính năng này | Không khôi phục được, vì nội dung đã bị xóa | Không |

Điều kiện theo loại phiếu:

| Phiếu | Điều kiện khôi phục |
|---|---|
| Bán, thanh lý, trả NCC, chuyển hàng | Các cây của phiếu còn đủ số mét. Phiếu bán từ hàng đặt cọc thì cọc phải còn đang giữ |
| Nhập, khách trả, đầu kỳ | Mẫu vải còn. Tạo lại đúng các cây cũ, giá vốn cũ |
| Kiểm kho, sửa tồn | Số mét của cây chưa đổi từ lúc hủy. Hủy phiếu kiểm kho chỉ bỏ **phần chênh** của phiếu (LT-003), không đặt lại số cũ |
| Giữ hàng, đặt cọc | Chưa làm trong CR này. Hủy giữ có xử lý tiền cọc riêng, muốn giữ lại thì lập mới |

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 2.4, 4.4, 4.6, 4.11; `docs/02-NGHIEP-VU-CONG-THUC.md` mục 1, 2; `docs/03-MO-HINH-DU-LIEU.md` (bảng mới)
- Dữ liệu lưu: thêm bảng **phiếu đã hủy**, giữ nguyên bản phiếu, khoản tiền, chi phí, cây vải và lý do. Không dùng Nhật ký để lưu, vì Nhật ký chỉ được thêm, không đánh dấu được "đã khôi phục"
- Bảng mới phải có trong sao lưu, khôi phục, xóa toàn bộ dữ liệu và phần tách theo chi nhánh
- Công thức, golden master: không đổi. Bảng phiếu đã hủy không tham gia phép tính nào
- Ghi dữ liệu: hủy và khôi phục gồm nhiều bản ghi, phải ghi trọn gói, lỗi giữa chừng thì không ghi gì. Hiện app ghi từng bản ghi riêng
- Server: `server/quyen.mjs` (quyền và mật mã cho bảng mới, cho việc lập lại phiếu cũ), `server/server.mjs`, `server/store.mjs`; chạy `npm run test:db`
- Mã cần sửa (dev): `web/js/34-xem-phieu-hoa-don.js`, `40-danh-sach-phieu.js`, `62-sao-luu-khoi-phuc.js`, `88-ket-noi-du-lieu.js`, `66-huong-dan-su-dung.js`
- Giá vốn trong phiếu đã hủy chỉ hiện với người có quyền xem giá vốn

Làm sau CR-011 và CR-012. Đây là phần rủi ro nhất đợt này vì đụng cả kho, tiền và công nợ, nên cần review riêng trước khi gộp.

## Cách làm

- Bảng `voids`, mã = mã phiếu. Ghi trong cùng gói với lệnh hủy; khôi phục thì xóa bản ghi này trong cùng gói với các bản ghi được dựng lại.
- Server chỉ nhận bản cất khi nó giống hệt phiếu, khoản tiền, chi phí, cây vải đang bị xóa; chỉ cho dựng lại phiếu giống hệt bản đã cất. Không ai tự thêm, sửa hay xóa bản đã hủy. Máy có admin đăng nhập được miễn kiểm này, như các bảng khác.
- Khôi phục làm ở đúng nơi đã lập phiếu; đơn chuyển hàng ở nơi gửi. Nơi nhận xem được, không khôi phục.

- Chỉ phiếu mới **cùng loại** mới được tính là bản thay của phiếu đang sửa. Bấm Làm lại, lấy hàng đã giữ, hoặc lưu phiếu chuyển hàng thì bỏ dấu đang sửa; phiếu cũ vẫn khôi phục được.
- Đưa tồn kỳ trước chưa bán về 0 ở Kho vẫn xóa thẳng phiếu đầu kỳ như cũ, không vào mục Đã hủy.

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Đã duyệt 20/12/2026 |
| spec (dev) | commit "CR-015: spec" | 20/12/2026 | docs 01, 02, 03 |
| dev | nhánh `feat/cr-015-khoi-phuc` | 20/12/2026 | Test: `test/features/khoi-phuc-phieu.test.mjs` (30 ca, chạy bằng tài khoản chủ shop và nhân viên). Review độc lập: 7 điểm, đã sửa hết. Sửa kèm LT-003 |
| prod | | | |

## Kiểm thử

Test tự động cần có:

1. Với từng loại phiếu: chụp toàn bộ số liệu, hủy rồi khôi phục, số liệu phải trùng khớp lúc đầu (tồn, giá vốn, công nợ VND và tệ, quỹ, lãi lỗ, vốn).
2. Phiếu bán 50 m đã hủy, sau đó bán 30 m của cây đó cho người khác: không khôi phục được, dữ liệu không đổi.
3. Khách hoặc mẫu vải đã xóa: báo rõ, không ghi gì.
4. Đơn chuyển hàng: khôi phục về bước chờ duyệt, rồi duyệt và chốt được; tổng tồn không đổi.
5. Sửa phiếu bỏ dở: khôi phục được phiếu cũ. Sửa và đã lưu: không khôi phục được phiếu cũ.
6. Hai máy cùng khôi phục: chỉ ghi một lần.
7. Lỗi giữa chừng: không có cây, tiền hay phiếu nào ghi dở.
8. Không có quyền Hủy phiếu hoặc chưa nhập mật mã: server từ chối.

Kiểm tay trên site dev: bán, thu tiền, hủy, khôi phục, rồi xem Kho, Công nợ và Báo cáo.
