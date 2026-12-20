# CR-006: App dùng tốt trên điện thoại, tablet, máy tính

- **Ngày nhận**: 19/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: đã có trên dev (khách đã duyệt)
- **Gộp qua dev**: đã (`b0d52f3`), 20/12/2026

## Nguyên văn yêu cầu

> fix lại layout của toàn bộ website
> tạo một branch mới redesign-dev
> mong muốn giữa nguyên bố cục hiện tại, với mong muốn app hoạt động tốt trên điện thoại và PC tablet

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Giữ nguyên bố cục | Giữ thứ tự khối, vị trí menu, tên nút, màu, font. Chỉ sửa chỗ vỡ, tràn, bị che, khó bấm. Không lấy mã từ nhánh `redesign` | Không |
| 2 | Điện thoại, tablet, PC | Soát ở 6 cỡ: 360x800, 390x844, 768x1024, 1024x768, 1366x768, 1920x1080 | Không |
| 3 | Nhánh | Làm trên `redesign-dev` tách từ `dev`. Gộp vào `dev` khi chủ dự án đồng ý | Không |
| 4 | Thế nào là xong | Không trang nào cuộn ngang; nút và ô nhập trên điện thoại, tablet cao từ 44px; chữ trong ô nhập từ 16px; không có gì bị cắt, đè hay bị menu che; hộp nổi luôn cuộn hết được và bấm được nút Lưu, Đóng; hóa đơn in không đổi | Không |
| 5 | Danh sách lỗi | Chủ dự án duyệt sửa hết 14 mục, gồm cả kích thước ô nhập và nút ở trang đăng nhập (`server/kamy-shim.js`) | Không |
| 6 | Cho khách xem | Mở link Cloudflare tạm từ máy chủ dự án, chỉ dữ liệu giả. Khách duyệt, chủ dự án đồng ý gộp vào `dev` ngày 20/12/2026 | Không |

## Đã sửa

| # | Màn | Đã sửa |
|---|---|---|
| 1 | Phiếu, Nhật ký | Nhãn "Nhập vải", "Tài khoản" về đúng cỡ; nhãn phiếu đầu kỳ có nền |
| 2 | Mọi hộp nổi | Nằm trọn dưới đầu trang, nút Quay lại và Trang chủ không bị che; hết hở góc bo |
| 3 | Xem phiếu, Tính tiền | Trên điện thoại, tên vải một dòng, số lượng, đơn giá, tiền ở dòng dưới |
| 4 | Kho vải | Bảng màu co vừa thẻ, cột Tổng còn hiện đủ; tên vải rộng hơn |
| 5 | Các ô tổng hợp | Số quá dài tự nhỏ chữ để hiện đủ (`web/js/90-vua-chu.js`); mũi tên không đè lên số |
| 6 | Lương, Chi phí cố định | Xếp lại thành hai hàng trên điện thoại |
| 7 | Mọi màn, trang đăng nhập | Nút và ô nhập cao từ 44px trên điện thoại, tablet |
| 8 | Nhập, Bán, Phiếu, Chi nhánh | Nút gợi ý, thanh lọc, nút chi nhánh có khoảng cách |
| 9 | Thông báo, nút Quay lại dài, đầu trang 360px | Không còn bị bó hẹp, cắt chữ hay chạm nhau |
| 10 | Ghi chi phí, Nhập cả bảng bằng Excel | Lỗi thấy thêm khi soát: loại chi phí đang chọn bị chữ trắng trên nền trắng, dòng Nợ đầu kỳ bị ép một chữ mỗi dòng |

## Ảnh hưởng

- Spec tổng: không đổi chức năng
- Công thức, golden master: không đổi số; ảnh chụp giao diện đổi ở chỗ được sửa
- Mã đã sửa: `web/app.css`, `web/js/90-vua-chu.js` (mới), ô nhập và nút đăng nhập trong `server/kamy-shim.js`
- Dữ liệu lưu: không đổi

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| spec (dev) | (commit tạo file này) | 19/12/2026 | |
| redesign-dev | (commit "Bố cục cho điện thoại, tablet, máy tính") | 19/12/2026 | 230/230 test xanh; ảnh chụp giao diện chỉ đổi kích thước, vị trí ở chỗ đã sửa, golden số liệu không đổi |
| dev | `b0d52f3` | 20/12/2026 | Khách đã duyệt qua link xem thử |
| prod | | | |

## Kiểm thử

- Test tự động: `test/features/bo-cuc-man-hinh.test.mjs` (6 cỡ màn hình, thêm 390x450 khi bật bàn phím và 844x390 nằm ngang), `test/features/bo-cuc.test.mjs`
- Kiểm tay trên site dev: mở 7 màn trên điện thoại, tablet dọc và ngang, máy tính
