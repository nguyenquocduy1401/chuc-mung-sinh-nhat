# 🎂 Hướng Dẫn Sử Dụng & Chỉnh Sửa Trang Web Chúc Mừng Sinh Nhật

Trang web chạy hoàn toàn độc lập bằng HTML/CSS/JS thuần, không cần cài đặt gì thêm.

## 1. Cách mở trang web ngay lập tức
- Mở thư mục `chuc-mung-sinh-nhat` và **nhấp đúp vào file `index.html`** để mở bằng Chrome / Edge / Safari.
- Nếu muốn thử tính năng **Thổi nến bằng Micro**, trình duyệt thường yêu cầu chạy qua máy chủ cục bộ (`localhost`) hoặc tải lên mạng (`https://`).

## 2. Hai cách đổi tên, tuổi, lời chúc và ảnh kỷ niệm

### Cách 1: Chỉnh sửa trực tiếp trên giao diện (Nhanh nhất)
1. Mở `index.html`, bấm nút **`✏️ Tùy chỉnh`** ở góc trên bên phải.
2. Điền tên bạn thân, tuổi mới, biệt danh, lời chúc và chọn ảnh trực tiếp từ máy tính/điện thoại.
3. Bấm **`Lưu & Áp dụng ✨`** để xem kết quả ngay.
4. Nếu muốn lưu cố định vào thư mục web để gửi cho bạn bè hoặc đưa lên mạng: bấm **`💾 Tải file config.js`** rồi chép đè lên file `config.js` cũ trong thư mục này.

### Cách 2: Chỉnh sửa trực tiếp file `config.js`
1. Mở file `config.js` bằng Notepad hoặc VS Code.
2. Sửa các dòng `recipientName`, `age`, `birthdayDate`, `senderName`, `letterBody`, `miniWishes`...
3. Để gắn ảnh thật theo đường dẫn file: tạo thư mục `images/` cạnh `index.html`, chép ảnh vào đó rồi điền `"images/anh1.jpg"` vào mục `image` trong `memories`.

## 3. Cách gửi trang web cho bạn bè (miễn phí, cực dễ)
- **Netlify Drop**: Vào `https://app.netlify.com/drop`, kéo thả nguyên thư mục `chuc-mung-sinh-nhat` vào là có ngay đường link `https://...` đẹp để gửi cho bạn thân (hỗ trợ cả thổi nến bằng micro trên điện thoại!).
- **GitHub Pages**: Đưa thư mục này lên một repository GitHub và bật GitHub Pages.
- Khi đã đưa lên mạng, bạn còn có thể dùng nút **`🔗 Sao chép link gửi tặng`** trong bảng Tùy chỉnh để tạo link mang sẵn tên & lời chúc cá nhân hóa (nút Tùy chỉnh sẽ tự động ẩn gọn gàng khi người nhận mở link!).
