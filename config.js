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

  // Tên người gửi
  senderName: "Người bạn thân của cậu",

  // Dòng tiêu đề nhỏ phía trên bánh kem
  heroSubtitle: "Chào tuổi mới thật rực rỡ, bình an và ngập tràn tiếng cười nhé!",

  // Số lượng nến trên bánh kem (từ 3 đến 7 cây để bánh cân đối và đẹp nhất)
  candleCount: 5,

  // Tiêu đề bức thư tay
  letterTitle: "Gửi Minh Anh thân mến,",

  // Nội dung lời chúc (có thể xuống dòng bằng \n\n cho từng đoạn)
  letterBody:
    "Chúc mừng sinh nhật cậu! Cảm ơn cậu vì suốt thời gian qua đã luôn ở bên, cùng mình chia sẻ biết bao câu chuyện vui buồn và những khoảnh khắc ngốc nghếch khó quên.\n\nBước sang tuổi mới, mình chúc cậu luôn giữ được nụ cười rạng rỡ này, sức khỏe thật tốt, làm gì cũng thuận lợi và gặp thật nhiều người tử tế trên mọi chặng đường sắp tới.\n\nDù sau này bận rộn đến đâu, nhớ là lúc nào cũng có mình ở đây sẵn sàng nghe cậu kể chuyện và cùng cậu đi ăn món ngon nha!",

  // Các lời chúc ngắn hiện dạng thẻ nhỏ dễ thương (bấm vào sẽ bắn tim & kim tuyến)
  miniWishes: [
    { icon: "✨", text: "Mọi điều ước đều thành thật" },
    { icon: "🍀", text: "May mắn gõ cửa mỗi ngày" },
    { icon: "🧁", text: "Ăn ngon, ngủ kỹ, luôn vui vẻ" },
    { icon: "🌈", text: "Tuổi mới rực rỡ & bình an" },
    { icon: "💛", text: "Tình bạn tụi mình mãi bền lâu" },
    { icon: "🌟", text: "Tỏa sáng theo cách của riêng cậu" }
  ],

  // Album ảnh kỷ niệm (Polaroid)
  // Để dùng ảnh thật của bạn: chép ảnh vào thư mục "images" rồi điền "images/ten-anh.jpg" vào trường image.
  // Hoặc để trống (image: "") để hiện khung minh họa pastel dễ thương có sẵn.
  memories: [
    {
      image: "",
      placeholderType: "coffee",
      caption: "Những buổi hẹn trà sữa cười đau cả bụng",
      date: "Kỷ niệm #01"
    },
    {
      image: "",
      placeholderType: "picnic",
      caption: "Một chiều nắng đẹp thật bình yên bên nhau",
      date: "Kỷ niệm #02"
    },
    {
      image: "",
      placeholderType: "sparkle",
      caption: "Hứa sẽ còn đi cùng nhau thật nhiều mùa sinh nhật nữa!",
      date: "Kỷ niệm #03"
    }
  ]
};
