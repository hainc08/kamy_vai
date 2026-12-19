# CR-005: Màn Tài khoản trình bày giống app kamy-home

- **Ngày nhận**: 19/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: đã lên dev, gồm ba điểm chức năng ý 7–9
- **Gộp qua dev**: đã (19/12/2026)

## Nguyên văn yêu cầu

> bạn tham khảo phần phân quyền bên app kamy-home được ko nhỉ
> tôi muốn làm tương tự
> hiện tại về mặt giao diện đang hơi khác

Trả lời câu hỏi ở ý 6 (19/12/2026):

> okie làm giống kamy-home luôn cả ba điểm nhé

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Danh sách | Nhóm theo vai trò (Admin, Chủ shop, Thủ kho, Bán hàng), mỗi nhóm ghi số người. Dòng đầu là tổng số tài khoản và câu hướng dẫn. Người bị khóa vẫn nằm trong nhóm, có nhãn "🔒 Đã khóa". Ô tìm chỉ hiện khi có hơn 8 tài khoản | Không |
| 2 | Chi tiết | Máy tính: hai cột, bên trái **Vai trò và quyền**, bên phải **Thông tin**, **Mật khẩu**, **Khóa tài khoản**. Điện thoại: một cột, Thông tin trước | Không |
| 3 | Quyền | Vai trò là ô chọn, có câu tả. Quyền xếp lưới hai cột, mỗi nhóm ghi số đang tích trên tổng số (VD 1/2) | Không |
| 4 | Lưu | Mỗi khối một nút: Lưu thông tin, Lưu quyền, Đặt lại mật khẩu. Lưu khối này không mất phần đang sửa ở khối khác. Lỗi hiện ngay trong khối | Không |
| 5 | Tạo tài khoản | Hộp nổi: tên tài khoản, tên hiển thị, vai trò, email, mật khẩu. Quyền lấy theo mẫu của vai trò, chỉnh thêm ở màn chi tiết sau khi tạo | Không |
| 6 | Chỗ kamy-home làm khác về chức năng | Lúc đầu giữ như CR-004; chủ dự án đã chọn làm giống kamy-home: ý 7, 8, 9 | Không |
| 7 | Xóa tài khoản | Có nút **Xóa tài khoản** cạnh nút Khóa. Admin xóa được chủ shop, nhân viên; chủ shop xóa được nhân viên; không ai xóa được admin. Hỏi mật mã chung, server cũng đòi (trừ admin). Người bị xóa mất mọi phiên; phiếu và nhật ký cũ giữ nguyên tên người làm; tên tài khoản dùng lại được cho người mới, không kế thừa quyền cũ. Không khôi phục được, muốn tạm ngưng thì khóa | Không |
| 8 | Sửa tên đăng nhập | Sửa ở khối Thông tin, cùng luật như lúc tạo (3–30 ký tự, không trùng). Mật khẩu, quyền, máy đang đăng nhập giữ nguyên. Admin tự đổi tên của mình được | Không |
| 9 | Email | Chỉ bắt buộc với Chủ shop (và admin). Nhân viên để trống được; đổi nhân viên thành Chủ shop thì phải có email trước. Ai không có email thì sau này không nhận được báo cáo tự động | Không |

## Ảnh hưởng

- Spec tổng: mục 4.8 (`docs/01-SPEC-CHUC-NANG.md`)
- Công thức, golden master: không đổi số; ảnh chụp giao diện đổi ở màn Tài khoản
- Mã cần sửa (dev): `web/js/86-nhan-vien-phan-quyen.js`, `web/app.css`
- Dữ liệu lưu: không đổi cấu trúc. API: `/api/accounts` (ý 7–9)

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| spec (dev) | (commit tạo file này) | 19/12/2026 | |
| dev | nhánh `feat/cr-005-man-tai-khoan` | 19/12/2026 | Test 202/202; ảnh chụp giao diện chỉ đổi ở màn Tài khoản |
| dev (ý 7–9) | nhánh `feat/cr-005-xoa-sua-tai-khoan` | 19/12/2026 | Test 209/209; kho MySQL 8.4 và MariaDB đều qua |
| prod | | | |

## Kiểm thử

- Test tự động: `test/features/tai-khoan.test.mjs`
- Kiểm tay trên site dev: danh sách, chi tiết, tạo tài khoản ở điện thoại và máy tính
