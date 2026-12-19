# CR-002: Chi nhánh cửa hàng, chuyển hàng đi chi nhánh có duyệt hai bước

- **Ngày nhận**: 18/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Phạm vi làm**: chỉ trên `demo` (chủ dự án yêu cầu); `dev` làm sau theo spec
- **Trạng thái**: đã có trên dev
- **Gộp qua dev**: đã (`c5d5528`; chủ dự án ok bản demo 19/12/2026)

## Nguyên văn yêu cầu

> Ở giao diện chính thêm 1 mục chi nhánh cửa hàng,
> Lúc xuất hàng đi khỏi cửa hàng chính phẩm sẽ có 1 lựa chọn, có tên chuyển hàng đi chi nhánh, số liệu của hàng chính phẩm sẽ chuyển đi sang cửa hàng chi nhánh, không cần phần điền giá, chỉ điền sô lượng, có mục trả về kho nếu hàng có lỗi hoặc hỏng, khi ta bấm vào giao diện cửa hàng chi nhánh sẽ hiện lên tất các các chi nhánh, khi click vào các chi nhánh  sẽ ra giao diện tính năng đầy đủ như cửa hàng chính, có thêm thư mục trả lại hàng cho cửa hàng,
> Cả cửa hàng và chi nhánh đều có thể xem số lượng tồn của nhau, sau khi bán đơn ở cửa hàng đi, ở giao diện nhập hàng của chi nhánh sẽ hiện mầu đỏ với dòng chú thích có đơn mới cần duyệt, click vào để xác nhận hoặc chỉnh sửa đơn nếu có phát sinh, trong đơn cho thêm mục chi phi vận chuyển phát sinh để điền, có tạo mới và chọn đơn vị vận chuyển,  thư mục công nợ hình thành thêm với bên vận chuyển, khi bên chi nhánh xác nhận đơn hàng hoặc huỷ đơn hàng lúc này ở trang chủ của cửa hàng gia diện bán hàng sẽ hiện mầu bắt mắt kèm dòng chú thích có đơn hàng từ chi nhánh chờ xác nhận click vào để xác nhận , lúc này mới chính thức xong đơn hàng, nếu đơn bị huỷ hoặc thay đổi, số lượng tồn kho sẽ tự động cập nhập theo thay đổi ở xác nhận cuối cùng này

## Đã có trước CR này (demo)

Chi nhánh (⚙ › 🏪 Chi nhánh, thanh chọn nơi làm việc), mỗi nơi có kho, phiếu, khách, công nợ riêng; chuyển hàng nội bộ qua Bán vải (chọn 🏪 nơi nhận trong ô khách), giá 0, chỉ số lượng; bấm mã vải xem tồn ở mọi nơi; đối tác dịch vụ vai trò vận chuyển và công nợ với họ (dùng cho phí vận chuyển phiếu bán). Chuyển hàng cũ chạy **một bước**: lưu là hàng rời nơi gửi và vào nơi nhận ngay.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Mục chi nhánh ở giao diện chính | Trang chủ (Kho vải) thêm nút **🏪 Chi nhánh cửa hàng** dưới hai nút Bán/Nhập. Bấm: danh sách cửa hàng chính và mọi chi nhánh, kèm tồn kho từng nơi (tổng số lượng, số cây) và số đơn chuyển đang chờ. Bấm một nơi: chuyển sang làm ở nơi đó, đủ tính năng như cửa hàng chính (đã có) | Không |
| 2 | Lựa chọn "chuyển hàng đi chi nhánh" khi xuất hàng | Màn Bán vải có nút chọn chế độ: **Bán cho khách** / **🚚 Chuyển hàng đi chi nhánh** (ở chi nhánh: **↩ Trả hàng, chuyển hàng**). Chế độ chuyển: chọn nơi nhận, chỉ điền số lượng, không có giá (giá 0, không doanh thu, không công nợ khách) | Không |
| 3 | Trả về kho nếu hàng lỗi, hỏng | Lúc nơi nhận duyệt đơn: từng cây có nút **↩ Trả về kho (lỗi/hỏng)**, cây đó không nhận, khi chốt hàng về lại kho nơi gửi. Có thể sửa số lượng nhận thực tế từng cây (thiếu) | Không |
| 4 | Thư mục trả lại hàng cho cửa hàng | Ở chi nhánh, chế độ **↩ Trả hàng, chuyển hàng** của Bán vải chọn sẵn nơi nhận Cửa hàng chính và có ô **lý do trả** (hàng lỗi, hàng hỏng, không bán được, khác). Phiếu trả đi cùng luồng duyệt hai bước (cửa hàng chính duyệt nhận, chi nhánh chốt) | Không |
| 5 | Cả hai bên xem tồn của nhau | Bấm mã vải: bảng tồn từng màu ở mọi nơi (đã có). Danh sách chi nhánh (ý 1) thêm tổng tồn từng nơi | Không |
| 6 | Nơi nhận duyệt đơn | Lưu phiếu chuyển: hàng **rời kho nơi gửi ngay** (đang chuyển), **chưa vào kho nơi nhận**. Màn **Nhập vải** của nơi nhận hiện khung **đỏ**: "Có N đơn chuyển hàng mới cần duyệt". Bấm: xem đơn, sửa số lượng nhận từng cây, trả về kho cây lỗi/hỏng, ghi chú, rồi **Xác nhận đã nhận** hoặc **Hủy đơn** | Không |
| 7 | Chi phí vận chuyển, đơn vị vận chuyển, công nợ | Phiếu chuyển có mục **🚚 Chi phí vận chuyển** do **nơi gửi điền lúc lập phiếu**: chọn đơn vị vận chuyển hoặc **+ Mới**, số tiền, **Trả ngay** (tiền mặt/chuyển khoản) hoặc **Ghi nợ** đơn vị vận chuyển. Ghi vào chi phí vận chuyển của nơi gửi; ghi nợ thì hình thành công nợ với đơn vị vận chuyển trong Khách, công nợ (đối tác dịch vụ, đã có). Bước nơi nhận duyệt không có chi phí vận chuyển | Đã chốt 18/12/2026: chi phí phát sinh ở cửa hàng lập phiếu |
| 8 | Nơi gửi xác nhận cuối | Nơi nhận xác nhận hoặc hủy thì trang chủ và màn Bán vải của nơi gửi hiện khung **cam nhấp nháy**: "Có N đơn hàng từ chi nhánh chờ xác nhận". Bấm: so số gửi và số nhận từng cây, cây trả về, ghi chú, rồi **Xác nhận, hoàn tất đơn**. Lúc này đơn mới xong | Nơi gửi chưa có quyền từ chối kết quả của nơi nhận (chỉ xác nhận); cần thì CR mới |
| 9 | Tồn kho theo xác nhận cuối | Chỉ khi nơi gửi xác nhận cuối: số nhận vào kho nơi nhận (cây mới, giữ giá vốn), phần thiếu và cây trả về cộng lại kho nơi gửi; đơn bị hủy thì toàn bộ về lại kho nơi gửi, phiếu ghi **Đã hủy** (giữ lịch sử, chi phí vận chuyển đã chi vẫn giữ). Trước đó nơi gửi còn hủy được đơn chưa xong (hàng về kho) | Không |

