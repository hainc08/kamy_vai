# CR-021: Bàn giao: phải chọn người giao, người giao tự lập đơn

- **Ngày nhận**: 21/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã duyệt 21/12/2026, đã cập nhật spec, đã có trên dev
- **Gộp qua dev**: đã, 21/12/2026

## Nguyên văn yêu cầu

Phần đầu của cùng tin nhắn nằm ở [CR-020](CR-020-don-tin-nhan-nhom.md).

> mọi phát sinh sai số, dữ liệu của bên phía người giao hàng đều phải qua 1 bước xác nhận chỉnh sửa lạ lần cuối nên ko cần quá quan trọng vào phiếu giao, trường hợp tin tưởng và bỏ qua khâu này , người giao có thể bán thẳng trực tiếp không qua chỗ bàn giao nữa, chi nhớ 1 điều khi tạo phiếu bàn giao xong sẽ mặc định phải chọn người nhận nhiệm vụ gia hàng đi mới cho xác nhận, hoặc trường hợp không cần phiếu bàn giao của shops chính, nhân viên bàn giao vẫn có quyền tạo phiếu giao cho shop chính để duyệt, bỏ qua 1 khâu này đi để phù hợp hơn, cho mỗi người 1 cách dùng khác nhau,  phần quản lý việc cắt vải không cần đến, nhưng chi tiêt bán lẻ vải thường được chủ shop giao dịch trực tiêp, cũng như thao tác trực tiếp ở gian hàng chính rồi

## Các ý

| # | Ý | Hiện nay | Cách hiểu, đề xuất | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Chủ shop xác nhận, sửa lần cuối | Đã có với đơn đi khách. Đơn đi chi nhánh do hai nơi duyệt ([CR-002](CR-002-chuyen-hang-chi-nhanh-duyet-don.md)) | Giữ nguyên | Không |
| 2 | Phải chọn người giao mới cho xác nhận | Không bắt buộc, bỏ trống thì đơn nằm ở "Chưa giao cho ai". Bán hàng, Thủ kho không chọn được người giao, theo [CR-004](CR-004-tai-khoan-phan-quyen-viec-cat-giao.md) | Bắt buộc với mọi người lập đơn, có thêm lựa chọn **Shop tự giao** (chủ shop chốt một bước). Shop chưa có tài khoản giao thì như cũ | Không (câu 1) |
| 3 | Người giao tự lập đơn cho shop duyệt | Người giao chỉ nhận đơn, không lập được | Màn Đơn giao có thêm nút **+ Lập đơn giao**: chọn khách, vải, số mét thật, bấm gửi là xong phần của họ, không qua bước báo hàng. Đơn vào "Chờ xác nhận", chủ shop sửa, điền giá rồi chốt | Không (câu 2, 3) |
| 4 | Người được tin tưởng bán thẳng | Tài khoản **Bán hàng** đã bán thẳng được, phiếu tự hiện ở lịch sử Bàn giao | Không cần làm: người đó dùng tài khoản vai Bán hàng | Không (câu 4) |
| 5 | Không cần quản lý việc cắt | Đã có trên dev, chỉ chạy khi shop tạo tài khoản Nhân viên cắt | Không cần làm: không tạo tài khoản đó thì phần cắt không hiện ở đâu cả | Không |

## Câu hỏi

1. Nhân viên bán hàng lập đơn bàn giao có được tự chọn người giao không? Đề xuất: **có**, vì bắt buộc phải chọn. Sau đó chỉ chủ shop đổi được. Điểm này thay quyết định cũ ở CR-004.
2. Người giao tự lập đơn thì kho trừ lúc nào? Đề xuất: **trừ ngay khi họ gửi**, giống lúc bấm Hoàn thành, vì hàng đã rời kho; chủ shop không duyệt thì hàng cộng lại.
3. Để tự lập đơn, máy người giao phải thấy **danh sách tên khách** và **số tồn từng mã**; giá và công nợ vẫn không thấy. Có đồng ý không?
4. Người được tin tưởng bán thẳng sẽ thấy giá và thu tiền như nhân viên bán hàng. Dùng vai Bán hàng cho người đó có được không?

## Trả lời (21/12/2026)

> Nhân viên bán hàng tự giao hàng đi bỏ qua 1 khâu từ shop sang, thì cho phép điền tên khách hàng , chọn mã hàng, số lượng mọi thứ như bt ngoài giá bán không phải thao tác, vì chủ shop sẽ xác nhận đơn đó lần cuối chỉnh sửa trước khi hoàn thành đơn hàng , mọi cái khác bạn nói duyệt hêt nhe

