# Route `/_blob/:id` (hiển thị ảnh)

App hiển thị mọi ảnh bằng `<img src="/_blob/<id đã encodeURIComponent>">`, với `id` do `assets.upload` trả về.
Với mẫu Firebase, `id` có dạng `kamyvai/1765...-abc123` và file nằm ở `assets/<id>` trong Storage.

Cách làm gợi ý (Cloud Function / Node, chạy cùng tên miền với web):

1. Nhận `GET /_blob/:id`, giải mã `id`.
2. Kiểm tra người xem đã đăng nhập (cookie phiên hoặc token). Ảnh chứng từ có số tiền, tên khách: không để công khai.
3. Tạo URL tải có hạn ngắn của Storage (signed URL 10 phút) rồi trả `302` sang URL đó, hoặc đọc file và trả thẳng với `Content-Type` ảnh.

Vì thẻ `<img>` không gửi được header `Authorization`, cần cookie phiên (Firebase session cookie) hoặc
sửa nhỏ trong shim/app để thay `/_blob/` bằng URL đã ký. Chọn một cách và ghi lại cho lần cập nhật app sau.
