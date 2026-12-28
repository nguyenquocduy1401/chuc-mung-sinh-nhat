/**
 * CẤU HÌNH TRANG WEB CHÚC MỪNG SINH NHẬT — PHƯƠNG ANH (07 / 01)
 * ----------------------------------------------------------------------
 * Sửa trực tiếp file này hoặc bấm nút "✏️ Tùy chỉnh" ở góc trên bên phải trang web.
 */

window.BIRTHDAY_CONFIG = {
  // Thông tin người nhận & người gửi
  recipientName: "Phương Anh",
  nickname: "Phương Anh đáng yêu nhất hệ mặt trời",
  senderName: "Tớ",
  age: 22,
  birthdayDate: "07 / 01",

  // Khóa mở thiệp bằng ngày sinh nhật
  requireBirthdayPasscode: true,
  // "any"   = nhập số / ngày sinh nhật bất kỳ đều mở được (tự hiển thị ngày đó lên thiệp)
  // "exact" = bắt buộc nhập đúng birthdayPasscode bên dưới
  passcodeMode: "any",
  birthdayPasscode: "07/01",

  // Lời dẫn mở đầu & câu thơ khoảng lặng sau khi thổi nến
  heroSubtitle:
    "Hôm nay 07/01 là ngày thật đặc biệt — ngày Phương Anh nhất định phải được dịu dàng và ăn mừng.",
  interludeLine1: "Một năm nữa lại nhẹ nhàng đi qua...",
  interludeLine2: "nhưng Phương Anh không đi qua tuổi mới một mình đâu.",

  // 4 tấm thiệp điều ước (mỗi thiệp mang một loài hoa riêng)
  wishOptions: [
    "Hạnh phúc hơn",
    "Bình yên hơn",
    "Khỏe mạnh hơn",
    "Rực rỡ & thành công hơn"
  ],

  // Bộ 9 loài hoa giấy mỹ thuật cho từng lá thiệp khi mở ảnh trong Trái Tim
  flowerProfiles: [
    {
      id: "cam-chuong",
      image: "images/flowers/flower-cam-chuong.jpg",
      name: "Hoa Cẩm Chướng",
      subtitle: "Dianthus · Loài Hoa Tháng Một Của Phương Anh",
      sec1Title: "Loài hoa sinh nhật tháng 1",
      sec1Body:
        "Hoa Cẩm Chướng là loài hoa đại diện cho những người sinh tháng Một — biểu tượng của sự dịu dàng, kiên cường và một trái tim luôn ấm áp giữa tiết trời đầu năm.",
      sec2Title: "Lời chúc ngày 07 / 01 gửi Phương Anh",
      sec2Body:
        "Chúc mừng sinh nhật Phương Anh! Mong tuổi mới mang đến cho Phương Anh thật nhiều dịu dàng, những buổi sáng nắng nhẹ và một năm bình an tròn vẹn bên những người thương yêu.",
      quote:
        "“Giữa những ngày đầu tháng Một se lạnh, sự xuất hiện của Phương Anh luôn là điều ấm áp nhất.”"
    },
    {
      id: "cam-tu-cau",
      image: "images/flowers/flower-cam-tu-cau.jpg",
      name: "Hoa Cẩm Tú Cầu",
      subtitle: "Hydrangea · Lòng Biết Ơn Chân Thành",
      sec1Title: "Văn hóa Nhật Bản (Hanakotoba)",
      sec1Body:
        "Từng cánh hoa nhỏ kết thành một đóa tròn đầy — biểu tượng của lòng biết ơn chân thành và những tình cảm sâu sắc, lặng lẽ nhưng bền lâu theo năm tháng.",
      sec2Title: "Lời chúc gửi Phương Anh",
      sec2Body:
        "Cảm ơn Phương Anh vì đã luôn mang đến những năng lượng thật đẹp cho mọi người xung quanh. Chúc tuổi mới của Phương Anh luôn đầy ắp tiếng cười và những điều ngọt ngào nhất.",
      quote:
        "“Cùng một đóa hoa, nhưng lời nhắn ấm áp gửi Phương Anh mới là điều làm nên ý nghĩa trọn vẹn nhất.”"
    },
    {
      id: "huong-duong",
      image: "images/flowers/flower-huong-duong.jpg",
      name: "Hoa Hướng Dương",
      subtitle: "Helianthus · Ánh Nắng & Niềm Tin Rực Rỡ",
      sec1Title: "Luôn hướng về phía mặt trời",
      sec1Body:
        "Hoa Hướng Dương tượng trưng cho niềm lạc quan, sự tự tin và nguồn năng lượng tích cực — dù ngày nắng hay ngày mây, vẫn luôn giữ được sắc vàng rực rỡ của riêng mình.",
      sec2Title: "Lời chúc gửi Phương Anh",
      sec2Body:
        "Chúc Phương Anh bước sang tuổi mới thật tự tin trên mọi chặng đường sắp tới, luôn gặp may mắn, chạm tới mọi ước mơ và giữ mãi nụ cười tươi như nắng sớm.",
      quote:
        "“Mong Phương Anh mãi rực rỡ theo cách dịu dàng và kiêu hãnh nhất của riêng mình.”"
    },
    {
      id: "mau-don",
      image: "images/flowers/flower-mau-don.jpg",
      name: "Hoa Mẫu Đơn",
      subtitle: "Paeonia · Viên Mãn & Duyên Dáng",
      sec1Title: "Nữ hoàng của những đóa hoa",
      sec1Body:
        "Với hàng chục lớp cánh mềm xếp chồng tinh tế, Hoa Mẫu Đơn mang thông điệp của sự may mắn, viên mãn và vẻ đẹp thanh lịch, ngọt ngào không thể rời mắt.",
      sec2Title: "Lời chúc gửi Phương Anh",
      sec2Body:
        "Chúc Phương Anh một tuổi mới thật rạng ngời, đi đâu cũng được yêu quý, làm gì cũng thuận lợi và lúc nào cũng thấy tự hào về phiên bản tuyệt vời của chính mình.",
      quote:
        "“Xứng đáng với những điều đẹp đẽ nhất — hôm nay 07/01 và cả 365 ngày phía trước.”"
    },
    {
      id: "linh-lan",
      image: "images/flowers/flower-linh-lan.jpg",
      name: "Hoa Linh Lan",
      subtitle: "Convallaria · Hạnh Phúc Trở Về",
      sec1Title: "Chiếc chuông nhỏ mang tin vui",
      sec1Body:
        "Trong ngôn ngữ các loài hoa, Hoa Linh Lan được mệnh danh là “sự trở lại của hạnh phúc” — giản dị, tinh khôi nhưng mang đến cảm giác an yên ngay từ ánh nhìn đầu tiên.",
      sec2Title: "Lời chúc gửi Phương Anh",
      sec2Body:
        "Mong mỗi ngày trong năm mới của Phương Anh đều có ít nhất một lý do nhỏ để mỉm cười, đủ khỏe mạnh để đi đến những nơi mình thích và luôn được bình yên vỗ về.",
      quote:
        "“Hạnh phúc đôi khi chỉ là một buổi chiều thật nhẹ và một nụ cười thật trong.”"
    },
    {
      id: "luu-ly",
      image: "images/flowers/flower-luu-ly.jpg",
      name: "Hoa Lưu Ly",
      subtitle: "Myosotis · Xin Đừng Quên Những Ngày Đẹp",
      sec1Title: "Ngôn ngữ của ký ức dịu êm",
      sec1Body:
        "Những cánh hoa xanh biếc nhỏ xíu như mảnh trời trong vắt — Hoa Lưu Ly là lời nhắc nhớ dịu dàng về những kỷ niệm quý giá và những người luôn trân trọng ta.",
      sec2Title: "Lời chúc gửi Phương Anh",
      sec2Body:
        "Dù thời gian có trôi nhanh thế nào, mong Phương Anh luôn lưu giữ thật nhiều khoảnh khắc đáng nhớ trong tuổi mới và biết rằng luôn có người chúc Phương Anh thật hạnh phúc.",
      quote:
        "“Những khoảnh khắc đẹp nhất luôn xứng đáng được cất giữ cẩn thận như một đóa hoa ép.”"
    },
    {
      id: "tulip",
      image: "images/flowers/flower-tulip.jpg",
      name: "Hoa Tulip Phấn",
      subtitle: "Tulipa · Dịu Dàng & Khởi Đầu Mới",
      sec1Title: "Vẻ đẹp tinh tế không phô trương",
      sec1Body:
        "Hoa Tulip hồng phấn là biểu tượng của sự quan tâm ân cần, niềm vui giản dị và một chương mới đầy hứa hẹn đang mở ra trước mắt.",
      sec2Title: "Lời chúc gửi Phương Anh",
      sec2Body:
        "Chúc tuổi mới của Phương Anh khởi đầu thật êm đềm, mọi kế hoạch ấp ủ đều nở hoa đúng lúc và mỗi ngày trôi qua đều nhẹ nhàng như cánh tulip đón nắng.",
      quote:
        "“Một chương mới bắt đầu vào ngày 07/01 — chúc Phương Anh viết nên thật nhiều trang rực rỡ.”"
    },
    {
      id: "cuc-hoa-mi",
      image: "images/flowers/flower-cuc-hoa-mi.jpg",
      name: "Hoa Cúc Họa Mi",
      subtitle: "Bellis Perennis · Thuần Khiết & Vô Tư",
      sec1Title: "Đóa hoa của những ngày trong trẻo",
      sec1Body:
        "Cúc Họa Mi nở nhẹ nhàng với cánh trắng nhụy vàng, gợi nhớ đến sự hồn nhiên, chân thành và cảm giác thảnh thơi không vướng bận âu lo.",
      sec2Title: "Lời chúc gửi Phương Anh",
      sec2Body:
        "Chúc Phương Anh dù bận rộn đến đâu vẫn luôn dành được khoảng trời riêng để nghỉ ngơi, uống ly matcha mình thích và tận hưởng những niềm vui thật trong trẻo.",
      quote:
        "“Giữa thế giới vội vã, chúc Phương Anh lúc nào cũng giữ được nét trong trẻo của riêng mình.”"
    },
    {
      id: "oai-huong",
      image: "images/flowers/flower-oai-huong.jpg",
      name: "Hoa Oải Hương",
      subtitle: "Lavandula · Bình Yên & Thư Thái",
      sec1Title: "Hương thơm xoa dịu mọi mỏi mệt",
      sec1Body:
        "Sắc tím trầm dịu của Oải Hương từ lâu đã gắn liền với sự thư thái, may mắn và cảm giác tĩnh tại — như một lời chúc an nhiên gửi đến người trân quý.",
      sec2Title: "Lời chúc gửi Phương Anh",
      sec2Body:
        "Mong mọi muộn phiền của năm cũ đều khép lại thật nhẹ, để tuổi mới của Phương Anh chỉ còn lại những giấc ngủ ngon, những chuyến đi vui và thật nhiều bình yên.",
      quote:
        "“Mong thế giới này luôn đối xử với Phương Anh bằng tất cả sự dịu dàng nhất.”"
    }
  ],

  // 29 ảnh kỷ niệm của Phương Anh ghép kín Trái Tim 69 ô
  bannerPhotos: [
    { image: "images/photo-01.jpg", caption: "Happy special day 07/01 🌻" },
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
    { image: "images/photo-22.jpg", caption: "Góc quán ấm áp ngày đầu năm" },
    { image: "images/photo-23.jpg", caption: "Hương bánh thơm ngày se lạnh 🥐" },
    { image: "images/photo-24.jpg", caption: "Váy vàng dịu dàng như nắng 🌼" },
    { image: "images/photo-25.jpg", caption: "Buổi tối thật vui & đáng nhớ 🥂" },
    { image: "images/photo-26.jpg", caption: "Một ngày thật nhẹ nhàng ✨" },
    { image: "images/photo-27.jpg", caption: "Kỷ niệm mùa hạ rực rỡ" },
    { image: "images/photo-28.jpg", caption: "Lưu giữ thanh xuân tươi đẹp 💛" },
    { image: "images/photo-29.jpg", caption: "Luôn rạng rỡ như thế này nhé Phương Anh 💖" }
  ],

  // Bó hoa chuyển động
  bouquetImage: "images/bouquet.png",
  bouquetTitle: "Tặng Phương Anh bó hoa xinh nhất hôm nay 💐",
  bouquetMessage:
    "Chúc Phương Anh tuổi mới luôn rạng rỡ, ngọt ngào và bình yên như những đóa hoa này nhé!",

  // Lá thư mặc định (nếu chỉnh tay trong mục Tùy chỉnh sẽ ưu tiên hiển thị nội dung này)
  letterTitle: "Gửi Phương Anh,",
  letterBody:
    "Chúc mừng sinh nhật Phương Anh ngày 07/01! Cảm ơn Phương Anh vì đã xuất hiện và khiến những ngày bình thường trở nên ấm áp và đáng nhớ hơn rất nhiều.\n\nBước sang tuổi mới, mong mọi điều dịu dàng nhất sẽ luôn tìm đến Phương Anh — đủ khỏe mạnh để đi đến nơi mình thích, đủ bình yên giữa những ngày bận rộn và luôn giữ được nụ cười rạng rỡ này."
};
