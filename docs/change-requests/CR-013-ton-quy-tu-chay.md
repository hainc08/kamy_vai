# CR-013: Tiền bán hàng phải hiện ngay ở tồn quỹ

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã có trên dev
- **Gộp qua dev**: đã

## Nguyên văn yêu cầu

> Ở phần báo cáo đã phản ánh báo cáo đúng chưa sao phiếu bán đi thu tiền khách về rồi không thể hiện lên tồn quỹ

Phần còn lại của tin nhắn, về báo cáo chi nhánh và tổng hợp, nằm ở [CR-014](CR-014-bao-cao-tong-hop-chi-nhanh.md).

## Hiện trạng, đã chạy thử ngày 20/12/2026

Dữ liệu giả, bán qua giao diện:

| Trường hợp | Dòng tiền trong kỳ | Tồn quỹ |
|---|---|---|
| Bán 600.000 tiền mặt, **chưa nhập số dư quỹ** | Có 600.000 | "Chưa nhập", **không hiện tiền vừa thu** |
| Sau đó đặt quỹ tiền mặt 1.000.000 | Có 600.000 | 1.000.000. Phiếu bán trước không cộng thêm, vì số vừa nhập được coi là tiền đang có thật |
| Bán tiếp 600.000 tiền mặt | Có 1.200.000 | 1.600.000, đúng |
| Khách X trả chuyển khoản 200.000 | Có 1.400.000 | Tài khoản 200.000, đúng |
| Chi nhánh bán 600.000, xem ở cửa hàng chính | Không có | Không có, vì tiền thuộc quỹ chi nhánh |
| Xem ở chi nhánh, quỹ chi nhánh chưa nhập | Có 600.000 | "Chưa nhập" |
| Chi nhánh đã nhập quỹ 600.000, bán tiếp 600.000 rồi thu 250.000 của khách quen | Có đủ | 1.450.000, đúng |

Kết luận: công thức cộng tiền đúng khi quỹ đã có số dư ban đầu. Vấn đề là quỹ **không chạy** cho tới khi có người nhập số dư đầu, mà mỗi chi nhánh lại phải nhập riêng. Vốn thực tế vì thế cũng thiếu phần tiền đã thu. Khách xác nhận gặp ở **chi nhánh, bán thu tiền mặt**, khớp dòng "Xem ở chi nhánh, quỹ chi nhánh chưa nhập".

Đọc mã còn thấy: tiền mặt và tài khoản dùng chung một mốc bắt đầu. Nếu chỉ nhập số dư tiền mặt thì các khoản chuyển khoản trước lúc đó cũng bị bỏ qua.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Quỹ tự chạy | Chưa nhập số dư đầu thì quỹ tính từ 0: cộng mọi khoản thu, trừ mọi khoản chi từ phiếu đầu tiên. Áp dụng cho cửa hàng chính và từng chi nhánh | Không |
| 2 | Nhắc nhập số dư đầu | Thẻ Tồn quỹ ghi rõ "Chưa nhập số dư đầu, số này chỉ gồm tiền thu, chi trong app", kèm nút nhập. Quỹ có thể âm nếu đã chi nhiều hơn thu | Không |
| 3 | Khi nhập số tiền đang có | Giữ như hiện nay: số nhập là tiền thật tại lúc đó, app cộng trừ tiếp từ đó, không cộng lại phiếu cũ | Không |
| 4 | Tách mốc tiền mặt và tài khoản | Mỗi bên có mốc riêng. Nhập số dư tiền mặt không làm mất các khoản chuyển khoản trước đó | Không |
| 5 | Thấy rõ tiền từ đâu | Lịch sử quỹ hiện cả các khoản thu, chi từ phiếu, không chỉ lần nhập và rút tay, để đối chiếu được | Không |
| 6 | Tiền chi nhánh thu | Nằm ở quỹ chi nhánh. Cửa hàng chính xem qua báo cáo tổng hợp ở CR-014. Không làm thao tác nộp tiền về cửa hàng chính | Không |

## Trả lời của khách (20/12/2026)

> Phiếu bán thu tiền mà không thấy ở tồn quỹ: ở chi nhánh bán 1 đơn thu tiền mặt không hiện lên, kt nêu thiếu cập nhập đầy đủ
>
> Nút "Nộp tiền về cửa hàng chính": không cần , bên của hàng chính đã xem được ở báo cáo và kiểm soát rồi

