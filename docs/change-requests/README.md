# Change request (yêu cầu thay đổi)

Mỗi yêu cầu thay đổi của khách hoặc chủ dự án ghi thành **một file** trong thư mục này, rồi đưa lên git. Dùng file này để cập nhật [spec tổng](../01-SPEC-CHUC-NANG.md) (và [công thức](../02-NGHIEP-VU-CONG-THUC.md) nếu đổi số liệu), sau đó nhánh `dev` làm theo.

## Quy trình

1. **Ghi CR**: tạo `CR-NNN-<ten-ngan>.md` theo mẫu dưới đây, số tăng dần. Chép nguyên văn lời yêu cầu, không sửa chữ. Không ghi tên, số điện thoại, địa chỉ thật (repo công khai).
2. **Hiểu và quyết định**: tách từng ý, ghi cách hiểu, chỗ còn mơ hồ và quyết định đã chọn.
3. **Cập nhật spec tổng** trước khi code: ghi mục spec đã sửa vào CR.
4. **Làm theo thứ tự demo trước, dev sau** (chủ dự án chốt 18/12/2026): làm và đẩy lên `demo` trước để chủ dự án, khách xem; chủ dự án báo **ok** thì mới làm trên `dev` theo TDD (skill `kamy-dev`). Chưa có ok thì không đưa code của CR vào `dev`.
5. **Cập nhật trạng thái** trong CR và bảng dưới đây sau mỗi bước, kèm commit.

Trạng thái: **mới** → **đã cập nhật spec** → **đã có trên demo** → **đã có trên dev** → **đã lên prod**. Hoặc **giữ** / **để sau** (ghi lý do).

## Danh sách

| Mã | Ngày | Nội dung | Trạng thái |
|---|---|---|---|
| [CR-001](CR-001-phieu-ban-ngon-ngu-co-chu.md) | 18/12/2026 | Tạo mã tiếp khi nhập vải; nhớ giá theo khách; ngôn ngữ (Anh, Trung) và cỡ chữ phiếu bán | Ý 1, 2: đã có trên dev. Ý 3: đã có trên demo, chờ làm trên dev |
| [CR-002](CR-002-chuyen-hang-chi-nhanh-duyet-don.md) | 18/12/2026 | Mục chi nhánh ở trang chủ; chuyển, trả hàng giữa các nơi có duyệt hai bước; chi phí và công nợ đơn vị vận chuyển | Đã có trên demo (`215d338`), chờ làm trên dev |

## Mẫu

```markdown
# CR-NNN: <tên ngắn>

- **Ngày nhận**: dd/mm/yyyy
- **Người yêu cầu**: khách / chủ dự án (không ghi tên thật)
- **Trạng thái**: mới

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
| demo | | | |
| dev | | | |
| prod | | | |

## Kiểm thử

- Test tự động: `test/…`
- Kiểm tay trên demo: …
```
