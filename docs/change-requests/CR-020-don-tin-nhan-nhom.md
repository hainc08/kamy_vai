# CR-020: Xóa hết, hẹn ngày tự xóa tin nhắn nhóm

- **Ngày nhận**: 21/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã duyệt 21/12/2026, đã cập nhật spec, đã có trên dev
- **Gộp qua dev**: đã, 21/12/2026

## Nguyên văn yêu cầu

Phần sau của cùng tin nhắn nằm ở [CR-021](CR-021-ban-giao-chon-nguoi-giao-nguoi-giao-lap-don.md).

> Chát tải toàn bộ 1 ô ở trong bàn giao cho phép chủ shop xoá đi tất cả hoặc hẹn giờ , theo ngày tự xoá,  để load đỡ chậm,  mục chát này khi xoá không liên quan đến só lượng , tiền mọi thứ, chỉ là cuộc trò chuyện dặn dò, nếu cần tìm lại  thì tự vào phần công nợ của các nhà cần tìm mà tìm phiếu mua bán để chỉnh sửa, hoặc tìm lại để xem

## Hiện nay

- Khung nhắn tin ([CR-019](CR-019-ban-giao-bao-hang-phieu-giao.md)) dùng chung cho cả cửa hàng và chi nhánh. Mỗi máy mở app là tải toàn bộ tin từ trước tới giờ, để lâu sẽ chậm dần.
- Chủ shop chỉ xóa được từng tin một. Chưa có xóa hết, chưa có tự xóa.

## Các ý

| # | Ý | Cách hiểu, đề xuất | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Xóa tất cả | Nút **Xóa hết tin nhắn** trong khung nhắn tin, chỉ chủ shop và admin thấy. Hỏi lại một lần rồi xóa ở mọi máy, gồm cả dòng tự động báo đơn. Không lấy lại được trong app | Không |
| 2 | Tự xóa theo ngày | Chủ shop chọn giữ tin bao lâu: không tự xóa, 1, 3, 7, 30 hoặc 90 ngày. Server tự xóa tin quá hạn, không cần mở app | Không (câu 1) |
| 3 | Không đụng số liệu | Chỉ xóa bảng tin nhắn. Đơn bàn giao, phiếu, kho, tiền, công nợ, lịch sử đơn giữ nguyên | Không |
| 4 | Ghi vết | Nhật ký ghi một dòng: ai xóa hết, lúc nào, bao nhiêu tin; ai đổi hạn tự xóa. Không ghi nội dung tin | Không |

## Câu hỏi

1. Tin nhắn mặc định giữ mấy ngày? Đề xuất: ban đầu **không tự xóa**, chủ shop tự chọn hạn khi cần. **Trả lời 21/12/2026: đồng ý.**

## Ảnh hưởng

- Công thức, golden master: không đổi
- Spec tổng: `docs/01` mục 4.13, `docs/03` mục 7c và 11, `docs/05` quyền ghi
- Mã: `server/server.mjs`, `server/quyen.mjs`, `web/js/31-…` (khung nhắn tin), `66-huong-dan-su-dung.js`
- Kho dữ liệu trên server giữ bản cũ của tin đã xóa tối đa 180 ngày trong bảng lịch sử, như mọi bảng khác ([06](../06-THIET-KE-DB.md)); app không tải, không hiện phần này
- File sao lưu lập trước khi xóa vẫn còn tin cũ; khôi phục file đó thì tin cũ trở lại, và bị xóa tiếp nếu đã quá hạn

## Nghiệm thu

- [x] Chủ shop xóa hết: mọi máy đang mở trống ngay; đơn, phiếu, kho, công nợ, quỹ không đổi
- [x] Đặt hạn 7 ngày: tin quá 7 ngày tự mất, tin mới còn nguyên; tắt đi thì không xóa nữa
- [x] Bán hàng, Thủ kho không thấy nút; gọi thẳng API bị từ chối

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 21/12/2026 | |
| dev | `a12371c` và bản sửa sau soát | 21/12/2026 | Dọn tin nhắn trong khung Nhắn tin; server xóa lúc đặt hạn, lúc khởi động và mỗi 10 phút. Test tự động ở `test/server.tu-giao.test.mjs`, `test/features/tu-giao.test.mjs`. Đã soát chất lượng, bảo mật. Golden không đổi |
| prod | | | |
