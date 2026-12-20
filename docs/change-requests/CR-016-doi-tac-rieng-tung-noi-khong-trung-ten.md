# CR-016: Đối tác riêng từng nơi, không trùng tên

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã có trên dev
- **Gộp qua dev**: đã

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
| 4 | Trùng giữa các loại | Không cho trùng, so chung cả ba loại. Một người vừa là khách vừa là NCC thì ghi "Minh Phát (NCC)" | Không |
| 5 | Một người giao dịch ở cả hai nơi | Mỗi nơi một tên riêng ("Chị Lan", "Chị Lan CN1"), công nợ, giá và phiếu tách riêng. Hai tên được **nối với nhau** để hai nơi xem chéo, xem mục dưới | Không |
| 6 | Mọi giao diện | Áp dụng ở mọi chỗ đặt tên: nút thêm đối tác ở Bán vải, Nhập vải, Trả hàng, Công nợ, Sổ công nợ, Chi phí; sửa tên; nút "Tạo khách" của AI; nhập nợ đầu kỳ bằng tay và Excel | Không |
| 7 | Nhập nợ đầu kỳ | Tên đã có ở nơi đang làm, đúng loại: vẫn ghi vào người đó như hiện nay, nhưng so tên theo ý 3. Tên thuộc nơi khác hoặc loại khác: báo dòng bị trùng, phải đổi tên mới lưu được | Không |
| 8 | Tên "Khách lẻ" | Không cho đặt, vì trùng với lựa chọn có sẵn ([CR-008](CR-008-bat-buoc-du-thong-tin-phieu.md)) | Không |
| 9 | Hai máy cùng tạo một tên | Server kiểm lại và từ chối máy lưu sau | Không |
| 10 | Tên trùng đã có sẵn | Không tự đổi, không tự gộp. Vẫn bán và thu tiền bình thường, đánh dấu "trùng tên". Lần sửa thông tin kế tiếp, người dùng phải tự đổi sang tên không trùng mới lưu được | Không |

### Xem chéo công nợ của cùng một người

Tên hai nơi khác nhau nên app không tự biết đó là cùng một người, phải có người chỉ ra:

- Gõ tên trùng với một đối tác cùng loại ở nơi khác: ngoài báo trùng, app hỏi **"Đây là cùng một người với Chị Lan ở Cửa hàng chính?"**. Chọn Đúng thì vẫn phải ghi thêm chữ hoặc số vào tên, và hai tên được nối với nhau.
- Người đã có sẵn: trang của người đó có nút **Nối với tên ở nơi khác** và **Bỏ nối**. Bỏ nối không đụng tới công nợ.

Khi đã nối, bấm vào người đó ở nơi nào cũng thấy:

| Phần | Nội dung |
|---|---|
| Công nợ ở nơi đang làm | Như hiện nay, thu tiền và trả tiền ở đây |
| Công nợ ở nơi kia | Khung riêng ghi rõ tên nơi và tên người bên đó: số nợ, các phiếu, các lần trả tiền. **Chỉ xem** |

- **Không cộng hai số nợ** thành một số ở bất kỳ đâu trong trang này.
- Muốn thu tiền cho khoản nợ của nơi nào thì chuyển sang nơi đó, để tiền vào đúng quỹ.
- Báo cáo, vốn, tồn quỹ, nhắc nợ, sao kê, số nợ in trên phiếu của mỗi nơi chỉ tính nợ của nơi đó. Phần xem chéo không đi vào phép tính nào.
- Khung "Toàn hệ thống" ([CR-014](CR-014-bao-cao-tong-hop-chi-nhanh.md)) cộng nợ các nơi, mỗi khoản nợ đúng **một lần**. Chị Lan nợ cửa hàng chính 2 triệu, nợ chi nhánh 1 triệu thì tổng phải thu là 3 triệu.

Phần bên làm tự chọn: dùng cho cả khách, NCC và đơn vị vận chuyển, chỉ nối cùng loại; người có quyền xem công nợ mới thấy khung nơi kia; nối và bỏ nối cần quyền sửa thông tin khách cùng quyền xem công nợ. Người chưa nối vẫn riêng hoàn toàn, nơi kia không xem được.

## Trả lời của khách (20/12/2026)

> 1 không cho trùng
>
> 2 không cho trùng tự ghi kí tự riêng ,nhưng khi click vào khách này ở cửa hàng chính sẽ nhìn được công nợ riêng cua khách này bên chi nhánh, chi nhánh cũng nhìn được như thế , mọi gia dịch trả tiền đều được quan sát chung của 2 bên, nhưng hê thống phân tích công nợ không được phép cổng tổng của cả 2 bên tránh lên công nợ 2 lần phần báo cáo hiểu nhầm vốn tồn, phần mềm tự phân biệt va bóc tách
>
> 3 lần sửa thông tin tiếp theo tự sửa, muốn sửa lại thì sửa cũng không được trùng tên

