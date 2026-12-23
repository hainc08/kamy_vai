# CR-045: Trò chuyện AI: gõ hoặc nói là hiện mục bấm tới đúng chỗ

- **Ngày nhận**: 23/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: xong trên dev
- **Gộp qua dev**: đã, 23/12/2026

## Nguyên văn yêu cầu

> Ở phần noi chuyện với AI , lập trình sẵn cho giao diện đó 1 tính năng , vị dụ tôi chát xem công nợ khách nào đó tôi tạo ra và đã có phát sinh rồi, thì sẽ hiện mục cần click vào là ra giao diện đó để xem và thao tác không phải tìm và bấm nữa, kiểu như thế áp dụng cho tất cả các tính năng , tên sản phẩm, đủ thứ đã được tạo ra từ shop chính hoặc chi nhanh, chi cần chát hoặc nói là có mục chỉ dẫn bấm vào là sang giao diện, kể cả nói nhân viên a b c cũng phải có mục click vào để ra giao diện, từ công nợ, khách, ncc, nvl , vải, , sale v.v.vv .... tất cả các dữ liệu đã sinh ra chỉ cần chát lệnh tương ứng, khớp là hiện ra mục clik vào la đến gio diện
>
> ở phần giao diện của tất cả các nhân viên được giao quyền, đều có nói chuyện với Ai , nhưng chỉ hỏi và sẽ được hướng dẫn đến thư mục mình cần ở quyền hạn được phân quyên cụ thể

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Gõ hoặc nói tên là ra mục bấm được | Ô trò chuyện chỉ chạy khi có AI, mà máy chủ hiện chưa bật AI nên gõ gì cũng báo chưa sẵn sàng | App tự tìm trong dữ liệu, **không cần AI**: khách, NCC, đơn vị chi phí, mẫu vải, phiếu, đơn giữ hàng, đơn bàn giao, đơn đặt NCC, nhân viên, chi nhánh. Khớp thì hiện nút, bấm là mở đúng trang đó | Không |
| 2 | Mọi tính năng | Phải tự tìm menu | Gõ tên việc ("chốt sổ", "tồn quỹ", "trả tiền NCC", "lương") hiện nút mở đúng màn; có thêm nút hướng dẫn từng bước nếu có | Không |
| 3 | Cả chi nhánh | Muốn xem nơi khác phải đổi nơi trước | Tìm ở mọi nơi; mục của nơi khác ghi rõ tên nơi, bấm thì tự chuyển sang nơi đó | Không |
| 4 | Nhân viên | Người giao, người cắt không có nút trò chuyện | Vai nào cũng có. Chỉ tìm ra thứ thuộc quyền của người đó: không có quyền xem công nợ thì không ra khách, không ra số nợ. Người giao, người cắt chỉ tìm được đơn, việc của mình | Không |
| 5 | Chỉ hỏi và chỉ đường |  | Ô trò chuyện không tự lưu, sửa, xóa gì. Hỏi thứ ngoài quyền thì báo chưa được cấp quyền | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Tên gõ không dấu vẫn khớp. Nhiều kết quả thì hiện tối đa 8, khớp nhất đứng trước, ở nơi đang xem đứng trước.
- Hỏi công nợ thì trên nút ghi luôn số nợ.
- Quyền được kiểm lại lúc bấm nút, vì tin cũ có thể còn sau khi đổi quyền.
- Khi nào bật AI, câu không khớp dữ liệu sẽ chuyển cho AI trả lời.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.10
- Công thức, dữ liệu, quyền server: không đổi
- Giao diện: file mới `69-tim-duong`; `70-nghe-nhac-tro-chuyen`, `87-*`, `app.css`

## Nghiệm thu

- [x] Gõ "xem công nợ khách Lan": nút có số nợ, bấm mở trang của Lan
- [x] Khách ở chi nhánh: bấm thì chuyển sang chi nhánh rồi mở
- [x] Tên nhân viên, mã vải, số phiếu, tên màn: đều ra nút đúng
- [x] Bán hàng không có quyền báo cáo: hỏi báo cáo thì báo chưa được cấp quyền
- [x] Người giao, người cắt mở được trò chuyện, chỉ thấy việc của mình

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR, spec (dev) | commit thêm CR này | 23/12/2026 | |
| dev | nhánh `feat/cr-040-045` | 23/12/2026 | có test tự động cho từng ý nghiệm thu |
| dev | nhánh `feat/cr-040-045` | 23/12/2026 | sửa sau soát độc lập: đang làm phiếu dở mà bấm mục ở nơi khác thì hỏi trước; chỉ 40 tin gần nhất còn nút bấm để ô trò chuyện vẽ nhanh |
| prod | | | |
