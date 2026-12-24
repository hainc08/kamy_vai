# Sổ góp ý của khách

Khách xem bản demo (`https://fabric.manabihub.me`) rồi góp ý. Mỗi góp ý ghi một dòng với mã tăng dần (PH-001, PH-002…). Mỗi lần khách hoặc chủ dự án gửi yêu cầu thay đổi thì lập thêm một file change request trong [change-requests/](change-requests/README.md) (nguyên văn, cách hiểu, mục spec, tiến độ từng nhánh) và đưa lên git.
Quyết định là một trong ba: **sửa**, **giữ** (giữ như cũ, ghi lý do), **để sau**.
Góp ý được duyệt sửa thì cập nhật [spec chức năng](01-SPEC-CHUC-NANG.md) hoặc [công thức](02-NGHIEP-VU-CONG-THUC.md) trước, ghi mục đã sửa vào cột cuối, rồi mới làm theo TDD.

## Góp ý trên demo

| Mã | Ngày | Màn hình | Khách nói | Quyết định | Spec đã sửa |
|---|---|---|---|---|---|
| PH-001 | 18/12/2026 | Nhập vải | Hỏi tạo mã mới tiếp sau khi lưu mã mới ([CR-001](change-requests/CR-001-phieu-ban-ngon-ngu-co-chu.md) ý 1) | sửa | 01 mục 4.2 |
| PH-002 | 18/12/2026 | Bán vải | Nhớ giá gần nhất theo khách, ở xưởng và chi nhánh ([CR-001](change-requests/CR-001-phieu-ban-ngon-ngu-co-chu.md) ý 2) | sửa | 01 mục 4.3 |
| PH-003 | 18/12/2026 | Cài đặt, phiếu bán | Phiếu bán tiếng Anh, tiếng Trung; chỉnh cỡ chữ ([CR-001](change-requests/CR-001-phieu-ban-ngon-ngu-co-chu.md) ý 3) | sửa | 01 mục 4.9 |
| PH-004 | 18/12/2026 | Trang chủ, Bán vải, Nhập vải, Chi nhánh | Mục chi nhánh; chuyển hàng đi chi nhánh, trả hàng về kho; nơi nhận duyệt, nơi gửi chốt; chi phí, công nợ vận chuyển ([CR-002](change-requests/CR-002-chuyen-hang-chi-nhanh-duyet-don.md)) | sửa (demo trước) | 01 mục 4.1, 4.3, 4.11; 03 |
| PH-005 | 19/12/2026 | Mọi màn | Bố cục bị xô lệch ([CR-003](change-requests/CR-003-sua-bo-cuc-bi-lech.md)) | sửa (demo trước) | không đổi |
| PH-006 | 19/12/2026 | Nhân viên, đăng nhập, Bán vải | Tài khoản và phân quyền nhân viên, việc cắt, đơn giao ([CR-004](change-requests/CR-004-tai-khoan-phan-quyen-viec-cat-giao.md)) | sửa | chưa |
| PH-007 | 19/12/2026 | Tài khoản | Màn Tài khoản trình bày giống app kamy-home ([CR-005](change-requests/CR-005-man-tai-khoan-giong-kamy-home.md)) | sửa | chưa |
| PH-008 | 19/12/2026 | Mọi màn | App dùng tốt trên điện thoại, tablet, máy tính, giữ nguyên bố cục ([CR-006](change-requests/CR-006-bo-cuc-moi-co-man-hinh.md)) | sửa | không đổi |
| PH-009 | 20/12/2026 | Nhập vải | Nhập vải: hai ô thanh toán riêng cho bên bán vải và bên vận chuyển ([CR-007](change-requests/CR-007-thanh-toan-rieng-ncc-van-chuyen.md)) | sửa | 01 mục 4.2, 4.4, 4.6; 02 mục 4, 5 |
| PH-010 | 20/12/2026 | Nhập vải, Bán vải, trả hàng, chuyển hàng | Phiếu phải đủ tên, giá mới cho xác nhận; báo hết các điểm còn thiếu; mặc định chưa thanh toán ([CR-008](change-requests/CR-008-bat-buoc-du-thong-tin-phieu.md)) | sửa | 01 mục 4.2, 4.3, 4.11; 02 mục 4 |
| PH-011 | 20/12/2026 | Kho, Nhập vải | Không cho nhập trùng mã hàng ([CR-009](change-requests/CR-009-khong-trung-ma-hang.md)) | sửa | 01 mục 4.1, 4.2; 03 mục 1 |
| PH-012 | 20/12/2026 | Kho, Chi nhánh | Từng mã hàng hiện tổng tồn ở cửa hàng chính và mọi chi nhánh ([CR-010](change-requests/CR-010-tong-ton-moi-noi.md)). Ảnh chụp giao diện chuẩn đổi: mỗi mã ở trang Kho thêm dòng tổng mọi nơi | sửa | 01 mục 4.1; 02 mục 2 |
| PH-013 | 20/12/2026 | Trang chủ, Chi nhánh | Đơn chuyển hàng chờ duyệt ở đầu trang chủ nơi nhận; nơi gửi hủy đơn phải được nơi nhận xác nhận ([CR-011](change-requests/CR-011-canh-bao-trang-chu-huy-hai-ben.md)) | sửa | 01 mục 4.1, 4.11; 02 mục 1; 03 |
| PH-014 | 20/12/2026 | Phiếu, Nhật ký | Hủy phiếu phải ghi lý do, ở cửa hàng chính và mọi chi nhánh ([CR-012](change-requests/CR-012-ly-do-huy-phieu.md)) | sửa | 01 mục 4.3, 4.4, 4.6; 03 mục 10 |
| PH-015 | 20/12/2026 | Báo cáo | Tiền bán hàng hiện ngay ở tồn quỹ, kể cả khi chưa nhập số dư đầu ([CR-013](change-requests/CR-013-ton-quy-tu-chay.md)) | sửa | 01 mục 4.7; 02 mục 6, 8 |
| PH-016 | 20/12/2026 | Báo cáo, Chi nhánh | Báo cáo riêng từng chi nhánh; cửa hàng chính có thêm khung tổng hợp mọi nơi ([CR-014](change-requests/CR-014-bao-cao-tong-hop-chi-nhanh.md)). Số "so với vốn ban đầu" đổi ở nơi có chuyển hàng: không tính hàng chuyển giữa các nơi là tăng giảm. Ảnh chụp giao diện chuẩn đổi ở màn Báo cáo | sửa | 01 mục 2.2, 4.7, 5; 02 mục 8, 8.1 |
| PH-017 | 20/12/2026 | Phiếu | Xem và khôi phục phiếu đã hủy ([CR-015](change-requests/CR-015-khoi-phuc-phieu-da-huy.md)) | sửa | 01 mục 2.4, 4.6, 4.11; 02 mục 1, 2; 03 mục 10b |
| PH-018 | 20/12/2026 | Bán vải, Nhập vải, Công nợ | Khách, nhà cung cấp, đơn vị vận chuyển riêng từng nơi; không cho đặt trùng tên; xem chéo công nợ của cùng một người ([CR-016](change-requests/CR-016-doi-tac-rieng-tung-noi-khong-trung-ten.md)). Ảnh chụp giao diện chuẩn đổi: nhãn "trùng tên" ở hai khách "Anh Minh" của dữ liệu mẫu | sửa | 01 mục 4.5; 02 mục 5; 03 mục 4 |
| PH-019 | 20/12/2026 | Kho vải, Cài đặt | Không đổi, không xóa mã vải; dừng kinh doanh mã đã hết hàng, có mục lưu trữ trong Cài đặt ([CR-017](change-requests/CR-017-dung-kinh-doanh-ma-vai.md)) | sửa | 01 mục 2.4, 4.1, 4.2, 4.9; 03 mục 1 |
| PH-020 | 20/12/2026 | Trang chủ, Thu chi | Thay hai nút Nhập, Bán ở trang chủ bằng Thu chi, Bàn giao; màn Thu chi giống Kamyhome ([CR-018](change-requests/CR-018-trang-chu-thu-chi.md)). Ảnh chụp giao diện chuẩn đổi ở vùng nút trang chủ; số liệu chuẩn không đổi | thêm | 01 mục 4.1, 4.12; 02 mục 9.1; 03 mục 6 |
| PH-021 | 20/12/2026 | Bàn giao | Báo hàng trở cho khách hoặc chi nhánh, phiếu giao hàng, lịch sử ([CR-019](change-requests/CR-019-ban-giao-bao-hang-phieu-giao.md)) | thêm. Ảnh chụp giao diện đổi đúng một chỗ: trang chủ có thêm nút "Bàn giao" | 01 mục 4.13; 02 mục 14.1; 03 mục 7b, 7c |
| PH-022 | 21/12/2026 | Bàn giao, nhắn tin | Chủ shop xóa hết tin nhắn hoặc hẹn ngày tự xóa ([CR-020](change-requests/CR-020-don-tin-nhan-nhom.md)) | thêm | 01 mục 4.13; 03 mục 7b, 7c; 05 |
| PH-023 | 21/12/2026 | Bàn giao | Phải chọn người giao mới xác nhận; người giao tự lập đơn cho chủ shop duyệt; không cần quản lý việc cắt ([CR-021](change-requests/CR-021-ban-giao-chon-nguoi-giao-nguoi-giao-lap-don.md)) | thêm | 01 mục 4.13; 03 mục 7b, 7c; 05 |
| PH-024 | 21/12/2026 | Phiếu, Trả NCC, Chốt sổ, Báo cáo, Sao lưu | Chỉnh sau đợt chạy thử cả doanh nghiệp ([CR-022](change-requests/CR-022-chinh-sau-chay-thu.md)) | sửa | 01 mục 4.2, 4.3, 4.4, 4.5, 4.9; 02 mục 1, 8, 12, 16 |
| PH-025 | 22/12/2026 | Báo cáo, Nhập, Bán, Thu chi, Đầu trang, Nhập Excel | Vốn tính tiền trả trước NCC; phiếu lưu lỗi hiện ở đầu trang để làm lại; rà soát phiếu đã lưu mà không ra công nợ, số lượng; mất mạng, hết phiên; nhập Excel nhầm cột; tốc độ ([CR-023](change-requests/CR-023-canh-bao-phieu-loi-ra-soat.md)) | sửa | 01 mục 3; 02 mục 8, 17; 05 |
| PH-026 | 22/12/2026 | Đơn giao, Bán vải, Cài đặt | Người giao tìm mã hàng xem tồn, vị trí (chỉ xem, không giá); đơn giao chọn kênh bán, hiện khổ vải; chủ shop chốt giá như cũ ([CR-024](change-requests/CR-024-nguoi-giao-tim-hang-kenh-ban.md)) | sửa. Ảnh chụp giao diện đổi đúng một chỗ: màn Bán vải có thêm ô Kênh bán | 01 mục 4.13; 03 |
| PH-027 | 22/12/2026 | Trang chủ, thanh menu, Đơn giao | Nhập vải, Bán vải thành nút to đầu trang chủ; Thu chi, Bàn giao vào thanh menu; kênh bán của người giao có sẵn như màn Bán vải; bỏ khổ vải ([CR-025](change-requests/CR-025-trang-chu-nhap-ban-len-tren.md)) | sửa. Ảnh chụp giao diện đổi đúng trang chủ và thanh menu | 01 mục 4.1, 4.13 |
| PH-028 | 22/12/2026 | Thu chi, Báo cáo | Rút tiền khỏi quỹ phải chọn lý do, có tổng đã rút; lãi không trừ ([CR-026](change-requests/CR-026-rut-tien-co-ly-do.md)) | thêm | 01 mục 4.7; 02; 03 |
| PH-029 | 22/12/2026 | Trang chủ | Nút nhanh Khách trả lại, Trả vải lỗi NCC, Chốt sổ; ảnh chụp giao diện chuẩn đổi ở màn Kho vải ([CR-027](change-requests/CR-027-nut-nhanh-trang-chu.md)) | thêm | 01 mục 4.1 |
| PH-030 | 22/12/2026 | Kho vải | Xếp bảng tồn kho theo mã, tồn ít, tồn nhiều ([CR-028](change-requests/CR-028-sap-xep-ton-kho.md)) | thêm | 01 mục 4.1 |
| PH-031 | 22/12/2026 | Kho vải | Nhắc nhập lại mã bán chạy sắp hết ([CR-029](change-requests/CR-029-nhac-nhap-lai.md)) | thêm | 01 mục 4.1; 02 |
| PH-032 | 22/12/2026 | Kho vải | Xóa mẫu vải tạo nhầm khi chưa từng dùng ([CR-030](change-requests/CR-030-xoa-ma-vai-tao-nham.md)) | sửa | 01 mục 4.1; 03 |
| PH-033 | 22/12/2026 | Kho vải, Bán vải, Đơn giao | Ô vị trí để hàng ghi tự do từng nơi ([CR-031](change-requests/CR-031-vi-tri-de-hang.md)) | thêm | 01 mục 4.1; 03 |
| PH-034 | 22/12/2026 | Báo cáo, công nợ | Kênh bán ở danh sách phiếu, file Excel: để sau, chủ dự án vận hành rồi quyết | để sau | — |
| PH-035 | 22/12/2026 | Giá vốn | Giá vốn hàng nhập nợ bằng tệ giữ theo tỷ giá lúc nhập; chấp nhận sai số khi trả sau, trả ngay thì không sai | giữ nguyên | 02 mục 3 |
| PH-036 | 22/12/2026 | Phiếu | In hóa đơn, tem gói bằng máy in nhiệt K80, K58 ([CR-032](change-requests/CR-032-in-nhiet-hoa-don-tem.md)) | thêm | 01 mục 5 |
| PH-037 | 22/12/2026 | Kho vải, Bán vải, Khách | Giá lẻ, giá sỉ theo nhóm khách ([CR-033](change-requests/CR-033-gia-le-gia-si.md)) | thêm | 01 mục 4.1, 4.3, 4.5; 03 |
| PH-038 | 22/12/2026 | Tài khoản | Vai trò Quản lý, Kế toán, Chỉ xem kho ([CR-034](change-requests/CR-034-vai-quan-ly-ke-toan-xem-kho.md)) | thêm | 01 mục 2 |
| PH-039 | 22/12/2026 | Việc cắt, Đơn giao | Người cắt ghi số mét cắt thật ([CR-035](change-requests/CR-035-nguoi-cat-ghi-so-met-that.md)) | thêm | 01 mục 4.14; 03 |
| PH-040 | 22/12/2026 | Chi phí, lương | Ứng lương nhân viên, trừ vào lương cuối tháng ([CR-036](change-requests/CR-036-ung-luong.md)) | thêm | 01 mục 4.5; 02 mục 10; 03 |
| PH-041 | 22/12/2026 | Khách, công nợ | Lịch sử khách lẻ, sửa phiếu đã bán từ lịch sử từng khách ([CR-037](change-requests/CR-037-lich-su-khach-le.md)); số chốt là số của người xác nhận cuối cùng | thêm | 01 mục 4.5, 4.14 |
| PH-042 | 22/12/2026 | Bán vải, Nhập vải | Lệnh "khách trả lại" lập phiếu khách trả ở mọi ô lệnh ([CR-038](change-requests/CR-038-lenh-khach-tra-lai.md)) | sửa lỗi | 01 mục 4.1, 4.2, 4.3 |
| PH-043 | 22/12/2026 | Nhập vải, Bán vải | Lệnh "bán cho …" gõ ở màn Nhập vải mở phiếu bán ([CR-039](change-requests/CR-039-lenh-ban-o-man-nhap.md)) | sửa lỗi | 01 mục 4.1 |
| PH-044 | 23/12/2026 | Bán vải, Kho | Chọn mã vải nhanh: 50 mã đầu, gõ để tìm; ảnh chụp giao diện chuẩn đổi ở màn Bán vải ([CR-040](change-requests/CR-040-chon-ma-vai-nhanh.md)) | thêm | 01 mục 4.1, 4.3 |
| PH-045 | 23/12/2026 | Bán vải, Phiếu, Chốt sổ | Lưu phiếu an toàn: đọc lại tồn, phiếu sửa dở, hàng giữ, ngày đã chốt ([CR-041](change-requests/CR-041-luu-phieu-an-toan.md)) | thêm, sửa lỗi | 01 mục 2.4, 3, 4.3, 4.6; 05 |
| PH-046 | 23/12/2026 | Bán vải | Chọn ngày cho phiếu bán; ảnh chụp giao diện chuẩn đổi ở màn Bán vải ([CR-042](change-requests/CR-042-ngay-phieu-ban.md)) | thêm | 01 mục 4.3; 02 mục 4 |
| PH-047 | 23/12/2026 | Kho, Nhập vải, Bán vải | Tem QR dán cây vải, quét khi bán và kiểm kê; ảnh chụp giao diện chuẩn đổi ở Kho, Bán vải ([CR-043](change-requests/CR-043-tem-qr-cay-vai.md)) | thêm | 01 mục 4.1, 4.2, 4.3 |
| PH-048 | 23/12/2026 | Nhập vải | Đơn đặt hàng nhà cung cấp, theo dõi hàng đang về; ảnh chụp giao diện chuẩn đổi ở Nhập vải ([CR-044](change-requests/CR-044-don-dat-hang-ncc.md)) | thêm | 01 mục 4.2; 03 mục 7e |
| PH-049 | 23/12/2026 | Trò chuyện AI, mọi màn | Trò chuyện AI: gõ hoặc nói là hiện mục bấm tới đúng chỗ ([CR-045](change-requests/CR-045-tro-chuyen-chi-duong.md)) | thêm | 01 mục 4.10 |
| PH-050 | 24/12/2026 | Kho, Nhập vải | Khổ × gam/m² ra kg/m và cước 1 mét, giá vốn chuẩn cho tồn đầu kỳ, so số kg lô nhập với chuẩn; ảnh chụp giao diện chuẩn đổi ở Nhập vải ([CR-046](change-requests/CR-046-kg-met-cuoc-gia-von-chuan.md)) | thêm | 01 mục 4.1, 4.2; 02 mục 3; 03 mục 1, 3 |
| PH-051 | 24/12/2026 | Tài khoản, Chi nhánh | Tài khoản gắn nơi làm việc, vai Quản lý chi nhánh, server chặn xem và ghi nơi khác, 9 ô quyền mới, khóa giá bán ở server ([CR-047](change-requests/CR-047-tai-khoan-chi-nhanh.md)) | thêm | 01 mục 2, 4.8, 4.11; 03 mục staff; 05 mục bảo mật |

