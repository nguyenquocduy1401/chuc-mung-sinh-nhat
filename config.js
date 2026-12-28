/**
 * CẤU HÌNH TRANG WEB CHÚC MỪNG SINH NHẬT
 * ---------------------------------------
 * Bạn có thể sửa trực tiếp thông tin ở file này,
 * HOẶC bấm nút "Tùy chỉnh" ở góc phải trên trang web rồi tải file config.js mới về ghi đè.
 */

window.BIRTHDAY_CONFIG = {
  // Tên người bạn thân nhận lời chúc
  recipientName: "Minh Anh",

  // Biệt danh thân mật (hiện trên phong bì và lời chào)
  nickname: "cậu bạn đáng yêu nhất hệ mặt trời",

  // Tuổi mới
  age: 20,

  // Ngày sinh nhật hiển thị trên thiệp
  birthdayDate: "28 / 12",

  // Khóa mở thiệp bằng ngày sinh nhật (true = hiện ô nhập ngày sinh nhật trước khi mở)
  requireBirthdayPasscode: true,

  // Chế độ kiểm tra:
  // "any"   = nhập bất kỳ số / ngày sinh nhật nào cũng mở được (và tự hiển thị ngày đó lên thiệp nếu hợp lệ)
  // "exact" = bắt buộc nhập đúng với birthdayPasscode bên dưới mới mở được
  passcodeMode: "any",

  // Ngày sinh nhật mở khóa (chỉ dùng khi passcodeMode là "exact")
  birthdayPasscode: "28/12",

  // Dòng lời chào dưới tiêu đề Chúc Mừng Sinh Nhật
  heroSubtitle: "Chào tuổi mới thật rực rỡ, bình an và ngập tràn tiếng cười nhé!",

  // Banner dây treo 5 ảnh kỷ niệm phía trên bó hoa
  // Bấm "✏️ Tùy chỉnh" để chọn ảnh từ máy, hoặc chép ảnh vào thư mục images/ rồi điền "images/anh1.jpg"
  bannerPhotos: [
    { image: "", caption: "Khoảnh khắc #1" },
    { image: "", caption: "Khoảnh khắc #2" },
    { image: "", caption: "Khoảnh khắc #3" },
    { image: "", caption: "Khoảnh khắc #4" },
    { image: "", caption: "Khoảnh khắc #5" }
  ],

  // Bó hoa chuyển động trung tâm
  bouquetImage: "images/bouquet.png",
  bouquetTitle: "Tặng cậu bó hoa xinh nhất hôm nay 💐",
  bouquetMessage:
    "Chúc cậu tuổi mới luôn rạng rỡ, ngọt ngào và bình yên như những đóa hoa này nhé!"
};
