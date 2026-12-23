# CR-041: Lưu phiếu an toàn: đọc lại tồn, phiếu sửa dở, hàng giữ, ngày đã chốt

- **Ngày nhận**: 23/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: xong trên dev
- **Gộp qua dev**: đã, 23/12/2026

## Nguyên văn yêu cầu

> đọc lại số mét mới nhất ngay trước khi lưu, không đủ thì báo.
>
> phiếu cũ biến mất. Sửa: cảnh báo đỏ ở trang chủ với nút Sửa tiếp hoặc Đưa về như cũ.
>
> Bán lấn hàng đang giữ cho khách khác: chỉ nhắc rồi vẫn cho bán. Sửa: chặn, hoặc cần mật mã chủ shop.
>
> Lỗi ngầm khi chuyển màn sau chốt sổ: không sai số liệu, vẫn nên sửa
>
> Khóa sổ ngày đã chốt: sửa hay hủy phải có mật mã chủ shop.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Đọc lại số mét trước khi lưu | So với số máy đang giữ; máy khác vừa bán thì server từ chối, báo chung chung | Bấm Lưu phiếu bán, phiếu chuyển: hỏi server số mét của đúng các cây trong phiếu. Thiếu thì ghi rõ mã, màu, còn bao nhiêu, phiếu cần bao nhiêu; không lưu | Không |
| 2 | Sửa phiếu cũ rồi bỏ dở | Phiếu cũ nằm ở Phiếu › Đã hủy, người dùng tưởng mất | Dải **đỏ** ở trang chủ: số phiếu, khách, số tiền, ai sửa, lúc nào; nút **Sửa tiếp** (mở lại phiếu điền sẵn) và **Đưa về như cũ** (khôi phục, mật mã) | Không |
| 3 | Bán lấn hàng đang giữ cho khách khác | Chỉ có dòng nhắc | Không lưu được nếu không nhập mật mã. Áp dụng cho bán, chuyển hàng, báo hàng. Server cũng chặn | Không |
| 4 | Lỗi ngầm sau chốt sổ | Khung chốt sổ đã đóng mà mã của nó còn chạy ở khung khác | Khung mới mở thì gỡ hết mã của khung cũ; lưu chốt sổ xong mà đã sang màn khác thì không bật lại khung | Không |
| 5 | Khóa ngày đã chốt | Sửa, hủy phiếu lúc nào cũng hỏi mật mã; nhưng ghi **thêm** phiếu, chi phí lùi vào ngày đã chốt thì không hỏi | Hộp mật mã nói rõ ngày đã chốt và nhắc chốt lại. Ghi thêm phiếu nhập, bán, thu chi vào một ngày đã qua và đã chốt cũng phải có mật mã. Server cũng chặn | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- "Mật mã chủ shop" là mật mã chung (PIN) đang có trong Cài đặt.
- Phiếu người khác đang sửa dở chỉ hiện trên dải đỏ sau 15 phút, để không báo nhầm phiếu đang có người sửa.
- Bán tiếp trong chính hôm nay sau khi đã chốt sổ hôm nay: không hỏi mật mã.
- Phiếu sửa giữ ngày gốc: đã hỏi mật mã lúc bấm Sửa thì lúc lưu không hỏi lại.
- Mất mạng lúc đọc lại số mét: vẫn gửi phiếu, server kiểm lần cuối như trước.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 2.4, 3, 4.3, 4.6; `docs/05`
- Công thức: không đổi
- Server: `quyen.mjs`, `server.mjs` (đọc số mét, hai luật mật mã)
- Giao diện: `12-nen-giao-dien`, `26-ban-vai`, `34`, `35`, `58`, `77`, các màn có ô ngày

## Nghiệm thu

- [x] Máy khác vừa bán bớt: báo đúng số còn lại, không lưu
- [x] Bỏ dở phiếu sửa: dải đỏ hiện, Sửa tiếp mở đúng phiếu, Đưa về như cũ trả kho và nợ như trước
- [x] Bán lấn hàng giữ: không mật mã thì không lưu, kể cả gửi thẳng lên server
- [x] Ghi phiếu vào ngày đã chốt: phải có mật mã
- [x] Chốt sổ xong chuyển màn: không có lỗi trong console

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR, spec (dev) | commit thêm CR này | 23/12/2026 | |
| dev | nhánh `feat/cr-040-045` | 23/12/2026 | có test tự động cho từng ý nghiệm thu |
| dev | nhánh `feat/cr-040-045` | 23/12/2026 | sửa sau soát độc lập: cắt lẻ từ đúng cây khách khác đang giữ cũng phải có mật mã, máy tự chọn cây thì tránh cây đang giữ; sửa một khoản góp, rút quỹ đã ghi phải có mật mã; thời điểm sai dạng bị trả 400 |
| prod | | | |
