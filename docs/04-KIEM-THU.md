# Danh sách kiểm thử Kamy vải trên web riêng

Làm trên **dữ liệu thử** (project Firebase riêng) trước, rồi mới chuyển dữ liệu thật.
Mỗi dòng: làm thao tác, rồi so số trên màn hình với cách tính ở `02-NGHIEP-VU-CONG-THUC.md`.
Ký hiệu: ☐ chưa làm, ☑ đạt.

## A. Hạ tầng
- ☐ Mở web qua HTTPS, đăng nhập được, app không còn báo "Hãy mở trên claude.ai".
- ☐ Mở trên 2 máy cùng lúc: ghi ở máy 1, máy 2 thấy ngay (realtime).
- ☐ Tắt mạng, mở lại: app báo đúng, có mạng lại thì đồng bộ.
- ☐ Ảnh: chụp/tải ảnh phiếu, ảnh hiện lại sau khi tải lại trang (route `/_blob/`).
- ☐ Tải Excel, PDF về máy được (`downloads`).
- ☐ In nhiệt (CR-032), trên máy in thật K80 và K58: hóa đơn vừa khổ, không cắt chữ hai mép, không xoay ngang; tem gói không có giá. Điện thoại Android, iPhone: bấm In, đổi máy in trong hộp in vẫn ra phiếu (không ra màn hình app); Lưu ảnh rồi in bằng app của máy in Bluetooth.
- ☐ Micro: nói thay gõ chạy, hoặc nút micro bị ẩn nếu không làm.
- ☐ AI: gửi một câu lệnh, gửi ảnh phiếu → app đọc ra được; khóa API không xuất hiện trong mã trang (xem nguồn trang).
- ☐ Nút "Copy link" chép địa chỉ web mới, không còn link claude.ai.

## B. Quyền và PIN
- ☐ Admin đổi PIN ngay lần đầu; PIN cũ không còn dùng được. Chủ shop không thấy ô đổi PIN, khôi phục, xóa toàn bộ.
- ☐ Chủ shop tạo tài khoản Bán hàng, Thủ kho; mỗi người đăng nhập bằng tên tài khoản và thấy đúng nút được phép, không thấy mục Tài khoản.
- ☐ Tài khoản: bấm vào một người thấy đúng quyền đang gán; đổi quyền thì máy người đó đổi theo ngay; đặt lại mật khẩu hoặc khóa thì máy người đó về màn đăng nhập.
- ☐ Quản lý (CR-034): làm được mọi việc của cửa hàng, không thấy mục Tài khoản, Nhật ký không có dòng về tài khoản; hủy phiếu vẫn hỏi mật mã.
- ☐ Kế toán (CR-034): thu chi, xem công nợ, báo cáo được; không thấy nút Nhập, Bán.
- ☐ Chỉ xem kho (CR-034): chỉ có màn Kho, xem được ảnh vải, tồn từng nơi; không thấy giá vốn, khách, tiền.
- ☐ Sửa tên đăng nhập của một nhân viên: máy đang mở vẫn dùng tiếp, lần đăng nhập sau phải dùng tên mới; đặt trùng tên người khác thì báo lỗi.
- ☐ Tạo nhân viên không có email: được. Tạo chủ shop không có email, hoặc đổi nhân viên không email thành chủ shop: báo lỗi.
- ☐ Xóa tài khoản nhân viên: hỏi mật mã, máy người đó bị đăng xuất ngay, phiếu cũ vẫn ghi tên người làm, tạo lại tên đó thì chỉ có quyền mẫu.
- ☐ Sai tên, sai mật khẩu, tài khoản bị khóa: cùng một câu báo; sai 5 lần thì khóa 15 phút.
- ☐ Thanh lý, sửa số dư đầu kỳ, xóa: đòi PIN.

## C. Kho và nhập hàng
- ☐ Nhập vải trên điện thoại, gõ mã đã có: thấy khung "Mã … đã có", hai nút bấm được, chưa chọn thì không lưu được.
- ☐ Tạo mã vải + màu; nhập phiếu theo cây (yard → mét quy đổi 0,9144).
- ☐ Phiếu nhập giá tệ + tỷ giá + cước (kg × giá/kg): giá vốn mỗi đơn vị = (tiền vải + cước) / tổng số lượng; ¥ hiện trước, VND bên cạnh.
- ☐ Mẫu vải khổ 1m6, 200 g/m², cước 35.000 đ/kg: 0,32 kg/m, 11.200 đ/m; nhập 500 m ghi 172 kg thì đỏ, thừa 12 kg; ghi 150 kg thì xanh lam, thiếu 10 kg. Xem cả trên điện thoại (CR-046).
- ☐ "Cước vận chuyển ghi nợ cho" một đơn vị chi phí khác: nợ cước sang đơn vị đó, giá vốn vẫn gồm cước.
- ☐ Tồn kỳ trước: nhập tổng mét cho nhiều màu, đặt về 0 thì ô hiện ＋; hết hàng thì cột ẩn.
- ☐ ✏ Sửa số lượng tồn kho: lý do "tồn kho đầu kỳ" làm đổi Vốn ban đầu; "bình thường" vào lãi lỗ.
- ☐ Kiểm kê (K): chênh lệch đúng.
- ☐ Khách trả hàng (T), trả NCC (TN): tồn và công nợ đổi đúng.
- ☐ Nhập phiếu có mã mới → hỏi tạo mã tiếp. Chọn Có: phiếu mới còn đủ thông tin, ô mã và ảnh trống, lưu mã thứ 2 thành phiếu riêng. Chọn Không: về Kho vải. Phiếu chỉ nhập mã có sẵn hoặc khách trả: không hỏi.

