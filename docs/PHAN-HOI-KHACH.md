# Sổ góp ý của khách

Khách xem bản demo (`https://fabric.manabihub.me`) rồi góp ý. Mỗi góp ý ghi một dòng với mã tăng dần (PH-001, PH-002…).
Quyết định là một trong ba: **sửa**, **giữ** (giữ như cũ, ghi lý do), **để sau**.
Góp ý được duyệt sửa thì cập nhật [spec chức năng](01-SPEC-CHUC-NANG.md) hoặc [công thức](02-NGHIEP-VU-CONG-THUC.md) trước, ghi mục đã sửa vào cột cuối, rồi mới làm theo TDD.

## Góp ý trên demo

| Mã | Ngày | Màn hình | Khách nói | Quyết định | Spec đã sửa |
|---|---|---|---|---|---|
| | | | (chưa có góp ý) | | |

## Lỗi phát hiện khi viết test

Test mô tả hành vi **hiện có** của app. Test nào lộ ra hành vi sai so với spec thì ghi ở đây với mã LT-…, để test ở dạng `test.todo` kèm mã, và chờ chủ dự án quyết định. Không sửa `index.html` trong kế hoạch 1.

| Mã | Ngày | Ở đâu | Hiện tượng | Test | Quyết định |
|---|---|---|---|---|---|
| LT-001 | 18/12/2026 | Trả hàng cho nhà cung cấp | Trả lại 1 cây 55 m: tiền trừ nợ NCC tính theo giá vốn 1 m đã làm tròn (55 × 46.143 = 2.537.865 đ), còn phiếu nhập phân bổ cho đúng cây đó 2.537.857 đ. Lệch 8 đ do làm tròn. Ghi nhận khi dựng dữ liệu mẫu, xem [kịch bản](../test/fixtures/shop-basic/KICH-BAN.md) bước 10. | Không có `test.todo`: golden master khóa số hiện tại | Chờ chủ dự án: chấp nhận lệch làm tròn hay sửa công thức |
| LT-002 | 18/12/2026 | Bán vải, nhân viên không có quyền "Sửa giá bán" | Ô giá bị khóa và chỉ tự điền giá **lần trước bán cho đúng khách đó**; giá niêm yết của mẫu chỉ hiện làm gợi ý. Khách mới hoặc mẫu chưa bán cho khách đó thì nhân viên vai "Bán hàng" không lưu được phiếu ("Chưa điền giá bán"). Ghi nhận khi viết `test/features/nhan-vien.test.mjs`. | Test bán dùng khách đã có lần mua trước | Chờ chủ dự án: tự điền giá niêm yết khi không có giá lần trước? |

Kế hoạch 1 (18/12/2026): mọi test của 2 tính năng mới (tạo mã liên tục, nhớ giá theo khách) đều đạt, không có lỗi.
