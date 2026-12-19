# CR-006: App dùng tốt trên điện thoại, tablet, máy tính

- **Ngày nhận**: 19/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: mới (đang rà lỗi, chờ duyệt danh sách)
- **Gộp qua dev**: chưa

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

## Ảnh hưởng

- Spec tổng: không đổi chức năng
- Công thức, golden master: không đổi số; ảnh chụp giao diện đổi ở chỗ được sửa
- Mã cần sửa (dev): `web/app.css`, phần trình bày trong `web/index.html`, `web/js/*.js`
- Dữ liệu lưu: không đổi

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| spec (dev) | (commit tạo file này) | 19/12/2026 | |
| redesign-dev | | | |
| dev | | | |
| prod | | | |

## Kiểm thử

- Test tự động: `test/features/bo-cuc.test.mjs`
- Kiểm tay trên site dev: mở 7 màn trên điện thoại, tablet dọc và ngang, máy tính
