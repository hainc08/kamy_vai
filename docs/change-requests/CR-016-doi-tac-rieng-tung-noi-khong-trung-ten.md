# CR-016: Đối tác riêng từng nơi, không trùng tên

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: mới, chờ khách trả lời 3 câu hỏi; chưa sửa spec tổng, chưa code
- **Gộp qua dev**: chưa

"Đối tác" trong CR này là khách hàng, nhà cung cấp (NCC) và người nhận chi phí (đơn vị vận chuyển, hoa hồng, khác).

## Nguyên văn yêu cầu

> tất cả các tệp khách của hàng va chi nhánh sẽ là riêng biệt mọi thứ khi bán đơn không lưu thông tin của nhau khi click vào ô chọn khách hàng cũng như bên vận chuyện hoặc vó thể nhà cung cấp, trừ trường hợp chung 1 khách , khi có khách/ ncc / đơn vị vận chuyển chung tên ở mọi giao diện nào cũng không được phép xác nhận đặt tên khách /hoặc ncc/ đơn vị vận chuyển bắt buộc phải ghi thêm kí tự riêng để phân biệt

## Hiện trạng

Chạy thử 20/12/2026 trên giao diện thật, dữ liệu giả:

- Ô chọn khách và hàng nút "Khách mua gần đây" ở Bán vải, ô chọn NCC ở Nhập vải: mỗi nơi chỉ thấy đối tác của nơi mình. Đang chọn khách ở cửa hàng chính rồi sang chi nhánh thì ô khách tự về "Khách lẻ".
- Ô chọn đơn vị vận chuyển dùng cùng danh sách đã lọc theo nơi (đọc mã, chưa chạy thử riêng).
- Đối tác lưu trước khi có chi nhánh, hoặc tạo lúc đang đứng ở cửa hàng chính, thuộc về cửa hàng chính.
- **Trùng tên không bị chặn**: thêm được hai "Khách CN" ở cùng một nơi, thêm được tên đã có ở nơi khác, thêm được cả khách tên "Khách lẻ".
- Nhập nợ đầu kỳ (gõ tay hoặc Excel): gặp tên đã có ở nơi đang làm thì app **tự ghi vào người cũ**. Cách so bỏ qua dấu, nên "Hung" bị ghi vào "Hùng".
- Server không kiểm trùng tên.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Danh sách riêng từng nơi | Giữ cách đang chạy: khách, NCC, đơn vị vận chuyển, công nợ, giá nhớ theo khách đều riêng từng nơi. Thêm test cho mọi ô chọn và gợi ý để sau này không bị lẫn | Nếu khách đã thấy lẫn thì cần biết ở màn nào |
| 2 | Không trùng tên | Tên không được trùng với đối tác nào khác, ở **mọi nơi**. Trùng thì không lưu, báo ngay dưới ô tên: "Tên Chị Lan đã có ở Cửa hàng chính. Ghi thêm chữ hoặc số để phân biệt, ví dụ Chị Lan 2". Chỉ báo tên và nơi, không hiện số điện thoại hay công nợ của nơi kia | Không |
| 3 | So tên thế nào | Bỏ qua hoa thường, khoảng trắng thừa, dấu chấm, gạch. Thêm một dấu chấm **không** được coi là khác, phải thêm chữ hoặc số. Dấu tiếng Việt vẫn phân biệt: "Hùng" và "Hưng" là hai tên | Không |
| 4 | Trùng giữa các loại | Đề xuất: so chung cả ba loại. Một người vừa là khách vừa là NCC thì ghi "Minh Phát (NCC)" | **Câu 1** |
| 5 | Một khách mua ở cả hai nơi | Đề xuất: mỗi nơi lưu một tên riêng ("Chị Lan", "Chị Lan CN1"), công nợ và giá tách riêng | **Câu 2** |
| 6 | Mọi giao diện | Áp dụng ở mọi chỗ đặt tên: nút thêm đối tác ở Bán vải, Nhập vải, Trả hàng, Công nợ, Sổ công nợ, Chi phí; sửa tên; nút "Tạo khách" của AI; nhập nợ đầu kỳ bằng tay và Excel | Không |
| 7 | Nhập nợ đầu kỳ | Tên đã có ở nơi đang làm, đúng loại: vẫn ghi vào người đó như hiện nay, nhưng so tên theo ý 3. Tên thuộc nơi khác hoặc loại khác: báo dòng bị trùng, phải đổi tên mới lưu được | Không |
| 8 | Tên "Khách lẻ" | Không cho đặt, vì trùng với lựa chọn có sẵn ([CR-008](CR-008-bat-buoc-du-thong-tin-phieu.md)) | Không |
| 9 | Hai máy cùng tạo một tên | Server kiểm lại và từ chối máy lưu sau | Không |
| 10 | Tên trùng đã có sẵn | Không tự đổi, không tự gộp vì ảnh hưởng công nợ. Đề xuất: vẫn bán và thu tiền bình thường, đánh dấu "trùng tên", lần sửa thông tin kế tiếp bắt đổi tên | **Câu 3** |

