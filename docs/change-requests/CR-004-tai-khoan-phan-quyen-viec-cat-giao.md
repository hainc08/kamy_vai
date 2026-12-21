# CR-004: Tài khoản, phân quyền nhân viên, việc cắt và việc giao

- **Ngày nhận**: 19/12/2026
- **Người yêu cầu**: chủ dự án
- **Trạng thái**: mới, đã chốt 3 câu hỏi (19/12/2026); [thiết kế](../superpowers/specs/2026-12-19-cr-004-tai-khoan-viec-cat-giao-design.md) đã duyệt; đã có trên dev cả hai đợt; đơn giao làm ở [CR-019](CR-019-ban-giao-bao-hang-phieu-giao.md); việc cắt chờ duyệt kế hoạch
- **Gộp qua dev**: đã (21/12/2026)

## Nguyên văn yêu cầu

Repo công khai nên tên tài khoản của chủ phần mềm và các mật khẩu mẫu được thay bằng `[...]`.

> lên kế hoạch triển khai chức năng quản lý tạo tài khoản phân quyền nhân viên
> hệ thống này có những loại nhân viên như sau
> viết lại CR cho tôi review trước khi tiến hành nhé
>
> Admin : [tài khoản admin] chủ phần mềm
>   ->co the tao cac tai khoan va phan quyen
>
> ban hang :
> thu kho:
> quan ly( chu shop )
>   -> cho phep tao tai khoan phan quyen nhu admin, nhung khong duoc phep thay doi khoa khi xoa hay update
> nv_cat / [mật khẩu]
>  -> danh sach cong viec cat dang duoc giao ( tong can lam,dang lam, chua lam )
> nv_cat_2: /[mật khẩu]
>  -> danh sach cong viec cat dang duoc giao ( tong can lam,dang lam, chua lam )
> nv_giao /[mật khẩu]
>  -> danh sach cac don can giao di ( tong so don can giao , chua giao , da giao )
>
> cập nhật giúp tôi phần phân quyền cập nhật lại vào prompt ở trên để tôi review
> 1-  admin và chủ shop có quyền tạo tài khoản cho các member
> 2- member gồm bán hàng, thủ kho, nhân viên cắt, nhân viên giao
> 3- member login bằng account ( ko cần login bằng mail )
> 4- không đổi được pass ( không có chức năng quên pass )
> yêu cầu admin reset lại pass khi cần
>
> 1- cho phép admin và chủ shop đặt lại pass cho member
> 2- tất cả tài khoản chủ shop admin member login bằng account là được nhưng khi tạo vẫn có khai báo mail ( sau này sẽ có chức năng gửi báo cáo tự động vào mail hàng ngày

Bổ sung (19/12/2026):

> ở phần màn hình phân quyền của admin tôi muốn sửa lại theo hướng
> vào thì sẽ có danh sách các member đã được tạo , click vào member thì qua màn hình chi tiết về member đó thì có thể thấy các quyền được gán tương tự khi bấm vào nút phân quyền
> ở đó cho phép cập nhật lại thông tin member như thay đổi quyền, pass, hoặc khóa tài khoản đều được
> trình bày cho dễ nhìn
> và màn hình này thì chỉ có admin và chủ shop thấy được

## Hiện trạng (19/12/2026)

- Đăng nhập bằng email. Chủ mời theo email, nhân viên tự đặt mật khẩu ở lần vào đầu tiên. Không có chỗ đặt lại mật khẩu.
- Chỉ có hai bậc: chủ (toàn quyền) và nhân viên (tích từng quyền). Chưa tách admin với chủ shop.
- Đã có vai Bán hàng, Thủ kho. **Chưa có** vai cắt, vai giao, và app chưa có việc cắt, việc giao: phiếu bán lưu là xong. Phần này làm mới.
- Mọi nhân viên được cấp quyền đều tải về toàn bộ dữ liệu, gồm giá vốn và công nợ; giao diện chỉ ẩn đi. Không thể để vậy với tài khoản cắt, giao.
- Server chưa đòi mật mã (PIN) với tài khoản chủ, chỉ giao diện hỏi.
- Bản demo không đăng nhập: ai vào cũng là chủ.

## Các ý và quyết định

"Đề xuất" là phần người viết CR tự chọn, chủ dự án sửa được.

| # | Ý | Cách hiểu, quyết định | Còn mơ hồ / cần hỏi |
|---|---|---|---|
| 1 | Các loại tài khoản | Ba bậc: **Admin** (chủ phần mềm), **Chủ shop** (quản lý), **member** gồm Bán hàng, Thủ kho, Nhân viên cắt, Nhân viên giao. Mỗi tài khoản một vai. Đề xuất: hai vai cũ "Thu ngân, kế toán" và "Chỉ xem kho" không còn trong danh sách chọn | Không |
| 2 | Ai tạo tài khoản | Admin tạo được mọi vai, kể cả Chủ shop. Chủ shop chỉ tạo member, không tạo, sửa hay khóa được Admin và Chủ shop khác | Không |
| 3 | Đăng nhập bằng tên tài khoản | Mọi vai đăng nhập bằng tên tài khoản và mật khẩu, không dùng email. Tên: 3–30 ký tự, chữ thường không dấu, số, `_`, `.`, `-`; không trùng; gõ hoa hay thường như nhau. Bỏ tự đăng ký và mời theo email | Không |
| 4 | Khai báo email | Ô email **bắt buộc** khi tạo tài khoản, dành cho báo cáo tự động sau này. Đề xuất: nhiều tài khoản được dùng chung một email. CR này **không** gửi email | Không (đổi ở [CR-005](CR-005-man-tai-khoan-giong-kamy-home.md)) |
| 5 | Mật khẩu | Member và chủ shop không có chỗ tự đổi, không có "Quên mật khẩu". Admin đặt lại cho mọi người; chủ shop đặt lại cho member. Đề xuất: chỉ admin tự đổi được mật khẩu của mình, vì không ai ở trên để đặt lại | Không |
| 6 | Đặt lại mật khẩu, khóa tài khoản | Đề xuất: đặt lại hoặc khóa thì mọi máy đang đăng nhập tài khoản đó bị đăng xuất ngay. Nghỉ việc thì **khóa**, không xóa, để phiếu cũ vẫn ghi đúng người. Mật khẩu chỉ lưu dạng băm, nên không ai xem lại được; quên thì đặt mới. Ghi nhật ký ai tạo, đổi quyền, đặt lại, khóa | Không (đổi ở [CR-005](CR-005-man-tai-khoan-giong-kamy-home.md)) |
| 7 | Độ dài mật khẩu | Đề xuất: ít nhất 6 ký tự như hiện nay. Một mật khẩu mẫu trong yêu cầu chỉ có 5 ký tự nên sẽ không dùng được | Đã chốt: tối thiểu 6 ký tự |
| 8 | Chủ shop không được "thay đổi khóa khi xóa hay update" | Hiểu "khóa" là **mật mã (PIN)** hỏi trước khi sửa, hủy, xóa. Chỉ admin đổi hoặc đặt lại PIN. Chủ shop vẫn phải nhập PIN khi sửa, xóa, và server kiểm việc này chứ không chỉ giao diện. Khôi phục bản sao lưu không làm đổi PIN | Nếu "khóa" có nghĩa khác, xin sửa lại |
| 9 | Phân quyền | Chọn vai là có sẵn bộ quyền. Đề xuất: với Bán hàng, Thủ kho vẫn tích thêm, bớt từng quyền như hiện nay; Nhân viên cắt, giao có bộ quyền cố định | Không |
| 10 | Việc cắt lấy từ đâu | Phiếu bán có dòng **cắt lẻ** thì sinh một việc cắt, gồm mọi dòng cắt lẻ của phiếu. **Chủ shop** (và admin) chọn nhân viên cắt lúc lập phiếu. Phiếu do người khác lập hoặc chưa chọn ai thì nằm ở "Chưa giao cho ai", chủ shop giao sau | Đã chốt: chủ shop giao khi lập phiếu |
| 11 | Màn của nhân viên cắt | Chỉ một màn **Việc cắt**, ba số trên cùng: **Tổng cần làm** (= chưa làm + đang làm), **Đang làm**, **Chưa làm**. Mỗi việc: số phiếu, mã vải, màu, số mét, cây cần cắt, ghi chú. Bấm **Bắt đầu cắt** rồi **Đã cắt xong**. Đề xuất: việc xong trong ngày nằm ở mục thu gọn bên dưới | Không |
| 12 | Việc giao lấy từ đâu | Lúc bán có ô **Cần giao hàng**, đề xuất mặc định tắt vì khách thường lấy tại chỗ. Ai lập phiếu cũng bật được và sửa được địa chỉ giao cho riêng phiếu; **chủ shop** (và admin) chọn nhân viên giao, lúc lập phiếu hoặc sau đó | Đã chốt như ý 10 |
| 13 | Màn của nhân viên giao | Chỉ một màn **Đơn giao**, ba số: **Tổng số đơn** (= chưa giao + đã giao hôm nay), **Chưa giao**, **Đã giao** (hôm nay). Mỗi đơn: khách, số điện thoại (bấm để gọi), địa chỉ, danh sách vải và số lượng. Bấm **Đã giao**. Đơn còn việc cắt chưa xong hiện nhãn "Chờ cắt" và chưa bấm được | Không |
| 14 | Dữ liệu người cắt, người giao thấy | Chỉ việc của chính mình. Server **không gửi** giá bán, giá vốn, công nợ, quỹ, báo cáo, việc của người khác xuống máy họ | Không |
| 15 | Theo dõi việc | Admin, chủ shop, Bán hàng, Thủ kho thấy trạng thái cắt, giao trên phiếu. Chỉ chủ shop và admin đổi được người nhận, khi việc chưa xong | Không |
| 16 | Sửa, hủy phiếu bán | Hủy phiếu thì hủy việc chưa xong. Sửa phiếu (hủy phiếu cũ, lập phiếu mới) sinh việc mới, giữ người được giao cũ. Nếu đang cắt hoặc đã cắt thì báo trước khi hủy | Không |
| 17 | Số liệu | Việc cắt, giao chỉ là trạng thái. Kho vẫn trừ lúc lưu phiếu bán; không đổi công thức nào | Không |
| 18 | Màn danh sách và màn chi tiết member | Vào mục **Tài khoản** là danh sách mọi tài khoản đã tạo. Bấm vào một người thì sang **màn chi tiết**, gom hết vào một chỗ: thông tin (tên hiển thị, email, vai), các quyền đang có (tích được ngay), mật khẩu, khóa tài khoản. Không còn hộp "Phân quyền" riêng | Không |
| 19 | Ai thấy màn này | Chỉ admin và chủ shop. Nhân viên không thấy mục này, server cũng từ chối nếu gọi thẳng | Không |

## Bảng quyền đề xuất

| Việc | Admin | Chủ shop | Bán hàng | Thủ kho | NV cắt | NV giao |
|---|---|---|---|---|---|---|
| Tạo, khóa, đặt lại mật khẩu Chủ shop | ✓ | – | – | – | – | – |
| Tạo, khóa, phân quyền, đặt lại mật khẩu member | ✓ | ✓ | – | – | – | – |
| Đổi, đặt lại PIN | ✓ | – | – | – | – | – |
| Sửa, hủy, xóa có PIN | ✓ | ✓ | theo quyền | theo quyền | – | – |
| Khôi phục, xóa toàn bộ dữ liệu | ✓ | – (đề xuất) | – | – | – | – |
| Bán vải, xem khách, xem phiếu | ✓ | ✓ | ✓ | chỉ xem phiếu | – | – |
| Nhập vải, khách trả vải, sửa mẫu, kiểm kho | ✓ | ✓ | – | ✓ | – | – |
| Giá vốn, quỹ, chi phí, báo cáo, cài đặt | ✓ | ✓ | – | – | – | – |
| Chọn, đổi người cắt, người giao | ✓ | ✓ | – | – | – | – |
| Xem trạng thái cắt, giao | ✓ | ✓ | ✓ | ✓ | việc của mình | đơn của mình |
| Làm việc cắt của mình | – | – | – | – | ✓ | – |
| Làm đơn giao của mình | – | – | – | – | – | ✓ |

## Các cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Bảng tài khoản riêng trên server, thêm tên tài khoản, vai, trạng thái khóa (đề xuất)** | Dùng lại chỗ băm mật khẩu, khóa khi đoán sai và phiên đăng nhập đang có; trình duyệt không bao giờ nhận dữ liệu mật khẩu | Thêm bảng `accounts`, `account_sessions` |
| B. Giữ email làm khóa, thêm tên tài khoản như bí danh | Sửa ít hơn | Hai người không dùng chung email được; đổi email là đổi tài khoản |
| C. Lưu tài khoản chung với dữ liệu cửa hàng | Không đổi cấu trúc DB | Mật khẩu băm nằm chung chỗ được gửi xuống trình duyệt và sao lưu Excel: không an toàn |

Việc cắt, giao lưu ở bảng riêng `jobs`, không ghi vào phiếu bán, nên người cắt và người giao không cần quyền sửa phiếu.

## Chia đợt

1. **Đợt 1, tài khoản và quyền**: ý 1–9, dùng được ngay cho Bán hàng, Thủ kho.
2. **Đợt 2, việc cắt và việc giao**: ý 10–17. Vai cắt, giao chỉ mở ở đợt này.

Làm thẳng trên `dev` (chủ dự án bỏ bước demo, 19/12/2026).

## Trả lời của chủ dự án (19/12/2026)

> okie bật đăng nhập nhé
> việc giao cắt sẽ cho chủ shop khi lập phiếu
> mật khẩu tối thiểu 6 ký tự

1. Bật đăng nhập (trên site dev, xem quyết định bỏ demo ở dưới), dùng tài khoản mẫu và dữ liệu giả, mật khẩu gửi riêng. Khách cần tài khoản mới xem được demo.
2. **Chủ shop** chọn người cắt, người giao khi lập phiếu. Người viết CR hiểu thêm: Bán hàng, Thủ kho không chọn được; phiếu do Bán hàng lập thì việc chờ ở "Chưa giao cho ai" để chủ shop giao sau; admin làm được như chủ shop.
3. Mật khẩu tối thiểu **6 ký tự**. Mật khẩu trong yêu cầu chỉ là ví dụ, bản thật dùng mật khẩu khác.

Sau khi xem thiết kế (19/12/2026):

> bỏ qua demo đi từ giờ thực hiện trên dev luôn vì tôi đã chốt được với khách hàng rồi nên ko cần demo nưa

Hiểu là thiết kế được duyệt và CR này cùng các CR sau làm thẳng trên `dev`. Đăng nhập bật trên site dev thay cho demo. LT-002 làm theo đề xuất trong thiết kế: Bán hàng gặp khách chưa từng mua thì tự điền giá niêm yết.

## Không làm trong CR này

Gửi báo cáo qua email; quên mật khẩu qua email; tài khoản gắn riêng từng chi nhánh; thu tiền hộ khi giao; chụp ảnh giao hàng; lương theo số mét cắt.

## Rủi ro và việc liên quan

- Hostinger chỉ chịu khoảng 12 kết nối cùng lúc ([05](../05-KIEN-TRUC.md)). Thêm người dùng cắt, giao là dễ chạm mức này: cần sửa trước khi nhiều người dùng thật.
- LT-002 ([sổ góp ý](../PHAN-HOI-KHACH.md)): vai Bán hàng không lưu được phiếu cho khách mới vì không được gõ giá. Cần quyết định cùng đợt 1.
- Bán hàng, Thủ kho vẫn tải về giá vốn (giao diện ẩn). Chặn ở server là quyết định riêng, chưa gồm trong CR này.

## Ảnh hưởng

- Spec tổng: `docs/01` mục 2, 4.3, 4.8 và mục mới cho việc cắt, giao; `docs/03` mục 11 và bảng `jobs`; `docs/04` mục B; `docs/05` API và quyền; `docs/06` nâng cấp cấu trúc
- Công thức, golden master số liệu: không. Ảnh chụp giao diện: có (ô giao việc ở Bán vải)
- Mã cần sửa (dev): `server/server.mjs`, `server/store.mjs`, `server/quyen.mjs`, `server/cau-hinh.mjs`, `server/kamy-shim.js`, `server/sao-luu.mjs`, `server/db/003-*.sql`, `web/js/00-nen.js`, `26-ban-vai.js`, `34-xem-phieu-hoa-don.js`, `50-cai-dat-cua-hang.js`, `52-mat-ma-nhat-ky.js`, `62-sao-luu-khoi-phuc.js`, `86-nhan-vien-phan-quyen.js`, file mới cho việc cắt, giao
- Dữ liệu lưu: bảng mới `accounts` (tên tài khoản, email, vai, trạng thái khóa), `account_sessions`; `users`, `sessions` cũ bỏ không; bảng mới `jobs` (loại việc, phiếu, người nhận, trạng thái, thời điểm). Admin đầu tiên khai báo bằng biến môi trường, không ghi trong repo

## Nghiệm thu

- [x] Admin tạo được đủ 5 vai còn lại; chủ shop chỉ tạo được 4 vai member, gọi thẳng API để tạo hay sửa Chủ shop, Admin bị từ chối
- [x] Đăng nhập được bằng tên tài khoản; bằng email thì không; tên trùng bị từ chối
- [x] Bấm vào một người trong danh sách thì thấy đúng quyền đang gán; đổi được thông tin, quyền, mật khẩu, khóa ngay tại đó; nhân viên không thấy mục Tài khoản
- [x] Không có nút đổi, quên mật khẩu với chủ shop và member
- [x] Đặt lại mật khẩu: mật khẩu cũ hết dùng, máy đang mở bị đăng xuất. Khóa tài khoản: cũng vậy
- [x] Chủ shop không đổi được PIN, kể cả qua API hoặc khôi phục sao lưu; sửa, xóa không có PIN bị server từ chối
- [x] Chỉ chủ shop, admin chọn và đổi được người cắt, người giao; Bán hàng, Thủ kho gọi thẳng API bị từ chối
- [x] Mật khẩu 5 ký tự bị từ chối, 6 ký tự được
- [x] Hai nhân viên cắt: mỗi người chỉ thấy việc của mình; ba con số khớp sau mỗi lần đổi trạng thái
- [x] Dữ liệu server gửi cho nhân viên cắt, giao không có giá, công nợ, quỹ hay việc của người khác
- [x] Đơn chờ cắt chưa giao được; cắt xong thì giao được; hủy phiếu thì việc biến mất khỏi danh sách
- [x] Số liệu golden master không đổi

## Tiến độ

| Nhánh | Commit | Ngày | Ghi chú |
|---|---|---|---|
| spec (dev) | `4a27de8`, `1dfd172` | 19/12/2026 | CR, thiết kế |
| demo | – | | Không làm, theo quyết định 19/12/2026 |
| dev, đợt 1 | `f1da656`, `248e17d` và bản sửa sau review | 19/12/2026 | Tài khoản, quyền, PIN, giá niêm yết. Test 200/200; DB MySQL 8.4, MariaDB 10.11. Các dòng nghiệm thu còn trống thuộc đợt 2 (vai cắt, giao, việc cắt, đơn giao) |
| dev, đợt 2 | | 20/12/2026 | Đã lập [kế hoạch](../superpowers/plans/2026-12-20-cr-004-dot-2-viec-cat-giao.md), chờ chủ dự án duyệt 3 điểm; chưa code |
| dev, đợt 2 | | 20/12/2026 | Tạm dừng: phần đơn giao (ý 12, 13) đã chuyển sang [CR-019](CR-019-ban-giao-bao-hang-phieu-giao.md) (khách chốt 21/12/2026); phần việc cắt giữ ở đây, làm sau CR-019 |
| dev, đợt 2 | | 21/12/2026 | CR-019 đã xong. Đã viết lại [kế hoạch việc cắt](../superpowers/plans/2026-12-21-cr-004-viec-cat.md), chủ dự án cho triển khai cùng ngày |
| dev, đợt 2 | `d2b5141`–`f0580af` | 21/12/2026 | Việc cắt: tài khoản Nhân viên cắt, màn Việc cắt, chọn người cắt trong đơn, phiếu; bảng dữ liệu là `cutjobs` (không phải `jobs`). Đơn giao: xem CR-019. Ảnh chụp golden không đổi. Đã soát chất lượng, bảo mật và sửa hết; test 514/514 |
| prod | | | |

## Kiểm thử

- Test tự động (dev): `test/server/` cho đăng nhập, vai, PIN, dữ liệu gửi xuống; `test/features/` cho màn tài khoản, việc cắt, đơn giao
- Kiểm tay trên site dev: theo mục Nghiệm thu
