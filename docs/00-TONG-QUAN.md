# Kamy vải – tổng quan dự án

Tài liệu này dành cho người mới vào dự án, kể cả người không làm kỹ thuật. Bản đầy đủ và các quyết định nằm ở [spec web service](superpowers/specs/2026-12-18-kamy-web-service-design.md).

## Dự án là gì

Kamy vải là phần mềm quản lý cửa hàng vải: kho theo từng cây vải, nhập hàng, bán hàng, công nợ khách và nhà cung cấp, quỹ tiền, vốn, lãi lỗ, nhân viên, lương, chi nhánh. Bản đầu tiên được làm bằng Claude artifact trên điện thoại, gói trong một file `index.html`.

Artifact không đủ để làm hệ thống thật, nên dự án chuyển app thành **web service chạy trên Hostinger**, dữ liệu lưu trong **MySQL**, mã nguồn đọc và sửa được, có test, để phát triển lâu dài.

Song song, khách hàng xem và góp ý nghiệp vụ trên **bản demo** tại `https://fabric.manabihub.me` (dữ liệu giả, không cần đăng nhập). Góp ý ghi vào [sổ góp ý](PHAN-HOI-KHACH.md), được duyệt thì đưa vào spec.

## Mục tiêu

- Web service trên Hostinger (Node.js + MySQL, HTTPS). Khôi phục được dữ liệu từ file 💾 Sao lưu của app cũ.
- Mã nguồn tách khỏi `index.html` thành các file nhỏ, đọc được, có test.
- Server tự kiểm tra quyền từng thao tác và mã PIN, không tin trình duyệt.

## Không làm trong đợt chuyển này

- Tính năng mới, trừ những gì khách duyệt qua sổ góp ý và đã đưa vào spec.
- AI (đọc ảnh phiếu, ra lệnh bằng lời): để sau.
- Nhiều cửa hàng dùng chung một hệ thống.
- Đổi giao diện (bản thiết kế lại đang tạm gác trên nhánh `redesign`).

## Coi là thất bại, dù app vẫn chạy

- Số tồn kho, công nợ, tồn quỹ, vốn, lãi lỗ, lương **lệch** so với app cũ trên cùng một bộ dữ liệu.
- Người không có quyền vẫn ghi được dữ liệu khi gọi thẳng vào server.

Hai điều này được canh bằng test: **golden master** (chụp số liệu của app cũ, mọi bản sau phải ra y hệt) và test API server.

## Lộ trình: 4 kế hoạch

Mỗi kế hoạch xong là có phần mềm chạy được.

| # | Kế hoạch | Xong khi |
|---|---|---|
| 1 | Nền tảng test (TDD) + golden master ([kế hoạch](superpowers/plans/2026-12-18-kamy-01-nen-tang.md)) | `npm test` chạy test server, golden master của app cũ, test 2 tính năng mới (tạo mã liên tục, nhớ giá theo khách), tất cả xanh; có tài liệu dự án, `CLAUDE.md`, 2 skill; gộp vào nhánh `dev` |
| 2 ✅ | Tách `index.html` thành mã nguồn trong `web/` ([kế hoạch](superpowers/plans/2026-12-18-kamy-02-tach-index.md)) | Golden master và ảnh chụp giao diện của bản tách khớp 100% bản cũ; các hàm nghiệp vụ có unit test; demo không bị ảnh hưởng |
| 3 ✅ | Bảo mật phía server: quyền chi tiết theo nhân viên, PIN kiểm tra ở server, giới hạn số lần đăng nhập | Test chứng minh nhân viên thiếu quyền bị chặn khi gọi thẳng API; `/security-review` không còn mục nghiêm trọng |
| 4 (mã xong 19/12/2026, chờ dựng site) | Bản thật trên Hostinger: dời server sang `server/`, site riêng, MySQL riêng, sao lưu theo lịch, chuyển dữ liệu thật ([kế hoạch](superpowers/plans/2026-12-19-kamy-04-ban-that.md)) | Khôi phục file sao lưu thật, đối chiếu [kiểm thử](04-KIEM-THU.md) mục H khớp số; chạy song song vài ngày |

## Đọc tiếp

| Tài liệu | Nội dung |
|---|---|
| [01 – Spec chức năng](01-SPEC-CHUC-NANG.md) | Người dùng, phân quyền, PIN, từng màn hình |
| [02 – Nghiệp vụ, công thức](02-NGHIEP-VU-CONG-THUC.md) | Tồn kho, giá vốn, công nợ, vốn, quỹ, lãi lỗ, lương |
| [03 – Mô hình dữ liệu](03-MO-HINH-DU-LIEU.md) | Từng bảng và trường |
| [04 – Kiểm thử](04-KIEM-THU.md) | Danh sách ca kiểm thử, so khớp số |
| [05 – Kiến trúc](05-KIEN-TRUC.md) | Server, API, MySQL, biến môi trường, nhánh git, triển khai |
| [06 – Thiết kế DB](06-THIET-KE-DB.md) | Bảng, lịch sử bản ghi, VIEW báo cáo, nâng cấp, sao lưu |
| [Sổ góp ý của khách](PHAN-HOI-KHACH.md) | Góp ý trên demo và lỗi phát hiện khi viết test |