- ☐ Trên điện thoại, đứng ở chi nhánh thêm khách trùng tên khách cửa hàng chính: thông báo dưới ô tên không bị bàn phím che, hai nút bấm được.

## D. Bán hàng
- ☐ Bán nguyên cây, mặc định chưa thu tiền.
- ☐ Bán cắt lẻ; sửa số mét thực tế từng cây: thiếu → hao hụt, dư → lợi nhuận phát sinh, báo cáo "Chênh lệch số mét" đúng.
- ☐ Bán từ "📦 Tồn kỳ trước", ước ≈ N cây (95 yard/cây).
- ☐ Khách cũ tự điền giá lần trước: bán mã A cho khách X giá 50.000 rồi 55.000 → phiếu mới cho X chọn A tự điền 55.000; sửa phiếu 55.000 thành 53.000 → phiếu mới tự điền 53.000; khách Y mới để trống; phiếu thanh lý không tính.
- ☐ Giá sỉ: mẫu A giá lẻ 60.000, giá sỉ 52.000. Khách sỉ mới → tự điền 52.000; khách lẻ → 60.000; khách chưa chọn nhóm → trống. Mẫu chưa có giá sỉ, khách sỉ → trống. Khách sỉ trả lại vải → gợi ý giá đã bán.
- ☐ Lặp lại bước trên khi đang xem một chi nhánh: chỉ dùng phiếu bán của chi nhánh đó.
- ☐ Chiết khấu, phí ship, hoa hồng: tổng phiếu và chi phí đúng.
- ☐ Thanh lý (cần PIN).
- ☐ Hủy phiếu: phải ghi lý do; tồn và công nợ quay lại như trước; Nhật ký có lý do.
- ☐ Hai máy, một ở cửa hàng chính, một ở chi nhánh: chuyển hàng, chi nhánh thấy khung đỏ đầu trang chủ; yêu cầu hủy, đồng ý, không đồng ý, rút lại.
- ☐ Giữ hàng, đặt cọc; hủy cọc mất tiền ghi đúng.
- ☐ In/tải hóa đơn PDF.

## E. Công nợ, chi phí, quỹ
- ☐ Khách trả tiền mặt / chuyển khoản: công nợ giảm, tồn quỹ tăng đúng loại.
- ☐ Trả NCC bằng tệ + tỷ giá: nợ ¥ giảm đúng.
- ☐ 📥 Nhập nợ đầu kỳ theo từng tab; sửa số cũ đòi PIN.
- ☐ 📒 Sổ công nợ: chạm ô tổng mở danh sách, tìm kiếm, từng người có Tổng mua / Đã trả / Còn nợ khớp.
- ☐ Nhắc nợ quá hạn theo số ngày cài đặt.
- ☐ Tab 🧾 Chi phí cửa hàng: ghi chi phí, lương nhân viên, chi phí cố định theo tháng.
- ☐ Trang chủ → 💰 Thu chi: tổng tiền vào, tiền ra, tồn quỹ; lọc loại, tiền mặt hay chuyển khoản, thời gian, tìm tên; bấm dòng mở đúng phiếu hoặc khoản gốc; xuất PDF, Excel.
- ☐ Thu chi: ghi nhiều khoản một lần; thu khác cộng quỹ và lợi nhuận; chi đầu tư trừ quỹ, không trừ lợi nhuận; chốt sổ cuối ngày có dòng Thu khác, Chi đầu tư.
- ☐ Nhân viên chỉ có quyền ghi chi phí: ở Thu chi không thấy tiền của khách, NCC và tồn quỹ.
- ☐ Tồn quỹ: số đầu, bổ sung, rút, đặt lại, lịch sử.

## F. Báo cáo
- ☐ 3 thẻ: Tồn quỹ, Vốn ban đầu, Vốn thực tế (chưa trừ / sau khi trừ công nợ, tăng/giảm).
- ☐ Kết quả kinh doanh (doanh thu, giá vốn, lãi gộp, chi phí, lãi ròng) đúng theo kỳ chọn.
- ☐ Hòa vốn = tổng chi phí cố định / tỷ lệ lãi gộp.
- ☐ Chốt sổ ngày.
- ☐ Xuất Excel báo cáo.