Câu hỏi: (1) ba loại đối tác có được trùng tên với nhau không; (2) một khách mua ở cả hai nơi thì lưu thế nào; (3) tên đang trùng sẵn xử lý ra sao.

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 4.2, 4.3, 4.5, 4.10, 4.11; `docs/03-MO-HINH-DU-LIEU.md` mục 4 (tên là duy nhất)
- Công thức: công nợ từng nơi không đổi. Thêm hàm chỉ đọc tính công nợ của người được nối ở nơi kia, có unit test trước. `balance`, `pnl`, `realCap` không được đọc số này. Ghi vào `docs/02-NGHIEP-VU-CONG-THUC.md`
- Golden master: dữ liệu mẫu `shop-basic` có sẵn "Anh Minh" ở hai nơi. Giữ nguyên để kiểm ý 10; nếu thêm dấu "trùng tên" thì ảnh chụp giao diện có thể đổi
- Mã cần sửa (dev): `web/js/22-doi-tac.js`, `82-so-du-dau-ky.js`, `32-lenh-ghim.js`, `30-o-lenh-nhanh-ai.js` (cách tìm tên), `36-khach-ncc-cong-no.js`, `38-so-cong-no.js` (xem chéo); `server/server.mjs` (kiểm trùng khi ghi `partners`)
- Nhập nợ đầu kỳ ghi nhiều người cùng lúc: phải kiểm hết tên trước khi ghi dòng đầu tiên, kể cả hai dòng trùng nhau trong một file
- Khôi phục sao lưu cũ có tên trùng: không được làm hỏng việc khôi phục
- Dữ liệu lưu: thêm trường `same` ở `partners` (mã nhóm chung của những tên là cùng một người). Xóa một người thì những người còn lại trong nhóm không bị ảnh hưởng
- Quyền: cập nhật `server/quyen.mjs` và `test/server/quyen.test.mjs` cho trường `same`
- Giới hạn đã biết: tách riêng là ở **giao diện**. Dữ liệu mọi nơi vẫn được gửi tới mọi máy, như đã ghi ở [CR-014](CR-014-bao-cao-tong-hop-chi-nhanh.md)

Nên làm cùng [CR-009](CR-009-khong-trung-ma-hang.md), vì cùng cách kiểm trùng ở server. Phần xem chéo làm sau phần chặn trùng tên, trước [CR-014](CR-014-bao-cao-tong-hop-chi-nhanh.md).

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Khách đã trả lời |
| spec (dev) | cùng commit với code | 20/12/2026 | 01 mục 4.5; 02 mục 5; 03 mục 4; 04; 05 mục API |
| dev | nhánh `feat/cr-009-016-khong-trung` | 20/12/2026 | Test: `test/core/ten-doi-tac.test.mjs`, `test/features/ten-doi-tac.test.mjs`, `nhan-vien.test.mjs`, `test/server/quyen.test.mjs`. Ca 15 (Toàn hệ thống) làm cùng CR-014. So tên bỏ hẳn khoảng trắng ("ChịLan" = "Chị Lan"). AI tìm tên phân biệt dấu khi người dùng gõ có dấu. Trước khi lên prod: đếm tên trùng trong dữ liệu thật |
| prod | | | |

## Kiểm thử

Test tự động cần có:

1. Mỗi nơi có khách, NCC, đơn vị vận chuyển riêng: mọi ô chọn và gợi ý "gần đây" chỉ hiện của nơi đang làm, gồm cả ô vận chuyển ở Nhập, Bán, Chuyển hàng.
2. "Chị Lan" có ở cửa hàng chính: chi nhánh thêm "chị lan", "Chị  Lan", "Chị Lan." đều bị chặn; "Chị Lan 2" lưu được.
3. "Anh Hùng" và "Anh Hưng" cùng lưu được.
4. Sửa tên thành tên đã có: bị chặn. Sửa số điện thoại mà giữ tên của mình: lưu được.
5. Khách và NCC cùng tên: bị chặn.
6. Thông báo trùng không lộ số điện thoại, công nợ của nơi khác.
7. Hai máy cùng tạo một tên: một máy thành công, máy kia báo lỗi.
8. Nhập nợ đầu kỳ: "Hung" không ghi vào "Hùng"; file có tên thuộc nơi khác thì báo đúng dòng, không ghi gì.
9. Dữ liệu có sẵn tên trùng: vẫn bán, thu tiền, khôi phục sao lưu được.
10. Không đặt được tên "Khách lẻ".
11. Khách có sẵn tên trùng: sửa số điện thoại mà giữ tên cũ thì bị yêu cầu đổi tên; đổi sang một tên trùng khác cũng bị chặn. Thay ca 4 cho nhóm này.
12. "Chị Lan" nợ cửa hàng chính 2.000.000, "Chị Lan CN1" nợ chi nhánh 1.000.000, đã nối: mỗi nơi thấy đủ hai số riêng, không có số 3.000.000 trong trang.
13. Chi nhánh thu 400.000: cửa hàng chính thấy ngay lần trả đó và nợ bên kia còn 600.000; nợ, quỹ, vốn của cửa hàng chính không đổi.
14. Nối rồi bỏ nối: công nợ, vốn, quỹ, lãi lỗ ở cả hai nơi không đổi một đồng.
15. Khung "Toàn hệ thống": phải thu của ca 12 là 3.000.000, không phải 6.000.000.
16. Khung nơi kia không có nút thu tiền, sửa, hủy. Người chưa nối hoặc tài khoản không có quyền xem công nợ thì không thấy khung này.

Kiểm tay trên site dev: làm ca 2 trên điện thoại, xem thông báo có bị bàn phím che không.
