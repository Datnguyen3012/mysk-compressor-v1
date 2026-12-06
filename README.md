# MYSK Compressor — V1

Website tĩnh dùng HTML, CSS, JavaScript và JSZip để:
- Nén nhiều tệp/thư mục thành một file ZIP.
- Giải nén file ZIP rồi đóng gói nội dung thành một ZIP mới để tải về.
- Xử lý trong trình duyệt; không upload tệp lên máy chủ của MYSK.

## Chạy trên máy

1. Giải nén `mysk-compressor-v1.zip`.
2. Mở thư mục `mysk-compressor`.
3. Mở `index.html` bằng Chrome, Edge hoặc Firefox.
4. Cần Internet để tải thư viện JSZip từ jsDelivr và font Google.

Có thể chạy bằng VS Code:
- Cài extension **Live Server**.
- Mở thư mục dự án trong VS Code.
- Nhấp phải `index.html` → **Open with Live Server**.

## Đưa website lên Internet bằng GitHub Pages

1. Tạo repository mới trên GitHub, ví dụ `mysk-compressor`.
2. Upload `index.html`, `style.css`, `app.js` (và README nếu muốn) lên thư mục gốc repository.
3. Vào **Settings → Pages**.
4. Trong **Build and deployment**, chọn **Deploy from a branch**.
5. Chọn branch `main`, folder `/(root)`, nhấn **Save**.
6. Đợi GitHub triển khai. Địa chỉ thường có dạng:
   `https://TEN-TAI-KHOAN.github.io/mysk-compressor/`

## Giới hạn V1

- Đây là công cụ ZIP, không phải thuật toán làm mọi loại file nhỏ đi hàng chục lần.
- ZIP dùng DEFLATE; ảnh/video đã nén, MP4, PDF tối ưu sẵn và file ZIP/RAR thường giảm ít.
- Chế độ “Tối đa” có thể chậm hơn và tốn RAM/CPU.
- Trình duyệt và thiết bị quyết định giới hạn kích thước tệp thực tế. Không nên xem V1 là giải pháp đáng tin cậy cho mọi tệp 1GB.
- Giải nén tạo một ZIP chứa nội dung đã bung ra để tải thuận tiện; V1 chưa ghi trực tiếp từng file vào thư mục máy tính.
- Thư viện JSZip được tải từ CDN, nên trang cần kết nối Internet khi mở.

## Cấu trúc

- `index.html` — cấu trúc giao diện.
- `style.css` — giao diện responsive.
- `app.js` — chọn tệp, nén, giải nén và tải kết quả.
