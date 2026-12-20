# CR-017: Không đổi, không xóa mã vải; dừng kinh doanh mã

- **Ngày nhận**: 20/12/2026
- **Người yêu cầu**: khách (qua chủ dự án)
- **Trạng thái**: đã có trên dev 20/12/2026
- **Gộp qua dev**: đã (`3f02374`)

## Nguyên văn yêu cầu

> 5. Không cho phép đổi mã chỉ cho phép xác nhận dừng kinh doanh mã đó và khi số lượng về 0, xoá đi cũng không được phép, các mã dừng kinh doanh , liệt kê trong danh sách cài đặt thêm 1 mục lục này để lưu trữ dữ liệu khi cần tìm

## Hiện trạng

- Sửa thông tin mẫu vải: đổi được cả mã, chỉ chặn khi trùng mã khác (CR-009).
- Xóa mẫu vải: được khi hết hàng ở mọi nơi, cần mật mã. Phiếu cũ còn nhưng không hiện được mã, tên của mẫu đã xóa.
- Chưa có trạng thái "dừng kinh doanh". Mã đã hết hàng vẫn nằm trong danh sách Kho và ô chọn mã.

## Các ý và quyết định

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Không đổi mã | Khi sửa mẫu vải, ô **Mã vải** bị khóa. Tên, chất liệu, khổ, giá, màu, ảnh, ghi chú vẫn sửa được. Mã chưa có phiếu, cây vải, phần giữ hàng nào (kể cả phiếu đã hủy) thì còn sửa được | Không (câu A: đồng ý) |
| 2 | Không xóa mã | Bỏ nút **Xóa mẫu vải**, thay bằng **Dừng kinh doanh mã này**. Server cũng từ chối đổi mã và xóa mẫu vải. Riêng admin xóa toàn bộ dữ liệu vẫn như cũ | Không |
| 3 | Dừng khi số lượng về 0 | Chỉ dừng được khi mã hết hàng ở cửa hàng chính và **mọi chi nhánh**, không còn hàng đang chuyển, không còn phần khách đang giữ hoặc đặt cọc. Chưa đủ thì ghi rõ còn bao nhiêu, ở đâu | Không |
| 4 | Xác nhận dừng | Cần quyền Kho vải và mật mã chung, như xóa mẫu vải hiện nay. Nhật ký ghi người và giờ | Không |
| 5 | Mã đã dừng | Không còn ở danh sách Kho, ô chọn mã khi bán, nhập, chuyển, giữ hàng, và gợi ý của AI. Riêng phiếu Khách trả vẫn chọn được (dòng 9). Phiếu cũ, báo cáo, công nợ vẫn hiện đủ mã, tên và không đổi số nào | Không |
| 6 | Danh sách trong Cài đặt | ⚙ Cài đặt thêm mục **Mã dừng kinh doanh**: mã, tên, ảnh, ngày dừng, người dừng; có ô tìm. Bấm vào xem thông tin mẫu, các đợt nhập và phiếu cũ. Dùng chung cho mọi nơi | Không |
| 7 | Kinh doanh lại | Trong mục đó có nút **Kinh doanh lại** (cùng quyền và mật mã) | Không (câu B: đồng ý) |
| 8 | Nhập lại đúng mã đã dừng | Không tạo mã trùng (CR-009). App báo "Mã K01 đã dừng kinh doanh" và không cho nhập cho tới khi mở lại | Không |
| 9 | Hàng quay về mã đã dừng | Xảy ra khi khách trả vải, khi hủy phiếu bán cũ, hoặc khi khôi phục phiếu nhập cũ. Vẫn nhận hàng, mã tự kinh doanh lại, app báo rõ chứ không hỏi lại, không cần mật mã hay quyền Kho vải; nhật ký ghi lại. Sửa phiếu bán cũ cũng vậy: phiếu cũ trả hàng về kho nên mã mở lại, lưu xong hết hàng thì muốn dừng phải bấm lại | Không (câu C) |

## Trả lời của khách (20/12/2026)

