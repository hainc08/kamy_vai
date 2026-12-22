# CR-029: Nhắc nhập lại mã bán chạy sắp hết

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án (chọn từ danh sách gợi ý, mục 5)
- **Trạng thái**: đã làm xong trên dev 22/12/2026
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

Hiện nay: chỉ có mức báo sắp hết đặt tay cho từng mẫu.

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Mã bán chạy sắp hết, gợi ý nhập | Có mức báo sắp hết từng mẫu, có danh sách bán chạy ở Báo cáo, chưa ghép lại | Mã **nên nhập**: 30 ngày gần nhất bán từ 10 (đơn vị của mẫu) trở lên, và số còn chỉ đủ bán 15 ngày trở xuống theo tốc độ đó. Bảng kho có nút lọc **Nên nhập (N)**; thẻ mã ghi: bán 30 ngày, còn đủ khoảng mấy ngày, gợi ý nhập thêm (đủ bán 30 ngày) | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Ngưỡng 10 và 15 ngày lấy theo kamy_home, cố định trong mã; muốn đổi thì báo.
- Số bán = tổng số lượng trên phiếu bán (kể cả thanh lý) trong 30 ngày, trừ khách trả lại trong 30 ngày đó; tính ở nơi đang xem.
- Gợi ý nhập = bán 30 ngày − số còn, làm tròn lên số nguyên.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.1; `docs/02` (công thức nên nhập)
- Công thức: thêm `restock()` trong `10-cong-thuc.js`, test trước; golden master số liệu không đổi
- Giao diện: `20-kho.js`, `web/index.html`; ảnh chụp giao diện đổi nếu dữ liệu mẫu có mã nên nhập

## Nghiệm thu

- [ ] Mã bán 30 m trong 30 ngày, còn 10 m: hiện trong Nên nhập, gợi ý nhập 20 m
- [ ] Mã bán 5 m: không hiện
- [ ] Mã bán 30 m, còn 20 m: không hiện (đủ 20 ngày)

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | nhánh `feat/cr-026-031-viec-nho` | 22/12/2026 | Có test `test/features/cr-026-031.test.mjs`, `test/core/cr-026-029.test.mjs` |
| prod | | | |
