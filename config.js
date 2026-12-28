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

  // Dòng tiêu đề nhỏ phía trên bánh kem
  heroSubtitle: "Chào tuổi mới thật rực rỡ, bình an và ngập tràn tiếng cười nhé!",

  // Số lượng nến trên bánh kem (từ 3 đến 7 cây để bánh cân đối và đẹp nhất)
  candleCount: 5,

  // Bó hoa chuyển động phía dưới bánh kem
  bouquetImage: "images/bouquet.png",
  bouquetTitle: "Tặng cậu bó hoa xinh nhất hôm nay 💐",
  bouquetMessage:
    "Chúc cậu tuổi mới luôn rạng rỡ, ngọt ngào và bình yên như những đóa hoa này nhé!"
};
