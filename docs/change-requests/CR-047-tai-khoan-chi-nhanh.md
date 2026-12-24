# CR-047: Tài khoản riêng từng chi nhánh, tách quyền cho đủ các việc

- **Ngày nhận**: 24/12/2026
- **Người yêu cầu**: khách (mục 15)
- **Trạng thái**: đã duyệt 24/12/2026, đã lên dev, chờ khách xem
- **Gộp qua dev**: 24/12/2026

## Nguyên văn yêu cầu

> 15 .
> hiện tai ở phần uỷ quyền thiếu mất phần chi nhánh, phải thêm phần uỷ quyền và tạo tài khoản cho chi nhanh 1 , 2 3... đc tạo ra chi nhanh náo thì được tạo tài khoản uỷ quyền cho chi nhanh đó hoạt động
> , tiện thể ra soát lại tất cả các hạng mục có thiếu xót phần uy quyền không báo cáo lại
> , ở giao diện của chi nhánh như đã nói ở các lần trước giao diện mọi thứ như giao diện bán hàng của cửa hàng chính vai trò, mọi thứ cái nào không liên quan bỏ đi rồi

## Hiện trạng trước khi làm

- Tài khoản không gắn nơi làm việc. Nơi đang xem lưu theo máy, ai cũng tự đổi sang nơi khác được; server không kiểm.
- Mọi máy nhân viên nhận đủ dữ liệu mọi nơi, giao diện chỉ ẩn.
- Một người vừa gửi hàng ở nơi này, vừa tự nhận ở nơi kia được.
- Khóa sửa giá bán (`b_price`) chỉ có trên màn hình.
- Chín việc đi ké quyền khác, không có ô riêng (bảng ở ý 6).

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định |
|---|---|---|
| 1 | Nơi làm việc của tài khoản | Mỗi tài khoản nhân viên có một nơi: Cửa hàng chính, một chi nhánh, hoặc **Mọi nơi**. Chủ shop, admin, Quản lý luôn là mọi nơi. Đã có chi nhánh thì tạo tài khoản phải chọn nơi. Chi nhánh mới có ngay trong ô chọn |
| 2 | Vai **Quản lý chi nhánh** (`brman`) | Làm mọi việc trong đúng một chi nhánh, kể cả chốt đơn giao, giao việc cắt, xem giá vốn, lãi, quỹ của chi nhánh. Không có: tài khoản, thông tin cửa hàng, thêm hoặc sửa chi nhánh, sao lưu, khôi phục, xóa dữ liệu, báo cáo tổng, dọn tin nhắn nhóm. Quyền cố định, vẫn cần mật mã chung như Quản lý |
| 3 | Khóa đúng nơi | Đăng nhập là vào thẳng nơi của mình, không đổi được. Server chỉ gửi dữ liệu của nơi đó và từ chối lệnh ghi vào nơi khác |
| 4 | Thấy gì của nơi khác | Chỉ **số lượng tồn** (mã, màu, cây, số mét), không giá vốn. Khách đã nối tên hai nơi (CR-016) vẫn xem được công nợ của nhau; nối, bỏ nối do người có "Mọi nơi" làm. NCC đã nối tên: chỉ thấy tổng tiền từng phiếu, không thấy món hàng và giá nhập |
| 5 | Chuyển hàng | Người gắn một nơi chỉ làm phần của nơi mình: nơi gửi không tự nhận được, nơi nhận không tự chốt được. Người "Mọi nơi" vẫn làm được cả hai phía |
| 6 | Tách quyền | Thêm 9 ô ở bảng dưới. Tài khoản đang có: ô mới lấy theo quyền cũ nên không ai mất việc đang làm, riêng Chốt sổ không còn đi theo "Xem báo cáo" |
| 7 | Khóa giá ở server | Không có `b_price` thì phiếu bán mới chỉ nhận giá niêm yết, giá theo nhóm khách, giá lần trước bán cho khách đó, giá ghi ở phần giữ hàng, hoặc giá của phiếu đang sửa; không nhận chiết khấu. Áp cho cả giá ghi ở phần giữ hàng và khi ghi đè phiếu cũ |
| 8 | Người giao, người cắt | Gắn nơi thì chỉ nhận đơn của nơi đó; người giao lập đơn chỉ thấy khách, hàng của nơi mình |
| 9 | Giao diện chi nhánh | Giữ như cửa hàng chính, gồm cả nhập vải từ NCC (khách đã yêu cầu ở CR-002). Bỏ ở tài khoản chi nhánh: đổi nơi, thêm và sửa chi nhánh, thông tin cửa hàng, sao lưu, Tài khoản |
| 10 | Tin nhắn nhóm, nhật ký | Người gắn nơi thấy tin của nơi mình và tin người "Mọi nơi" gửi; nhật ký chỉ của nơi mình, từ khi có CR này |
| 11 | Tài khoản cũ | Để "Mọi nơi"; chủ shop vào từng người gán lại |
| 12 | Xóa chi nhánh | Còn tài khoản gắn với chi nhánh thì chưa xóa được |

