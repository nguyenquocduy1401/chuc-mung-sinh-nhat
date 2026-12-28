/**
 * LOGIC TƯƠNG TÁC CHÍNH CHO TRANG WEB CHÚC MỪNG SINH NHẬT
 * - Mở phong thư & phát nhạc
 * - Thổi nến tương tác (bấm từng nến, nút thổi, phím Space, hoặc thổi bằng Micro)
 * - Pháo hoa chúc mừng & chạm màn hình bắn thêm pháo hoa
 * - Bảng tùy chỉnh nhanh (đổi tên, tuổi, lời chúc, tải ảnh, xuất config.js, link gửi tặng)
 */

(function () {
  const STORAGE_KEY = "birthday_web_custom_v1";

  const CANDLE_COLORS = [
    ["#f99fa5", "#fff6f4"],
    ["#f9d07a", "#fffaf0"],
    ["#9adbc5", "#f4fdf9"],
    ["#c7b7f5", "#f8f6ff"],
    ["#f8b498", "#fff6f0"],
    ["#f5a7c8", "#fff5fa"],
    ["#9fd3f0", "#f4faff"]
  ];

  // Minh họa SVG pastel dễ thương khi người dùng chưa tải ảnh kỷ niệm
  const PLACEHOLDER_SVGS = {
    coffee: `
      <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minh họa hai ly trà sữa">
        <defs>
          <linearGradient id="bgCoffee" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff0e7"/>
            <stop offset="100%" stop-color="#ffe1e6"/>
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#bgCoffee)"/>
        <circle cx="84" cy="70" r="34" fill="#fff8e3" opacity="0.8"/>
        <circle cx="322" cy="86" r="24" fill="#ffffff" opacity="0.6"/>
        <g transform="translate(115, 108) rotate(-8)">
          <rect x="28" y="-26" width="8" height="40" rx="4" fill="#ef7674"/>
          <path d="M10 14 L58 14 L52 110 Q51 120 41 120 L27 120 Q17 120 16 110 Z" fill="#f9cfa7" stroke="#d99a74" stroke-width="3"/>
          <rect x="6" y="6" width="56" height="14" rx="7" fill="#ffffff"/>
          <circle cx="26" cy="96" r="5" fill="#6b4437"/><circle cx="38" cy="102" r="5" fill="#6b4437"/><circle cx="44" cy="90" r="5" fill="#6b4437"/>
          <circle cx="24" cy="60" r="3.5" fill="#4a312c"/><circle cx="44" cy="60" r="3.5" fill="#4a312c"/>
          <path d="M29 67 Q34 73 39 67" fill="none" stroke="#4a312c" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        <g transform="translate(215, 104) rotate(8)">
          <rect x="28" y="-26" width="8" height="40" rx="4" fill="#7fc9b0"/>
          <path d="M10 14 L58 14 L52 110 Q51 120 41 120 L27 120 Q17 120 16 110 Z" fill="#f7b7c8" stroke="#d8869d" stroke-width="3"/>
          <rect x="6" y="6" width="56" height="14" rx="7" fill="#ffffff"/>
          <circle cx="26" cy="96" r="5" fill="#6b4437"/><circle cx="38" cy="102" r="5" fill="#6b4437"/><circle cx="44" cy="90" r="5" fill="#6b4437"/>
          <circle cx="24" cy="60" r="3.5" fill="#4a312c"/><circle cx="44" cy="60" r="3.5" fill="#4a312c"/>
          <path d="M29 67 Q34 73 39 67" fill="none" stroke="#4a312c" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        <text x="200" y="76" text-anchor="middle" font-size="30" fill="#ef7674">♥</text>
        <text x="200" y="268" text-anchor="middle" font-family="Quicksand, sans-serif" font-size="14" font-weight="700" fill="#a67c72">Bấm "Tùy chỉnh" để thay ảnh của tụi mình</text>
      </svg>
    `,
    picnic: `
      <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minh họa chiều nắng picnic">
        <defs>
          <linearGradient id="bgPicnic" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fff5dd"/>
            <stop offset="65%" stop-color="#ffe8dc"/>
            <stop offset="100%" stop-color="#d7f0e3"/>
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#bgPicnic)"/>
        <circle cx="305" cy="72" r="34" fill="#ffd97d"/>
        <ellipse cx="105" cy="74" rx="40" ry="18" fill="#ffffff" opacity="0.85"/>
        <ellipse cx="132" cy="78" rx="30" ry="14" fill="#ffffff" opacity="0.85"/>
        <path d="M0 205 Q120 175 240 205 T400 198 L400 300 L0 300 Z" fill="#b7e3ce"/>
        <polygon points="90,235 310,235 340,275 60,275" fill="#fffaf5" stroke="#f5a69b" stroke-width="3"/>
        <line x1="145" y1="235" x2="130" y2="275" stroke="#fbd1c7" stroke-width="6"/>
        <line x1="200" y1="235" x2="200" y2="275" stroke="#fbd1c7" stroke-width="6"/>
        <line x1="255" y1="235" x2="270" y2="275" stroke="#fbd1c7" stroke-width="6"/>
        <rect x="168" y="195" width="64" height="44" rx="10" fill="#f3b689" stroke="#c98556" stroke-width="3"/>
        <path d="M180 195 Q200 165 220 195" fill="none" stroke="#c98556" stroke-width="4"/>
        <circle cx="130" cy="218" r="10" fill="#ff7d82"/>
        <circle cx="272" cy="220" r="11" fill="#ffd166"/>
        <text x="200" y="290" text-anchor="middle" font-family="Quicksand, sans-serif" font-size="13" font-weight="700" fill="#6f8d7e">Bấm "Tùy chỉnh" để thay ảnh thật nhé</text>
      </svg>
    `,
    sparkle: `
      <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minh họa bầu trời sao và bóng bay">
        <defs>
          <linearGradient id="bgSparkle" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f3e8ff"/>
            <stop offset="50%" stop-color="#ffe7f0"/>
            <stop offset="100%" stop-color="#fff2dd"/>
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#bgSparkle)"/>
        <g stroke="#d2a89c" stroke-width="2" fill="none">
          <path d="M148 165 Q142 205 162 248"/>
          <path d="M204 148 Q208 198 195 250"/>
          <path d="M262 170 Q255 210 236 248"/>
        </g>
        <ellipse cx="148" cy="126" rx="34" ry="42" fill="#f9a7b0"/>
        <ellipse cx="204" cy="108" rx="36" ry="45" fill="#ffd97d"/>
        <ellipse cx="262" cy="132" rx="32" ry="40" fill="#a2dec8"/>
        <ellipse cx="137" cy="112" rx="7" ry="13" fill="#ffffff" opacity="0.45" transform="rotate(-15 137 112)"/>
        <ellipse cx="192" cy="94" rx="8" ry="14" fill="#ffffff" opacity="0.45" transform="rotate(-15 192 94)"/>
        <ellipse cx="252" cy="118" rx="7" ry="12" fill="#ffffff" opacity="0.45" transform="rotate(-15 252 118)"/>
        <text x="86" y="88" font-size="22" fill="#f5b841">✦</text>
        <text x="312" y="82" font-size="26" fill="#ef7674">✦</text>
        <text x="98" y="218" font-size="18" fill="#b49be8">✦</text>
        <text x="200" y="274" text-anchor="middle" font-family="Quicksand, sans-serif" font-size="13.5" font-weight="700" fill="#9a7582">Bấm "Tùy chỉnh" để thêm ảnh kỷ niệm</text>
      </svg>
    `
  };

  const DEFAULT_CONFIG = deepClone(window.BIRTHDAY_CONFIG || {});
  let activeConfig = loadInitialConfig();
  let isGiftMode = false;

  // Trạng thái nến & micro
  let litCount = 0;
  let totalCandles = 5;
  let hasCelebrated = false;
  let hugCounter = 0;

  let micStream = null;
  let micAudioCtx = null;
  let micAnalyser = null;
  let micRafId = null;
  let blowHoldFrames = 0;

  // Bản nháp tạm khi đang sửa trong bảng tùy chỉnh
  let draftMemories = [];

  // Tham chiếu DOM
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
    cakeTag: document.getElementById("cakeTag"),

    cakeStage: document.getElementById("cakeStage"),
    candlesRow: document.getElementById("candlesRow"),
    wishStatusText: document.getElementById("wishStatusText"),
    micMeterBox: document.getElementById("micMeterBox"),
    micBarFill: document.getElementById("micBarFill"),
    stopMicBtn: document.getElementById("stopMicBtn"),
    blowAllBtn: document.getElementById("blowAllBtn"),
    micBlowBtn: document.getElementById("micBlowBtn"),
    relightBtn: document.getElementById("relightBtn"),
    cakeHint: document.getElementById("cakeHint"),
    celebrationToast: document.getElementById("celebrationToast"),
    toastName: document.getElementById("toastName"),

    letterDateLabel: document.getElementById("letterDateLabel"),
    letterTitle: document.getElementById("letterTitle"),
    letterBody: document.getElementById("letterBody"),
    letterSender: document.getElementById("letterSender"),
    sendHugBtn: document.getElementById("sendHugBtn"),
    hugCount: document.getElementById("hugCount"),

    wishesAge: document.getElementById("wishesAge"),
    wishesGrid: document.getElementById("wishesGrid"),
    polaroidGrid: document.getElementById("polaroidGrid"),
    footerName: document.getElementById("footerName"),
    footerReplayFireworks: document.getElementById("footerReplayFireworks"),
    footerCustomizeBtn: document.getElementById("footerCustomizeBtn"),

    lightboxModal: document.getElementById("lightboxModal"),
    closeLightboxBtn: document.getElementById("closeLightboxBtn"),
    lightboxMedia: document.getElementById("lightboxMedia"),
    lightboxDate: document.getElementById("lightboxDate"),
    lightboxCaption: document.getElementById("lightboxCaption"),

    customizerModal: document.getElementById("customizerModal"),
    closeCustomizerBtn: document.getElementById("closeCustomizerBtn"),
    customizerForm: document.getElementById("customizerForm"),
    inputRecipientName: document.getElementById("inputRecipientName"),
    inputAge: document.getElementById("inputAge"),
    inputNickname: document.getElementById("inputNickname"),
    inputDate: document.getElementById("inputDate"),
    inputSenderName: document.getElementById("inputSenderName"),
    inputCandleCount: document.getElementById("inputCandleCount"),
    inputHeroSubtitle: document.getElementById("inputHeroSubtitle"),
    inputRequirePasscode: document.getElementById("inputRequirePasscode"),
    passcodeSettingsGroup: document.getElementById("passcodeSettingsGroup"),
    inputPasscodeMode: document.getElementById("inputPasscodeMode"),
    passcodeSettingField: document.getElementById("passcodeSettingField"),
    inputBirthdayPasscode: document.getElementById("inputBirthdayPasscode"),
    inputLetterTitle: document.getElementById("inputLetterTitle"),
    inputLetterBody: document.getElementById("inputLetterBody"),
    memoryEditorList: document.getElementById("memoryEditorList"),
    addMemoryBtn: document.getElementById("addMemoryBtn"),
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

    // 1. Đọc từ localStorage (nếu người dùng đã tùy chỉnh trên máy)
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        merged = { ...merged, ...parsed };
      }
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }

    // 2. Nếu có dữ liệu gửi tặng trong URL hash (#gift=...)
    const hash = window.location.hash || "";
    if (hash.startsWith("#gift=")) {
      try {
        const encoded = hash.slice("#gift=".length);
        const giftData = JSON.parse(base64UrlToUtf8(encoded));
        merged = { ...merged, ...giftData };
        isGiftMode = true;
      } catch (_) {
        // Nếu hash lỗi thì dùng cấu hình mặc định
      }
    }

    return merged;
  }

  function saveConfigToStorage(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (_) {
      // Bỏ qua nếu vượt dung lượng localStorage (khi tải quá nhiều ảnh lớn)
    }
  }

  let svgUid = 0;
  function getPlaceholderSvg(type) {
    const raw = PLACEHOLDER_SVGS[type] || PLACEHOLDER_SVGS.sparkle;
    svgUid += 1;
    return raw
      .replace(/id="(bg[A-Za-z]+)"/g, `id="$1_${svgUid}"`)
      .replace(/url\(#(bg[A-Za-z]+)\)/g, `url(#$1_${svgUid})`);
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
    if (isGiftMode && els.introCustomizeBtn) {
      els.introCustomizeBtn.classList.add("hidden");
    } else if (els.introCustomizeBtn) {
      els.introCustomizeBtn.classList.remove("hidden");
    }

    // Phần bánh kem
    els.heroAge.textContent = cfg.age;
    els.heroDate.textContent = cfg.birthdayDate;
    els.heroName.textContent = cfg.recipientName;
    els.heroSubtitle.textContent = cfg.heroSubtitle;
    els.cakeTag.textContent = `Tuổi ${cfg.age} ✨`;
    els.toastName.textContent = cfg.recipientName;
    els.wishesAge.textContent = cfg.age;
    els.footerName.textContent = cfg.recipientName;

    // Ẩn nút Tùy chỉnh trên thanh nổi nếu đang mở bằng link gửi tặng
    if (isGiftMode && els.openCustomizerBtn) {
      els.openCustomizerBtn.classList.add("hidden");
    }

    // Dựng hàng nến sinh nhật
    renderCandles(cfg.candleCount || 5);

    // Dựng bức thư tay (an toàn hoàn toàn với textContent)
    els.letterDateLabel.textContent = `Ngày ${cfg.birthdayDate}`;
    els.letterTitle.textContent = cfg.letterTitle;
    els.letterSender.textContent = cfg.senderName;
    els.letterBody.innerHTML = "";
    const paragraphs = String(cfg.letterBody || "")
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);

    paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      els.letterBody.appendChild(p);
    });

    // Dựng hũ lời chúc nhỏ
    renderWishes(cfg.miniWishes || DEFAULT_CONFIG.miniWishes || []);

    // Dựng album Polaroid
    renderMemories(cfg.memories || []);
  }

  function renderCandles(count) {
    totalCandles = Math.max(3, Math.min(7, Number(count) || 5));
    litCount = totalCandles;
    hasCelebrated = false;

    els.candlesRow.innerHTML = "";
    els.candlesRow.classList.toggle("candles-row--many", totalCandles >= 6);
    els.cakeStage.classList.remove("all-out", "is-celebrating");
    els.celebrationToast.classList.add("hidden");
    els.relightBtn.classList.add("hidden");
    els.blowAllBtn.classList.remove("hidden");
    els.wishStatusText.textContent =
      "Nhắm mắt lại, ước một điều thật đẹp rồi thổi nến nhé!";

    for (let i = 0; i < totalCandles; i++) {
      const [colA, colB] = CANDLE_COLORS[i % CANDLE_COLORS.length];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "candle";
      btn.setAttribute("aria-label", `Thổi tắt ngọn nến số ${i + 1}`);
      btn.dataset.index = String(i);
      btn.style.setProperty("--candle-a", colA);
      btn.style.setProperty("--candle-b", colB);

      // Tạo độ cao hơi sole nhẹ cho bánh trông tự nhiên, sống động
      const heightOffset = i === Math.floor(totalCandles / 2) ? 6 : i % 2 === 0 ? 0 : 3;

      btn.innerHTML = `
        <span class="candle-flame-wrap">
          <span class="candle-smoke s1"></span>
          <span class="candle-smoke s2"></span>
          <span class="candle-flame"></span>
        </span>
        <span class="candle-wick"></span>
        <span class="candle-body" style="height: ${44 + heightOffset}px"></span>
      `;

      btn.addEventListener("click", () => {
        extinguishCandle(btn);
      });

      els.candlesRow.appendChild(btn);
    }
  }

  function renderWishes(wishes) {
    els.wishesGrid.innerHTML = "";
    wishes.forEach((wish) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "wish-card";

      const iconSpan = document.createElement("span");
      iconSpan.className = "wish-card__icon";
      iconSpan.setAttribute("aria-hidden", "true");
      iconSpan.textContent = wish.icon || "✨";

      const textSpan = document.createElement("span");
      textSpan.className = "wish-card__text";
      textSpan.textContent = wish.text;

      card.append(iconSpan, textSpan);

      card.addEventListener("click", (e) => {
        card.classList.remove("is-popped");
        void card.offsetWidth;
        card.classList.add("is-popped");

        if (window.BirthdayAudio) window.BirthdayAudio.playChime();
        spawnFloatingEmojis(e.clientX, e.clientY, [wish.icon || "✨", "💖", "🌟"]);
        if (window.FireworksEngine) {
          window.FireworksEngine.burstAt(e.clientX, e.clientY, 16);
        }
      });

      els.wishesGrid.appendChild(card);
    });
  }

  function renderMemories(memories) {
    els.polaroidGrid.innerHTML = "";
    memories.forEach((mem) => {
      const card = document.createElement("article");
      card.className = "polaroid-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Xem kỷ niệm: ${mem.caption || "Ảnh sinh nhật"}`);

      const tape = document.createElement("span");
      tape.className = "polaroid-tape";
      tape.setAttribute("aria-hidden", "true");

      const photoBox = document.createElement("div");
      photoBox.className = "polaroid-photo";

      if (mem.image && mem.image.trim()) {
        const img = document.createElement("img");
        img.src = mem.image;
        img.alt = mem.caption || "Ảnh kỷ niệm";
        img.loading = "lazy";
        img.onerror = () => {
          photoBox.innerHTML = getPlaceholderSvg(mem.placeholderType);
        };
        photoBox.appendChild(img);
      } else {
        photoBox.innerHTML = getPlaceholderSvg(mem.placeholderType);
      }

      const dateEl = document.createElement("span");
      dateEl.className = "polaroid-date";
      dateEl.textContent = mem.date || "Kỷ niệm đẹp";

      const captionEl = document.createElement("p");
      captionEl.className = "polaroid-caption";
      captionEl.textContent = mem.caption || "Một ngày thật vui!";

      card.append(tape, photoBox, dateEl, captionEl);

      const openDetail = () => openLightbox(mem);
      card.addEventListener("click", openDetail);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDetail();
        }
      });

      els.polaroidGrid.appendChild(card);
    });
  }

  /* ============================================================
     TƯƠNG TÁC THỔI NẾN (BẤM NẾN, NÚT THỔI, MICROPHONE)
     ============================================================ */

  function extinguishCandle(candleEl, silent = false) {
    if (
      !candleEl ||
      candleEl.classList.contains("is-out") ||
      candleEl.dataset.extinguishing === "1"
    ) {
      return;
    }

    candleEl.dataset.extinguishing = "1";
    candleEl.classList.add("is-blowing");
    if (!silent && window.BirthdayAudio) {
      window.BirthdayAudio.playCandleBlow();
    }

    window.setTimeout(() => {
      candleEl.classList.remove("is-blowing");
      candleEl.classList.add("is-out", "just-blown");
      candleEl.setAttribute("aria-disabled", "true");

      window.setTimeout(() => {
        candleEl.classList.remove("just-blown");
      }, 1500);

      litCount = els.candlesRow.querySelectorAll(".candle:not(.is-out)").length;
      updateWishProgress();
    }, 140);
  }

  function updateWishProgress() {
    if (litCount > 0) {
      els.wishStatusText.textContent = `Còn ${litCount} ngọn nến đang cháy — thổi nốt để bắn pháo hoa nhé! ✨`;
      return;
    }

    if (hasCelebrated) return;
    hasCelebrated = true;

    stopMicListening();

    els.cakeStage.classList.add("all-out", "is-celebrating");
    els.wishStatusText.textContent = `Chúc mừng sinh nhật ${activeConfig.recipientName}! 🎆🎂`;
    els.blowAllBtn.classList.add("hidden");
    els.relightBtn.classList.remove("hidden");
    els.celebrationToast.classList.remove("hidden");

    if (window.BirthdayAudio) {
      window.BirthdayAudio.playCelebrationFanfare();
    }
    if (window.FireworksEngine) {
      window.FireworksEngine.startGrandShow();
    }
  }

  function blowAllCandlesSweep() {
    const litCandles = Array.from(els.candlesRow.querySelectorAll(".candle:not(.is-out)"));
    if (litCandles.length === 0) return;

    if (window.BirthdayAudio) {
      window.BirthdayAudio.playCandleBlow();
    }

    litCandles.forEach((candleEl, idx) => {
      candleEl.classList.add("is-blowing");
      window.setTimeout(() => {
        extinguishCandle(candleEl, true);
      }, idx * 120);
    });
  }

  function relightCandles() {
    if (window.BirthdayAudio) {
      window.BirthdayAudio.playRelight();
    }
    renderCandles(activeConfig.candleCount || 5);
  }

  async function toggleMicBlow() {
    if (micStream) {
      stopMicListening();
      return;
    }

    if (litCount === 0) {
      relightCandles();
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      els.wishStatusText.textContent =
        "Trình duyệt chưa hỗ trợ Micro ở chế độ này — cậu bấm trực tiếp vào nến hoặc nút 'Thổi tắt nến' nhé!";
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
      els.micBlowBtn.classList.add("is-listening");
      els.micBlowBtn.innerHTML = `<span aria-hidden="true">🎤</span><span>Đang bật Micro...</span>`;
      els.wishStatusText.textContent = "Đưa gần micro và thổi một hơi nhẹ nhàng vào bánh kem nhé! 💨";

      blowHoldFrames = 0;
      monitorMicBlow();
    } catch (_) {
      els.wishStatusText.textContent =
        "Không truy cập được Micro — không sao đâu, cậu bấm trực tiếp vào nến hoặc nút 'Thổi tắt nến' nha! 💨";
      stopMicListening();
    }
  }

  function monitorMicBlow() {
    if (!micAnalyser) return;
    const data = new Uint8Array(micAnalyser.fftSize);
    micAnalyser.getByteTimeDomainData(data);

    // Tính biên độ RMS của hơi thổi
    let sumSq = 0;
    for (let i = 0; i < data.length; i++) {
      const normalized = (data[i] - 128) / 128;
      sumSq += normalized * normalized;
    }
    const rms = Math.sqrt(sumSq / data.length);
    const levelPct = Math.min(100, Math.round(rms * 380));
    els.micBarFill.style.width = `${levelPct}%`;

    const litCandles = Array.from(els.candlesRow.querySelectorAll(".candle:not(.is-out)"));

    if (rms > 0.085) {
      // Làm ngọn lửa nghiêng khi phát hiện có hơi thổi
      litCandles.forEach((c) => c.classList.add("is-blowing"));
      blowHoldFrames += 1;

      if (rms > 0.19 && blowHoldFrames > 6) {
        // Hơi thổi mạnh tắt luôn toàn bộ nến
        blowAllCandlesSweep();
        blowHoldFrames = 0;
      } else if (blowHoldFrames >= 10 && litCandles.length > 0) {
        // Thổi đều tắt dần từng ngọn nến
        const pick = litCandles[Math.floor(Math.random() * litCandles.length)];
        extinguishCandle(pick);
        blowHoldFrames = 0;
      }
    } else {
      litCandles.forEach((c) => c.classList.remove("is-blowing"));
      blowHoldFrames = Math.max(0, blowHoldFrames - 1);
    }

    if (micStream && litCount > 0) {
      micRafId = requestAnimationFrame(monitorMicBlow);
    }
  }

  function stopMicListening() {
    if (micRafId) {
      cancelAnimationFrame(micRafId);
      micRafId = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((track) => track.stop());
      micStream = null;
    }
    if (micAudioCtx) {
      micAudioCtx.close().catch(() => {});
      micAudioCtx = null;
    }
    micAnalyser = null;

    els.candlesRow.querySelectorAll(".candle").forEach((c) => c.classList.remove("is-blowing"));
    els.micMeterBox.classList.add("hidden");
    els.micBarFill.style.width = "0%";
    els.micBlowBtn.classList.remove("is-listening");
    els.micBlowBtn.innerHTML = `<span aria-hidden="true">🎤</span><span>Thổi bằng Micro</span>`;
  }

  /* ============================================================
     HIỆU ỨNG PHỤ: PHONG THƯ, NHẠC, TIM BAY, LIGHTBOX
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

    // Dạng có dấu phân cách: 28/12, 5-3-2006, 2006-12-28, 28 . 12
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

    // Dạng viết liền chữ số: 2812, 281206, 28122006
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
    // Cho phép 2 chữ số cuối (VD: 06 khớp 2006)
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
        els.letterDateLabel.textContent = `Ngày ${check.formattedDate}`;
      }
      els.passcodeError.textContent = "";
      els.birthdayPasscodeInput.classList.remove("is-error");
      els.birthdayPasscodeInput.classList.add("is-success");
    }

    els.envelopeVisual.classList.add("is-opening");

    if (els.startWithMusicCheck.checked && window.BirthdayAudio) {
      window.BirthdayAudio.startMusic();
      updateMusicButtonUI(true);
    } else if (window.BirthdayAudio) {
      window.BirthdayAudio.playChime();
    }

    window.setTimeout(() => {
      els.introOverlay.classList.add("is-hidden");
      if (window.FireworksEngine) {
        window.FireworksEngine.rainConfetti(42);
      }
    }, 480);
  }

  function spawnFloatingEmojis(x, y, pool = ["💖", "✨", "🤗", "🌸"]) {
    const count = 6;
    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      span.className = "floating-emoji";
      span.textContent = pool[i % pool.length];
      span.style.left = `${x + (Math.random() - 0.5) * 34}px`;
      span.style.top = `${y + (Math.random() - 0.5) * 16}px`;
      span.style.setProperty("--dx", `${Math.round((Math.random() - 0.5) * 90)}px`);
      span.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 36)}deg`);
      document.body.appendChild(span);
      window.setTimeout(() => span.remove(), 1200);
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

  function openLightbox(mem) {
    els.lightboxMedia.innerHTML = "";
    if (mem.image && mem.image.trim()) {
      const img = document.createElement("img");
      img.src = mem.image;
      img.alt = mem.caption || "Ảnh kỷ niệm";
      els.lightboxMedia.appendChild(img);
    } else {
      els.lightboxMedia.innerHTML = getPlaceholderSvg(mem.placeholderType);
    }

    els.lightboxDate.textContent = mem.date || "Kỷ niệm đẹp";
    els.lightboxCaption.textContent = mem.caption || "";
    els.lightboxModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function closeLightbox() {
    els.lightboxModal.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }

  /* ============================================================
     BẢNG TÙY CHỈNH NHANH & NÉN ẢNH TẢI LÊN
     ============================================================ */

  function openCustomizer() {
    els.inputRecipientName.value = activeConfig.recipientName || "";
    els.inputAge.value = activeConfig.age || 20;
    els.inputNickname.value = activeConfig.nickname || "";
    els.inputDate.value = activeConfig.birthdayDate || "";
    els.inputSenderName.value = activeConfig.senderName || "";
    els.inputCandleCount.value = activeConfig.candleCount || 5;
    els.inputHeroSubtitle.value = activeConfig.heroSubtitle || "";
    const lockEnabled = activeConfig.requireBirthdayPasscode !== false;
    const mode = activeConfig.passcodeMode || "any";
    els.inputRequirePasscode.checked = lockEnabled;
    els.inputPasscodeMode.value = mode;
    els.inputBirthdayPasscode.value = getExpectedPasscode(activeConfig);
    els.passcodeSettingsGroup.classList.toggle("hidden", !lockEnabled);
    els.passcodeSettingField.classList.toggle("hidden", mode !== "exact");
    els.inputLetterTitle.value = activeConfig.letterTitle || "";
    els.inputLetterBody.value = activeConfig.letterBody || "";
    els.shareFeedback.textContent = "";

    draftMemories = deepClone(activeConfig.memories || []);
    renderMemoryEditor();

    els.customizerModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function closeCustomizer() {
    els.customizerModal.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }

  function compressImageFile(file) {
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
          resolve(c.toDataURL("image/jpeg", 0.82));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderMemoryEditor() {
    els.memoryEditorList.innerHTML = "";

    draftMemories.forEach((mem, idx) => {
      const item = document.createElement("div");
      item.className = "memory-editor-item";

      const thumb = document.createElement("div");
      thumb.className = "memory-thumb";
      if (mem.image && mem.image.trim()) {
        const img = document.createElement("img");
        img.src = mem.image;
        img.alt = "Xem trước ảnh";
        thumb.appendChild(img);
      } else {
        thumb.innerHTML = getPlaceholderSvg(mem.placeholderType);
      }

      const fields = document.createElement("div");
      fields.className = "memory-editor-fields";

      const captionInput = document.createElement("input");
      captionInput.type = "text";
      captionInput.placeholder = "Chú thích kỷ niệm...";
      captionInput.value = mem.caption || "";
      captionInput.addEventListener("input", (e) => {
        draftMemories[idx].caption = e.target.value;
      });

      const dateInput = document.createElement("input");
      dateInput.type = "text";
      dateInput.placeholder = "Nhãn ngày (VD: Mùa hè 2025)";
      dateInput.value = mem.date || "";
      dateInput.addEventListener("input", (e) => {
        draftMemories[idx].date = e.target.value;
      });

      const actions = document.createElement("div");
      actions.className = "memory-editor-actions";

      const uploadLabel = document.createElement("label");
      uploadLabel.className = "upload-label";
      uploadLabel.innerHTML = `<span>📷 Chọn ảnh từ máy</span>`;
      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/*";
      fileInput.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressImageFile(file);
          draftMemories[idx].image = dataUrl;
          renderMemoryEditor();
        } catch (_) {
          els.shareFeedback.textContent = "Không đọc được tệp ảnh này, bạn thử chọn ảnh khác nhé!";
        }
      });
      uploadLabel.appendChild(fileInput);

      actions.appendChild(uploadLabel);

      if (mem.image) {
        const clearImgBtn = document.createElement("button");
        clearImgBtn.type = "button";
        clearImgBtn.className = "remove-memory-btn";
        clearImgBtn.textContent = "Bỏ ảnh";
        clearImgBtn.addEventListener("click", () => {
          draftMemories[idx].image = "";
          renderMemoryEditor();
        });
        actions.appendChild(clearImgBtn);
      }

      if (draftMemories.length > 1) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "remove-memory-btn";
        delBtn.textContent = "Xóa khung";
        delBtn.addEventListener("click", () => {
          draftMemories.splice(idx, 1);
          renderMemoryEditor();
        });
        actions.appendChild(delBtn);
      }

      fields.append(captionInput, dateInput, actions);
      item.append(thumb, fields);
      els.memoryEditorList.appendChild(item);
    });
  }

  function collectFormConfig() {
    const name = els.inputRecipientName.value.trim() || "Bạn thân";
    const age = Math.max(1, Math.min(120, Number(els.inputAge.value) || 20));
    const candles = Math.max(3, Math.min(7, Number(els.inputCandleCount.value) || 5));

    return {
      ...activeConfig,
      recipientName: name,
      age,
      nickname: els.inputNickname.value.trim() || name,
      birthdayDate: els.inputDate.value.trim() || "Hôm nay",
      senderName: els.inputSenderName.value.trim() || "Người bạn thân của cậu",
      candleCount: candles,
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
      letterTitle: els.inputLetterTitle.value.trim() || `Gửi ${name} thân mến,`,
      letterBody: els.inputLetterBody.value.trim() || DEFAULT_CONFIG.letterBody,
      memories: deepClone(draftMemories)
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
      senderName: cfg.senderName,
      heroSubtitle: cfg.heroSubtitle,
      requireBirthdayPasscode: cfg.requireBirthdayPasscode,
      passcodeMode: cfg.passcodeMode,
      birthdayPasscode: cfg.birthdayPasscode,
      candleCount: cfg.candleCount,
      letterTitle: cfg.letterTitle,
      letterBody: cfg.letterBody
    };

    const encoded = utf8ToBase64Url(JSON.stringify(compactPayload));
    const baseUrl = window.location.href.split("#")[0];
    const shareUrl = `${baseUrl}#gift=${encoded}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      if (window.location.protocol === "file:") {
        els.shareFeedback.textContent =
          "Đã chép link! Lưu ý: hãy tải thư mục web lên Netlify/GitHub Pages rồi lấy link đó gửi bạn nhé.";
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
    els.footerCustomizeBtn.addEventListener("click", openCustomizer);

    els.footerReplayFireworks.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (window.FireworksEngine) {
        window.FireworksEngine.startGrandShow();
      }
    });

    // Tương tác bánh kem & nến
    els.blowAllBtn.addEventListener("click", blowAllCandlesSweep);
    els.micBlowBtn.addEventListener("click", toggleMicBlow);
    els.stopMicBtn.addEventListener("click", stopMicListening);
    els.relightBtn.addEventListener("click", relightCandles);

    // Phím Space để thổi nến nhanh
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.lightboxModal.classList.contains("hidden")) closeLightbox();
        if (!els.customizerModal.classList.contains("hidden")) closeCustomizer();
        return;
      }

      const tag = document.activeElement && document.activeElement.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON";
      const modalVisible =
        !els.customizerModal.classList.contains("hidden") ||
        !els.lightboxModal.classList.contains("hidden") ||
        !els.introOverlay.classList.contains("is-hidden");

      if (e.code === "Space" && !isTyping && !modalVisible && litCount > 0) {
        e.preventDefault();
        blowAllCandlesSweep();
      }
    });

    // Bấm bất kỳ chỗ trống nào sau khi đã thổi nến để bắn pháo hoa ngay vị trí bấm
    document.addEventListener("click", (e) => {
      if (!hasCelebrated) return;
      if (!els.customizerModal.classList.contains("hidden")) return;
      if (!els.lightboxModal.classList.contains("hidden")) return;
      if (e.target.closest("button, a, input, textarea, label, .polaroid-card")) return;

      if (window.FireworksEngine) {
        window.FireworksEngine.burstAt(e.clientX, e.clientY, 18);
      }
    });

    // Nút nhận cái ôm trong thư
    els.sendHugBtn.addEventListener("click", (e) => {
      hugCounter += 1;
      els.hugCount.textContent = String(hugCounter);
      if (window.BirthdayAudio) window.BirthdayAudio.playChime();
      spawnFloatingEmojis(e.clientX, e.clientY, ["🤗", "💖", "🥰", "✨"]);
    });

    // Lightbox
    els.closeLightboxBtn.addEventListener("click", closeLightbox);
    els.lightboxModal.addEventListener("click", (e) => {
      if (e.target === els.lightboxModal) closeLightbox();
    });

    // Bảng tùy chỉnh
    els.closeCustomizerBtn.addEventListener("click", closeCustomizer);
    els.customizerModal.addEventListener("click", (e) => {
      if (e.target === els.customizerModal) closeCustomizer();
    });

    els.addMemoryBtn.addEventListener("click", () => {
      const types = ["coffee", "picnic", "sparkle"];
      draftMemories.push({
        image: "",
        placeholderType: types[draftMemories.length % types.length],
        caption: "Thêm một kỷ niệm thật vui của tụi mình!",
        date: `Kỷ niệm #0${draftMemories.length + 1}`
      });
      renderMemoryEditor();
    });

    els.customizerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      isGiftMode = false;
      els.openCustomizerBtn.classList.remove("hidden");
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
      els.openCustomizerBtn.classList.remove("hidden");
      activeConfig = deepClone(DEFAULT_CONFIG);
      renderPage(activeConfig);
      closeCustomizer();
    });
  }

  // Khởi tạo toàn bộ ứng dụng
  function init() {
    if (window.FireworksEngine) {
      window.FireworksEngine.init(els.canvas);
    }
    createAmbientParticles();
    renderPage(activeConfig);
    bindEvents();
  }

  init();
})();
