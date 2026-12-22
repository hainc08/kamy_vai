# CR-034: Thêm vai trò Quản lý, Kế toán, Chỉ xem kho

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án (chọn từ danh sách gợi ý, mục 9)
- **Trạng thái**: đã duyệt 22/12/2026, đã cập nhật spec
- **Gộp qua dev**: 22/12/2026

## Nguyên văn yêu cầu

> Việc nhỏ
>  1 . Làm
> 2  . Tôi sẽ vận hành rồi sửa sau
> 3. Viêc trên cho hiện lên giao diện chính
> 4.làm theo
> 5 . Làm
> 6 .làm
> 7. Làm
> 8 . Làm
> 9. Làm
> 10  làm
> 11. Để tự điền tự do theo tên gọi riêng
> 12 vẫn làm vậy, công thức giá vốn lúc nào cũng ở con số sấp xỉ, vì thường nhập nợ lâu lâu mới trả tỉ giá tệ thay đổi theo ngày, chấp nhận việc sai số này trừ khi trả tiền luôn sẽ ko có sai số
> 13 . Làm sau khi vận hành

(Trả lời danh sách gợi ý so sánh với kamy_home, 22/12/2026. Số thứ tự theo danh sách gợi ý.)

Hiện nay: có Admin, Chủ shop, Bán hàng, Thủ kho, Nhân viên cắt, Nhân viên giao (`web/js/00-nen.js` ROLES, `server/tai-khoan.mjs`, `server/quyen.mjs`).

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Quản lý | Không có | Như chủ shop: mọi quyền, chốt đơn giao, giao việc cắt. **Trừ phần tài khoản**: không thấy, không tạo, không sửa, không khóa tài khoản nào | Không |
| 2 | Kế toán | Không có | Vai mẫu: xem, sửa khách và NCC, thu tiền, trả tiền, xem phiếu, ghi chi phí, xem báo cáo, xem giá vốn. Không bán, nhập, sửa kho, hủy phiếu | Không |
| 3 | Chỉ xem kho | Không có | Chỉ màn Kho vải, không giá vốn, không ghi được gì. Máy của vai này **không nhận** khách, công nợ, phiếu, tiền | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Kế toán: chủ shop tích thêm, bớt từng quyền được như Bán hàng, Thủ kho. Quản lý và Chỉ xem kho có quyền cố định.
- Quản lý vẫn phải nhập mật mã chung khi sửa, hủy, xóa; không đổi được mật mã chung, không xóa hay khôi phục toàn bộ dữ liệu (vẫn chỉ admin).
- Chỉ chủ shop và admin tạo được ba vai này.
- Quản lý xem được giá vốn, lãi, vốn như chủ shop.
- Chỉ xem kho thấy tồn kho mọi nơi, giá lẻ, ảnh, vị trí để hàng. Không nhận giá sỉ, ghi chú mẫu vải, số phần khách đang giữ, hàng đang chuyển, tin nhắn nhóm; không thấy mã đã dừng kinh doanh.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 2.1, 2.3
- Quyền: `server/quyen.mjs`, `server/tai-khoan.mjs`, phần gửi dữ liệu trong `server/server.mjs`, kèm test
- Giao diện: `00-nen`, `86-nhan-vien-phan-quyen`

## Nghiệm thu

- [x] Quản lý làm được việc của chủ shop nhưng mọi API tài khoản trả 403
- [x] Kế toán không bán, nhập, hủy phiếu được, kể cả gọi thẳng API
- [x] Chỉ xem kho: dữ liệu tải về không có khách, tiền, giá vốn

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | nhánh `feat/cr-034-vai-tro` | 22/12/2026 | Test `test/server.vai-tro.test.mjs`, `test/features/vai-tro.test.mjs`. Dữ liệu cho Chỉ xem kho lọc ở `server/xem-kho.mjs` |
| prod | | | |
