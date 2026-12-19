# CR-001: Tạo mã tiếp, nhớ giá theo khách, ngôn ngữ và cỡ chữ phiếu bán

- **Ngày nhận**: 18/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã có trên dev (cả 3 ý)
- **Gộp qua dev**: đã (`c5d5528`; chủ dự án ok bản demo 19/12/2026)

## Nguyên văn yêu cầu

> Khi tạo 1 mã mới sau khi xác nhận xong mã mới đó, hệ thống sẽ hỏi để xác nhận bạn có muốn tạo mã mới tiếp không, nếu xác nhận không thì sẽ quay về lại trang chủ, nếu xác nhận có thì sẽ ra  giao  diện chuẩn bị mã mới tiếp lưu lại hết thông tin đã làm của mã trước đó nhưng ảnh và tên mã hàng cũ vừa tạo sẽ mất đi
>
> Những mã bán hàng đã bán cho khách nào rồi Thì tự nhớ giá của mã đó ở thời điểm thay đổi hoặc phát sinh gần nhất theo đến về sau Áp dụng cả ở xưởng xuất đi và chi nhánh bán đi
>
> Phần bán vải trong cài đặt thêm tiêng anh và tiếng trung, chỉnh cỡ chữ to bé tuỳ thích

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Hỏi tạo mã mới tiếp | Lưu phiếu nhập từ NCC có mã mới thì hỏi "Bạn có muốn tạo mã mới tiếp không?". Không: về trang chủ (Kho vải). Có: phiếu nhập mới giữ mọi thông tin phiếu trước, để trống mã, tên mã và ảnh. Không áp cho khách trả lại. Spec mục 4.2 | Không |
| 2 | Nhớ giá theo khách | Giá tự điền = giá lần bán hoặc lần sửa phiếu gần nhất của đúng mã (màu) cho đúng khách. Áp ở cửa hàng chính (xưởng) và từng chi nhánh; mỗi nơi nhớ theo khách của nơi đó, vì khách lưu riêng từng nơi. Spec mục 4.3 | Đã chốt 18/12/2026: mỗi đơn vị (xưởng, từng chi nhánh) có giá bán riêng cho khách của mình, không dùng chung giữa các nơi; chỉ nhớ giá lần bán gần nhất |
| 3 | Ngôn ngữ, cỡ chữ phần bán vải | ⚙ Cài đặt › Phiếu bán vải. **Ngôn ngữ phiếu bán**: Tiếng Việt, English, 中文: đổi chữ in sẵn trên phiếu bán gửi khách (xem phiếu, PDF, Excel, Copy Zalo); không dịch dữ liệu người dùng gõ, không đổi phiếu loại khác và màn hình thao tác. **Cỡ chữ** 70–160%: màn Bán vải, khung xem phiếu bán, PDF phiếu bán. Lưu chung mọi máy. Spec mục 4.9 | Hiểu "phần bán vải" là phiếu bán gửi khách. Nếu khách muốn cả màn Bán vải bằng tiếng Anh, Trung thì là CR mới. Đã chốt 18/12/2026: cỡ chữ áp chung cho mọi máy |

## Trả lời của chủ dự án (18/12/2026)

> Tất cả các khách sẽ theo giá bán khác nhau của từng đơn vị, giá chỉ lưu lại của lần bán hàng gần nhất, cỡ chữ cho mọi máy

Khớp với cách app đang làm (không ghép khách giữa xưởng và chi nhánh; `settings/shop.saleFs` dùng chung). Không cần sửa code. Sửa phiếu bán lưu lại thành phiếu mới với thời điểm sửa, nên được tính là lần bán gần nhất.

## Ảnh hưởng

- Spec tổng: mục 4.2, 4.3 (ý 1, 2, đã có từ trước), mục 4.9 (ý 3) trong `docs/01-SPEC-CHUC-NANG.md`
- Công thức, golden master: không
- Mã cần sửa trên dev (ý 3): `web/js/34-xem-phieu-hoa-don.js` (lineDet, saleTitle, slipText, slipView), `web/js/84-xuat-file-pdf-excel.js` (slipSpec, specHTML, toPDF), `web/js/50-cai-dat-cua-hang.js` (form cài đặt), `web/js/88-ket-noi-du-lieu.js` (áp cỡ chữ khi nhận `settings/shop`). Bản làm trên demo: commit `fdcc36d`
- Dữ liệu lưu: `settings/shop.saleLang` (`vi` | `en` | `zh`), `settings/shop.saleFs` (0,7–1,6)

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| spec (dev) | commit thêm CR này | 18/12/2026 | Mục 4.9 thêm "Phiếu bán vải" |
| demo | `e0fb616` (ý 1, 2), `fdcc36d` (ý 3) | 18/12/2026 | Đã deploy fabric.manabihub.me |
| dev | có sẵn (ý 1, 2), `c5d5528` (ý 3) | 19/12/2026 | Test: `test/features/phieu-ban-ngon-ngu.test.mjs` |
| prod | | | |

## Kiểm thử

- Ý 1, 2: `test/features/tao-ma-tiep.test.mjs`, `test/features/nho-gia.test.mjs` (dev), đạt.
- Ý 3 trên demo: kiểm tay bằng Playwright, khung 420px: đổi qua lại Việt, Anh, Trung đúng chữ; phiếu nhập giữ tiếng Việt; PDF 130% xuất được; màn Bán vải 130% không tràn ngang; cài đặt còn sau khi tải lại; không lỗi trên trang.
- Ý 3 trên dev: cần `test/features/phieu-ngon-ngu.test.mjs` khi làm.
