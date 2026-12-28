/**
 * LOGIC TƯƠNG TÁC 7 CHƯƠNG CHO TRANG WEB CHÚC MỪNG SINH NHẬT
 * 0. Mở khóa ngày sinh nhật (mặc định nhập số nào cũng mở được) + Cuộn số tuổi mới
 * 1. Bánh kem ánh nến: Nhấn & giữ vòng vàng hoặc thổi bằng Micro
 * 2. Khoảng lặng thơ mộng (Blackout interlude)
 * 3. Chọn 1 điều ước sinh nhật (4 thẻ giấy treo)
 * 4. Banner dây đèn vàng treo 5 ảnh + Ken Burns Lightbox + Bó hoa chuyển động
 * 5. Lá thư tay đánh máy từng chữ + Ảnh dán góc + Thiệp khung vàng tổng kết
 * 6. Bầu trời sao băng & pháo hoa đêm (chạm đâu thả sao băng đó)
 */

(function () {
  const STORAGE_KEY = "birthday_web_custom_v2";
  const RING_CIRCUMFERENCE = 2 * Math.PI * 46; // 289.027

  const DEFAULT_CONFIG = deepClone(window.BIRTHDAY_CONFIG || {});
  const FALLBACK_FLOWERS = [
    {
      id: "cam-chuong",
      image: "images/flowers/flower-cam-chuong.jpg",
      name: "Hoa Cẩm Chướng",
      subtitle: "Dianthus · Loài Hoa Tháng Một Của Phương Anh",
      sec1Title: "Loài hoa sinh nhật tháng 1",
      sec1Body:
        "Hoa Cẩm Chướng là biểu tượng của sự dịu dàng, kiên cường và một trái tim luôn ấm áp giữa tiết trời đầu năm.",
      sec2Title: "Lời chúc sinh nhật",
      sec2Body:
        "Chúc Phương Anh tuổi mới thật nhiều dịu dàng, bình an và ngập tràn tiếng cười!",
      quote: "“Giữa những ngày đầu tháng Một se lạnh, sự xuất hiện của Phương Anh luôn là điều ấm áp nhất.”"
    }
  ];
  const FALLBACK_BANNER_PHOTOS = [
    { image: "", caption: "Khoảnh khắc #1" },
    { image: "", caption: "Khoảnh khắc #2" },
    { image: "", caption: "Khoảnh khắc #3" },
    { image: "", caption: "Khoảnh khắc #4" },
    { image: "", caption: "Khoảnh khắc #5" }
  ];
  const FALLBACK_WISHES = [
    "Hạnh phúc hơn",
    "Bình yên hơn",
    "Khỏe mạnh hơn",
    "Rực rỡ & thành công hơn"
  ];
  const SLOT_DECOR = [
    { icon: "📸", bg: "linear-gradient(135deg, #4b2334, #331624)" },
    { icon: "🌷", bg: "linear-gradient(135deg, #522933, #351822)" },
    { icon: "💖", bg: "linear-gradient(135deg, #4e223a, #2f1424)" },
    { icon: "✨", bg: "linear-gradient(135deg, #4a2a2d, #2d161b)" },
    { icon: "🎂", bg: "linear-gradient(135deg, #522536, #321522)" }
  ];
  const CHAPTER_LABELS = [
    "Thổi nến",
    "Khoảng lặng",
    "Điều ước",
    "Trái tim & Bó hoa",
    "Sao băng"
  ];

  let isGiftMode = false;
  let activeConfig = loadInitialConfig();
  let currentSceneIndex = 0;
  let hasUnlocked = false;
  let selectedWish = (activeConfig.wishOptions && activeConfig.wishOptions[0]) || FALLBACK_WISHES[0];
  let flowerCounter = 0;

  // Trạng thái giữ nến, châm lửa que diêm & micro
  let candleBlown = false;
  let candleLighting = false;
  let matchIgniteTimer = null;
  let matchDoneTimer = null;
  let holdStartTs = 0;
  let holdRafId = null;
  let micStream = null;
  let micAudioCtx = null;
  let micAnalyser = null;
  let micRafId = null;
  let blowFrames = 0;

  // Timer chuyển chương & đánh máy thư
  let interludeTimer = null;
  let wheelTimer = null;
  let typewriterTimer = null;
  let typewriterFullText = "";
  let typewriterDone = false;
  let wishSentToSky = false;

  // Trạng thái Lightbox & bản nháp Tùy chỉnh
  let lightboxIndex = 0;
  let draftBouquetImage = activeConfig.bouquetImage || "images/bouquet.png";
  let draftBannerPhotos = [];

  const els = {
    canvas: document.getElementById("fireworksCanvas"),
    nightStars: document.getElementById("nightStars"),
    fallingPetals: document.getElementById("fallingPetals"),
    chapterDots: document.getElementById("chapterDots"),

    musicToggleBtn: document.getElementById("musicToggleBtn"),
    musicBtnLabel: document.getElementById("musicBtnLabel"),
    fireworkBoostBtn: document.getElementById("fireworkBoostBtn"),
    openCustomizerBtn: document.getElementById("openCustomizerBtn"),

    // Chương 0: Mở khóa & Cuộn tuổi
    sceneUnlock: document.getElementById("sceneUnlock"),
    unlockCard: document.getElementById("unlockCard"),
    envelopeVisual: document.getElementById("envelopeVisual"),
    introRecipientName: document.getElementById("introRecipientName"),
    introNickname: document.getElementById("introNickname"),
    introUnlockForm: document.getElementById("introUnlockForm"),
    passcodeBox: document.getElementById("passcodeBox"),
    birthdayPasscodeInput: document.getElementById("birthdayPasscodeInput"),
    passcodeError: document.getElementById("passcodeError"),
    openCardBtn: document.getElementById("openCardBtn"),
    startWithMusicCheck: document.getElementById("startWithMusicCheck"),
    introCustomizeBtn: document.getElementById("introCustomizeBtn"),
    ageWheelStage: document.getElementById("ageWheelStage"),
    wheelName: document.getElementById("wheelName"),
    ageWheelTrack: document.getElementById("ageWheelTrack"),
    wheelDateNote: document.getElementById("wheelDateNote"),

    // Chương 1: Bánh kem nhấn giữ nến
    sceneCake: document.getElementById("sceneCake"),
    cakeKicker: document.getElementById("cakeKicker"),
    candleCakeStage: document.getElementById("candleCakeStage"),
    cakeDimLayer: document.getElementById("cakeDimLayer"),
    candleWarmHalo: document.getElementById("candleWarmHalo"),
    flyingMatchstick: document.getElementById("flyingMatchstick"),
    ignitionSparks: document.getElementById("ignitionSparks"),
    candleHoldTarget: document.getElementById("candleHoldTarget"),
    holdRingProgress: document.getElementById("holdRingProgress"),
    candleFlameCore: document.getElementById("candleFlameCore"),
    cakeAgeBadge: document.getElementById("cakeAgeBadge"),
    candlePrompt: document.getElementById("candlePrompt"),
    micMeterBox: document.getElementById("micMeterBox"),
    micBarFill: document.getElementById("micBarFill"),
    stopMicBtn: document.getElementById("stopMicBtn"),
    micBlowBtn: document.getElementById("micBlowBtn"),
    skipCakeBtn: document.getElementById("skipCakeBtn"),

    // Chương 2: Khoảng lặng
    sceneInterlude: document.getElementById("sceneInterlude"),
    interludeWrap: document.getElementById("interludeWrap"),
    interludeLine1: document.getElementById("interludeLine1"),
    interludeLine2: document.getElementById("interludeLine2"),

    // Chương 3: Chọn điều ước
    sceneWishes: document.getElementById("sceneWishes"),
    wishRecipientName: document.getElementById("wishRecipientName"),
    wishTagsGrid: document.getElementById("wishTagsGrid"),
    wishFeedback: document.getElementById("wishFeedback"),

    // Chương 4: Dây 5 ảnh & Bó hoa chuyển động
    sceneBouquet: document.getElementById("sceneBouquet"),
    heroAge: document.getElementById("heroAge"),
    heroDate: document.getElementById("heroDate"),
    heroName: document.getElementById("heroName"),
    heroSubtitle: document.getElementById("heroSubtitle"),
    heartMosaicGrid: document.getElementById("heartMosaicGrid"),
    scrollToBouquetBtn: document.getElementById("scrollToBouquetBtn"),
    heartAddPhotosBtn: document.getElementById("heartAddPhotosBtn"),
    bouquetStage: document.getElementById("bouquetStage"),
    bouquetPetals: document.getElementById("bouquetPetals"),
    bouquetInteractive: document.getElementById("bouquetInteractive"),
    bouquetParallax: document.getElementById("bouquetParallax"),
    bouquetImg: document.getElementById("bouquetImg"),
    bouquetTitle: document.getElementById("bouquetTitle"),
    bouquetMessage: document.getElementById("bouquetMessage"),
    acceptBouquetBtn: document.getElementById("acceptBouquetBtn"),
    flowerCount: document.getElementById("flowerCount"),
    goldSummaryCard: document.getElementById("goldSummaryCard"),
    summaryDate: document.getElementById("summaryDate"),
    summaryName: document.getElementById("summaryName"),
    summarySender: document.getElementById("summarySender"),
    summaryWishInline: document.getElementById("summaryWishInline"),
    goToSkyBtn: document.getElementById("goToSkyBtn"),

    // Chương 5: Bầu trời sao băng
    sceneSky: document.getElementById("sceneSky"),
    meteorLayer: document.getElementById("meteorLayer"),
    wishStarLauncher: document.getElementById("wishStarLauncher"),
    launchStarBtn: document.getElementById("launchStarBtn"),
    skyWishQuote: document.getElementById("skyWishQuote"),
    skyPromptText: document.getElementById("skyPromptText"),
    skySentBox: document.getElementById("skySentBox"),
    skySentWishQuote: document.getElementById("skySentWishQuote"),
    skyBackToBouquetBtn: document.getElementById("skyBackToBouquetBtn"),
    restartJourneyBtn: document.getElementById("restartJourneyBtn"),

    // Hộp Thiệp Giấy Mỹ Thuật Loài Hoa (mở khi bấm vào từng ảnh trong Trái Tim)
    lightboxModal: document.getElementById("lightboxModal"),
    closeLightboxBtn: document.getElementById("closeLightboxBtn"),
    lightboxPrevBtn: document.getElementById("lightboxPrevBtn"),
    lightboxNextBtn: document.getElementById("lightboxNextBtn"),
    photoLetterCounter: document.getElementById("photoLetterCounter"),
    deckleLetter: document.getElementById("deckleLetter"),
    letterFlowerImg: document.getElementById("letterFlowerImg"),
    letterFlowerName: document.getElementById("letterFlowerName"),
    letterFlowerSubtitle: document.getElementById("letterFlowerSubtitle"),
    letterSec1Title: document.getElementById("letterSec1Title"),
    letterSec1Body: document.getElementById("letterSec1Body"),
    letterSec3Title: document.getElementById("letterSec3Title"),
    letterFlowerQuote: document.getElementById("letterFlowerQuote"),
    letterColophon: document.getElementById("letterColophon"),
    letterPolaroid: document.getElementById("letterPolaroid"),
    letterPolaroidImg: document.getElementById("letterPolaroidImg"),
    letterDateTop: document.getElementById("letterDateTop"),
    lightboxCaption: document.getElementById("lightboxCaption"),
    letterTitle: document.getElementById("letterTitle"),
    letterTypedBody: document.getElementById("letterTypedBody"),
    letterSignature: document.getElementById("letterSignature"),
    letterSkipHint: document.getElementById("letterSkipHint"),

    // Bảng tùy chỉnh
    customizerModal: document.getElementById("customizerModal"),
    closeCustomizerBtn: document.getElementById("closeCustomizerBtn"),
    customizerForm: document.getElementById("customizerForm"),
    inputRecipientName: document.getElementById("inputRecipientName"),
    inputAge: document.getElementById("inputAge"),
    inputNickname: document.getElementById("inputNickname"),
    inputSenderName: document.getElementById("inputSenderName"),
    inputDate: document.getElementById("inputDate"),
    inputHeroSubtitle: document.getElementById("inputHeroSubtitle"),
    inputRequirePasscode: document.getElementById("inputRequirePasscode"),
    passcodeSettingsGroup: document.getElementById("passcodeSettingsGroup"),
    inputPasscodeMode: document.getElementById("inputPasscodeMode"),
    passcodeSettingField: document.getElementById("passcodeSettingField"),
    inputBirthdayPasscode: document.getElementById("inputBirthdayPasscode"),
    batchBannerPhotosInput: document.getElementById("batchBannerPhotosInput"),
    addBannerPhotoBtn: document.getElementById("addBannerPhotoBtn"),
    bannerPhotoEditorList: document.getElementById("bannerPhotoEditorList"),
    inputBouquetTitle: document.getElementById("inputBouquetTitle"),
    inputBouquetMessage: document.getElementById("inputBouquetMessage"),
    inputBouquetFile: document.getElementById("inputBouquetFile"),
    resetBouquetImgBtn: document.getElementById("resetBouquetImgBtn"),
    inputLetterTitle: document.getElementById("inputLetterTitle"),
    inputLetterBody: document.getElementById("inputLetterBody"),
    downloadConfigBtn: document.getElementById("downloadConfigBtn"),
    copyShareLinkBtn: document.getElementById("copyShareLinkBtn"),
    shareFeedback: document.getElementById("shareFeedback"),
    resetDefaultBtn: document.getElementById("resetDefaultBtn")
  };

  const SCENE_LIST = [
    els.sceneUnlock,
    els.sceneCake,
    els.sceneInterlude,
    els.sceneWishes,
    els.sceneBouquet,
    els.sceneSky
  ];

  /* ============================================================
     TIỆN ÍCH DỮ LIỆU & MÃ HÓA LINK GỬI TẶNG
     ============================================================ */

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function utf8ToBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function base64UrlToUtf8(b64url) {
    let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  function loadInitialConfig() {
    let merged = deepClone(DEFAULT_CONFIG);

    // Chế độ chỉ xem (quét QR ?view=1 hoặc link gửi tặng #gift=...) -> khóa hoàn toàn mọi chỉnh sửa
    const params = new URLSearchParams(window.location.search || "");
    const viewOnlyParam =
      params.get("view") === "1" ||
      params.get("mode") === "gift" ||
      params.get("readonly") === "1";

    if (viewOnlyParam) {
      isGiftMode = true;
    } else {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          // Nếu bản lưu cũ chỉ chứa các khung ảnh trống thì vẫn ưu tiên dùng bộ ảnh thật mới trong config.js
          const savedHasRealPhotos =
            Array.isArray(parsed.bannerPhotos) &&
            parsed.bannerPhotos.some((p) => p && p.image && p.image.trim());
          const defaultHasRealPhotos =
            Array.isArray(DEFAULT_CONFIG.bannerPhotos) &&
            DEFAULT_CONFIG.bannerPhotos.some((p) => p && p.image && p.image.trim());
          if (!savedHasRealPhotos && defaultHasRealPhotos) {
            delete parsed.bannerPhotos;
          }
          merged = { ...merged, ...parsed };
        }
      } catch (_) {}
    }

    const hash = window.location.hash || "";
    if (hash.startsWith("#gift=")) {
      try {
        const encoded = hash.slice("#gift=".length);
        const giftData = JSON.parse(base64UrlToUtf8(encoded));
        merged = { ...merged, ...giftData };
        isGiftMode = true;
      } catch (_) {}
    }

    return merged;
  }

  function saveConfigToStorage(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (_) {}
  }

  function getBannerPhotos(cfg) {
    if (Array.isArray(cfg.bannerPhotos) && cfg.bannerPhotos.length > 0) {
      return cfg.bannerPhotos;
    }
    if (Array.isArray(DEFAULT_CONFIG.bannerPhotos) && DEFAULT_CONFIG.bannerPhotos.length > 0) {
      return DEFAULT_CONFIG.bannerPhotos;
    }
    return FALLBACK_BANNER_PHOTOS;
  }

  /* ============================================================
     QUẢN LÝ CHUYỂN CHƯƠNG (7 CHƯƠNG) & TIẾN TRÌNH CHẤM VÀNG
     ============================================================ */

  function buildChapterDots() {
    els.chapterDots.innerHTML = "";
    CHAPTER_LABELS.forEach((label, idx) => {
      const sceneIdx = idx + 1; // 1..6 (sau màn mở khóa)
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "chapter-dot";
      dot.title = label;
      dot.setAttribute("aria-label", `Đi đến chương: ${label}`);
      dot.dataset.target = String(sceneIdx);
      dot.addEventListener("click", () => {
        goToScene(sceneIdx);
      });
      els.chapterDots.appendChild(dot);
    });
  }

  function syncChapterDots() {
    els.chapterDots.classList.toggle("hidden", !hasUnlocked || currentSceneIndex === 0);
    els.chapterDots.querySelectorAll(".chapter-dot").forEach((dot) => {
      const target = Number(dot.dataset.target);
      dot.classList.toggle("is-current", target === currentSceneIndex);
    });
  }

  function clearSceneTimers() {
    if (interludeTimer) {
      clearTimeout(interludeTimer);
      interludeTimer = null;
    }
    if (wheelTimer) {
      clearTimeout(wheelTimer);
      wheelTimer = null;
    }
    if (typewriterTimer) {
      clearTimeout(typewriterTimer);
      typewriterTimer = null;
    }
    if (matchIgniteTimer) {
      clearTimeout(matchIgniteTimer);
      matchIgniteTimer = null;
    }
    if (matchDoneTimer) {
      clearTimeout(matchDoneTimer);
      matchDoneTimer = null;
    }
    stopMicListening();
    cancelCandleHold();
  }

  function goToScene(index) {
    clearSceneTimers();
    // Đảm bảo mở khóa cuộn trang nếu có modal đang mở trước đó
    if (els.lightboxModal) els.lightboxModal.classList.add("hidden");
    if (els.customizerModal) els.customizerModal.classList.add("hidden");
    document.body.classList.remove("modal-open");

    currentSceneIndex = Math.max(0, Math.min(SCENE_LIST.length - 1, index));

    SCENE_LIST.forEach((sec, idx) => {
      sec.classList.toggle("is-active", idx === currentSceneIndex);
    });
    window.scrollTo(0, 0);

    // Cánh hoa rơi nhẹ ở chương Trái tim & Bó hoa (4)
    const showPetals = currentSceneIndex === 4;
    els.fallingPetals.classList.toggle("is-visible", showPetals);

    syncChapterDots();

    // Hành vi riêng khi bước vào từng chương
    if (currentSceneIndex === 1) {
      resetCakeScene();
    } else if (currentSceneIndex === 2) {
      interludeTimer = window.setTimeout(() => goToScene(3), 4200);
    } else if (currentSceneIndex === 3) {
      resetWishScene();
    } else if (currentSceneIndex === 4) {
      replayHeartSpiralAnimation();
      window.setTimeout(() => {
        if (currentSceneIndex === 4 && window.FireworksEngine) {
          window.FireworksEngine.rainConfetti(22);
          window.FireworksEngine.launchFirework();
        }
      }, 420);
    } else if (currentSceneIndex === 5) {
      prepareSkyScene();
    }
  }

  /* ============================================================
     HIỂN THỊ DỮ LIỆU CẤU HÌNH LÊN TẤT CẢ CÁC CHƯƠNG
     ============================================================ */

  function renderPage(cfg) {
    document.title = `Chúc Mừng Sinh Nhật ${cfg.recipientName} ✨`;

    // Chương 0: Mở khóa & Cuộn tuổi
    els.introRecipientName.textContent = cfg.recipientName;
    els.introNickname.textContent = cfg.nickname || cfg.recipientName;
    els.wheelName.textContent = (cfg.recipientName || "Cậu").toUpperCase();
    els.wheelDateNote.textContent = `Ngày ${cfg.birthdayDate} thật rực rỡ ✨`;

    const mode = cfg.passcodeMode || "any";
    const requireLock =
      cfg.requireBirthdayPasscode !== false &&
      (mode === "any" || Boolean(getExpectedPasscode(cfg)));
    els.passcodeBox.classList.toggle("hidden", !requireLock);
    if (requireLock) {
      const targetParts = mode === "exact" ? parseBirthdayParts(getExpectedPasscode(cfg)) : null;
      els.birthdayPasscodeInput.placeholder =
        targetParts && targetParts.year ? "dd/mm/yyyy (VD: 07/01/2004)" : "dd/mm (VD: 07/01)";
      els.passcodeError.textContent = "";
    }

    if (isGiftMode) {
      els.openCustomizerBtn.classList.add("hidden");
      els.introCustomizeBtn.classList.add("hidden");
      if (els.heartAddPhotosBtn) els.heartAddPhotosBtn.classList.add("hidden");
      els.customizerModal.classList.add("hidden");
    } else {
      els.openCustomizerBtn.classList.remove("hidden");
      els.introCustomizeBtn.classList.remove("hidden");
    }

    // Chương 1: Bánh kem
    if (els.cakeKicker) {
      els.cakeKicker.textContent = `DÀNH RIÊNG CHO ${(cfg.recipientName || "PHƯƠNG ANH").toUpperCase()} · ${cfg.birthdayDate || "07 / 01"}`;
    }
    els.cakeAgeBadge.textContent = `Tuổi ${cfg.age} ✦`;

    // Chương 2: Khoảng lặng
    els.interludeLine1.textContent = cfg.interludeLine1 || DEFAULT_CONFIG.interludeLine1;
    els.interludeLine2.textContent = cfg.interludeLine2 || DEFAULT_CONFIG.interludeLine2;

    // Chương 3: Thiệp điều ước loài hoa
    if (els.wishRecipientName) {
      els.wishRecipientName.textContent = cfg.recipientName || "Phương Anh";
    }
    renderWishTags(cfg.wishOptions || FALLBACK_WISHES);

    // Chương 4: Trái tim ghép 69 ô ảnh & Bó hoa chuyển động
    els.heroAge.textContent = cfg.age;
    els.heroDate.textContent = cfg.birthdayDate;
    els.heroName.textContent = cfg.recipientName;
    els.heroSubtitle.textContent = cfg.heroSubtitle || DEFAULT_CONFIG.heroSubtitle;
    renderHeartMosaic(getBannerPhotos(cfg));

    els.bouquetImg.src = cfg.bouquetImage || "images/bouquet.png";
    els.bouquetTitle.textContent =
      cfg.bouquetTitle || `Tặng ${cfg.recipientName} bó hoa xinh nhất hôm nay 💐`;
    els.bouquetMessage.textContent =
      cfg.bouquetMessage ||
      `Chúc ${cfg.recipientName} tuổi mới luôn rạng rỡ, ngọt ngào và bình yên như những đóa hoa này nhé!`;

    // Thiệp loài hoa & Thiệp tổng kết
    els.letterDateTop.textContent = `HỒ SƠ LOÀI HOA · #01 · ${cfg.birthdayDate || "07 / 01"}`;
    els.letterTitle.textContent = cfg.letterTitle || `Gửi ${cfg.recipientName},`;
    els.letterSignature.textContent = `— ${cfg.senderName || "Tớ"}`;
    if (els.letterColophon) {
      els.letterColophon.textContent = `${(cfg.recipientName || "PHƯƠNG ANH").toUpperCase()} · ${cfg.birthdayDate || "07 / 01"}`;
    }
    if (els.summaryDate) {
      els.summaryDate.textContent = cfg.birthdayDate || "07 / 01";
    }
    els.summaryName.textContent = cfg.recipientName;
    els.summarySender.textContent = cfg.senderName || "Tớ";
    updateLetterCornerPhoto(cfg);

    // Cập nhật điều ước đang chọn lên chương 5 & 6
    syncSelectedWishText();
  }

  function updateLetterCornerPhoto(cfg) {
    const photos = getBannerPhotos(cfg);
    const firstUploaded = photos.find((p) => p.image && p.image.trim());
    els.letterPolaroidImg.innerHTML = "";
    const img = document.createElement("img");
    img.src = firstUploaded ? firstUploaded.image : cfg.bouquetImage || "images/bouquet.png";
    img.alt = "Ảnh kỷ niệm";
    els.letterPolaroidImg.appendChild(img);
  }

  function syncSelectedWishText() {
    const quoted = `“${selectedWish}”`;
    els.summaryWishInline.textContent = quoted;
    els.skyWishQuote.textContent = quoted;
    els.skySentWishQuote.textContent = quoted;
  }

  /* ============================================================
     CHƯƠNG 0: KHÓA NGÀY SINH NHẬT & CUỘN SỐ TUỔI MỚI
     ============================================================ */

  function getExpectedPasscode(cfg) {
    return String(cfg.birthdayPasscode || cfg.birthdayDate || "").trim();
  }

  function parseBirthdayParts(raw) {
    const cleaned = String(raw || "").trim();
    if (!cleaned) return null;

    const sepMatch = cleaned.match(/^(\d{1,4})\s*[/\-.\s]\s*(\d{1,2})(?:\s*[/\-.\s]\s*(\d{2,4}))?$/);
    if (sepMatch) {
      const a = sepMatch[1];
      const b = sepMatch[2];
      const c = sepMatch[3];
      if (c && a.length === 4) {
        return { day: Number(c), month: Number(b), year: Number(a) };
      }
      return { day: Number(a), month: Number(b), year: c ? Number(c) : null };
    }

    const digits = cleaned.replace(/\D/g, "");
    if (digits.length === 4) {
      return { day: Number(digits.slice(0, 2)), month: Number(digits.slice(2, 4)), year: null };
    }
    if (digits.length === 6) {
      return {
        day: Number(digits.slice(0, 2)),
        month: Number(digits.slice(2, 4)),
        year: Number(digits.slice(4, 6))
      };
    }
    if (digits.length === 8) {
      return {
        day: Number(digits.slice(0, 2)),
        month: Number(digits.slice(2, 4)),
        year: Number(digits.slice(4, 8))
      };
    }
    return null;
  }

  function yearMatches(inputYear, targetYear) {
    if (inputYear === targetYear) return true;
    if (inputYear < 100 && targetYear >= 1000) return targetYear % 100 === inputYear;
    if (targetYear < 100 && inputYear >= 1000) return inputYear % 100 === targetYear;
    return false;
  }

  function validateBirthdayPasscode(inputRaw) {
    if (activeConfig.requireBirthdayPasscode === false) return { ok: true };

    const mode = activeConfig.passcodeMode || "any";
    const trimmed = String(inputRaw || "").trim();

    if (mode === "any") {
      if (!trimmed) {
        return { ok: false, message: "Hãy nhập ngày sinh nhật của Phương Anh để mở quà nhé 💌" };
      }
      if (!/\d/.test(trimmed)) {
        return { ok: false, message: "Hãy nhập ngày sinh nhật bằng số nhé (VD: 07/01) 🎂" };
      }
      const parsed = parseBirthdayParts(trimmed);
      let formattedDate = null;
      if (parsed && parsed.day >= 1 && parsed.day <= 31 && parsed.month >= 1 && parsed.month <= 12) {
        const dd = String(parsed.day).padStart(2, "0");
        const mm = String(parsed.month).padStart(2, "0");
        formattedDate = `${dd} / ${mm}`;
      }
      return { ok: true, formattedDate };
    }

    const targetRaw = getExpectedPasscode(activeConfig);
    if (!targetRaw) return { ok: true };
    if (!trimmed) {
      const tgParts = parseBirthdayParts(targetRaw);
      const hint = tgParts && tgParts.year ? "dd/mm/yyyy" : "dd/mm";
      return { ok: false, message: `Hãy nhập ngày sinh nhật để mở quà nhé (VD: ${hint}) 💌` };
    }

    const normInput = trimmed.toLowerCase().replace(/[\s/.\-]+/g, "");
    const normTarget = targetRaw.toLowerCase().replace(/[\s/.\-]+/g, "");
    if (normInput === normTarget) return { ok: true };

    const inParts = parseBirthdayParts(trimmed);
    const tgParts = parseBirthdayParts(targetRaw);
    if (inParts && tgParts && inParts.day === tgParts.day && inParts.month === tgParts.month) {
      if (!tgParts.year) return { ok: true };
      if (!inParts.year) {
        return { ok: false, message: "Gần đúng rồi! Nhập đủ cả năm sinh nữa nhé (VD: dd/mm/yyyy) 🎂" };
      }
      if (yearMatches(inParts.year, tgParts.year)) return { ok: true };
    }

    const formatHint = tgParts && tgParts.year ? "dd/mm/yyyy" : "dd/mm";
    return { ok: false, message: `Chưa đúng ngày sinh nhật rồi! Thử lại nhé (VD: ${formatHint}) 🙈` };
  }

  function showPasscodeError(msg) {
    els.passcodeError.textContent = msg;
    els.birthdayPasscodeInput.classList.remove("is-error", "is-success");
    void els.birthdayPasscodeInput.offsetWidth;
    els.birthdayPasscodeInput.classList.add("is-error");
    els.birthdayPasscodeInput.focus();
  }

  function openBirthdayGift() {
    if (hasUnlocked && currentSceneIndex !== 0) return;

    const mode = activeConfig.passcodeMode || "any";
    const requireLock =
      activeConfig.requireBirthdayPasscode !== false &&
      (mode === "any" || Boolean(getExpectedPasscode(activeConfig)));

    if (requireLock) {
      const check = validateBirthdayPasscode(els.birthdayPasscodeInput.value);
      if (!check.ok) {
        showPasscodeError(check.message);
        return;
      }
      if (check.formattedDate) {
        activeConfig.birthdayDate = check.formattedDate;
        els.heroDate.textContent = check.formattedDate;
        if (els.summaryDate) els.summaryDate.textContent = check.formattedDate;
        if (els.cakeKicker) {
          els.cakeKicker.textContent = `DÀNH RIÊNG CHO ${(activeConfig.recipientName || "PHƯƠNG ANH").toUpperCase()} · ${check.formattedDate}`;
        }
        if (els.letterColophon) {
          els.letterColophon.textContent = `${(activeConfig.recipientName || "PHƯƠNG ANH").toUpperCase()} · ${check.formattedDate}`;
        }
        els.wheelDateNote.textContent = `Ngày ${check.formattedDate} thật rực rỡ ✨`;
      }
      els.passcodeError.textContent = "";
      els.birthdayPasscodeInput.classList.remove("is-error");
      els.birthdayPasscodeInput.classList.add("is-success");
    }

    hasUnlocked = true;
    els.envelopeVisual.classList.add("is-opening");

    if (els.startWithMusicCheck.checked && window.BirthdayAudio) {
      const started = window.BirthdayAudio.startMusic();
      updateMusicButtonUI(started);
    } else if (window.BirthdayAudio) {
      window.BirthdayAudio.playChime();
    }

    window.setTimeout(() => {
      runAgeWheelIntro();
    }, 480);
  }

  function runAgeWheelIntro() {
    const targetAge = Math.max(1, Number(activeConfig.age) || 20);
    const startAge = Math.max(1, targetAge - 7);
    const numbers = [];
    for (let n = startAge; n <= targetAge + 1; n++) {
      numbers.push(n);
    }

    els.ageWheelTrack.innerHTML = "";
    els.ageWheelTrack.style.transition = "none";
    els.ageWheelTrack.style.transform = "translateY(70px)";

    numbers.forEach((n) => {
      const div = document.createElement("div");
      div.className = "age-wheel-num";
      div.textContent = String(n);
      if (n === targetAge) div.dataset.target = "1";
      els.ageWheelTrack.appendChild(div);
    });

    els.unlockCard.classList.add("hidden");
    els.ageWheelStage.classList.remove("hidden");

    const targetIdx = numbers.indexOf(targetAge);
    const itemHeight = 70;
    // Viewport cao 210px -> hàng giữa là 70px -> dịch lên (targetIdx - 1) * 70px
    const translateY = -(targetIdx - 1) * itemHeight;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        els.ageWheelTrack.style.transition = "transform 2.1s cubic-bezier(0.16, 1, 0.3, 1)";
        els.ageWheelTrack.style.transform = `translateY(${translateY}px)`;
      });
    });

    wheelTimer = window.setTimeout(() => {
      const targetEl = els.ageWheelTrack.querySelector('[data-target="1"]');
      if (targetEl) targetEl.classList.add("is-target");
      if (window.BirthdayAudio) window.BirthdayAudio.playChime();

      wheelTimer = window.setTimeout(() => {
        goToScene(1);
      }, 1150);
    }, 1850);
  }

  /* ============================================================
     CHƯƠNG 1: BÁNH KEM ÁNH NẾN — NHẤN GIỮ VÒNG VÀNG & MICRO
     ============================================================ */

  function resetCakeScene() {
    candleBlown = false;
    candleLighting = true;
    isHoldingCandle = false;

    if (matchIgniteTimer) clearTimeout(matchIgniteTimer);
    if (matchDoneTimer) clearTimeout(matchDoneTimer);

    els.candleHoldTarget.classList.remove("is-holding", "is-out", "is-igniting");
    els.candleHoldTarget.classList.add("is-unlit");
    els.holdRingProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
    els.cakeDimLayer.style.opacity = "0.28";
    els.candleWarmHalo.style.opacity = "0.12";
    els.candleWarmHalo.style.transform = "translate(-50%, -50%) scale(0.76)";
    els.candlePrompt.textContent = "Đợi một chút… đang thắp nến cho cậu ✨";

    // Kích hoạt hoạt ảnh que diêm bay lại châm lửa
    els.flyingMatchstick.classList.remove("is-lighting");
    els.ignitionSparks.classList.remove("is-bursting");
    void els.flyingMatchstick.offsetWidth;
    els.flyingMatchstick.classList.add("is-lighting");

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const igniteDelay = prefersReduced ? 80 : 1080;
    const readyDelay = prefersReduced ? 220 : 1960;

    // Khoảnh khắc đầu que diêm chạm tim nến -> bùng lửa + tia lửa + tiếng quẹt diêm
    matchIgniteTimer = window.setTimeout(() => {
      els.candleHoldTarget.classList.remove("is-unlit");
      els.candleHoldTarget.classList.add("is-igniting");
      els.ignitionSparks.classList.add("is-bursting");
      els.cakeDimLayer.style.opacity = "0";
      els.candleWarmHalo.style.opacity = "1";
      els.candleWarmHalo.style.transform = "translate(-50%, -50%) scale(1)";

      if (window.BirthdayAudio) {
        window.BirthdayAudio.playMatchLight();
      }
      if (navigator.vibrate) {
        try {
          navigator.vibrate(12);
        } catch (_) {}
      }
    }, igniteDelay);

    // Que diêm rút lui xong -> mở khóa thao tác nhấn giữ / thổi micro
    matchDoneTimer = window.setTimeout(() => {
      candleLighting = false;
      els.candleHoldTarget.classList.remove("is-igniting");
      els.flyingMatchstick.classList.remove("is-lighting");
      els.ignitionSparks.classList.remove("is-bursting");
      els.candlePrompt.textContent = "👆 Nhấn & giữ ngọn nến cho đến khi tắt";
    }, readyDelay);
  }

  let isHoldingCandle = false;

  function startCandleHold(e) {
    if (candleBlown || candleLighting || isHoldingCandle) return;
    if (e && e.cancelable) e.preventDefault();
    if (window.getSelection) {
      try {
        window.getSelection().removeAllRanges();
      } catch (_) {}
    }
    if (navigator.vibrate) {
      try {
        navigator.vibrate(14);
      } catch (_) {}
    }

    isHoldingCandle = true;
    els.candleHoldTarget.classList.add("is-holding");
    els.candlePrompt.textContent = "giữ nữa… giữ tiếp… ✨";
    holdStartTs = performance.now();

    const durationMs = 1250;

    function step(now) {
      if (candleBlown || !isHoldingCandle) return;
      const elapsed = now - holdStartTs;
      const progress = Math.min(1, elapsed / durationMs);

      els.holdRingProgress.style.strokeDashoffset = String(
        RING_CIRCUMFERENCE * (1 - progress)
      );
      els.cakeDimLayer.style.opacity = String((progress * 0.72).toFixed(3));
      els.candleWarmHalo.style.transform = `translate(-50%, -50%) scale(${1 + progress * 0.18})`;

      if (progress >= 1) {
        finishBlowOutCandle();
        return;
      }
      holdRafId = requestAnimationFrame(step);
    }

    if (holdRafId) cancelAnimationFrame(holdRafId);
    holdRafId = requestAnimationFrame(step);
  }

  function cancelCandleHold() {
    isHoldingCandle = false;
    if (holdRafId) {
      cancelAnimationFrame(holdRafId);
      holdRafId = null;
    }
    if (candleBlown || candleLighting) return;

    els.candleHoldTarget.classList.remove("is-holding");
    els.holdRingProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
    els.cakeDimLayer.style.opacity = "0";
    els.candleWarmHalo.style.transform = "translate(-50%, -50%) scale(1)";
    els.candlePrompt.textContent = "👆 Nhấn & giữ ngọn nến cho đến khi tắt";
  }

  function finishBlowOutCandle() {
    if (candleBlown) return;
    candleBlown = true;
    isHoldingCandle = false;
    if (navigator.vibrate) {
      try {
        navigator.vibrate([18, 40, 24]);
      } catch (_) {}
    }
    if (holdRafId) {
      cancelAnimationFrame(holdRafId);
      holdRafId = null;
    }
    stopMicListening();

    els.candleHoldTarget.classList.remove("is-holding");
    els.candleHoldTarget.classList.add("is-out");
    els.holdRingProgress.style.strokeDashoffset = "0";
    els.candleWarmHalo.style.opacity = "0.08";
    els.cakeDimLayer.style.opacity = "0.86";
    els.candlePrompt.textContent = "Điều ước vừa rồi thật đẹp… ✨";

    if (window.BirthdayAudio) {
      window.BirthdayAudio.playCandleBlow();
      window.setTimeout(() => window.BirthdayAudio.playCelebrationFanfare(), 240);
    }
    if (window.FireworksEngine) {
      const rect = els.candleHoldTarget.getBoundingClientRect();
      window.FireworksEngine.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
    }

    window.setTimeout(() => {
      goToScene(2);
    }, 1300);
  }

  async function toggleMicBlow() {
    if (micStream) {
      stopMicListening();
      return;
    }
    if (candleBlown || candleLighting) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      els.candlePrompt.textContent =
        "Trình duyệt không hỗ trợ Micro — cậu nhấn & giữ trực tiếp vào ngọn nến nhé ✨";
      return;
    }

    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      micAudioCtx = new AudioCtx();
      const source = micAudioCtx.createMediaStreamSource(micStream);
      micAnalyser = micAudioCtx.createAnalyser();
      micAnalyser.fftSize = 512;
      source.connect(micAnalyser);

      els.micMeterBox.classList.remove("hidden");
      els.micBlowBtn.classList.add("is-active");
      els.candlePrompt.textContent = "Đưa gần micro và thổi nhẹ một hơi vào ngọn nến nhé 💨";
      blowFrames = 0;

      const tickMic = () => {
        if (!micAnalyser || candleBlown) return;
        const data = new Uint8Array(micAnalyser.fftSize);
        micAnalyser.getByteTimeDomainData(data);

        let sumSq = 0;
        for (let i = 0; i < data.length; i++) {
          const n = (data[i] - 128) / 128;
          sumSq += n * n;
        }
        const rms = Math.sqrt(sumSq / data.length);
        els.micBarFill.style.width = `${Math.min(100, Math.round(rms * 380))}%`;

        if (rms > 0.085) {
          els.candleHoldTarget.classList.add("is-holding");
          blowFrames += 1;
          const pct = Math.min(1, blowFrames / 16);
          els.holdRingProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - pct));
          els.cakeDimLayer.style.opacity = String((pct * 0.7).toFixed(3));
          if (blowFrames >= 16 || rms > 0.2) {
            finishBlowOutCandle();
            return;
          }
        } else {
          els.candleHoldTarget.classList.remove("is-holding");
          blowFrames = Math.max(0, blowFrames - 1);
        }

        if (micStream && !candleBlown) {
          micRafId = requestAnimationFrame(tickMic);
        }
      };

      micRafId = requestAnimationFrame(tickMic);
    } catch (_) {
      els.candlePrompt.textContent =
        "Không bật được Micro — cậu chỉ cần nhấn & giữ trực tiếp vào ngọn nến nhé ✨";
      stopMicListening();
    }
  }

  function stopMicListening() {
    if (micRafId) {
      cancelAnimationFrame(micRafId);
      micRafId = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (micAudioCtx) {
      micAudioCtx.close().catch(() => {});
      micAudioCtx = null;
    }
    micAnalyser = null;
    els.micMeterBox.classList.add("hidden");
    els.micBarFill.style.width = "0%";
    els.micBlowBtn.classList.remove("is-active");
    if (window.BirthdayAudio && window.BirthdayAudio.resumeAfterMic) {
      window.BirthdayAudio.resumeAfterMic();
    }
  }

  /* ============================================================
     CHƯƠNG 3: CHỌN MỘT ĐIỀU ƯỚC (4 TẤM THIỆP GIẤY MỸ THUẬT LOÀI HOA)
     ============================================================ */

  const WISH_CARD_THEMES = [
    {
      flowerImg: "images/flowers/flower-cam-chuong.jpg",
      flowerName: "Hoa Cẩm Chướng · Tháng 1",
      note: "Mỗi sớm mai đều mỉm cười thật tươi",
      rot: "-1deg"
    },
    {
      flowerImg: "images/flowers/flower-oai-huong.jpg",
      flowerName: "Hoa Oải Hương · An yên",
      note: "Nhẹ lòng giữa những ngày vội vã",
      rot: "0.9deg"
    },
    {
      flowerImg: "images/flowers/flower-linh-lan.jpg",
      flowerName: "Hoa Linh Lan · Thuần khiết",
      note: "Tràn đầy năng lượng đi muôn nơi",
      rot: "0.8deg"
    },
    {
      flowerImg: "images/flowers/flower-huong-duong.jpg",
      flowerName: "Hoa Hướng Dương · Rực rỡ",
      note: "Tỏa sáng theo cách của riêng Phương Anh",
      rot: "-0.9deg"
    }
  ];

  function renderWishTags(wishes) {
    els.wishTagsGrid.innerHTML = "";
    const list = Array.isArray(wishes) && wishes.length > 0 ? wishes : FALLBACK_WISHES;

    list.forEach((wishText, idx) => {
      const theme = WISH_CARD_THEMES[idx % WISH_CARD_THEMES.length];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wish-card-btn";
      btn.style.setProperty("--card-rot", theme.rot);

      const inner = document.createElement("span");
      inner.className = "wish-card-inner";

      const num = document.createElement("span");
      num.className = "wish-card-num";
      num.textContent = `THIỆP LOÀI HOA · #0${idx + 1}`;

      const frame = document.createElement("span");
      frame.className = "wish-card-flower-frame";
      const img = document.createElement("img");
      img.className = "wish-card-flower-img";
      img.src = theme.flowerImg;
      img.alt = theme.flowerName;
      img.loading = "lazy";
      frame.appendChild(img);

      const title = document.createElement("span");
      title.className = "wish-card-title";
      title.textContent = wishText;

      const sub = document.createElement("span");
      sub.className = "wish-card-sub";
      sub.textContent = theme.flowerName;

      const rule = document.createElement("span");
      rule.className = "wish-card-rule";
      rule.setAttribute("aria-hidden", "true");

      const note = document.createElement("span");
      note.className = "wish-card-note";
      note.textContent = theme.note;

      const stamp = document.createElement("span");
      stamp.className = "wish-card-stamp";
      stamp.textContent = "✓ Đã chọn thiệp này";

      inner.append(num, frame, title, sub, rule, note, stamp);
      btn.appendChild(inner);

      btn.addEventListener("click", () => {
        selectedWish = wishText;
        syncSelectedWishText();

        els.wishTagsGrid.querySelectorAll(".wish-card-btn").forEach((other) => {
          other.classList.toggle("is-chosen", other === btn);
          other.classList.toggle("is-dimmed", other !== btn);
        });

        els.wishFeedback.textContent =
          "Tấm thiệp điều ước đã được giữ lại. Mong nó dịu dàng thành hiện thực ✨";

        if (window.BirthdayAudio) window.BirthdayAudio.playChime();
        const rect = btn.getBoundingClientRect();
        if (window.FireworksEngine) {
          window.FireworksEngine.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
        }

        window.setTimeout(() => {
          if (currentSceneIndex === 3) goToScene(4);
        }, 1450);
      });

      els.wishTagsGrid.appendChild(btn);
    });
  }

  function resetWishScene() {
    els.wishTagsGrid.querySelectorAll(".wish-card-btn").forEach((b) => {
      b.classList.remove("is-chosen", "is-dimmed");
    });
    els.wishFeedback.textContent =
      "Mỗi tấm thiệp là một loài hoa khác nhau — chọn một điều ước để thả thành sao băng ở cuối nhé ✨";
  }

  /* ============================================================
     CHƯƠNG 4: TRÁI TIM GHÉP 69 Ô ẢNH, KEN BURNS LIGHTBOX & BÓ HOA
     ============================================================ */

  // Ma trận hình trái tim 11 cột × 10 hàng (chính xác 69 ô ảnh)
  const HEART_GRID_MASK = [
    [0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 0],
    [1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0],
    [0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0]
  ];

  const HEART_WARM_TILES = [
    { icon: "✦", bg: "linear-gradient(135deg, #6b3044, #401a28)" },
    { icon: "♡", bg: "linear-gradient(135deg, #874750, #512230)" },
    { icon: "✿", bg: "linear-gradient(135deg, #98623e, #573222)" },
    { icon: "✧", bg: "linear-gradient(135deg, #74394d, #3f1b2b)" },
    { icon: "❀", bg: "linear-gradient(135deg, #a6744c, #5c3726)" }
  ];

  function getActiveLightboxPhotos() {
    const all = getBannerPhotos(activeConfig);
    const uploaded = all.filter((p) => p && p.image && p.image.trim());
    return uploaded.length > 0 ? uploaded : all;
  }

  let heartAnimClearTimer = null;
  function replayHeartSpiralAnimation() {
    if (!els.heartMosaicGrid) return;
    if (heartAnimClearTimer) clearTimeout(heartAnimClearTimer);
    els.heartMosaicGrid.classList.remove("is-animating");
    void els.heartMosaicGrid.offsetWidth;
    els.heartMosaicGrid.classList.add("is-animating");
    heartAnimClearTimer = window.setTimeout(() => {
      els.heartMosaicGrid.classList.remove("is-animating");
    }, 1150);
  }

  function renderHeartMosaic(photos) {
    els.heartMosaicGrid.innerHTML = "";
    const allPhotos = Array.isArray(photos) && photos.length > 0 ? photos : FALLBACK_BANNER_PHOTOS;
    const uploaded = allPhotos.filter((p) => p && p.image && p.image.trim());
    const hasRealPhotos = uploaded.length > 0;

    if (els.heartAddPhotosBtn) {
      els.heartAddPhotosBtn.classList.toggle("hidden", hasRealPhotos || isGiftMode);
    }

    let tileOrdinal = 0;

    HEART_GRID_MASK.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (!cell) {
          const spacer = document.createElement("div");
          spacer.className = "heart-cell-empty";
          spacer.setAttribute("aria-hidden", "true");
          els.heartMosaicGrid.appendChild(spacer);
          return;
        }

        // Phân bổ đều toàn bộ ảnh (kể cả 29 ảnh) sao cho các ô liền kề ngang/dọc không trùng nhau
        const photoIdx = hasRealPhotos
          ? uploaded.length >= 12
            ? (tileOrdinal + r * 5) % uploaded.length
            : (r * 3 + c * 2 + (tileOrdinal % 2)) % uploaded.length
          : tileOrdinal % HEART_WARM_TILES.length;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "heart-tile";

        // Hiệu ứng tụ mượt vào tâm trái tim (nhẹ & nhanh trên mọi thiết bị)
        const dx = (c - 5) * 12;
        const dy = (r - 4) * 10;
        const delayMs = Math.round(tileOrdinal * 7);

        btn.style.setProperty("--tx", `${dx}px`);
        btn.style.setProperty("--ty", `${dy}px`);
        btn.style.setProperty("--tile-delay", `${delayMs}ms`);

        if (hasRealPhotos) {
          const item = uploaded[photoIdx];
          btn.setAttribute("aria-label", `Xem ảnh: ${item.caption || `Kỷ niệm #${photoIdx + 1}`}`);
          const img = document.createElement("img");
          img.src = item.image;
          img.alt = item.caption || `Ảnh kỷ niệm ${photoIdx + 1}`;
          img.loading = "lazy";
          img.decoding = "async";
          btn.appendChild(img);
        } else {
          const warm = HEART_WARM_TILES[photoIdx];
          btn.style.setProperty("--tile-bg", warm.bg);
          btn.setAttribute("aria-label", "Thêm ảnh kỷ niệm vào trái tim");
          const art = document.createElement("span");
          art.className = "heart-tile-art";
          art.setAttribute("aria-hidden", "true");
          art.textContent = warm.icon;
          btn.appendChild(art);
        }

        btn.addEventListener("click", () => {
          if (!hasRealPhotos && !isGiftMode) {
            openCustomizer();
            return;
          }
          openLightbox(photoIdx);
        });

        els.heartMosaicGrid.appendChild(btn);
        tileOrdinal += 1;
      });
    });

    replayHeartSpiralAnimation();
  }

  function openLightbox(index) {
    const photos = getActiveLightboxPhotos();
    lightboxIndex = ((index % photos.length) + photos.length) % photos.length;
    els.lightboxModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    renderPhotoLetterModal();
  }

  function getFlowerProfiles() {
    if (Array.isArray(activeConfig.flowerProfiles) && activeConfig.flowerProfiles.length > 0) {
      return activeConfig.flowerProfiles;
    }
    if (Array.isArray(DEFAULT_CONFIG.flowerProfiles) && DEFAULT_CONFIG.flowerProfiles.length > 0) {
      return DEFAULT_CONFIG.flowerProfiles;
    }
    return FALLBACK_FLOWERS;
  }

  function renderPhotoLetterModal() {
    const photos = getActiveLightboxPhotos();
    const item = photos[lightboxIndex] || { image: "", caption: "" };
    const flowers = getFlowerProfiles();
    const flower = flowers[lightboxIndex % flowers.length] || FALLBACK_FLOWERS[0];
    const cardCode = String(lightboxIndex + 1).padStart(2, "0");
    const displayDate = activeConfig.birthdayDate || "07 / 01";
    const displayName = activeConfig.recipientName || "Phương Anh";

    els.photoLetterCounter.textContent = `${lightboxIndex + 1} / ${photos.length}`;
    els.letterDateTop.textContent = `HỒ SƠ LOÀI HOA · #${cardCode} · ${displayDate}`;

    if (els.letterFlowerImg) {
      els.letterFlowerImg.src = flower.image;
      els.letterFlowerImg.alt = flower.name;
    }
    if (els.letterFlowerName) {
      els.letterFlowerName.textContent = flower.name;
    }
    if (els.letterFlowerSubtitle) {
      els.letterFlowerSubtitle.textContent = flower.subtitle;
    }
    if (els.letterSec1Title) {
      els.letterSec1Title.textContent = flower.sec1Title || "Ý nghĩa loài hoa";
    }
    if (els.letterSec1Body) {
      els.letterSec1Body.textContent = flower.sec1Body || "";
    }

    // Nếu người dùng tự viết lời chúc riêng trong Tùy chỉnh thì ưu tiên hiện lời chúc đó;
    // mặc định mỗi loài hoa hiển thị một lời chúc riêng dành cho Phương Anh
    const hasCustomBody =
      activeConfig.letterBody &&
      DEFAULT_CONFIG.letterBody &&
      activeConfig.letterBody.trim() !== DEFAULT_CONFIG.letterBody.trim();
    const wishHeading = hasCustomBody
      ? activeConfig.letterTitle || `Gửi ${displayName},`
      : flower.sec2Title || `Lời chúc gửi ${displayName}`;
    const wishBody = item.message || (hasCustomBody ? activeConfig.letterBody : flower.sec2Body);

    els.letterTitle.textContent = wishHeading;
    if (els.letterSec3Title) {
      els.letterSec3Title.textContent = `Khoảnh khắc lưu giữ · #${cardCode}`;
    }
    els.lightboxCaption.textContent = item.caption || `Khoảnh khắc #${cardCode} cùng ${displayName}`;
    if (els.letterFlowerQuote) {
      els.letterFlowerQuote.textContent = flower.quote || "";
    }
    if (els.letterColophon) {
      els.letterColophon.textContent = `${displayName.toUpperCase()} · ${displayDate}`;
    }

    if (els.letterPolaroid) {
      els.letterPolaroid.classList.remove("is-zoomed");
    }
    els.letterPolaroidImg.innerHTML = "";
    const img = document.createElement("img");
    img.src =
      item.image && item.image.trim()
        ? item.image
        : activeConfig.bouquetImage || "images/bouquet.png";
    img.alt = item.caption || `Ảnh kỷ niệm ${lightboxIndex + 1}`;
    els.letterPolaroidImg.appendChild(img);

    if (window.BirthdayAudio) window.BirthdayAudio.playChime();
    startLetterTypewriter(wishBody);
  }

  function closeLightbox() {
    if (typewriterTimer) {
      clearTimeout(typewriterTimer);
      typewriterTimer = null;
    }
    if (els.letterPolaroid) {
      els.letterPolaroid.classList.remove("is-zoomed");
    }
    els.lightboxModal.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }

  function triggerBouquetBloom(clientX, clientY) {
    flowerCounter += 1;
    els.flowerCount.textContent = String(flowerCounter);

    els.bouquetInteractive.classList.remove("is-blooming");
    void els.bouquetInteractive.offsetWidth;
    els.bouquetInteractive.classList.add("is-blooming");
    window.setTimeout(() => {
      els.bouquetInteractive.classList.remove("is-blooming");
    }, 680);

    const rect = els.bouquetInteractive.getBoundingClientRect();
    const cx = typeof clientX === "number" && clientX > 0 ? clientX : rect.left + rect.width / 2;
    const cy = typeof clientY === "number" && clientY > 0 ? clientY : rect.top + rect.height * 0.4;

    if (window.BirthdayAudio) window.BirthdayAudio.playChime();
    spawnFloatingEmojis(cx, cy, ["🌸", "🌷", "💐", "✨", "💖"]);
    if (window.FireworksEngine) window.FireworksEngine.burstAt(cx, cy, 24);
  }

  /* ============================================================
     HIỆU ỨNG ĐÁNH MÁY TỪNG CHỮ TRONG LÁ THƯ MỞ TỪ ẢNH
     ============================================================ */

  function startLetterTypewriter(customBody) {
    if (typewriterTimer) {
      clearTimeout(typewriterTimer);
      typewriterTimer = null;
    }

    typewriterFullText = String(
      customBody || activeConfig.letterBody || DEFAULT_CONFIG.letterBody || ""
    ).trim();
    typewriterDone = false;

    els.letterTypedBody.textContent = "";
    els.letterSignature.classList.add("hidden");
    els.letterSkipHint.classList.remove("hidden");

    let pos = 0;
    const step = () => {
      if (typewriterDone) return;
      pos = Math.min(typewriterFullText.length, pos + 2);
      els.letterTypedBody.textContent = typewriterFullText.slice(0, pos);

      if (pos >= typewriterFullText.length) {
        finishLetterTypewriter();
        return;
      }

      const ch = typewriterFullText[pos - 1];
      const delay = ch === "\n" ? 160 : ch === "." || ch === "!" || ch === "?" ? 110 : 30;
      typewriterTimer = window.setTimeout(step, delay);
    };

    typewriterTimer = window.setTimeout(step, 180);
  }

  function finishLetterTypewriter() {
    if (typewriterDone) return;
    typewriterDone = true;
    if (typewriterTimer) {
      clearTimeout(typewriterTimer);
      typewriterTimer = null;
    }

    els.letterTypedBody.textContent = typewriterFullText;
    els.letterSignature.classList.remove("hidden");
    els.letterSkipHint.classList.add("hidden");
  }

  /* ============================================================
     CHƯƠNG 6: BẦU TRỜI SAO BĂNG & PHÁO HOA ĐÊM
     ============================================================ */

  function prepareSkyScene() {
    wishSentToSky = false;
    els.wishStarLauncher.classList.remove("hidden");
    els.launchStarBtn.classList.remove("is-launching");
    els.skySentBox.classList.add("hidden");
    syncSelectedWishText();
  }

  function spawnShootingStar(startX, startY) {
    const star = document.createElement("span");
    star.className = "shooting-star";
    const x =
      typeof startX === "number" ? startX : Math.round(window.innerWidth * (0.08 + Math.random() * 0.72));
    const y =
      typeof startY === "number" ? startY : Math.round(window.innerHeight * (0.04 + Math.random() * 0.42));

    star.style.left = `${x}px`;
    star.style.top = `${y}px`;
    star.style.setProperty("--m-dur", `${1.05 + Math.random() * 0.65}s`);
    els.meteorLayer.appendChild(star);

    window.setTimeout(() => star.remove(), 1900);
  }

  function launchWishToSky() {
    if (wishSentToSky) return;
    wishSentToSky = true;

    els.launchStarBtn.classList.add("is-launching");
    if (window.BirthdayAudio) window.BirthdayAudio.playCelebrationFanfare();

    // Loạt 8 sao băng mượt mà + pháo hoa đêm tối ưu
    for (let i = 0; i < 8; i++) {
      window.setTimeout(() => {
        spawnShootingStar();
      }, 280 + i * 320);
    }

    if (window.FireworksEngine) {
      window.setTimeout(() => window.FireworksEngine.startGrandShow(), 450);
    }

    window.setTimeout(() => {
      els.wishStarLauncher.classList.add("hidden");
      els.skySentBox.classList.remove("hidden");
    }, 1050);
  }

  /* ============================================================
     HIỆU ỨNG NỀN: SAO ĐÊM, CÁNH HOA RƠI & BÓ HOA
     ============================================================ */

  function createNightStars() {
    els.nightStars.innerHTML = "";
    const count = window.innerWidth < 640 ? 16 : 24;
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "bg-star";
      const size = 1.6 + Math.random() * 2.4;
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${Math.random() * 100}%`;
      s.style.top = `${Math.random() * 100}%`;
      s.style.animationDuration = `${2.6 + Math.random() * 3.4}s`;
      s.style.animationDelay = `${-Math.random() * 5}s`;
      els.nightStars.appendChild(s);
    }
  }

  function createFallingPetals() {
    els.fallingPetals.innerHTML = "";
    const colors = ["#f8d6dc", "#fbdcc8", "#f3b8c6", "#f7e5cf", "#f5c5b8"];
    const count = window.innerWidth < 640 ? 6 : 10;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "fall-petal";
      const w = 10 + Math.random() * 7;
      const h = 13 + Math.random() * 8;
      p.style.width = `${w}px`;
      p.style.height = `${h}px`;
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colors[i % colors.length];
      p.style.setProperty("--fall-dx", `${Math.round((Math.random() - 0.5) * 140)}px`);
      p.style.setProperty("--fall-rot", `${Math.round(220 + Math.random() * 280)}deg`);
      p.style.animationDuration = `${9 + Math.random() * 6}s`;
      p.style.animationDelay = `${-Math.random() * 12}s`;
      els.fallingPetals.appendChild(p);
    }
  }

  function createBouquetPetals() {
    els.bouquetPetals.innerHTML = "";
    const petalColors = ["#ffb8c9", "#ffd1dc", "#ffdfe5", "#f9a7b8", "#ffe6cf"];
    const petalCount = window.innerWidth < 640 ? 5 : 7;
    const starCount = window.innerWidth < 640 ? 3 : 4;

    for (let i = 0; i < petalCount; i++) {
      const petal = document.createElement("span");
      petal.className = "floating-petal";
      const w = 10 + Math.random() * 7;
      const h = 12 + Math.random() * 9;
      petal.style.width = `${w}px`;
      petal.style.height = `${h}px`;
      petal.style.left = `${14 + Math.random() * 72}%`;
      petal.style.top = `${34 + Math.random() * 46}%`;
      petal.style.background = petalColors[i % petalColors.length];
      petal.style.setProperty("--petal-dx", `${Math.round((Math.random() - 0.5) * 110)}px`);
      petal.style.setProperty("--petal-rot", `${Math.round((Math.random() - 0.5) * 320)}deg`);
      petal.style.animationDuration = `${4.2 + Math.random() * 3.6}s`;
      petal.style.animationDelay = `${-Math.random() * 6}s`;
      els.bouquetPetals.appendChild(petal);
    }

    for (let i = 0; i < starCount; i++) {
      const star = document.createElement("span");
      star.className = "floating-twinkle";
      star.textContent = "✦";
      star.style.left = `${12 + Math.random() * 76}%`;
      star.style.top = `${12 + Math.random() * 60}%`;
      star.style.fontSize = `${0.8 + Math.random() * 0.7}rem`;
      star.style.animationDuration = `${2.2 + Math.random() * 2.2}s`;
      star.style.animationDelay = `${-Math.random() * 4}s`;
      els.bouquetPetals.appendChild(star);
    }
  }

  function spawnFloatingEmojis(x, y, pool = ["🌸", "🌷", "💖", "✨", "💐"]) {
    for (let i = 0; i < 8; i++) {
      const span = document.createElement("span");
      span.className = "floating-emoji";
      span.textContent = pool[i % pool.length];
      span.style.left = `${x + (Math.random() - 0.5) * 70}px`;
      span.style.top = `${y + (Math.random() - 0.5) * 40}px`;
      span.style.setProperty("--dx", `${Math.round((Math.random() - 0.5) * 140)}px`);
      span.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 52)}deg`);
      document.body.appendChild(span);
      window.setTimeout(() => span.remove(), 1250);
    }
  }

  function updateMusicButtonUI(isPlaying) {
    els.musicToggleBtn.classList.toggle("is-active", isPlaying);
    els.musicToggleBtn.setAttribute("aria-pressed", String(isPlaying));
    els.musicBtnLabel.textContent = isPlaying ? "Tắt nhạc" : "Bật nhạc";
  }

  /* ============================================================
     BẢNG TÙY CHỈNH NHANH
     ============================================================ */

  function openCustomizer() {
    if (isGiftMode) return;
    els.inputRecipientName.value = activeConfig.recipientName || "";
    els.inputAge.value = activeConfig.age || 20;
    els.inputNickname.value = activeConfig.nickname || "";
    els.inputSenderName.value = activeConfig.senderName || "Tớ";
    els.inputDate.value = activeConfig.birthdayDate || "";
    els.inputHeroSubtitle.value = activeConfig.heroSubtitle || "";

    const lockEnabled = activeConfig.requireBirthdayPasscode !== false;
    const mode = activeConfig.passcodeMode || "any";
    els.inputRequirePasscode.checked = lockEnabled;
    els.inputPasscodeMode.value = mode;
    els.inputBirthdayPasscode.value = getExpectedPasscode(activeConfig);
    els.passcodeSettingsGroup.classList.toggle("hidden", !lockEnabled);
    els.passcodeSettingField.classList.toggle("hidden", mode !== "exact");

    draftBannerPhotos = deepClone(getBannerPhotos(activeConfig));
    renderBannerPhotoEditor();

    els.inputBouquetTitle.value = activeConfig.bouquetTitle || "";
    els.inputBouquetMessage.value = activeConfig.bouquetMessage || "";
    draftBouquetImage = activeConfig.bouquetImage || "images/bouquet.png";
    els.inputLetterTitle.value = activeConfig.letterTitle || "";
    els.inputLetterBody.value = activeConfig.letterBody || DEFAULT_CONFIG.letterBody || "";

    els.batchBannerPhotosInput.value = "";
    els.inputBouquetFile.value = "";
    els.shareFeedback.textContent = "";

    els.customizerModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function closeCustomizer() {
    els.customizerModal.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }

  function compressImage(file, maxSide, mimeType, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxSide || h > maxSide) {
            if (w >= h) {
              h = Math.round((h * maxSide) / w);
              w = maxSide;
            } else {
              w = Math.round((w * maxSide) / h);
              h = maxSide;
            }
          }
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const cctx = c.getContext("2d");
          cctx.drawImage(img, 0, 0, w, h);
          resolve(quality ? c.toDataURL(mimeType, quality) : c.toDataURL(mimeType));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderBannerPhotoEditor() {
    els.bannerPhotoEditorList.innerHTML = "";

    draftBannerPhotos.forEach((photo, idx) => {
      const decor = SLOT_DECOR[idx % SLOT_DECOR.length];
      const item = document.createElement("div");
      item.className = "photo-editor-item";

      const thumb = document.createElement("div");
      thumb.className = "photo-editor-thumb";
      if (photo.image && photo.image.trim()) {
        const img = document.createElement("img");
        img.src = photo.image;
        img.alt = `Ảnh ${idx + 1}`;
        thumb.appendChild(img);
      } else {
        thumb.textContent = decor.icon;
      }

      const fields = document.createElement("div");
      fields.className = "photo-editor-fields";

      const captionInput = document.createElement("input");
      captionInput.type = "text";
      captionInput.placeholder = `Chú thích ảnh #${idx + 1}...`;
      captionInput.value = photo.caption || "";
      captionInput.addEventListener("input", (e) => {
        draftBannerPhotos[idx].caption = e.target.value;
      });

      const actions = document.createElement("div");
      actions.className = "photo-editor-actions";

      const uploadLabel = document.createElement("label");
      uploadLabel.className = "upload-label";
      uploadLabel.innerHTML = `<span>📷 Chọn ảnh #${idx + 1}</span>`;
      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/*";
      fileInput.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressImage(file, 720, "image/jpeg", 0.8);
          draftBannerPhotos[idx].image = dataUrl;
          renderBannerPhotoEditor();
          els.shareFeedback.textContent = `Đã chọn ảnh #${idx + 1} — nhớ bấm "Lưu & Áp dụng ✨" nhé!`;
        } catch (_) {
          els.shareFeedback.textContent = "Không đọc được tệp ảnh này, bạn thử chọn ảnh khác nhé!";
        }
      });
      uploadLabel.appendChild(fileInput);
      actions.appendChild(uploadLabel);

      if (photo.image) {
        const clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "remove-memory-btn";
        clearBtn.textContent = "Bỏ ảnh";
        clearBtn.addEventListener("click", () => {
          draftBannerPhotos[idx].image = "";
          renderBannerPhotoEditor();
        });
        actions.appendChild(clearBtn);
      }

      if (draftBannerPhotos.length > 1) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "remove-memory-btn";
        delBtn.textContent = "Xóa khung";
        delBtn.addEventListener("click", () => {
          draftBannerPhotos.splice(idx, 1);
          renderBannerPhotoEditor();
        });
        actions.appendChild(delBtn);
      }

      fields.append(captionInput, actions);
      item.append(thumb, fields);
      els.bannerPhotoEditorList.appendChild(item);
    });
  }

  function collectFormConfig() {
    const name = els.inputRecipientName.value.trim() || "Bạn thân";
    const age = Math.max(1, Math.min(120, Number(els.inputAge.value) || 20));

    return {
      ...activeConfig,
      recipientName: name,
      age,
      nickname: els.inputNickname.value.trim() || name,
      senderName: els.inputSenderName.value.trim() || "Tớ",
      birthdayDate: els.inputDate.value.trim() || "Hôm nay",
      heroSubtitle:
        els.inputHeroSubtitle.value.trim() ||
        "Hôm nay là ngày thật đặc biệt — ngày cậu nhất định phải được dịu dàng và ăn mừng.",
      requireBirthdayPasscode: Boolean(els.inputRequirePasscode.checked),
      passcodeMode: els.inputPasscodeMode.value === "exact" ? "exact" : "any",
      birthdayPasscode:
        els.inputBirthdayPasscode.value.trim() ||
        els.inputDate.value.trim() ||
        DEFAULT_CONFIG.birthdayPasscode ||
        "07/01",
      bannerPhotos: deepClone(draftBannerPhotos),
      bouquetImage: draftBouquetImage || "images/bouquet.png",
      bouquetTitle:
        els.inputBouquetTitle.value.trim() || `Tặng ${name} bó hoa xinh nhất hôm nay 💐`,
      bouquetMessage:
        els.inputBouquetMessage.value.trim() ||
        "Chúc cậu tuổi mới luôn rạng rỡ, ngọt ngào và bình yên như những đóa hoa này nhé!",
      letterTitle: els.inputLetterTitle.value.trim() || `Gửi ${name},`,
      letterBody: els.inputLetterBody.value.trim() || DEFAULT_CONFIG.letterBody
    };
  }

  function downloadConfigFile() {
    const cfg = collectFormConfig();
    const content = `/**\n * FILE CẤU HÌNH TRANG WEB CHÚC MỪNG SINH NHẬT\n * Chép đè file này vào thư mục trang web để lưu cố định thay đổi của bạn.\n */\n\nwindow.BIRTHDAY_CONFIG = ${JSON.stringify(
      cfg,
      null,
      2
    )};\n`;

    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "config.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    els.shareFeedback.textContent =
      "Đã tải xuống config.js! Chép đè file này vào thư mục web để lưu vĩnh viễn.";
  }

  async function copyShareableLink() {
    const cfg = collectFormConfig();
    const compactPayload = {
      recipientName: cfg.recipientName,
      nickname: cfg.nickname,
      senderName: cfg.senderName,
      age: cfg.age,
      birthdayDate: cfg.birthdayDate,
      heroSubtitle: cfg.heroSubtitle,
      requireBirthdayPasscode: cfg.requireBirthdayPasscode,
      passcodeMode: cfg.passcodeMode,
      birthdayPasscode: cfg.birthdayPasscode,
      bouquetTitle: cfg.bouquetTitle,
      bouquetMessage: cfg.bouquetMessage,
      letterTitle: cfg.letterTitle,
      letterBody: cfg.letterBody
    };

    const encoded = utf8ToBase64Url(JSON.stringify(compactPayload));
    const baseUrl = window.location.href.split("#")[0];
    const shareUrl = `${baseUrl}#gift=${encoded}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      els.shareFeedback.textContent =
        "Đã sao chép link gửi tặng! Khi bạn ấy mở link sẽ thấy đúng tên, tuổi và lá thư của bạn.";
    } catch (_) {
      els.shareFeedback.textContent = "Không tự sao chép được — bạn hãy bấm Tải file config.js nhé!";
    }
  }

  /* ============================================================
     GẮN SỰ KIỆN & KHỞI CHẠY
     ============================================================ */

  function bindEvents() {
    // Chương 0: Mở khóa phong thư
    els.introUnlockForm.addEventListener("submit", (e) => {
      e.preventDefault();
      openBirthdayGift();
    });
    els.birthdayPasscodeInput.addEventListener("input", () => {
      els.passcodeError.textContent = "";
      els.birthdayPasscodeInput.classList.remove("is-error");
    });
    els.envelopeVisual.addEventListener("click", openBirthdayGift);
    els.envelopeVisual.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openBirthdayGift();
      }
    });
    els.introCustomizeBtn.addEventListener("click", openCustomizer);

    // Thanh điều khiển nổi
    els.musicToggleBtn.addEventListener("click", () => {
      if (!window.BirthdayAudio) return;
      updateMusicButtonUI(window.BirthdayAudio.toggleMusic());
    });

    els.fireworkBoostBtn.addEventListener("click", () => {
      if (window.FireworksEngine) {
        window.FireworksEngine.launchFirework();
        window.setTimeout(() => window.FireworksEngine.launchFirework(), 180);
        window.setTimeout(() => window.FireworksEngine.launchFirework(), 360);
      }
      if (currentSceneIndex === 5) {
        spawnShootingStar();
      }
    });

    els.openCustomizerBtn.addEventListener("click", openCustomizer);

    // Chương 1: Nhấn & giữ nến chống triệt để bôi xanh/kính lúp trên iOS Safari & Zalo
    const holdArea = els.candleCakeStage || els.candleHoldTarget;
    holdArea.addEventListener(
      "touchstart",
      (e) => {
        if (e.cancelable) e.preventDefault();
        startCandleHold(e);
      },
      { passive: false }
    );
    holdArea.addEventListener(
      "touchmove",
      (e) => {
        if (isHoldingCandle && e.cancelable) e.preventDefault();
      },
      { passive: false }
    );
    window.addEventListener("touchend", cancelCandleHold, { passive: true });
    window.addEventListener("touchcancel", cancelCandleHold, { passive: true });

    holdArea.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return; // Cảm ứng xử lý riêng bằng touchstart để chặn loupe iOS
      startCandleHold(e);
    });
    window.addEventListener("pointerup", (e) => {
      if (e.pointerType === "touch") return;
      cancelCandleHold();
    });
    window.addEventListener("pointercancel", cancelCandleHold);

    // Chặn menu chuột phải & bôi đen chữ trên toàn bộ màn bánh kem
    els.sceneCake.addEventListener("contextmenu", (e) => e.preventDefault());
    els.sceneCake.addEventListener("selectstart", (e) => e.preventDefault());

    els.candleHoldTarget.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
        startCandleHold(e);
      }
    });
    els.candleHoldTarget.addEventListener("keyup", cancelCandleHold);

    els.micBlowBtn.addEventListener("click", toggleMicBlow);
    els.stopMicBtn.addEventListener("click", stopMicListening);
    els.skipCakeBtn.addEventListener("click", () => goToScene(2));

    // Chương 2: Khoảng lặng thơ (chạm để chuyển ngay)
    els.interludeWrap.addEventListener("click", () => goToScene(3));
    els.interludeWrap.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        goToScene(3);
      }
    });

    // Chương 4: Trái tim ảnh, nút cuộn xuống bó hoa & chuyển sang sao băng
    if (els.scrollToBouquetBtn && els.bouquetStage) {
      els.scrollToBouquetBtn.addEventListener("click", () => {
        els.bouquetStage.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    if (els.heartAddPhotosBtn) {
      els.heartAddPhotosBtn.addEventListener("click", openCustomizer);
    }
    els.bouquetInteractive.addEventListener("click", (e) => {
      triggerBouquetBloom(e.clientX, e.clientY);
    });
    els.acceptBouquetBtn.addEventListener("click", (e) => {
      triggerBouquetBloom(e.clientX, e.clientY);
    });
    let tiltRaf = null;
    els.bouquetStage.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || tiltRaf) return;
      const cx = e.clientX;
      const cy = e.clientY;
      tiltRaf = requestAnimationFrame(() => {
        tiltRaf = null;
        const rect = els.bouquetStage.getBoundingClientRect();
        const relX = (cx - rect.left) / rect.width - 0.5;
        const relY = (cy - rect.top) / rect.height - 0.5;
        els.bouquetParallax.style.setProperty("--tilt-y", `${(relX * 8).toFixed(2)}deg`);
        els.bouquetParallax.style.setProperty("--tilt-x", `${(-relY * 6).toFixed(2)}deg`);
      });
    });
    els.bouquetStage.addEventListener("pointerleave", () => {
      els.bouquetParallax.style.setProperty("--tilt-y", "0deg");
      els.bouquetParallax.style.setProperty("--tilt-x", "0deg");
    });
    els.goToSkyBtn.addEventListener("click", () => goToScene(5));

    // Chương 5: Bầu trời sao băng
    els.launchStarBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      launchWishToSky();
    });
    els.sceneSky.addEventListener("click", (e) => {
      if (!wishSentToSky) return;
      if (e.target.closest("button, a")) return;
      spawnShootingStar(e.clientX - 40, e.clientY - 20);
      if (window.FireworksEngine) window.FireworksEngine.burstAt(e.clientX, e.clientY, 16);
      if (window.BirthdayAudio) window.BirthdayAudio.playChime();
    });
    els.skyBackToBouquetBtn.addEventListener("click", () => goToScene(4));
    els.restartJourneyBtn.addEventListener("click", () => {
      els.unlockCard.classList.remove("hidden");
      els.ageWheelStage.classList.add("hidden");
      els.envelopeVisual.classList.remove("is-opening");
      els.birthdayPasscodeInput.classList.remove("is-success", "is-error");
      goToScene(0);
    });

    // Hộp Thiệp Giấy Mỹ Thuật Loài Hoa (hỗ trợ vuốt trái/phải + bấm ảnh nhỏ để phóng to)
    if (els.letterPolaroid) {
      els.letterPolaroid.addEventListener("click", (e) => {
        e.stopPropagation();
        els.letterPolaroid.classList.toggle("is-zoomed");
      });
    }
    els.deckleLetter.addEventListener("click", (e) => {
      if (e.target.closest("#letterPolaroid")) return;
      if (els.letterPolaroid && els.letterPolaroid.classList.contains("is-zoomed")) {
        els.letterPolaroid.classList.remove("is-zoomed");
        return;
      }
      finishLetterTypewriter();
    });
    let letterTouchStartX = 0;
    let letterTouchStartY = 0;
    els.deckleLetter.addEventListener(
      "touchstart",
      (e) => {
        const t = e.touches && e.touches[0];
        if (!t) return;
        letterTouchStartX = t.clientX;
        letterTouchStartY = t.clientY;
      },
      { passive: true }
    );
    els.deckleLetter.addEventListener(
      "touchend",
      (e) => {
        const t = e.changedTouches && e.changedTouches[0];
        if (!t) return;
        const dx = t.clientX - letterTouchStartX;
        const dy = t.clientY - letterTouchStartY;
        if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          const len = getActiveLightboxPhotos().length;
          lightboxIndex = dx < 0 ? (lightboxIndex + 1) % len : (lightboxIndex - 1 + len) % len;
          renderPhotoLetterModal();
        }
      },
      { passive: true }
    );
    els.closeLightboxBtn.addEventListener("click", closeLightbox);
    els.lightboxModal.addEventListener("click", (e) => {
      if (e.target === els.lightboxModal) closeLightbox();
    });
    els.lightboxPrevBtn.addEventListener("click", () => {
      const len = getActiveLightboxPhotos().length;
      lightboxIndex = (lightboxIndex - 1 + len) % len;
      renderPhotoLetterModal();
    });
    els.lightboxNextBtn.addEventListener("click", () => {
      const len = getActiveLightboxPhotos().length;
      lightboxIndex = (lightboxIndex + 1) % len;
      renderPhotoLetterModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.lightboxModal.classList.contains("hidden")) closeLightbox();
        if (!els.customizerModal.classList.contains("hidden")) closeCustomizer();
        return;
      }
      if (!els.lightboxModal.classList.contains("hidden")) {
        const len = getActiveLightboxPhotos().length;
        if (e.key === "ArrowLeft") {
          lightboxIndex = (lightboxIndex - 1 + len) % len;
          renderPhotoLetterModal();
        } else if (e.key === "ArrowRight") {
          lightboxIndex = (lightboxIndex + 1) % len;
          renderPhotoLetterModal();
        }
      }
    });

    // Bảng tùy chỉnh
    const syncPasscodeUI = () => {
      els.passcodeSettingsGroup.classList.toggle("hidden", !els.inputRequirePasscode.checked);
      els.passcodeSettingField.classList.toggle("hidden", els.inputPasscodeMode.value !== "exact");
    };
    els.inputRequirePasscode.addEventListener("change", syncPasscodeUI);
    els.inputPasscodeMode.addEventListener("change", syncPasscodeUI);

    els.closeCustomizerBtn.addEventListener("click", closeCustomizer);
    els.customizerModal.addEventListener("click", (e) => {
      if (e.target === els.customizerModal) closeCustomizer();
    });

    els.batchBannerPhotosInput.addEventListener("change", async (e) => {
      const files = Array.from((e.target && e.target.files) || []).slice(0, 35);
      if (files.length === 0) return;

      els.shareFeedback.textContent = "Đang nén và gắn các ảnh vào trái tim...";
      try {
        for (let i = 0; i < files.length; i++) {
          const dataUrl = await compressImage(files[i], 720, "image/jpeg", 0.8);
          if (i < draftBannerPhotos.length) {
            draftBannerPhotos[i].image = dataUrl;
          } else if (draftBannerPhotos.length < 35) {
            draftBannerPhotos.push({
              image: dataUrl,
              caption: `Khoảnh khắc #${draftBannerPhotos.length + 1}`
            });
          }
        }
        renderBannerPhotoEditor();
        els.batchBannerPhotosInput.value = "";
        els.shareFeedback.textContent = `Đã gắn ${files.length} ảnh xong! Bấm "Lưu & Áp dụng ✨" để xem ngay.`;
      } catch (_) {
        els.shareFeedback.textContent = "Có ảnh chưa đọc được, bạn thử chọn định dạng JPG/PNG nhé!";
      }
    });

    els.addBannerPhotoBtn.addEventListener("click", () => {
      if (draftBannerPhotos.length >= 35) {
        els.shareFeedback.textContent = "Tối đa 35 ảnh cho trái tim kỷ niệm nhé!";
        return;
      }
      draftBannerPhotos.push({
        image: "",
        caption: `Khoảnh khắc #${draftBannerPhotos.length + 1}`
      });
      renderBannerPhotoEditor();
    });

    els.inputBouquetFile.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        draftBouquetImage = await compressImage(file, 900, "image/png");
        els.shareFeedback.textContent = "Đã chọn ảnh bó hoa mới — bấm Lưu & Áp dụng để xem ngay!";
      } catch (_) {
        els.shareFeedback.textContent = "Không đọc được tệp ảnh này, bạn thử chọn ảnh khác nhé!";
      }
    });

    els.resetBouquetImgBtn.addEventListener("click", () => {
      draftBouquetImage = "images/bouquet.png";
      els.inputBouquetFile.value = "";
      els.shareFeedback.textContent = "Đã khôi phục bó hoa hồng gốc — bấm Lưu & Áp dụng nhé!";
    });

    els.customizerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      isGiftMode = false;
      activeConfig = collectFormConfig();
      saveConfigToStorage(activeConfig);
      renderPage(activeConfig);
      if (!els.lightboxModal.classList.contains("hidden")) {
        finishLetterTypewriter();
        els.letterTypedBody.textContent = activeConfig.letterBody;
      }
      closeCustomizer();

      if (window.FireworksEngine) window.FireworksEngine.rainConfetti(32);
    });

    els.downloadConfigBtn.addEventListener("click", downloadConfigFile);
    els.copyShareLinkBtn.addEventListener("click", copyShareableLink);

    els.resetDefaultBtn.addEventListener("click", () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {}
      if (window.location.hash.startsWith("#gift=")) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      isGiftMode = false;
      activeConfig = deepClone(DEFAULT_CONFIG);
      renderPage(activeConfig);
      closeCustomizer();
    });
  }

  function init() {
    if (window.FireworksEngine) {
      window.FireworksEngine.init(els.canvas);
    }
    if (window.BirthdayAudio && window.BirthdayAudio.onChange) {
      window.BirthdayAudio.onChange(updateMusicButtonUI);
    }
    createNightStars();
    createFallingPetals();
    createBouquetPetals();
    buildChapterDots();
    renderPage(activeConfig);
    bindEvents();
  }

  init();
})();
