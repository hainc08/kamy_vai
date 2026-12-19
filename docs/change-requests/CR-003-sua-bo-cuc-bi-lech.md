# CR-003: Sửa bố cục trang bị xô lệch

- **Ngày nhận**: 19/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: đã có trên dev
- **Gộp qua dev**: đã (`7e96f42`)

## Nguyên văn yêu cầu

> phần layout đang bị xô lệch sửa lại giúp tôi nhé

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Bố cục bị lệch | Máy tính: thanh đầu trang và menu co lại, dạt sang phải. Điện thoại: màn Bán vải, Kho vải rộng hơn màn hình, mất phần bên phải. Trả về đúng bố cục gốc, không thiết kế lại | Không |

Nguyên nhân: trùng tên class. `88-ket-noi-du-lieu.js` gắn class `dl` lên `body` để báo tải file được, còn CSS `.dl` (`inline-flex`, dồn phải) là kiểu của dòng công nợ hai loại tiền. Sửa: giới hạn kiểu đó thành `span.dl`.

## Ảnh hưởng

- Spec tổng: không đổi
- Công thức: không. Golden master: số liệu không đổi; ảnh mẫu giao diện chụp lại vì bản cũ lưu đúng trạng thái lệch
- Mã cần sửa: `web/app.css` (dev), `index.html` (demo); cả hai nhánh đều bị
- Dữ liệu lưu: không

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| spec (dev) | | 19/12/2026 | Không đổi spec |
| demo | `ee80fdf` | 19/12/2026 | Đã đẩy, chủ dự án đồng ý |
| dev | `757267f` | 19/12/2026 | Gộp ở `7e96f42`, chủ dự án đồng ý đưa lên cùng lúc với demo |
| prod | | | |

## Kiểm thử

- Test tự động: `test/features/bo-cuc.test.mjs`
- Kiểm tay trên demo: mở trên máy tính và điện thoại, menu phủ hết bề ngang, không kéo ngang được trang