## G. Chi nhánh
- ☐ Tạo chi nhánh, chuyển qua lại: mỗi nơi tồn, phiếu, công nợ, quỹ, báo cáo riêng; mã vải dùng chung.
- ☐ Chuyển kho giữa chi nhánh (giá 0, chỉ cước, chi phí ở nơi gửi); trang vải hiện "Hàng ở các nơi".
- ☐ Tạo tài khoản cho một chi nhánh vừa thêm, đăng nhập ở máy khác: vào thẳng chi nhánh đó, không có chỗ đổi nơi, không thấy phiếu, khách, tiền của nơi khác, vẫn thấy số lượng tồn nơi khác (CR-047).
- ☐ Quản lý chi nhánh: nhập, bán, công nợ, quỹ, báo cáo, chốt sổ của chi nhánh đều làm được; không có mục Tài khoản, sao lưu, thêm chi nhánh.
- ☐ Chuyển một cây giữa hai tài khoản ở hai nơi: nơi gửi không tự nhận được, nơi nhận không tự chốt được.
- ☐ Đổi nơi làm việc của một người đang mở app: máy người đó tải lại và vào nơi mới. Còn tài khoản gắn với chi nhánh thì xóa chi nhánh bị báo lỗi.

## H. Sao lưu, khôi phục, so khớp sau khi chuyển
- ☐ 💾 Sao lưu trên app cũ → ♻ Khôi phục trên web mới.
- ☐ So với app cũ (cùng ngày): số mã vải, số cây, tổng mét tồn, giá trị tồn, tổng khách nợ, tổng nợ NCC (¥ và VND), tồn quỹ tiền mặt/tài khoản, Vốn ban đầu, Vốn thực tế, lãi lỗ tháng này. Tất cả phải bằng nhau.
- ☐ Tạo lại tài khoản nhân viên khi chuyển sang DB khác bằng file Excel (file Excel không có tài khoản; file sao lưu hằng ngày của server thì có).
- ☐ Ảnh cũ: xác nhận cách xử lý (chuyển riêng hoặc bỏ).
- ☐ "Sao lưu rồi xóa hết" (gõ XOA HET) chỉ thử trên dữ liệu thử: xóa hết dữ liệu và nhật ký, giữ thông tin cửa hàng, PIN, tài khoản.

## I. Bàn giao
- ☐ Báo hàng trở cho khách: không có ô giá; lưu xong kho, công nợ chưa đổi; kho ghi "Đang chờ giao".
- ☐ Đăng nhập bằng tài khoản Nhân viên giao trên điện thoại: chỉ thấy Đơn giao của tôi; bấm số điện thoại thì gọi được; sửa số thật, Hoàn thành; kho trừ.
- ☐ Không giao được kèm lý do → chủ shop thấy ở nhóm "Người giao xin hủy" → Giữ đơn hoặc Hủy đơn.
- ☐ Chủ shop chốt: giá điền sẵn, số lệch tô đỏ; phiếu bán, công nợ, cước đúng.
- ☐ Đơn đi chi nhánh: người giao xong thì nơi nhận thấy đơn chờ duyệt.
- ☐ Lịch sử có cả bán thẳng, chuyển thẳng.
- ☐ Nhắn tin giữa hai máy, số chưa đọc, chuông.

## K. Việc cắt
- ☐ Báo hàng chưa chọn người giao thì có câu nhắc, không lưu được; chọn Shop tự giao thì chủ shop chốt một bước (CR-021).
- ☐ Nhân viên bán chọn "Tôi tự giao": kho trừ ngay, đơn vào "Đã giao, chờ chủ shop chốt"; chủ shop điền giá, chốt ra phiếu bán đúng tồn, đúng nợ.
- ☐ Máy người giao, "+ Lập đơn giao": tìm khách cũ, gõ khách mới, trùng tên thì báo; không thấy giá ở đâu. Chủ shop hủy đơn đó thì kho về như trước.
- ☐ Máy người giao đang lập đơn thì tải lại trang: phần đã gõ còn nguyên; lấy vào hàng đang giữ thì có câu nhắc.
- ☐ Dọn tin nhắn (CR-020): xóa hết thì mọi máy trống ngay; hẹn 1 ngày, hôm sau tin cũ tự mất; đơn, phiếu, công nợ không đổi; nhân viên không thấy mục này.
- ☐ Chưa tạo tài khoản Nhân viên cắt: Bán vải, Bàn giao y như cũ.
- ☐ Báo hàng có cắt lẻ, chọn người cắt và lời dặn → điện thoại người cắt hiện việc ngay; không thấy giá, tên khách.
- ☐ Người giao mở đơn đó: ghi "Chờ cắt", chưa bấm Hoàn thành được. Người cắt bấm xong thì mở ngay.
- ☐ Nhân viên bán lập phiếu cắt lẻ: việc nằm ở "Chưa giao cho ai"; trang chủ của chủ shop hiện ✂ và số việc; chọn người thì việc sang máy người đó.
- ☐ Đang cắt mà chủ shop đổi số mét: việc về Chờ cắt, người cắt thấy số mới.
- ☐ Hủy phiếu đang cắt: việc biến mất khỏi máy người cắt; khôi phục thì trở lại.
