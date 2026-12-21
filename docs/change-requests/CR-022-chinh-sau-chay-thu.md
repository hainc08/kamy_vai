# CR-022: Chỉnh sau đợt chạy thử cả doanh nghiệp

- **Ngày nhận**: 21/12/2026
- **Người yêu cầu**: chủ dự án (trả lời danh sách vấn đề sau đợt chạy thử)
- **Trạng thái**: đã có trên dev
- **Gộp qua dev**: đã, 21/12/2026

## Nguyên văn yêu cầu

> 1 .phiếu tiền nhẩy sang ngày trước và thay đổi doanh thu tháng trước luôn
> 2. Gõ 1.250 hoặc 1,250 sẽ là 1,25 m, 1250 sẽ là 1250 m
> 3. Ok luôn về tiền mặt và luôn ở trạng thái chưa thanh toán mọi đơn xuất nhập
> 4. Chỉ lấy giá vải lúc này cước phát Sinh cũ giữ nguyên  cho bên đã ghi nhận, nếu trả nhà cc có phát sinh chi phí vận chuyển vẫn được ghi chép thao tác nếu có như bán đơn
> 5 . Ok
> 6. Thường sẽ ko huỷ phiếu nhập nếu huỷ phiếu nhập của chi nhánh đối với cửa hàng chính thì đã có xác nhận về của hàng chính rồi
> 7 tự cộng
> 8 . Ok

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Sửa phiếu bán cũ | Phiếu, tiền, phí giữ đúng ngày giờ của phiếu gốc; doanh thu, lãi lỗ đổi ở đúng tháng cũ. Phiếu nhập, khách trả không đổi ngày thì cũng giữ đúng giờ gốc. Số phiếu mới là số cũ thêm `-2`, `-3`… Giá nhớ theo khách vẫn theo lần sửa gần nhất (CR-001) | Không |
| 2 | Số mét `1.250` | Giữ cách đọc: `1.250`, `1,250` là 1,25; `1250` là 1250. Để không đọc nhầm, app **hiện** số lượng không có dấu chấm hàng nghìn: 1250 m, không phải 1.250 m. Tiền vẫn hiện 1.250.000 đ | Không |
| 3 | Cách trả mặc định | Phiếu nhập, khách trả mới: luôn Tiền mặt, chưa trả, kể cả khi bấm "tạo mã tiếp". Phiếu bán cho khách có tên đã sẵn như vậy. **Khách lẻ vẫn phải trả đủ** vì không có tên để ghi nợ | Không |
| 4 | Trả hàng NCC | Giá mặc định là **giá vải trên phiếu nhập, không gồm cước**. Cước lần nhập giữ nguyên cho bên đã ghi. Phiếu trả có thêm ô chi phí vận chuyển (đơn vị, tiền, ghi nợ mặc định hoặc trả ngay) như phiếu bán. Phần cước nằm trong giá vốn của cây trả lại vào hao hụt | Không |
| 5 | Khôi phục sao lưu | Chỉ cho khôi phục khi đã xóa hết dữ liệu. Còn dữ liệu thì chặn, chỉ cách làm | Không |
| 6 | Hủy phiếu nhập có cây đang chờ giao | Không thêm bước chặn, giữ như hiện nay | Không |
| 7 | Quên chốt sổ | Tiền mặt đầu ngày = số đếm lần chốt trước + thu − chi tiền mặt từ lúc chốt đó tới đầu ngày đang chốt. Ghi rõ từng phần, vẫn sửa tay được | Không |
| 8 | Vốn thực tế | Trừ thêm tiền khách trả trước, tiền cọc đang giữ | Tiền shop trả trước cho NCC hiện chưa được cộng: chờ chủ dự án |

Người làm tự chọn, chủ dự án sửa được:
- Tiền gõ trong phiếu đang sửa luôn tính vào ngày của phiếu. Khung "Đang sửa phiếu" nhắc: tiền khách trả thêm hôm nay ghi ở Thu tiền. Nếu không, tiền đó nằm trước mốc quỹ hoặc trước lần chốt sổ nên không vào quỹ hôm nay.
- Chốt lại một ngày mà số đếm không đổi thì giữ giờ chốt cũ, để tiền thu sau giờ đó vẫn được cộng vào ngày sau.
- Sửa phiếu của ngày đã chốt: số của ngày đó đổi theo, bản chốt đã lưu không tự đổi.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.2, 4.3, 4.4, 4.5, 4.9; `docs/02` mục 1, 8, 12, 16
- Công thức: `realCap` có thêm khoản trừ, `tillOpen` mới. Golden master: thêm trường mới trong `realCap`
- Mã: `web/js/00-nen.js`, `10-cong-thuc.js`, `24-…`, `26-…`, `34-…`, `46-…`, `54-…`, `58-…`, `62-…`, `66-…`; `server/server.mjs` (người có quyền nhập được ghi chi phí vận chuyển kèm phiếu trả NCC)
- Dữ liệu lưu: phiếu sửa có thêm `edAt` (lúc sửa)
- Phiếu đã sửa trước đây (đã nhảy ngày) không tự đổi lại

## Nghiệm thu

- [x] Sửa phiếu bán tháng trước: ngày, tiền, phí ở nguyên tháng trước; doanh thu tháng này không đổi
- [x] Cây 1250 m mở kiểm kho rồi lưu nguyên: vẫn 1250 m
- [x] Lưu phiếu nhập trả chuyển khoản, phiếu sau về Tiền mặt, chưa trả
- [x] Trả NCC cây có cước ghi cho bên vận chuyển: nợ NCC giảm đúng tiền vải, nợ bên vận chuyển không đổi
- [x] Phiếu trả NCC có cước: vào chi phí và công nợ bên chở; hủy phiếu thì hết
- [x] Còn dữ liệu thì không khôi phục được; xóa hết rồi thì được
- [x] Bỏ một ngày không chốt: tiền đầu ngày hôm sau đã cộng ngày đó
- [x] Nhận cọc: vốn thực tế sau khi trừ công nợ không đổi

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 21/12/2026 | |
| dev | commit "CR-022: …" | 21/12/2026 | Test ở `test/core/cr-022.test.mjs`, `test/features/cr-022.test.mjs`, `test/server.tra-ncc.test.mjs`. Đã soát độc lập. Golden chỉ thêm trường `cp` bằng 0 |
| prod | | | |
