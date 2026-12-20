# CR-011: Đơn chờ duyệt ở đầu trang chủ chi nhánh, hủy đơn chuyển hàng phải được bên kia xác nhận

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã có trên dev
- **Gộp qua dev**: đã, 20/12/2026
- **Thay đổi so với**: [CR-002](CR-002-chuyen-hang-chi-nhanh-duyet-don.md) ý 6 (chỗ đặt khung đỏ) và ý 9 (nơi gửi tự hủy đơn, chi phí vận chuyển của đơn bị hủy)

## Nguyên văn yêu cầu

> khi có 1 đơn hàng từ của hàng chính về, ở giao diện chi nhánh của hàng, phiếu hàng cần chi nhánh xác nhận nằm luôn ở đầu trang chủ của chi nhánh để cảnh báo cho dễ nhìn thao tác hoàn thành sớm , không để trong mục nhập hàng dễ gây quên, trong trường hợp xác nhận huỷ đơn hàng từ của hàng chính thì sẽ có 1 báo cáo chờ bên chi nhánh xác nhận việc huỷ phiếu này, tránh trường hợp bấm nhầm ô huỷ phiếu

Phần còn lại của tin nhắn, về ghi chú lý do hủy, nằm ở [CR-012](CR-012-ly-do-huy-phieu.md).

## Hiện trạng

- Khung đỏ "Có N đơn chuyển hàng mới cần duyệt" chỉ hiện ở màn **Nhập vải** của nơi nhận.
- Nơi **nhận** hủy đơn: đã có bước chờ nơi gửi xác nhận (khung cam ở trang chủ và Bán vải).
- Nơi **gửi** hủy đơn: hủy **ngay** sau khi nhập mật mã. Hàng về kho, phiếu và chi phí vận chuyển kèm theo bị xóa; chi nhánh không được báo gì.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Cảnh báo ở đầu trang chủ | Khung đỏ chuyển lên **trên cùng trang chủ** (Kho vải) của nơi nhận, trước các nút Bán, Nhập. Ghi số phiếu, nơi gửi, tổng số lượng, thời gian; bấm vào là duyệt ngay. Nhiều đơn thì hiện số đơn và mở danh sách | Không |
| 2 | Không để ở Nhập vải | Bỏ khung đỏ khỏi màn Nhập vải | Không |
| 3 | Áp dụng hai chiều | Chi nhánh trả hàng về thì cửa hàng chính cũng thấy khung đỏ ở đầu trang chủ. Khung cam chờ chốt giữ ở trang chủ và Bán vải, đứng dưới khung đỏ | Không |
| 4 | Nơi gửi hủy đơn | Bấm Hủy thì thành **yêu cầu hủy**, chưa hủy ngay. Nơi nhận thấy khung "Cửa hàng chính yêu cầu hủy đơn CK…, lý do …" ở đầu trang chủ, với hai nút **Đồng ý hủy** / **Không hủy, giữ đơn** | Không |
| 5 | Trong lúc chờ xác nhận hủy | Đơn bị khóa: không duyệt nhận, không chốt được. Hàng vẫn tính là đang chuyển. Nơi gửi **rút lại yêu cầu** được nếu bấm nhầm | Không |
| 6 | Kết quả | Đồng ý: hàng về lại kho nơi gửi, phiếu ghi **Đã hủy** và vẫn giữ trong danh sách. Không đồng ý: đơn trở lại bước đang làm dở, nơi gửi được báo kèm ghi chú | Không |
| 7 | Nơi nhận hủy đơn | Giữ như CR-002: chờ nơi gửi xác nhận | Không |
| 8 | Hủy đơn đã hoàn tất | **Không** cần bên kia đồng ý. Giữ như hiện nay: cần quyền hủy phiếu và mật mã, và chỉ khi hàng ở nơi nhận chưa bán, chưa chuyển tiếp, chưa kiểm kho. Phải ghi lý do (CR-012) | Không |
| 9 | Chi phí vận chuyển của đơn bị hủy | Hủy đơn thì **bỏ** chi phí vận chuyển ghi kèm, cả khoản đã trả và khoản ghi nợ. Xe đã chạy, có phát sinh thì người dùng tự ghi lại ở Chi phí cửa hàng; app nhắc việc này lúc hủy xong. Áp dụng như nhau dù nơi gửi hay nơi nhận hủy, thay cho CR-002 ý 9 (trước đây nơi nhận hủy thì giữ chi phí) | Không |

