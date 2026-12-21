# CR-019: Bàn giao: Báo hàng trở cho khách và Phiếu giao hàng

- **Ngày nhận**: 20/12/2026, bổ sung phần chi nhánh cùng ngày
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã chốt với khách 21/12/2026, đã cập nhật spec; [kế hoạch](../superpowers/plans/2026-12-21-cr-019-ban-giao.md) đã duyệt; đã có trên dev
- **Gộp qua dev**: đã, 21/12/2026

## Nguyên văn yêu cầu

Phần đầu của cùng tin nhắn nằm ở [CR-018](CR-018-trang-chu-thu-chi.md).

> 2 tính năng bàn giao cũng giống của kamyhome click vào sẽ có 2 tính năng gồm ( phiếu giao hàng ) ( báo hàng trở đi cho khách )  bên báo hàng trở cho khách shop sẽ nhắn thông tin mã hàng cần trở cho khách không cần giá nhưng có đơn vị vận chuyển nếu mất   chi phí phát sinh công nợ ở đây thêm với bên vận chuyển cần kiểm soát ở giao diện phù hợp, lúc này khi xác nhận đơn sẽ về bên phiếu giao hàng xác nhận đơn hàng như giao diện bên kia cho phép chỉnh sửa lần cuối trước khi chốt lúc này đơn hàng sẽ có báo cáo qua lại với nhau ở đây, nếu trường hợp shop bán thẳng đơn đi từ giao diện chính thì bỏ qua bước này nhưng cập nhật thông tin lịch sử vào giao diện bàn giao này, so sánh tính năng bàn giao của 2 gian hàng để là sao cho quy trình giống nhau thao tác như nhau cho dễ làm việc
> Khi hoàn thiện đã đáp ứng đủ các yêu cầu bạn nói trên chưa

Bổ sung:

> Việc giao hàng đi chi nhánh sẽ được kết nối phần đầu việc ở đây khi có hàng đi chi nhánh mọi công đoạn vẫn giữ nguyên khi kết thúc việc bàn giao quy trình sẽ giống như bán trực tiếp ở giao diện chính

## So sánh hai app

| | kamy_home | Kamy vải hiện nay | Sau CR này |
|---|---|---|---|
| Nơi vào | Menu Bàn giao | Chưa có | Nút Bàn giao ở trang chủ |
| Bước 1 | Phiếu trở hàng cho khách | Chưa có | Báo hàng trở cho khách |
| Bước 2 | Phiếu sắp hàng | Chưa có | Phiếu giao hàng |
| Kết thúc, đi khách | Thành phiếu bán | Chỉ bán trực tiếp | Thành phiếu bán |
| Kết thúc, đi chi nhánh | Thành phiếu chuyển | Chỉ lập phiếu chuyển ở Bán vải | Thành phiếu chuyển, rồi hai bên duyệt như cũ |
| Giá ở bước báo | Có | | Không, theo yêu cầu |
| Đơn vị vận chuyển, cước ghi nợ | Chưa có | Có trên phiếu bán, phiếu chuyển | Điền ngay ở bước báo |
| Số lượng | Cái, theo size | Mét, theo cây hoặc cắt lẻ | Như Kamy vải |
| Phiếu cắt cho xưởng | Có | | Không làm; việc cắt vải thuộc CR-004 |
| Nhắn tin nhóm | Có | Không | Có |

kamy_home cũng có một yêu cầu đã ghi, chưa làm: người giao chốt số thực tế, chủ shop xác nhận cuối. Để hai app giống nhau về sau, CR này đề xuất theo quy trình mới đó.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Màn Bàn giao | Hai mục **Báo hàng trở** và **Phiếu giao hàng**, mỗi mục ghi số đơn đang chờ; bên dưới là lịch sử | Không |
| 2 | Báo hàng trở | Chọn nơi nhận (khách hoặc chi nhánh), mã, màu, số cây hoặc số mét, đơn vị vận chuyển, tiền cước, ghi chú. **Không có giá bán.** Lập bằng form; "nhắn" hiểu là gửi phiếu sang bên giao | Không |
| 3 | Sang Phiếu giao hàng | Xác nhận báo hàng xong thì đơn hiện ngay ở Phiếu giao hàng. Người xử lý sửa được mã, cây, số mét thật, cước trước khi chốt | Không |
| 4 | Chốt đơn đi khách | Tạo phiếu bán như bán trực tiếp: trừ kho, tính tiền, công nợ. Giá điền lúc chốt, gợi ý giá lần trước của khách | Không (câu 1) |
| 5 | Chốt đơn đi chi nhánh | Tạo phiếu chuyển hàng. Từ đó giữ nguyên [CR-002](CR-002-chuyen-hang-chi-nhanh-duyet-don.md): nơi nhận duyệt, nơi gửi chốt. Không có giá, không tính doanh thu | Không (khách đã bổ sung) |
| 6 | Ai chốt | Đề xuất: người giao sửa số thực tế và bấm hoàn thành, kho trừ lúc đó; chủ shop xác nhận cuối thì mới tính tiền. Chưa có tài khoản người giao thì chủ shop chốt một bước. Đơn đi chi nhánh không cần chủ shop xác nhận thêm, vì CR-002 đã có hai bên duyệt | Không (câu 2) |
| 7 | Cước vận chuyển | Điền lúc báo, sửa được lúc chốt, ghi nợ đơn vị vận chuyển **một lần**, khi đơn thành phiếu bán hoặc phiếu chuyển. Hủy trước đó thì không có nợ. Xem và trả nợ ở Khách, công nợ → Chi phí và màn Thu chi | Không (câu 3) |
| 8 | Kho lúc mới báo | Chưa trừ. Kho ghi "đang chờ giao N m"; bán vượt phần còn lại thì cảnh báo, không chặn | Không (câu 4) |
| 9 | Báo cáo qua lại | Hai mục cùng thấy trạng thái: Chờ giao, Chờ xác nhận, Đã xong, Đã hủy. Số chốt khác số báo thì tô màu. Ghi ai làm, lúc nào. Trang chủ báo khi có đơn chờ xử lý. Hủy phải ghi lý do | Không |
| 10 | Bán thẳng | Phiếu bán, phiếu chuyển lập ở màn Bán vải không qua hai bước trên, tự hiện ở lịch sử Bàn giao với nhãn "Bán thẳng" hoặc "Chuyển thẳng" | Không |
| 11 | Nhắn tin nhóm | Có khung nhắn tin nhóm trong màn Bàn giao: tin theo ngày, tìm được, báo số tin chưa đọc; đơn mới, chốt, hủy tự có một dòng bấm mở được đơn | Không (câu 5) |
| 12 | Chi nhánh lập đơn | Mỗi nơi có Bàn giao riêng, chỉ lấy hàng từ kho của mình | Không |

