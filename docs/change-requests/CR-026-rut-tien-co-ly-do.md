# CR-026: Rút tiền khỏi quỹ phải chọn lý do, có tổng đã rút

- **Ngày nhận**: 22/12/2026
- **Người yêu cầu**: chủ dự án (chọn từ danh sách gợi ý, mục 1)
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

Hiện nay: rút quỹ ghi `funds` kind `out`, số âm, ghi chú tự do (`web/js/46-sua-so-luong-ton.js` fundForm).

## Các ý

| # | Ý | Hiện nay | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|---|
| 1 | Rút ra chọn lý do | Tồn quỹ → − Rút ra chỉ có ô ghi chú tự do | Bắt chọn một lý do: Chi tiêu cá nhân, Chủ lấy lãi, Việc chung ngoài shop, Trả nợ riêng, Cho mượn, Khác. Chọn Khác thì phải ghi chú. Lưu `funds.why` | Không |
| 2 | Tổng đã rút theo lý do | Không có | Lịch sử quỹ có khung **Đã rút theo lý do** (từ trước đến nay); phiếu rút cũ không có lý do xếp vào "Chưa ghi lý do" | Không |
| 3 | Vốn thực tế có dòng Đã rút, lãi không trừ | Rút làm giảm tiền mặt, tài khoản, không có dòng riêng | Bảng Vốn thực tế thêm dòng chỉ để biết: "Chủ đã rút khỏi shop từ trước đến nay" (không trừ thêm lần nữa vì tiền đã ra khỏi quỹ). Lãi lỗ không đổi: tiền rút không phải chi phí | Không |

Người viết CR tự chọn, chủ dự án sửa được:
- Danh sách lý do lấy theo kamy_home, cố định trong mã; muốn thêm lý do thì báo để sửa.
- Chuyển tiền giữa két và tài khoản không phải rút: vẫn làm bằng Đặt lại theo số thực tế như hiện nay.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 4.7; `docs/02` (tổng đã rút); `docs/03` (`funds.why`)
- Công thức: thêm `drawSum()`, không đổi số cũ; golden master số liệu không đổi
- Quyền: không đổi (funds đã có quyền)
- Giao diện: `web/js/46-sua-so-luong-ton.js`, hướng dẫn `66-…`

## Nghiệm thu

- [ ] Rút ra không chọn lý do thì không lưu được; Khác phải có ghi chú
- [ ] Lịch sử quỹ có tổng theo lý do
- [ ] Bảng Vốn thực tế có dòng Đã rút; lãi lỗ không đổi

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 22/12/2026 | |
| dev | nhánh `feat/cr-026-031-viec-nho` | 22/12/2026 | Có test `test/features/cr-026-031.test.mjs`, `test/core/cr-026-029.test.mjs` |
| prod | | | |