Chốt: cả 4 đề xuất đều được duyệt. Bổ sung: **nhân viên bán hàng** cũng tự giao được, không chỉ tài khoản Nhân viên giao. Điền khách, mã hàng, số lượng, không có ô giá.

| | Nhân viên bán hàng | Nhân viên giao |
|---|---|---|
| Chỗ lập | Bàn giao → Báo hàng trở, ô Người giao chọn **Tôi tự giao** | Nút **+ Lập đơn giao** ở màn Đơn giao |
| Khách | Chọn trong danh sách | Chọn trong danh sách tên, hoặc gõ tên khách mới |
| Bấm lưu | Kho trừ ngay, đơn vào "Chờ xác nhận" | Như bên trái |
| Chủ shop | Sửa, điền giá, chốt thành phiếu bán; hoặc trả lại, hủy thì hàng về kho | Như bên trái |

Người viết CR tự chọn, chủ dự án sửa được:
- Tự giao chỉ dùng cho đơn đi **khách**. Hàng đi chi nhánh vẫn chọn người giao, hoặc lập phiếu chuyển.
- Máy người giao chỉ tải danh sách tên khách và cây còn hàng khi bấm nút lập đơn; không kèm số điện thoại khách, giá, giá vốn, công nợ. Điện thoại, địa chỉ để trống thì server lấy theo khách.
- Tên khách mới trùng tên đã có ở bất kỳ nơi nào thì không nhận, theo [CR-016](CR-016-doi-tac-rieng-tung-noi-khong-trung-ten.md).
- Tự giao thì không sinh việc cắt, vì hàng đã đi rồi.

## Bổ sung sau khi lên dev (21/12/2026, chủ dự án đồng ý)

1. Màn lập đơn của người giao **tự lưu nháp** trên máy đó: tải lại trang, đăng nhập lại thì phần đang gõ còn nguyên, giữ 48 giờ như màn Bán vải. Gửi xong hoặc bấm Bỏ thì xóa nháp. Nháp chỉ có tên khách, hàng, số lượng tự gõ; không có danh sách khách, tồn.
2. **Nhắc khi lấy vào hàng đang giữ** cho khách khác hoặc đang chờ giao của đơn khác, như màn Bán vải. Chỉ nhắc, vẫn gửi được. Máy người giao chỉ nhận tổng số theo vải, màu; không biết của khách nào, không có giá.

## Ảnh hưởng

- Công thức, golden master số liệu: không đổi
- Đơn cũ đang "Chưa giao cho ai" giữ nguyên, chủ shop chọn người sau. Khóa tài khoản người giao thì đơn vẫn về nhóm này
- Quyền: `server/giao.mjs`, `server/quyen.mjs`, `server/server.mjs` (người giao có thêm đường lập đơn; dữ liệu gửi xuống máy họ thêm khách, tồn, không kèm giá). Phải soát bảo mật
- Giao diện: `web/js/29-ban-giao.js`, `87-man-don-giao.js`, hướng dẫn `66-…`
- Spec tổng: `docs/01` mục 4.13, `docs/05`

## Nghiệm thu

- [x] Chưa chọn người giao (hoặc Shop tự giao) thì không xác nhận được đơn; shop chưa có tài khoản giao thì vẫn như cũ
- [x] Người giao lập đơn cho khách: chủ shop thấy ngay ở Chờ xác nhận, sửa được, chốt ra phiếu bán đúng tồn, công nợ
- [x] Chủ shop không duyệt đơn người giao lập: kho về như trước
- [x] Dữ liệu gửi xuống máy người giao không có giá, công nợ, giá vốn
- [x] Tải lại trang khi đang lập đơn: phần đã gõ còn nguyên; gửi xong hoặc bỏ thì không hiện lại
- [x] Lấy vào hàng đang giữ, đang chờ giao: có câu nhắc, vẫn gửi được

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 21/12/2026 | |
| dev | `a12371c` và bản sửa sau soát | 21/12/2026 | Ô Người giao bắt buộc, Shop tự giao, Tôi tự giao, + Lập đơn giao. Đơn tự giao bị trả lại để sửa số cũng không sinh việc cắt. Test tự động ở `test/server.tu-giao.test.mjs`, `test/features/tu-giao.test.mjs`. Đã soát chất lượng, bảo mật. Golden không đổi |
| dev, bổ sung | commit "CR-021: lưu nháp, nhắc hàng đang giữ" | 21/12/2026 | Lưu nháp, nhắc hàng đang giữ ở màn lập đơn của người giao |
| prod | | | |
