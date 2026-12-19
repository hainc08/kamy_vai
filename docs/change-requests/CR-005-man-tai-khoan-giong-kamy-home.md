# CR-005: Màn Tài khoản trình bày giống app kamy-home

- **Ngày nhận**: 19/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: đã lên dev
- **Gộp qua dev**: đã (19/12/2026)

## Nguyên văn yêu cầu

> bạn tham khảo phần phân quyền bên app kamy-home được ko nhỉ
> tôi muốn làm tương tự
> hiện tại về mặt giao diện đang hơi khác

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Danh sách | Nhóm theo vai trò (Admin, Chủ shop, Thủ kho, Bán hàng), mỗi nhóm ghi số người. Dòng đầu là tổng số tài khoản và câu hướng dẫn. Người bị khóa vẫn nằm trong nhóm, có nhãn "🔒 Đã khóa". Ô tìm chỉ hiện khi có hơn 8 tài khoản | Không |
| 2 | Chi tiết | Máy tính: hai cột, bên trái **Vai trò và quyền**, bên phải **Thông tin**, **Mật khẩu**, **Khóa tài khoản**. Điện thoại: một cột, Thông tin trước | Không |
| 3 | Quyền | Vai trò là ô chọn, có câu tả. Quyền xếp lưới hai cột, mỗi nhóm ghi số đang tích trên tổng số (VD 1/2) | Không |
| 4 | Lưu | Mỗi khối một nút: Lưu thông tin, Lưu quyền, Đặt lại mật khẩu. Lưu khối này không mất phần đang sửa ở khối khác. Lỗi hiện ngay trong khối | Không |
| 5 | Tạo tài khoản | Hộp nổi: tên tài khoản, tên hiển thị, vai trò, email, mật khẩu. Quyền lấy theo mẫu của vai trò, chỉnh thêm ở màn chi tiết sau khi tạo | Không |
| 6 | Chỗ kamy-home làm khác về chức năng | Giữ như đã chốt ở [CR-004](CR-004-tai-khoan-phan-quyen-viec-cat-giao.md): chỉ khóa, không xóa tài khoản; email bắt buộc; không đổi tên đăng nhập sau khi tạo. Yêu cầu này chỉ nói giao diện | Chủ dự án muốn thêm nút Xóa, sửa tên đăng nhập như kamy-home không? |

## Ảnh hưởng

- Spec tổng: mục 4.8 (`docs/01-SPEC-CHUC-NANG.md`)
- Công thức, golden master: không đổi số; ảnh chụp giao diện đổi ở màn Tài khoản
- Mã cần sửa (dev): `web/js/86-nhan-vien-phan-quyen.js`, `web/app.css`
- Dữ liệu lưu, API: không đổi

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| spec (dev) | (commit tạo file này) | 19/12/2026 | |
| dev | nhánh `feat/cr-005-man-tai-khoan` | 19/12/2026 | Test 202/202; ảnh chụp giao diện chỉ đổi ở màn Tài khoản |
| prod | | | |

## Kiểm thử

- Test tự động: `test/features/tai-khoan.test.mjs`
- Kiểm tay trên site dev: danh sách, chi tiết, tạo tài khoản ở điện thoại và máy tính