## Câu hỏi cho khách

1. Khách, nhà cung cấp và đơn vị vận chuyển có được trùng tên với nhau không? Đề xuất: không.
2. Một khách mua ở cả cửa hàng chính và chi nhánh thì lưu thế nào?
   - **A (đề xuất)**: hai tên riêng, công nợ mỗi nơi tự theo dõi.
   - **B**: một khách dùng chung, hai nơi cùng thấy. Cần chốt thêm công nợ gộp hay tách, nơi nào được thu tiền. Việc lớn hơn nhiều.
3. Những tên đang trùng sẵn: cho dùng tiếp và đổi dần, hay phải đổi hết trước khi bán tiếp? Đề xuất: dùng tiếp và đổi dần.

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 4.2, 4.3, 4.5, 4.10, 4.11; `docs/03-MO-HINH-DU-LIEU.md` mục 4 (tên là duy nhất)
- Công thức: không đổi
- Golden master: dữ liệu mẫu `shop-basic` có sẵn "Anh Minh" ở hai nơi. Giữ nguyên để kiểm ý 10; nếu thêm dấu "trùng tên" thì ảnh chụp giao diện có thể đổi
- Mã cần sửa (dev): `web/js/22-doi-tac.js`, `82-so-du-dau-ky.js`, `32-lenh-ghim.js`, `30-o-lenh-nhanh-ai.js` (cách tìm tên); `server/server.mjs` (kiểm trùng khi ghi `partners`)
- Nhập nợ đầu kỳ ghi nhiều người cùng lúc: phải kiểm hết tên trước khi ghi dòng đầu tiên, kể cả hai dòng trùng nhau trong một file
- Khôi phục sao lưu cũ có tên trùng: không được làm hỏng việc khôi phục
- Dữ liệu lưu: không thêm trường
- Giới hạn đã biết: tách riêng là ở **giao diện**. Dữ liệu mọi nơi vẫn được gửi tới mọi máy, như đã ghi ở [CR-014](CR-014-bao-cao-tong-hop-chi-nhanh.md)

Nên làm cùng [CR-009](CR-009-khong-trung-ma-hang.md), vì cùng cách kiểm trùng ở server.

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Chờ khách trả lời |
| spec (dev) | | | |
| dev | | | |
| prod | | | |

## Kiểm thử

Test tự động cần có (theo đề xuất, sửa lại nếu khách chọn khác):

1. Mỗi nơi có khách, NCC, đơn vị vận chuyển riêng: mọi ô chọn và gợi ý "gần đây" chỉ hiện của nơi đang làm, gồm cả ô vận chuyển ở Nhập, Bán, Chuyển hàng.
2. "Chị Lan" có ở cửa hàng chính: chi nhánh thêm "chị lan", "Chị  Lan", "Chị Lan." đều bị chặn; "Chị Lan 2" lưu được.
3. "Anh Hùng" và "Anh Hưng" cùng lưu được.
4. Sửa tên thành tên đã có: bị chặn. Sửa số điện thoại mà giữ tên của mình: lưu được.
5. Khách và NCC cùng tên: bị chặn (câu 1).
6. Thông báo trùng không lộ số điện thoại, công nợ của nơi khác.
7. Hai máy cùng tạo một tên: một máy thành công, máy kia báo lỗi.
8. Nhập nợ đầu kỳ: "Hung" không ghi vào "Hùng"; file có tên thuộc nơi khác thì báo đúng dòng, không ghi gì.
9. Dữ liệu có sẵn tên trùng: vẫn bán, thu tiền, khôi phục sao lưu được.
10. Không đặt được tên "Khách lẻ".

Kiểm tay trên site dev: làm ca 2 trên điện thoại, xem thông báo có bị bàn phím che không.
