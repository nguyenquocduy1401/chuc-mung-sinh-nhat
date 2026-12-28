/**
 * LOGIC TƯƠNG TÁC CHÍNH CHO TRANG WEB CHÚC MỪNG SINH NHẬT
 * - Mở phong thư bằng ngày sinh nhật (mặc định nhập số bất kỳ đều mở được) & phát nhạc
 * - Pháo hoa & pháo giấy chúc mừng tự động bùng nổ khi mở thiệp, bấm bất kỳ đâu bắn thêm pháo hoa
 * - Bó hoa hồng pastel chuyển động lung linh, nghiêng nhẹ theo chuột và tung cánh hoa khi chạm
 * - Bảng tùy chỉnh nhanh (đổi tên, tuổi, ngày mở khóa, lời chúc & ảnh bó hoa)
 */

(function () {
  const STORAGE_KEY = "birthday_web_custom_v1";

  const DEFAULT_CONFIG = deepClone(window.BIRTHDAY_CONFIG || {});
  const FALLBACK_BANNER_PHOTOS = [
    { image: "", caption: "Khoảnh khắc #1" },
    { image: "", caption: "Khoảnh khắc #2" },
    { image: "", caption: "Khoảnh khắc #3" },
    { image: "", caption: "Khoảnh khắc #4" },
    { image: "", caption: "Khoảnh khắc #5" }
  ];
  const SLOT_DECOR = [
    { icon: "📸", bg: "linear-gradient(135deg, #fff0eb, #ffe2e8)" },
    { icon: "🌷", bg: "linear-gradient(135deg, #fff6e0, #ffe8d6)" },
    { icon: "💖", bg: "linear-gradient(135deg, #fde8f1, #f3e8ff)" },
    { icon: "✨", bg: "linear-gradient(135deg, #e8f8f1, #fff4df)" },
    { icon: "🎂", bg: "linear-gradient(135deg, #ffece6, #ffe3f0)" }
  ];

  let activeConfig = loadInitialConfig();
  let isGiftMode = false;
  let hasOpened = false;
  let flowerCounter = 0;
  let draftBouquetImage = activeConfig.bouquetImage || "images/bouquet.png";
  let draftBannerPhotos = [];

  const els = {
    canvas: document.getElementById("fireworksCanvas"),
    ambientParticles: document.getElementById("ambientParticles"),

    musicToggleBtn: document.getElementById("musicToggleBtn"),
    musicBtnLabel: document.getElementById("musicBtnLabel"),
    fireworkBoostBtn: document.getElementById("fireworkBoostBtn"),
    openCustomizerBtn: document.getElementById("openCustomizerBtn"),

    introOverlay: document.getElementById("introOverlay"),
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

    heroAge: document.getElementById("heroAge"),
    heroDate: document.getElementById("heroDate"),
    heroName: document.getElementById("heroName"),
    heroSubtitle: document.getElementById("heroSubtitle"),

    hangingPhotosRow: document.getElementById("hangingPhotosRow"),
    lightboxModal: document.getElementById("lightboxModal"),
    closeLightboxBtn: document.getElementById("closeLightboxBtn"),
    lightboxMedia: document.getElementById("lightboxMedia"),
    lightboxCaption: document.getElementById("lightboxCaption"),

    bouquetStage: document.getElementById("bouquetStage"),
    bouquetPetals: document.getElementById("bouquetPetals"),
    bouquetInteractive: document.getElementById("bouquetInteractive"),
    bouquetParallax: document.getElementById("bouquetParallax"),
    bouquetImg: document.getElementById("bouquetImg"),
    bouquetTitle: document.getElementById("bouquetTitle"),
    bouquetMessage: document.getElementById("bouquetMessage"),
    acceptBouquetBtn: document.getElementById("acceptBouquetBtn"),
    flowerCount: document.getElementById("flowerCount"),

    customizerModal: document.getElementById("customizerModal"),
    closeCustomizerBtn: document.getElementById("closeCustomizerBtn"),
    customizerForm: document.getElementById("customizerForm"),
    inputRecipientName: document.getElementById("inputRecipientName"),
    inputAge: document.getElementById("inputAge"),
    inputNickname: document.getElementById("inputNickname"),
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
    downloadConfigBtn: document.getElementById("downloadConfigBtn"),
    copyShareLinkBtn: document.getElementById("copyShareLinkBtn"),
    shareFeedback: document.getElementById("shareFeedback"),
    resetDefaultBtn: document.getElementById("resetDefaultBtn")
  };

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

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        merged = { ...merged, ...parsed };
      }
    } catch (_) {}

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

  /* ============================================================
     HIỂN THỊ NỘI DUNG LÊN GIAO DIỆN
     ============================================================ */

  function renderPage(cfg) {
    document.title = `Chúc Mừng Sinh Nhật ${cfg.recipientName} ✨`;

    // Màn chào mở phong thư & khóa ngày sinh nhật
    els.introRecipientName.textContent = cfg.recipientName;
    els.introNickname.textContent = cfg.nickname || cfg.recipientName;
    const mode = cfg.passcodeMode || "any";
    const requireLock =
      cfg.requireBirthdayPasscode !== false &&
      (mode === "any" || Boolean(getExpectedPasscode(cfg)));
    els.passcodeBox.classList.toggle("hidden", !requireLock);
    if (requireLock) {
      const targetParts = mode === "exact" ? parseBirthdayParts(getExpectedPasscode(cfg)) : null;
      els.birthdayPasscodeInput.placeholder =
        targetParts && targetParts.year ? "dd/mm/yyyy (VD: 15/08/2005)" : "dd/mm (VD: 15/08)";
      els.passcodeError.textContent = "";
    }

    if (isGiftMode) {
      els.openCustomizerBtn.classList.add("hidden");
      els.introCustomizeBtn.classList.add("hidden");
    } else {
      els.openCustomizerBtn.classList.remove("hidden");
      els.introCustomizeBtn.classList.remove("hidden");
    }

    // Tiêu đề chúc mừng
    els.heroAge.textContent = cfg.age;
    els.heroDate.textContent = cfg.birthdayDate;
    els.heroName.textContent = cfg.recipientName;
    els.heroSubtitle.textContent = cfg.heroSubtitle;

    // Banner dây treo 5 ảnh kỷ niệm phía trên bó hoa
    const photosToShow =
      Array.isArray(cfg.bannerPhotos) && cfg.bannerPhotos.length > 0
        ? cfg.bannerPhotos
        : Array.isArray(DEFAULT_CONFIG.bannerPhotos) && DEFAULT_CONFIG.bannerPhotos.length > 0
          ? DEFAULT_CONFIG.bannerPhotos
          : FALLBACK_BANNER_PHOTOS;
    renderBannerPhotos(photosToShow);

    // Bó hoa chuyển động
    els.bouquetImg.src = cfg.bouquetImage || "images/bouquet.png";
    els.bouquetTitle.textContent =
      cfg.bouquetTitle || `Tặng ${cfg.recipientName} bó hoa xinh nhất hôm nay 💐`;
    els.bouquetMessage.textContent =
      cfg.bouquetMessage ||
      "Chúc cậu tuổi mới luôn rạng rỡ, ngọt ngào và bình yên như những đóa hoa này nhé!";
  }

  function renderBannerPhotos(photos) {
    els.hangingPhotosRow.innerHTML = "";
    const list = Array.isArray(photos) && photos.length > 0 ? photos : DEFAULT_CONFIG.bannerPhotos || [];
    const total = list.length;

    list.forEach((item, idx) => {
      const decor = SLOT_DECOR[idx % SLOT_DECOR.length];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "hanging-photo";
      card.setAttribute("aria-label", `Xem ảnh treo: ${item.caption || `Khoảnh khắc #${idx + 1}`}`);

      // Tính tọa độ chính xác theo đường cong Bezier của dây treo để kẹp gỗ bám khít lên dây
      const ratio = total > 1 ? idx / (total - 1) : 0.5;
      const t = 0.11 + ratio * 0.78;
      const ropeY = (14 + 120 * t * (1 - t)) * (68 / 76);
      const dropPx = Math.round(ropeY - 15);
      const baseRot = idx % 2 === 0 ? -3.4 : 2.8;
      const altRot = idx % 2 === 0 ? 2.6 : -3.2;

      card.style.setProperty("--drop", `${dropPx}px`);
      card.style.setProperty("--base-rot", `${baseRot}deg`);
      card.style.setProperty("--alt-rot", `${altRot}deg`);
      card.style.setProperty("--sway-dur", `${4.4 + (idx % 3) * 0.7}s`);
      card.style.setProperty("--sway-delay", `${-idx * 0.85}s`);

      const clip = document.createElement("span");
      clip.className = "photo-clip";
      clip.setAttribute("aria-hidden", "true");

      const frame = document.createElement("div");
      frame.className = "hanging-photo__frame";
      frame.style.setProperty("--slot-bg", decor.bg);

      if (item.image && item.image.trim()) {
        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.caption || `Ảnh kỷ niệm ${idx + 1}`;
        img.loading = "lazy";
        img.onerror = () => {
          frame.innerHTML = `
            <span class="photo-placeholder-icon" aria-hidden="true">${decor.icon}</span>
            <span class="photo-placeholder-hint">Thêm ảnh #${idx + 1}</span>
          `;
        };
        frame.appendChild(img);
      } else {
        const hintLabel = isGiftMode ? `Ảnh #${idx + 1}` : `Bấm để thêm ảnh #${idx + 1}`;
        frame.innerHTML = `
          <span class="photo-placeholder-icon" aria-hidden="true">${decor.icon}</span>
          <span class="photo-placeholder-hint">${hintLabel}</span>
        `;
      }

      const caption = document.createElement("p");
      caption.className = "hanging-photo__caption";
      caption.textContent = item.caption || `Khoảnh khắc #${idx + 1}`;

      card.append(clip, frame, caption);
      card.addEventListener("click", () => {
        if ((!item.image || !item.image.trim()) && !isGiftMode) {
          openCustomizer();
          return;
        }
        openLightbox(item, idx);
      });

      els.hangingPhotosRow.appendChild(card);
    });
  }

  function openLightbox(item, idx) {
    els.lightboxMedia.innerHTML = "";
    if (item.image && item.image.trim()) {
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.caption || `Ảnh kỷ niệm ${idx + 1}`;
      els.lightboxMedia.appendChild(img);
    } else {
      const decor = SLOT_DECOR[idx % SLOT_DECOR.length];
      els.lightboxMedia.innerHTML = `
        <div class="lightbox-empty">
          <span aria-hidden="true">${decor.icon}</span>
          <p>Khung ảnh #${idx + 1} đang chờ ảnh của bạn!</p>
        </div>
      `;
    }
    els.lightboxCaption.textContent = item.caption || `Khoảnh khắc #${idx + 1}`;
    els.lightboxModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function closeLightbox() {
    els.lightboxModal.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }

  /* ============================================================
     MỞ PHONG THƯ BẰNG NGÀY SINH NHẬT, PHÁO HOA & BÓ HOA
     ============================================================ */

  function updateMusicButtonUI(isPlaying) {
    els.musicToggleBtn.classList.toggle("is-active", isPlaying);
    els.musicToggleBtn.setAttribute("aria-pressed", String(isPlaying));
    els.musicBtnLabel.textContent = isPlaying ? "Tắt nhạc" : "Bật nhạc";
  }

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
      return {
        day: Number(a),
        month: Number(b),
        year: c ? Number(c) : null
      };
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
    if (activeConfig.requireBirthdayPasscode === false) {
      return { ok: true };
    }

    const mode = activeConfig.passcodeMode || "any";
    const trimmed = String(inputRaw || "").trim();

    if (mode === "any") {
      if (!trimmed) {
        return {
          ok: false,
          message: "Hãy nhập ngày sinh nhật của cậu để mở thiệp nhé 💌"
        };
      }
      if (!/\d/.test(trimmed)) {
        return {
          ok: false,
          message: "Hãy nhập ngày sinh nhật bằng số nhé (VD: 15/08) 🎂"
        };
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
    if (!targetRaw) {
      return { ok: true };
    }

    if (!trimmed) {
      const targetParts = parseBirthdayParts(targetRaw);
      const hint = targetParts && targetParts.year ? "dd/mm/yyyy" : "dd/mm";
      return {
        ok: false,
        message: `Hãy nhập ngày sinh nhật trước khi mở thiệp nhé (VD: ${hint}) 💌`
      };
    }

    const normInput = trimmed.toLowerCase().replace(/[\s/.\-]+/g, "");
    const normTarget = targetRaw.toLowerCase().replace(/[\s/.\-]+/g, "");
    if (normInput === normTarget) {
      return { ok: true };
    }

    const inParts = parseBirthdayParts(trimmed);
    const tgParts = parseBirthdayParts(targetRaw);

    if (inParts && tgParts && inParts.day === tgParts.day && inParts.month === tgParts.month) {
      if (!tgParts.year) {
        return { ok: true };
      }
      if (!inParts.year) {
        return {
          ok: false,
          message: "Gần đúng rồi! Nhập đủ cả năm sinh nữa nhé (VD: dd/mm/yyyy) 🎂"
        };
      }
      if (yearMatches(inParts.year, tgParts.year)) {
        return { ok: true };
      }
    }

    const formatHint = tgParts && tgParts.year ? "dd/mm/yyyy" : "dd/mm";
    return {
      ok: false,
      message: `Ơ kìa, chưa đúng ngày sinh nhật rồi! Thử lại nhé (VD: ${formatHint}) 🙈`
    };
  }

  function showPasscodeError(message) {
    els.passcodeError.textContent = message;
    els.birthdayPasscodeInput.classList.remove("is-error", "is-success");
    void els.birthdayPasscodeInput.offsetWidth;
    els.birthdayPasscodeInput.classList.add("is-error");
    els.birthdayPasscodeInput.focus();
  }

  function openBirthdayEnvelope() {
    if (els.introOverlay.classList.contains("is-hidden")) return;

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
        els.heroDate.textContent = check.formattedDate;
      }
      els.passcodeError.textContent = "";
      els.birthdayPasscodeInput.classList.remove("is-error");
      els.birthdayPasscodeInput.classList.add("is-success");
    }

    hasOpened = true;
    els.envelopeVisual.classList.add("is-opening");

    if (els.startWithMusicCheck.checked && window.BirthdayAudio) {
      window.BirthdayAudio.startMusic();
      updateMusicButtonUI(true);
    } else if (window.BirthdayAudio) {
      window.BirthdayAudio.playCelebrationFanfare();
    }

    window.setTimeout(() => {
      els.introOverlay.classList.add("is-hidden");
      if (window.FireworksEngine) {
        window.FireworksEngine.startGrandShow();
      }
    }, 480);
  }

  function spawnFloatingEmojis(x, y, pool = ["🌸", "🌷", "💖", "✨", "💐"]) {
    const count = 8;
    for (let i = 0; i < count; i++) {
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

  function createAmbientParticles() {
    const colors = ["#fbd2c8", "#fce4a8", "#c5ebdc", "#ddd3f8", "#f9c6d8"];
    for (let i = 0; i < 18; i++) {
      const dot = document.createElement("span");
      dot.className = "ambient-dot";
      const size = 8 + Math.random() * 14;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.top = `${95 + Math.random() * 25}%`;
      dot.style.background = colors[i % colors.length];
      dot.style.animationDuration = `${12 + Math.random() * 14}s`;
      dot.style.animationDelay = `${-Math.random() * 18}s`;
      els.ambientParticles.appendChild(dot);
    }
  }

  function createBouquetPetals() {
    els.bouquetPetals.innerHTML = "";
    const petalColors = ["#ffb8c9", "#ffd1dc", "#ffdfe5", "#f9a7b8", "#ffe6cf"];

    for (let i = 0; i < 12; i++) {
      const petal = document.createElement("span");
      petal.className = "floating-petal";
      const w = 10 + Math.random() * 8;
      const h = 12 + Math.random() * 10;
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

    for (let i = 0; i < 8; i++) {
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

    if (window.BirthdayAudio) {
      window.BirthdayAudio.playChime();
    }
    spawnFloatingEmojis(cx, cy, ["🌸", "🌷", "💐", "💖", "✨"]);
    if (window.FireworksEngine) {
      window.FireworksEngine.burstAt(cx, cy, 24);
    }
  }

  /* ============================================================
     BẢNG TÙY CHỈNH NHANH
     ============================================================ */

  function openCustomizer() {
    els.inputRecipientName.value = activeConfig.recipientName || "";
    els.inputAge.value = activeConfig.age || 20;
    els.inputNickname.value = activeConfig.nickname || "";
    els.inputDate.value = activeConfig.birthdayDate || "";
    els.inputHeroSubtitle.value = activeConfig.heroSubtitle || "";

    const lockEnabled = activeConfig.requireBirthdayPasscode !== false;
    const mode = activeConfig.passcodeMode || "any";
    els.inputRequirePasscode.checked = lockEnabled;
    els.inputPasscodeMode.value = mode;
    els.inputBirthdayPasscode.value = getExpectedPasscode(activeConfig);
    els.passcodeSettingsGroup.classList.toggle("hidden", !lockEnabled);
    els.passcodeSettingField.classList.toggle("hidden", mode !== "exact");

    els.inputBouquetTitle.value = activeConfig.bouquetTitle || "";
    els.inputBouquetMessage.value = activeConfig.bouquetMessage || "";
    draftBouquetImage = activeConfig.bouquetImage || "images/bouquet.png";
    const initialPhotos =
      Array.isArray(activeConfig.bannerPhotos) && activeConfig.bannerPhotos.length > 0
        ? activeConfig.bannerPhotos
        : Array.isArray(DEFAULT_CONFIG.bannerPhotos) && DEFAULT_CONFIG.bannerPhotos.length > 0
          ? DEFAULT_CONFIG.bannerPhotos
          : FALLBACK_BANNER_PHOTOS;
    draftBannerPhotos = deepClone(initialPhotos);
    renderBannerPhotoEditor();
    els.batchBannerPhotosInput.value = "";
    els.inputBouquetFile.value = "";
    els.shareFeedback.textContent = "";

    els.customizerModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function compressBannerPhotoFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxSide = 720;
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
          resolve(c.toDataURL("image/jpeg", 0.8));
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
          const dataUrl = await compressBannerPhotoFile(file);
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

  function closeCustomizer() {
    els.customizerModal.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }

  function compressBouquetFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxSide = 900;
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
          resolve(c.toDataURL("image/png"));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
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
      birthdayDate: els.inputDate.value.trim() || "Hôm nay",
      heroSubtitle:
        els.inputHeroSubtitle.value.trim() ||
        "Chào tuổi mới thật rực rỡ, bình an và ngập tràn tiếng cười nhé!",
      requireBirthdayPasscode: Boolean(els.inputRequirePasscode.checked),
      passcodeMode: els.inputPasscodeMode.value === "exact" ? "exact" : "any",
      birthdayPasscode:
        els.inputBirthdayPasscode.value.trim() ||
        els.inputDate.value.trim() ||
        DEFAULT_CONFIG.birthdayPasscode ||
        "28/12",
      bannerPhotos: deepClone(draftBannerPhotos),
      bouquetImage: draftBouquetImage || "images/bouquet.png",
      bouquetTitle:
        els.inputBouquetTitle.value.trim() || `Tặng ${name} bó hoa xinh nhất hôm nay 💐`,
      bouquetMessage:
        els.inputBouquetMessage.value.trim() ||
        "Chúc cậu tuổi mới luôn rạng rỡ, ngọt ngào và bình yên như những đóa hoa này nhé!"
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
      "Đã tải xuống config.js! Bạn chỉ cần chép đè file này vào thư mục web để lưu vĩnh viễn.";
  }

  async function copyShareableLink() {
    const cfg = collectFormConfig();
    const compactPayload = {
      recipientName: cfg.recipientName,
      nickname: cfg.nickname,
      age: cfg.age,
      birthdayDate: cfg.birthdayDate,
      heroSubtitle: cfg.heroSubtitle,
      requireBirthdayPasscode: cfg.requireBirthdayPasscode,
      passcodeMode: cfg.passcodeMode,
      birthdayPasscode: cfg.birthdayPasscode,
      bouquetTitle: cfg.bouquetTitle,
      bouquetMessage: cfg.bouquetMessage
    };

    const encoded = utf8ToBase64Url(JSON.stringify(compactPayload));
    const baseUrl = window.location.href.split("#")[0];
    const shareUrl = `${baseUrl}#gift=${encoded}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      if (window.location.protocol === "file:") {
        els.shareFeedback.textContent =
          "Đã chép link! Lưu ý: hãy mở link trang web trên GitHub Pages rồi sao chép để gửi bạn nhé.";
      } else {
        els.shareFeedback.textContent =
          "Đã sao chép link gửi tặng! Khi bạn ấy mở link sẽ thấy đúng tên & lời chúc của bạn.";
      }
    } catch (_) {
      els.shareFeedback.textContent = "Không tự sao chép được — bạn hãy bấm Tải file config.js nhé!";
    }
  }

  /* ============================================================
     GẮN SỰ KIỆN & KHỞI CHẠY
     ============================================================ */

  function bindEvents() {
    // Mở phong thư (hỗ trợ nhập ngày sinh nhật + Enter)
    els.introUnlockForm.addEventListener("submit", (e) => {
      e.preventDefault();
      openBirthdayEnvelope();
    });
    els.birthdayPasscodeInput.addEventListener("input", () => {
      els.passcodeError.textContent = "";
      els.birthdayPasscodeInput.classList.remove("is-error");
    });
    els.envelopeVisual.addEventListener("click", openBirthdayEnvelope);
    els.envelopeVisual.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openBirthdayEnvelope();
      }
    });
    els.introCustomizeBtn.addEventListener("click", openCustomizer);

    const syncPasscodeSettingUI = () => {
      els.passcodeSettingsGroup.classList.toggle("hidden", !els.inputRequirePasscode.checked);
      els.passcodeSettingField.classList.toggle("hidden", els.inputPasscodeMode.value !== "exact");
    };
    els.inputRequirePasscode.addEventListener("change", syncPasscodeSettingUI);
    els.inputPasscodeMode.addEventListener("change", syncPasscodeSettingUI);

    // Thanh điều khiển nổi
    els.musicToggleBtn.addEventListener("click", () => {
      if (!window.BirthdayAudio) return;
      const isNowPlaying = window.BirthdayAudio.toggleMusic();
      updateMusicButtonUI(isNowPlaying);
    });

    els.fireworkBoostBtn.addEventListener("click", () => {
      if (window.FireworksEngine) {
        window.FireworksEngine.launchFirework();
        window.setTimeout(() => window.FireworksEngine.launchFirework(), 180);
        window.setTimeout(() => window.FireworksEngine.launchFirework(), 360);
      }
    });

    els.openCustomizerBtn.addEventListener("click", openCustomizer);

    // Tương tác bó hoa chuyển động
    els.bouquetInteractive.addEventListener("click", (e) => {
      triggerBouquetBloom(e.clientX, e.clientY);
    });
    els.acceptBouquetBtn.addEventListener("click", (e) => {
      triggerBouquetBloom(e.clientX, e.clientY);
    });

    // Nghiêng nhẹ bó hoa theo vị trí con trỏ chuột (3D parallax dịu mắt)
    els.bouquetStage.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = els.bouquetStage.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      els.bouquetParallax.style.setProperty("--tilt-y", `${(relX * 10).toFixed(2)}deg`);
      els.bouquetParallax.style.setProperty("--tilt-x", `${(-relY * 8).toFixed(2)}deg`);
    });

    els.bouquetStage.addEventListener("pointerleave", () => {
      els.bouquetParallax.style.setProperty("--tilt-y", "0deg");
      els.bouquetParallax.style.setProperty("--tilt-x", "0deg");
    });

    // Đóng Lightbox / bảng tùy chỉnh bằng Esc
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.lightboxModal.classList.contains("hidden")) closeLightbox();
        if (!els.customizerModal.classList.contains("hidden")) closeCustomizer();
      }
    });

    // Lightbox ảnh
    els.closeLightboxBtn.addEventListener("click", closeLightbox);
    els.lightboxModal.addEventListener("click", (e) => {
      if (e.target === els.lightboxModal) closeLightbox();
    });

    // Bấm chỗ trống sau khi đã mở thiệp để bắn pháo hoa ngay vị trí bấm
    document.addEventListener("click", (e) => {
      if (!hasOpened) return;
      if (!els.customizerModal.classList.contains("hidden")) return;
      if (!els.lightboxModal.classList.contains("hidden")) return;
      if (e.target.closest("button, a, input, textarea, select, label")) return;

      if (window.FireworksEngine) {
        window.FireworksEngine.burstAt(e.clientX, e.clientY, 18);
      }
    });

    // Chọn nhanh nhiều ảnh cùng lúc cho banner treo ảnh
    els.batchBannerPhotosInput.addEventListener("change", async (e) => {
      const files = Array.from((e.target && e.target.files) || []).slice(0, 7);
      if (files.length === 0) return;

      els.shareFeedback.textContent = "Đang nén và gắn các ảnh vào khung...";
      try {
        for (let i = 0; i < files.length; i++) {
          const dataUrl = await compressBannerPhotoFile(files[i]);
          if (i < draftBannerPhotos.length) {
            draftBannerPhotos[i].image = dataUrl;
          } else if (draftBannerPhotos.length < 7) {
            draftBannerPhotos.push({
              image: dataUrl,
              caption: `Khoảnh khắc #${draftBannerPhotos.length + 1}`
            });
          }
        }
        renderBannerPhotoEditor();
        els.batchBannerPhotosInput.value = "";
        els.shareFeedback.textContent = `Đã gắn ${files.length} ảnh xong! Bấm "Lưu & Áp dụng ✨" để xem ngay trên dây treo.`;
      } catch (_) {
        els.shareFeedback.textContent = "Có ảnh chưa đọc được, bạn thử chọn định dạng JPG/PNG nhé!";
      }
    });

    // Thêm khung ảnh trên banner
    els.addBannerPhotoBtn.addEventListener("click", () => {
      if (draftBannerPhotos.length >= 7) {
        els.shareFeedback.textContent = "Tối đa 7 khung ảnh để dây treo luôn gọn đẹp nhé!";
        return;
      }
      draftBannerPhotos.push({
        image: "",
        caption: `Khoảnh khắc #${draftBannerPhotos.length + 1}`
      });
      renderBannerPhotoEditor();
    });

    // Bảng tùy chỉnh
    els.closeCustomizerBtn.addEventListener("click", closeCustomizer);
    els.customizerModal.addEventListener("click", (e) => {
      if (e.target === els.customizerModal) closeCustomizer();
    });

    els.inputBouquetFile.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        draftBouquetImage = await compressBouquetFile(file);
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
      closeCustomizer();

      if (window.FireworksEngine) {
        window.FireworksEngine.rainConfetti(36);
      }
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
    createAmbientParticles();
    createBouquetPetals();
    renderPage(activeConfig);
    bindEvents();
  }

  init();
})();
