/**
 * CẤU HÌNH TRANG WEB CHÚC MỪNG SINH NHẬT (PHIÊN BẢN ÁNH NẾN & SAO BĂNG)
 * ----------------------------------------------------------------------
 * Sửa trực tiếp file này hoặc bấm nút "✏️ Tùy chỉnh" ở góc trên bên phải trang web.
 */

window.BIRTHDAY_CONFIG = {
  // Thông tin người nhận & người gửi
  recipientName: "Phương Anh",
  nickname: "cậu bạn đáng yêu nhất hệ mặt trời",
  senderName: "Tớ",
  age: 22,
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

  // 4 tấm thiệp điều ước ở chương Chọn Điều Ước
  wishOptions: [
    "Hạnh phúc hơn",
    "Bình yên hơn",
    "Khỏe mạnh hơn",
    "Rực rỡ & thành công hơn"
  ],

  // 29 ảnh kỷ niệm từ @_phwnq.anhh ghép kín Trái Tim 69 ô
  bannerPhotos: [
    { image: "images/photo-01.jpg", caption: "Happy special day 🌻" },
    { image: "images/photo-02.jpg", caption: "Chapter 22: Tốt nghiệp thật rực rỡ 🎓" },
    { image: "images/photo-03.jpg", caption: "Matcha day 🍵✨" },
    { image: "images/photo-04.jpg", caption: "Deja vu… ☕" },
    { image: "images/photo-05.jpg", caption: "Khung cửa nhỏ giữa rừng xanh 🌿" },
    { image: "images/photo-06.jpg", caption: "Mùa hoa tím thật dịu dàng 💜" },
    { image: "images/photo-07.jpg", caption: "Một chiều nắng nghiêng qua khung cửa" },
    { image: "images/photo-08.jpg", caption: "Bình yên giữa đồi xanh gió mát 🍃" },
    { image: "images/photo-09.jpg", caption: "Góc nhỏ thảnh thơi" },
    { image: "images/photo-10.jpg", caption: "Giữa cánh đồng xanh rì 🎧" },
    { image: "images/photo-11.jpg", caption: "Ngày mưa nhẹ thật thơ ☔" },
    { image: "images/photo-12.jpg", caption: "Ban công gỗ nhìn ra thung lũng" },
    { image: "images/photo-13.jpg", caption: "Ô cửa tam giác ngắm đồi thông 🌲" },
    { image: "images/photo-14.jpg", caption: "Nụ cười rạng rỡ cùng ly matcha 🍓" },
    { image: "images/photo-15.jpg", caption: "Bữa tối ấm áp bên ánh đèn" },
    { image: "images/photo-16.jpg", caption: "Khoảnh khắc dịu dàng cuối ngày ✨" },
    { image: "images/photo-17.jpg", caption: "Ngày gió se lạnh quàng khăn trắng 🧣" },
    { image: "images/photo-18.jpg", caption: "Hoàng hôn vàng bên mặt hồ 🌅" },
    { image: "images/photo-19.jpg", caption: "Áo xanh dịu dàng một buổi chiều" },
    { image: "images/photo-20.jpg", caption: "Nụ cười tươi như nắng sớm ☀️" },
    { image: "images/photo-21.jpg", caption: "Con đường nhỏ đầu năm mới 🌸" },
    { image: "images/photo-22.jpg", caption: "Góc quán ấm áp ngày cuối năm" },
    { image: "images/photo-23.jpg", caption: "Hương bánh thơm ngày se lạnh 🥐" },
    { image: "images/photo-24.jpg", caption: "Váy vàng dịu dàng như nắng 🌼" },
    { image: "images/photo-25.jpg", caption: "Buổi tối thật vui & đáng nhớ 🥂" },
    { image: "images/photo-26.jpg", caption: "Một ngày thật nhẹ nhàng ✨" },
    { image: "images/photo-27.jpg", caption: "Kỷ niệm mùa hạ rực rỡ" },
    { image: "images/photo-28.jpg", caption: "Lưu giữ thanh xuân tươi đẹp 💛" },
    { image: "images/photo-29.jpg", caption: "Luôn rạng rỡ như thế này nhé 💖" }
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