## Lỗi phát hiện khi viết test

Test mô tả hành vi **hiện có** của app. Test nào lộ ra hành vi sai so với spec thì ghi ở đây với mã LT-…, để test ở dạng `test.todo` kèm mã, và chờ chủ dự án quyết định. Không sửa `index.html` trong kế hoạch 1.

| Mã | Ngày | Ở đâu | Hiện tượng | Test | Quyết định |
|---|---|---|---|---|---|
| LT-001 | 18/12/2026 | Trả hàng cho nhà cung cấp | Trả lại 1 cây 55 m: tiền trừ nợ NCC tính theo giá vốn 1 m đã làm tròn (55 × 46.143 = 2.537.865 đ), còn phiếu nhập phân bổ cho đúng cây đó 2.537.857 đ. Lệch 8 đ do làm tròn. Ghi nhận khi dựng dữ liệu mẫu, xem [kịch bản](../test/fixtures/shop-basic/KICH-BAN.md) bước 10. | Không có `test.todo`: golden master khóa số hiện tại | Chờ chủ dự án: chấp nhận lệch làm tròn hay sửa công thức |
| LT-002 | 18/12/2026 | Bán vải, nhân viên không có quyền "Sửa giá bán" | Ô giá bị khóa và chỉ tự điền giá **lần trước bán cho đúng khách đó**; giá niêm yết của mẫu chỉ hiện làm gợi ý. Khách mới hoặc mẫu chưa bán cho khách đó thì nhân viên vai "Bán hàng" không lưu được phiếu ("Chưa điền giá bán"). Ghi nhận khi viết `test/features/nhan-vien.test.mjs`. | Test bán dùng khách đã có lần mua trước | Đã sửa trong CR-004: không có quyền sửa giá thì tự điền giá niêm yết cho khách mới, khách lẻ |
| LT-003 | 20/12/2026 | Hủy phiếu kiểm kho | Hủy đặt lại cây về số trước khi kiểm, nên số đã bán sau lúc kiểm được cộng lại vào kho. Ví dụ kiểm 50 → 47 m, bán 10 m, hủy phiếu kiểm: ra 50 m thay vì 40 m | `test/features/khoi-phuc-phieu.test.mjs` | Sửa trong CR-015: chỉ bỏ phần chênh; ra số âm thì không cho hủy |
| LT-004 | 21/12/2026 | Nợ tệ của nhà cung cấp | Khoản trả ngay lúc nhập không ghi số tệ nên bị đổi theo tỷ giá mới nhất. Mua 1.200 ¥ ở 3.500 trả đủ, rồi mua 1.200 ¥ ở 3.600: app báo nợ 1.233,33 ¥ thay vì 1.200 ¥. Trả hàng cũng lệch như vậy | `test/core/no-te-ty-gia.test.mjs` | Đã sửa: đổi theo tỷ giá của chính phiếu nhập, dữ liệu cũ tự đúng lại |
| LT-005 | 21/12/2026 | Sửa phiếu bán lấy từ hàng đặt cọc | Tiền cọc bị điền thêm một lần vào "Khách đưa", phần giữ hàng mở lại. Cọc 500.000 đ, sửa không đổi gì: nợ khách 150.000 thành −350.000, quỹ thừa 500.000 | `test/features/sua-phieu-giu-tien.test.mjs` | Đã sửa: phiếu mới gắn lại đúng cọc và phần giữ hàng cũ |
| LT-006 | 21/12/2026 | Sửa phiếu nhập có cước gõ tay | Cước đã gõ khác số kg × giá thì khi sửa bị tính lại theo kg × giá: 350.000 thành 200.000, sai nợ bên vận chuyển và giá vốn | `test/features/sua-phieu-giu-tien.test.mjs` | Đã sửa: giữ số đã gõ |
| LT-007 | 21/12/2026 | Gõ số tiền | "1tr250k" bị hiểu là 1.000 đ, "1.500.000,00" là 150 triệu, "1,5 tỷ" là 15 đ, "85k/m" là 85 triệu, không cảnh báo | `test/core/doc-tien-chot-so.test.mjs` | Đã sửa: hiểu đúng các cách gõ này |
| LT-008 | 21/12/2026 | Chốt sổ cuối ngày | Chủ góp, rút quỹ trong ngày không vào "Tiền mặt phải có": rút 3 triệu thì báo thiếu 3 triệu. Chi nhánh lấy nhầm tiền đầu ngày và danh sách ngày đã chốt của nơi khác | `test/core/doc-tien-chot-so.test.mjs`, `test/features/coc-chot-so.test.mjs` | Đã sửa, thêm dòng góp và rút quỹ vào bảng chốt sổ |
| LT-009 | 21/12/2026 | Lưu lúc mạng chập chờn | Server đã ghi nhưng trả lời bị rớt, app báo lỗi, bấm Lưu lại thì ghi hai phiếu, hai lần tiền, hai lần trừ kho | `test/features/rot-mang.test.mjs` | Đã sửa: mỗi lần lưu có mã, máy tự gửi lại, server chỉ ghi một lần. Mất mạng lâu rồi lưu lại y hệt thì báo "đã vào sổ rồi" |
| LT-010 | 21/12/2026 | Hủy giữ hàng | Trả lại cọc luôn trừ tiền mặt dù khách cọc chuyển khoản; bấm liền hai nút thì ghi cả hai cách xử lý | `test/features/coc-chot-so.test.mjs` | Đã sửa: chọn trả bằng tiền mặt hay chuyển khoản, đang lưu thì khóa mọi nút |
| LT-011 | 21/12/2026 | Sao lưu ra Excel | Phiếu có trên khoảng 1.250 cây dài quá sức chứa một ô Excel (32.767 ký tự), có thể làm hỏng lần sao lưu | `test/features/coc-chot-so.test.mjs` | Đã sửa: cắt ra nhiều cột, khôi phục nối lại; file cũ vẫn đọc được. Chưa thử bằng thư viện Excel thật |
| LT-012 | 21/12/2026 | Hai máy cùng thao tác | Màn mở sẵn giữ số cũ: cùng lấy một phần hàng giữ (hai phiếu bán), cùng trả cọc hai lần, trả NCC cây đã bán, kiểm kho ghi đè lượt bán, chi phí cố định ghi hai lần | `test/features/hai-may-so-cu.test.mjs` | Đã sửa: máy lưu sau được báo số đã đổi, xem lại rồi mới lưu; server cũng chặn phần giữ hàng đã xong |

Kế hoạch 1 (18/12/2026): mọi test của 2 tính năng mới (tạo mã liên tục, nhớ giá theo khách) đều đạt, không có lỗi.