> A Chưa có phiếu gì , sl nào phát sinh thì được phép đã nói ở phần trên rồi,
> B dừng được thì mở được
> C đã cho phép mở lại rồi thì không cần hỏi lại nữa

## Câu hỏi đã gửi khách

- **A. Gõ sai mã lúc mới tạo, chưa có phiếu hay cây vải nào thì có được sửa không?** Đề xuất: được sửa cho tới khi mã có phiếu hoặc cây vải đầu tiên, sau đó khóa hẳn. Nếu khóa ngay từ đầu thì mã gõ sai sẽ nằm mãi trong mục Mã dừng kinh doanh.
- **B. Mã đã dừng có được kinh doanh lại không?** Đề xuất: được, cần mật mã.
- **C. Khách trả lại vải của mã đã dừng thì xử lý thế nào?** Đề xuất: vẫn nhận hàng trả, mã tự trở lại đang kinh doanh và app báo rõ, để số vải đó bán tiếp được. Hủy phiếu cũ cũng làm như vậy.

## Ảnh hưởng

- Spec tổng: `docs/01-SPEC-CHUC-NANG.md` mục 2.4, 4.1, 4.2, 4.3, 4.9; `docs/03-MO-HINH-DU-LIEU.md` mục 1
- Công thức, golden master: không đổi số. Danh sách Kho có thể ngắn đi khi có mã dừng
- Dữ liệu lưu: `fabrics` thêm trường lúc dừng và người dừng; mẫu cũ không có trường này là đang kinh doanh. Nằm sẵn trong sao lưu, khôi phục
- Mã cần sửa (dev): `web/js/20-kho.js`, `24-nhap-vai.js`, `26-ban-vai.js`, `30-o-lenh-nhanh-ai.js`, `32-lenh-ghim.js`, `44-so-du-ky-truoc.js`, `50-cai-dat-cua-hang.js`, `78-chon-nhanh-1-cham.js`, `82-so-du-dau-ky.js`, `84-xuat-file-pdf-excel.js`, `66-huong-dan-su-dung.js`
- Server: `server/quyen.mjs` (khóa mã, chặn xóa, mật mã khi dừng và mở lại), `server/server.mjs` (kiểm mã còn hàng hay không lúc dừng)
- Liên quan [CR-015](CR-015-khoi-phuc-phieu-da-huy.md): không còn trường hợp "mẫu vải đã bị xóa" với dữ liệu mới
- Mẫu đã xóa trước đây không lấy lại được

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| CR (dev) | commit thêm CR này | 20/12/2026 | Chờ trả lời |
| spec (dev) | commit ghi trả lời | 20/12/2026 | `docs/01` mục 2.4, 4.1, 4.2, 4.9; `docs/03` mục 1 |
| dev | `3f02374` | 20/12/2026 | Test trong `test/features/dung-ma.test.mjs`; file mới `web/js/51-ma-dung-kinh-doanh.js` |
| prod | | | |

## Kiểm thử

Test tự động cần có:

1. Sửa mẫu vải: ô mã khóa, các thông tin khác lưu được; gọi thẳng API để đổi mã thì server từ chối.
2. Không còn nút xóa; gọi thẳng API để xóa thì server từ chối, kể cả chủ shop.
3. Còn hàng ở chi nhánh, đang chuyển, hoặc khách đang giữ: không dừng được, báo đúng nơi và số lượng.
4. Hết hàng: dừng được; mã biến khỏi Kho và các ô chọn, có trong Cài đặt; báo cáo, công nợ, phiếu cũ không đổi.
5. Nhập đúng mã đã dừng: bị chặn và báo rõ.
6. Kinh doanh lại, và hàng quay về mã đã dừng: mở lại bằng mật mã; khách trả hàng, hủy phiếu bán cũ, khôi phục phiếu nhập cũ thì mã tự mở.
7. Một máy bấm dừng trong lúc máy khác vừa nhập thêm hàng: không dừng.

Kiểm tay trên site dev: dừng một mã hết hàng, tìm lại trong Cài đặt, mở phiếu bán cũ của mã đó.
