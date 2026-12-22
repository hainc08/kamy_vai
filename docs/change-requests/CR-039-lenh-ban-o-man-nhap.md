# CR-039: Lệnh "bán cho …" gõ ở màn Nhập vải mở phiếu bán

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: xong trên dev
- **Gộp qua dev**: đã, 22/12/2026

## Nguyên văn yêu cầu

> okie lập CR và sửa luôn đi

Chủ dự án đồng ý với đề xuất sửa việc còn để lại ở [CR-038](CR-038-lenh-khach-tra-lai.md): gõ "bán cho Lan…" ở màn Nhập vải vẫn bị hiểu là nhập hàng.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Gõ "bán cho Lan K01 đen 12" ở màn Nhập vải | Điền thành cây vải nhập, đi tìm Lan trong danh sách nhà cung cấp | Chuyển sang **Bán vải**, điền sẵn khách, mã, màu, số mét. Chưa lưu gì. Phiếu nhập đang làm dở giữ nguyên. Ảnh, file gắn ở ô lệnh đi theo | Không |
| 2 | Màn Bán vải đang có phần làm dở | Lệnh từ Kho thêm thẳng vào, không hỏi | Đang bán dở thì thêm vào phiếu đó, đổi khách thì báo. Đang sửa phiếu cũ thì không chuyển, nhắc lưu xong đã. Đang báo hàng trở, chốt đơn, chuyển kho hoặc lấy hàng khách giữ thì hỏi trước. Ô lệnh ở Bán còn câu lệnh, ảnh, file chưa điền cũng hỏi trước. Áp dụng cho cả lệnh từ Kho | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Ở màn Nhập, máy hiểu là bán khi câu bắt đầu bằng "bán", "xuất", "cắt"; hoặc có "bán cho", "xuất cho", "lấy cho" ở giữa câu và ngay sau đó là một khách đã có trong danh sách (hoặc khách lẻ).
- Vẫn là nhập hàng: câu bắt đầu bằng "nhập"; "lấy từ …" (lấy hàng về); "xuất xứ …"; "giá bán cho khách …", "để bán cho khách", "bán cho mình"; câu bắt đầu bằng tên một nhà cung cấp đã có như "Cát Tường", "Ban Mai".
- Người không có quyền bán thì báo chưa được cấp quyền, câu lệnh còn nguyên.
- Phiếu đang bán dở cho Lan mà lệnh ghi khách chưa có trong danh sách: báo phiếu vẫn đang ghi cho Lan.
- Trong lúc AI đọc mà đã có lệnh khác hoặc mở phiếu khác: bỏ câu trả lời cũ, không chen vào.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.1
- Công thức, dữ liệu, quyền: không đổi
- Giao diện: `32-lenh-ghim`, `24-nhap-vai`, `30-o-lenh-nhanh-ai`, `66-huong-dan-su-dung`

## Nghiệm thu

- [x] Ở Nhập vải gõ "bán cho Lan K01 đen 12": mở Bán vải có khách Lan, 12 m; phiếu nhập đang dở còn nguyên
- [x] Tên nhà cung cấp, "xuất xứ", "giá bán cho khách" ở màn Nhập không bị nhảy sang Bán
- [x] Bán vải đang sửa phiếu cũ hoặc đang chuyển kho: không trộn hàng vào

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | 2a1a7ed | 22/12/2026 | 12 ca test riêng; toàn bộ 321 + 397 test qua; đã soát độc lập, sửa các lỗi chính tìm ra |
| prod | | | |