## Quan hệ với CR-004

- Phần **đơn giao** của [CR-004](CR-004-tai-khoan-phan-quyen-viec-cat-giao.md) (ý 12, 13) chuyển sang CR này: một đơn giao, không làm hai hệ thống. Ô "Cần giao hàng" ở màn Bán vải không còn cần.
- Vai Nhân viên giao vẫn chỉ thấy đơn của mình, không nhận giá, công nợ. Với đơn đi khách, giá chỉ chủ shop điền.
- Phần **việc cắt** vẫn ở CR-004, nhưng phải thêm một điểm: đơn báo hàng có cắt lẻ thì cần cắt **trước khi** giao, nên việc cắt sinh từ Phiếu giao hàng chứ không đợi có phiếu bán.

## Trả lời của khách (21/12/2026)

> 1 đúng
> 2 ok
> 3. Ok
> 4 ok
> 5 có cần

| Câu | Nội dung đã hỏi | Chốt |
|---|---|---|
| 1 | Giá bán điền lúc chốt, lúc báo hàng không cần giá | Đúng |
| 2 | Người giao sửa số thực tế và kho trừ lúc đó, chủ shop xác nhận cuối. Chưa có tài khoản người giao thì chủ shop chốt luôn | Đồng ý |
| 3 | Cước do shop chịu, không cộng vào tiền khách | Đồng ý |
| 4 | Lúc mới báo, kho chưa trừ, hiện "đang chờ giao", cảnh báo nếu bán vượt | Đồng ý |
| 5 | Khung nhắn tin nhóm như Kamyhome | Có cần |

## Người viết CR tự chọn, chủ dự án sửa được

- Chủ shop chốt thẳng được cả khi đơn đã giao cho người giao, để đơn không kẹt khi họ quên bấm.
- Người giao không thấy khung nhắn tin nhóm, vì tin nhắn có thể nhắc giá, công nợ. Họ chỉ thấy đơn của mình và ghi chú trên đơn.
- Khung nhắn tin dùng chung cho cả cửa hàng và chi nhánh, chỉ có chữ, chưa gửi ảnh.
- Khóa tài khoản người giao còn đơn dở: đơn về "Chưa giao cho ai".

## Ảnh hưởng

- Spec tổng: `docs/01` mục trang chủ, 4.3, 4.11 và mục mới Bàn giao; `docs/02` nếu có bước hàng đã rời kho mà chưa xác nhận (hàng đó vẫn tính vào vốn thực tế, chưa tính doanh thu); `docs/03` bảng mới cho đơn bàn giao. Đã cập nhật 21/12/2026: `docs/01` mục 4.13; `docs/02` mục 8, 14.1; `docs/03` mục 7b, 7c
- Golden master số liệu: dữ liệu cũ không đổi
- Mã cần sửa (dev): `server/quyen.mjs`, `server/server.mjs`, `web/js/26-ban-vai.js`, `27-chuyen-hang.js`, file mới cho Bàn giao, sao lưu `62-…`, hướng dẫn `66-…`
- Kế hoạch [CR-004 đợt 2](../superpowers/plans/2026-12-20-cr-004-dot-2-viec-cat-giao.md) không còn dùng; phần việc cắt viết lại sau CR này

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | |
| spec (dev) | commit ghi trả lời | 21/12/2026 | Kèm kế hoạch |
| dev | nhánh `feat/cr-019-ban-giao` | 21/12/2026 | Đủ các ý; test tự động ở `test/server.giao*.test.mjs`, `test/features/ban-giao`, `man-don-giao`, `nhan-tin` |
| prod | | | |

## Kiểm thử

- [x] Báo hàng cho khách: kho và công nợ chưa đổi, đơn hiện ngay ở Phiếu giao hàng
- [x] Sửa số lúc chốt: phiếu bán theo số đã sửa; hai mục cùng hiện số báo và số chốt
- [x] Phiếu bán từ bàn giao ra đúng tồn, công nợ, quỹ, lãi như bán trực tiếp cùng nội dung
- [x] Cước ghi nợ đơn vị vận chuyển đúng một lần; hủy đơn trước khi chốt thì không có nợ
- [x] Đơn đi chi nhánh: chốt xong nơi nhận thấy đơn chờ duyệt, các bước sau như CR-002, không có doanh thu
- [x] Bán thẳng, chuyển thẳng: tự có trong lịch sử Bàn giao
- [x] Hai máy cùng chốt một đơn: chỉ ra một phiếu
- [x] Hủy không ghi lý do thì không hủy được
- [x] Dữ liệu gửi cho người giao không có giá, công nợ