Đã kiểm lại ở chi nhánh: chưa nhập số dư quỹ thì bán 600.000 tiền mặt không hiện; nhập số dư rồi thì phiếu bán khách lẻ và phiếu khách quen trả một phần đều cộng đúng. Không thấy nguyên nhân khác. Sau khi sửa, tiền các phiếu cũ của chi nhánh chưa nhập số dư sẽ tự hiện đủ, không phải nhập lại phiếu.

## Quyết định khi làm

- Nhập số tiền thật lần đầu khi app đã có tiền thu, chi: Vốn ban đầu chỉ cộng **phần chênh** giữa số thật và số app đang tính. Trước đây cộng cả số thật, nên tiền lãi đã thu bị tính thành vốn ban đầu. Ví dụ bán thu 600.000, đếm két đúng 600.000 thì vốn ban đầu không đổi.
- Tiền dư kỳ trước: ngày chốt gợi ý là ngày có khoản thu, chi đầu tiên, không phải hôm nay, để không mất tiền đã thu.
- Bản ghi quỹ cũ giữ nguyên kết quả, kể cả lần đặt lại tài khoản chỉ lưu phần chênh. Số chỉ đổi ở quỹ chưa có số dư đầu.

## Tạm thời, khi chưa sửa

Ở **từng nơi**, vào Báo cáo, bấm ô Tiền mặt và ô Tài khoản, chọn "Đặt lại theo số thực tế", nhập số tiền đang có. Sau đó tiền bán tự cộng vào.

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 4.7; `docs/02-NGHIEP-VU-CONG-THUC.md` mục 6, 8
- Công thức: **đổi** `fundBal`, kéo theo `realCap`. Viết unit test trước
- Golden master: số sẽ đổi ở bộ dữ liệu chưa nhập quỹ, và nơi có khoản chuyển khoản trước mốc. Cập nhật có chủ ý, ghi từng số đổi
- Cửa hàng đang dùng: số tồn quỹ có thể đổi ngay sau khi lên bản mới. Cần so số trước và sau trên bản sao dữ liệu thật trước khi đưa lên bản thật
- Mã cần sửa (dev): `web/js/10-cong-thuc.js`, `44-so-du-ky-truoc.js`, `46-sua-so-luong-ton.js`, `58-chot-so-cuoi-ngay.js`, `84-xuat-file-pdf-excel.js`, `66-huong-dan-su-dung.js`
- Dữ liệu lưu, quyền: không đổi

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Khách đã trả lời |
| spec (dev) | cùng commit với code | 20/12/2026 | 01 mục 4.7; 02 mục 6, 8; 03 mục 8 |
| dev | nhánh `feat/cr-013-ton-quy` | 20/12/2026 | Test: `test/core/ton-quy.test.mjs`, `test/features/ton-quy.test.mjs`. Golden: chi nhánh mẫu chưa nhập quỹ có tiền mặt 0 → 1.600.000, vốn thực tế 1.845.720 → 3.445.720 |
| prod | | | |

## Kiểm thử

Test tự động cần có:

1. Chưa nhập quỹ, bán 600.000 tiền mặt: tiền mặt 600.000, có dòng nhắc nhập số dư đầu.
2. Bán 600.000, rồi đặt tiền mặt 1.000.000: quỹ 1.000.000. Bán tiếp 600.000: 1.600.000.
3. Thu chuyển khoản 200.000, rồi chỉ nhập số dư tiền mặt: tài khoản vẫn có 200.000.
4. Trả NCC, chi phí, hoàn tiền khách, hủy phiếu: quỹ giảm hoặc trở về đúng số.
5. Bán ghi nợ, chưa thu tiền: quỹ không đổi.
6. Chi nhánh chưa nhập quỹ, bán 600.000 tiền mặt: quỹ chi nhánh hiện 600.000 ngay, vốn thực tế chi nhánh cộng 600.000, quỹ cửa hàng chính không đổi. Đây là trường hợp của khách.
7. Chi nhánh thu một phần: bán 600.000, thu 250.000 thì quỹ cộng 250.000, khách nợ 350.000.

Kiểm tay trên site dev: làm ca 1 và 2 ở cả cửa hàng chính và chi nhánh.