Trạng thái phiếu chuyển thêm một bước: đang chờ hủy. Phiếu nhớ trạng thái trước đó để quay lại khi bên kia không đồng ý.

## Trả lời của khách (20/12/2026)

> Đơn chuyển hàng đã hoàn tất mà muốn hủy, có cần bên kia đồng ý: không cần
>
> Phí vận chuyển của đơn bị hủy: Bỏ phí chưa giao, nếu có phát sinh tự điền chi phí sau

Cách hiểu câu đầu (chủ dự án xác nhận 20/12/2026): không cần bên kia đồng ý, **không phải** là không cho hủy đơn đã hoàn tất. Đơn **chưa** hoàn tất vẫn phải được bên kia xác nhận, theo yêu cầu gốc.

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 4.1, 4.2, 4.3, 4.11; `docs/02-NGHIEP-VU-CONG-THUC.md` mục 14; `docs/03-MO-HINH-DU-LIEU.md` (trạng thái và trường mới của phiếu chuyển)
- Công thức: không đổi. Tồn kho chỉ về nơi gửi khi bên kia đồng ý. Golden master số liệu không đổi; ảnh chụp giao diện chỉ đổi nếu dữ liệu mẫu có đơn đang chờ
- Mã cần sửa (dev): `web/js/27-chuyen-hang.js`, `34-xem-phieu-hoa-don.js`, `40-danh-sach-phieu.js`, `66-huong-dan-su-dung.js`, `web/index.html`, `web/app.css`
- Server: `server/quyen.mjs` thêm các bước yêu cầu hủy, rút lại, đồng ý, không đồng ý; chặn xóa thẳng phiếu chuyển còn đang làm dở. Yêu cầu hủy cần quyền hủy phiếu và mật mã như hiện nay; xác nhận cần quyền bán hoặc nhập như bước duyệt. Cập nhật `test/server/quyen.test.mjs`
- Giới hạn đã biết: tài khoản chưa gắn với từng chi nhánh, nên một người có quyền vẫn có thể chuyển sang nơi kia và tự xác nhận. Phiếu ghi tên người yêu cầu và người xác nhận để đối chiếu
- Liên quan CR-010: hàng của đơn chờ hủy vẫn nằm trong phần "Đang chuyển"

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Khách đã trả lời |
| spec (dev) | cùng commit với code | 20/12/2026 | 01, 02, 03, 04, 05 |
| dev | nhánh `feat/cr-011-012` | 20/12/2026 | Test: `test/features/huy-phieu.test.mjs`, `chuyen-hang-chi-nhanh.test.mjs`, `hai-may.test.mjs`, `test/server/quyen.test.mjs`. Admin không bị server chặn xóa thẳng (khôi phục sao lưu cần), giao diện thì vẫn đi đủ bước. Khung báo "không đồng ý hủy" ở nơi gửi tự mất khi đơn xong |
| prod | | | |

## Kiểm thử

Test tự động cần có:

1. Cửa hàng chính chuyển hàng: trang chủ chi nhánh có khung đỏ trên cùng, bấm vào mở đúng đơn; màn Nhập vải không còn khung này.
2. Nơi gửi yêu cầu hủy: tồn hai nơi chưa đổi, đơn không duyệt nhận được.
3. Chi nhánh đồng ý: hàng về đủ kho nơi gửi, phiếu Đã hủy, chi phí vận chuyển bị bỏ, nợ đơn vị vận chuyển và quỹ về như trước. Nơi nhận tự hủy đơn cũng vậy.
4. Chi nhánh không đồng ý, hoặc nơi gửi rút lại: đơn về đúng bước trước đó và làm tiếp được.
5. Hai máy cùng xử lý một đơn: máy sau được báo đơn đã đổi, hàng không cộng hai lần.
6. Hủy đơn đã hoàn tất: hàng còn nguyên thì hủy được ngay; hàng đã bán một phần thì bị từ chối.
7. Server từ chối xóa thẳng phiếu đang chờ và từ chối nhảy bước.

Kiểm tay trên site dev: hai máy, một ở cửa hàng chính, một ở chi nhánh, làm ca 1 đến 4.
