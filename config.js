/**
 * CẤU HÌNH TRANG WEB CHÚC MỪNG SINH NHẬT (PHIÊN BẢN ÁNH NẾN & SAO BĂNG)
 * ----------------------------------------------------------------------
 * Sửa trực tiếp file này hoặc bấm nút "✏️ Tùy chỉnh" ở góc trên bên phải trang web.
 */

window.BIRTHDAY_CONFIG = {
  // Thông tin người nhận & người gửi
  recipientName: "Minh Anh",
  nickname: "cậu bạn đáng yêu nhất hệ mặt trời",
  senderName: "Tớ",
  age: 20,
  birthdayDate: "28 / 12",

  // Khóa mở thiệp bằng ngày sinh nhật
  requireBirthdayPasscode: true,
  // "any"   = nhập số / ngày sinh nhật bất kỳ đều mở được (tự hiển thị ngày đó lên thiệp)
  // "exact" = bắt buộc nhập đúng birthdayPasscode bên dưới
  passcodeMode: "any",
  birthdayPasscode: "28/12",

  // Lời dẫn mở đầu & câu thơ khoảng lặng sau khi thổi nến
  heroSubtitle: "Hôm nay là ngày thật đặc biệt — ngày cậu nhất định phải được dịu dàng và ăn mừng.",
  interludeLine1: "Một năm nữa lại nhẹ nhàng đi qua...",
  interludeLine2: "nhưng cậu không đi qua tuổi mới một mình đâu.",

  // 4 thẻ điều ước ở chương Chọn Điều Ước
  wishOptions: [
    "Hạnh phúc hơn",
    "Bình yên hơn",
    "Khỏe mạnh hơn",
    "Rực rỡ & thành công hơn"
  ],

  // Banner dây đèn treo 5 ảnh kỷ niệm phía trên bó hoa
  bannerPhotos: [
    { image: "", caption: "Khoảnh khắc #1" },
    { image: "", caption: "Khoảnh khắc #2" },
    { image: "", caption: "Khoảnh khắc #3" },
    { image: "", caption: "Khoảnh khắc #4" },
    { image: "", caption: "Khoảnh khắc #5" }
  ],

  // Bó hoa chuyển động
  bouquetImage: "images/bouquet.png",
  bouquetTitle: "Tặng cậu bó hoa xinh nhất hôm nay 💐",
  bouquetMessage:
    "Chúc cậu tuổi mới luôn rạng rỡ, ngọt ngào và bình yên như những đóa hoa này nhé!",

  // Lá thư tay đánh máy từng chữ
  letterTitle: "Gửi cậu,",
  letterBody:
    "Chúc mừng sinh nhật! Cảm ơn cậu vì đã xuất hiện và khiến những ngày bình thường trở nên ấm áp và đáng nhớ hơn rất nhiều.\n\nBước sang tuổi mới, mong mọi điều dịu dàng nhất sẽ luôn tìm đến cậu — đủ khỏe mạnh để đi đến nơi cậu thích, đủ bình yên giữa những ngày bận rộn và luôn giữ được nụ cười rạng rỡ này.\n\nDù thời gian có trôi nhanh thế nào, mong cậu nhớ rằng luôn có một người ở đây chúc cậu thật nhiều hạnh phúc mỗi ngày."
};