Trạng thái phiếu chuyển (`moves.st`): `wait` chờ nơi nhận duyệt → `recv` nơi nhận đã nhận / `rej` nơi nhận hủy → `done` xong / `cx` đã hủy. Phiếu chuyển cũ không có `st` coi như `done`.

## Trả lời của chủ dự án (18/12/2026)

> Đổi lại lúc cửa hàng làm phiếu bán sẽ phát sinh ở đó

Chi phí vận chuyển chỉ phát sinh ở cửa hàng lập phiếu chuyển (nơi gửi). Bỏ mục chi phí vận chuyển ở bước nơi nhận duyệt (bản demo đầu tiên `c39f91b` có mục này, đã bỏ ở commit sau).

## Ảnh hưởng

- Spec tổng: mục 4.1 (trang chủ), 4.3 (Bán vải), 4.11 (Chi nhánh), `docs/03-MO-HINH-DU-LIEU.md` (trường mới của phiếu chuyển) trong `docs/01-SPEC-CHUC-NANG.md`
- Công thức, golden master: không đổi số của phiếu bán, nhập; tồn kho đổi thời điểm vào kho nơi nhận (khi chốt)
- Mã cần sửa trên dev: `web/js/26-ban-vai.js` (chế độ, chi phí vận chuyển), `web/js/28-chi-nhanh.js` (lưu phiếu chuyển, duyệt, chốt, danh sách chi nhánh), `web/js/24-nhap-vai.js` (khung đỏ), `web/js/20-kho.js` (nút, khung cam), `web/js/34-xem-phieu-hoa-don.js` (trạng thái, hủy), `web/js/40-danh-sach-phieu.js` (nhãn trạng thái), `web/index.html`
- Dữ liệu lưu, phiếu chuyển `moves` (type `tr`): `st`, `why` (lý do trả), `shipTo`/`shipPaid` (đơn vị vận chuyển nơi gửi), từng cây `rq` (số nhận), `bad` (trả về kho), `sq` (số gửi, ghi khi chốt), `recvAt`, `recvBy`, `recvNote`, `doneAt`, `doneBy`

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| spec (dev) | commit thêm CR này | 18/12/2026 | |
| demo | `c39f91b` | 18/12/2026 | Đã deploy fabric.manabihub.me |
| demo (sửa) | `215d338` | 18/12/2026 | Bỏ chi phí vận chuyển ở bước nhận |
| dev | `c5d5528` | 19/12/2026 | `web/js/27-chuyen-hang.js`; luật quyền ở `quyen.mjs`: duyệt và chốt cần quyền bán hàng hoặc nhập hàng, không cần PIN. Test: `test/features/chuyen-hang-chi-nhanh.test.mjs`, `test/server/quyen.test.mjs` |
| prod | | | |

## Kiểm thử

- Demo (18/12/2026, Playwright, khung 430px, dữ liệu giả), **đạt hết**: danh sách chi nhánh có tồn từng nơi; cửa hàng chính chuyển 2 cây (80 m) sang chi nhánh, chi phí 150k ghi nợ đơn vị vận chuyển (không có khoản trả); kho chính trừ ngay, chi nhánh chưa cộng; chi nhánh thấy khung đỏ ở màn Nhập, nhận cây 1 = 45 m, cây 2 trả về kho (lỗi), (bản sửa) màn duyệt không còn chi phí vận chuyển, chi nhánh không ghi chi phí, phiếu vẫn thuộc cửa hàng chính; cửa hàng chính thấy khung cam ở trang chủ và Bán vải, xác nhận: chi nhánh 45 m, kho chính về lại 35 m; đơn thứ hai chi nhánh hủy, xác nhận thì hàng về lại kho chính, phiếu Đã hủy; chi nhánh trả hàng về cửa hàng chính lý do Hàng lỗi, đủ hai bước; danh sách phiếu có nhãn trạng thái; không lỗi trên trang. Kiểm lại CR-001 (ngôn ngữ, cỡ chữ phiếu bán) vẫn đạt.
- Dev: cần `test/features/chuyen-hang-duyet.test.mjs` khi làm.