| Ô mới | Key | Trước đây đi theo |
|---|---|---|
| Chuyển hàng, duyệt hàng chuyển | `t_send` | `b_out` hoặc `n_in` |
| Lập đơn bàn giao | `g_deliv` | `b_out` |
| Giữ hàng, đặt cọc | `b_hold` | `b_out` |
| Thanh lý (bán dưới giá vốn) | `b_liq` | `b_out` |
| Đơn đặt hàng NCC | `n_po` | `n_in` |
| Bổ sung, rút quỹ | `q_fund` | `p_pay` |
| Chốt sổ cuối ngày | `c_close` | `p_pay` hoặc `r_view`; nay chỉ theo `p_pay` |
| Lương, ứng lương | `e_sal` | `e_edit` |
| Sửa phiếu | `d_edit` | `d_cancel` |

## Ảnh hưởng

- Spec tổng: `docs/01` mục 2.1, 2.2, 2.3, 4.8, 4.11; `docs/03` mục staff; `docs/05` mục bảo mật
- Công thức, golden master: không đổi số
- Mã: `server/noi-lam.mjs` (mới), `server/quyen.mjs`, `server/tai-khoan.mjs`, `server/server.mjs`, `server/giao.mjs`; `web/js` 00, 27, 28, 29, 50, 86, 88 và các chỗ kiểm quyền
- Dữ liệu lưu: `staff/{uid}.place` (không có = mọi nơi, `''` = cửa hàng chính, còn lại là mã chi nhánh); `logs.br`, `chat.br`

## Soát độc lập trước khi gộp

Tìm ra 2 lỗi nặng, 5 lỗi quan trọng, 6 lỗi nhỏ; đã sửa hết, mỗi lỗi ở server có ca trong `test/server.noi-lam.test.mjs`:

- Người giao gắn chi nhánh không lập được đơn (danh sách vải trống).
- Gọi thẳng API lập đơn chuyển giả để cộng thêm hoặc xóa cây của nơi khác; nơi nhận đồng ý hủy mà không trả hàng.
- Lách khóa giá qua phần giữ hàng hoặc ghi đè phiếu; phần giữ hàng gõ giá kiểu `85k` thì người bán không lấy được hàng.
- Quyền Sửa phiếu xóa kèm được khoản tiền của phiếu khác; người có quyền Hủy phiếu không đưa được phiếu sửa dở về như cũ.
- Người chỉ có quyền Lương hoặc chỉ có quyền Ghi chi phí không lưu được phần của mình.
- Nhỏ: giá nhập của NCC đã nối tên, Quản lý chi nhánh xóa được tin của chủ shop, khoản tiền gắn vào phiếu nơi khác, tạo tài khoản thiếu nơi làm việc, nút Sửa trên phiếu thanh lý.

## Nghiệm thu

- [x] Tạo tài khoản cho chi nhánh, đăng nhập là vào thẳng chi nhánh đó, không đổi được nơi
- [x] Máy của tài khoản chi nhánh không nhận giá vốn cây vải, công nợ, quỹ, phiếu của nơi khác; vẫn thấy số lượng tồn
- [x] Gọi thẳng API ghi vào nơi khác bị từ chối
- [x] Chuyển hàng đi đủ các bước giữa hai tài khoản ở hai nơi, tồn và giá vốn đúng
- [x] Mỗi ô quyền mới tắt thì việc đó bị chặn ở cả màn hình và server
- [x] Tài khoản cũ vẫn làm được việc cũ

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| spec (dev) | commit thêm CR này | 24/12/2026 | |
| dev | ca02ca5 | 24/12/2026 | Gộp sau soát độc lập, toàn bộ test xanh |
| prod | | | |

## Kiểm thử

- Test tự động: `test/server/noi-lam.test.mjs`, `test/server.noi-lam.test.mjs`, `test/features/tai-khoan-chi-nhanh.test.mjs`
- Kiểm tay trên site dev: tạo tài khoản cho một chi nhánh, mở ở máy thứ hai, chuyển một cây từ cửa hàng chính sang rồi duyệt
