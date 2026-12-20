# Change request (yêu cầu thay đổi)

Mỗi yêu cầu thay đổi của khách hoặc chủ dự án ghi thành **một file** trong thư mục này, rồi đưa lên git. Dùng file này để cập nhật [spec tổng](../01-SPEC-CHUC-NANG.md) (và [công thức](../02-NGHIEP-VU-CONG-THUC.md) nếu đổi số liệu), sau đó nhánh `dev` làm theo.

## Quy trình

1. **Ghi CR**: tạo `CR-NNN-<ten-ngan>.md` theo mẫu dưới đây, số tăng dần. Chép nguyên văn lời yêu cầu, không sửa chữ. Không ghi tên, số điện thoại, địa chỉ thật (repo công khai).
2. **Hiểu và quyết định**: tách từng ý, ghi cách hiểu, chỗ còn mơ hồ và quyết định đã chọn.
3. **Cập nhật spec tổng** trước khi code: ghi mục spec đã sửa vào CR.
4. **Làm thẳng trên `dev`** theo TDD (skill `kamy-dev`). Từ 19/12/2026 không qua `demo` nữa: chủ dự án đã chốt với khách. CR-001 đến CR-003 làm theo thứ tự cũ (demo trước, dev sau).
5. **Cập nhật trạng thái** trong CR và bảng dưới đây sau mỗi bước, kèm commit.

Mỗi CR có dòng **Gộp qua dev**: **chưa** / **một phần** (ghi ý nào đã, ý nào chưa) / **đã** (kèm commit trên `dev`). Gộp xong thì sửa dòng này, cột cùng tên trong bảng dưới và bảng **Chưa gộp qua dev**.

Trạng thái: **mới** → **đã cập nhật spec** → **đã có trên dev** → **đã lên prod**. Hoặc **giữ** / **để sau** (ghi lý do).

## Chưa gộp qua dev

- CR-004: đợt 1 (tài khoản, quyền) đã lên dev; đợt 2 (việc cắt, đơn giao) chưa làm.
- CR-005: đã lên dev, gồm xóa tài khoản, sửa tên đăng nhập, email chỉ bắt buộc với chủ shop.
- CR-006: sửa bố cục cho mọi cỡ màn hình, đang làm trên nhánh `redesign-dev`.

## Danh sách

| Mã | Ngày | Nội dung | Trạng thái | Gộp qua dev |
|---|---|---|---|---|
| [CR-001](CR-001-phieu-ban-ngon-ngu-co-chu.md) | 18/12/2026 | Tạo mã tiếp khi nhập vải; nhớ giá theo khách; ngôn ngữ (Anh, Trung) và cỡ chữ phiếu bán | Đã có trên dev | đã (`c5d5528`) |
| [CR-002](CR-002-chuyen-hang-chi-nhanh-duyet-don.md) | 18/12/2026 | Mục chi nhánh ở trang chủ; chuyển, trả hàng giữa các nơi có duyệt hai bước; chi phí và công nợ đơn vị vận chuyển | Đã có trên dev | đã (`c5d5528`) |
| [CR-003](CR-003-sua-bo-cuc-bi-lech.md) | 19/12/2026 | Sửa bố cục trang bị xô lệch trên máy tính và điện thoại | Đã có trên dev | đã (`7e96f42`) |
| [CR-004](CR-004-tai-khoan-phan-quyen-viec-cat-giao.md) | 19/12/2026 | Tài khoản đăng nhập bằng tên, phân quyền Admin, Chủ shop, 4 vai member; việc cắt, đơn giao | Đợt 1 đã lên dev; đợt 2 chưa làm | đợt 1 |
| [CR-005](CR-005-man-tai-khoan-giong-kamy-home.md) | 19/12/2026 | Màn Tài khoản trình bày giống app kamy-home: nhóm theo vai trò, chi tiết hai cột, lưu từng khối | Đã có trên dev | đã |
| [CR-006](CR-006-bo-cuc-moi-co-man-hinh.md) | 19/12/2026 | Sửa bố cục để app dùng tốt trên điện thoại, tablet, máy tính; giữ nguyên cách bày hiện tại | Đã sửa trên `redesign-dev`, chờ khách xem | chưa |

## Mẫu

```markdown
# CR-NNN: <tên ngắn>

- **Ngày nhận**: dd/mm/yyyy
- **Người yêu cầu**: khách / chủ dự án (không ghi tên thật)
- **Trạng thái**: mới
- **Gộp qua dev**: chưa

## Nguyên văn yêu cầu

> (chép nguyên văn)

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | | | |

## Ảnh hưởng

- Spec tổng: mục … (`docs/01-SPEC-CHUC-NANG.md`)
- Công thức, golden master: có / không
- Mã cần sửa (dev): `web/js/…`
- Dữ liệu lưu: …

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| spec (dev) | | | |
| dev | | | |
| prod | | | |

## Kiểm thử

- Test tự động: `test/…`
- Kiểm tay trên site dev: …
```
