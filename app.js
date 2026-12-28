/**
 * LOGIC TƯƠNG TÁC CHÍNH CHO TRANG WEB CHÚC MỪNG SINH NHẬT
 * - Mở phong thư bằng ngày sinh nhật & phát nhạc
 * - Thổi nến tương tác (bấm từng nến, nút thổi, phím Space, hoặc thổi bằng Micro)
 * - Pháo hoa chúc mừng & chạm màn hình bắn thêm pháo hoa
 * - Bó hoa chuyển động lung linh có hiệu ứng tương tác tung cánh hoa & nghiêng nhẹ theo chuột
 * - Bảng tùy chỉnh nhanh (đổi tên, tuổi, ngày mở khóa, lời chúc & ảnh bó hoa)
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

  const DEFAULT_CONFIG = deepClone(window.BIRTHDAY_CONFIG || {});
  let activeConfig = loadInitialConfig();
  let isGiftMode = false;

  // Trạng thái nến, hoa & micro
  let litCount = 0;
  let totalCandles = 5;
  let hasCelebrated = false;
  let flowerCounter = 0;
  let draftBouquetImage = activeConfig.bouquetImage || "images/bouquet.png";

  let micStream = null;
  let micAudioCtx = null;
  let micAnalyser = null;
  let micRafId = null;
  let blowHoldFrames = 0;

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
    inputCandleCount: document.getElementById("inputCandleCount"),
    inputHeroSubtitle: document.getElementById("inputHeroSubtitle"),
    inputRequirePasscode: document.getElementById("inputRequirePasscode"),
    passcodeSettingsGroup: document.getElementById("passcodeSettingsGroup"),
    inputPasscodeMode: document.getElementById("inputPasscodeMode"),
    passcodeSettingField: document.getElementById("passcodeSettingField"),
    inputBirthdayPasscode: document.getElementById("inputBirthdayPasscode"),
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

    // Phần bánh kem
    els.heroAge.textContent = cfg.age;
    els.heroDate.textContent = cfg.birthdayDate;
    els.heroName.textContent = cfg.recipientName;
    els.heroSubtitle.textContent = cfg.heroSubtitle;
    els.cakeTag.textContent = `Tuổi ${cfg.age} ✨`;
    els.toastName.textContent = cfg.recipientName;

    // Dựng hàng nến sinh nhật
    renderCandles(cfg.candleCount || 5);

    // Phần bó hoa chuyển động
    els.bouquetImg.src = cfg.bouquetImage || "images/bouquet.png";
    els.bouquetTitle.textContent =
      cfg.bouquetTitle || `Tặng ${cfg.recipientName} bó hoa xinh nhất hôm nay 💐`;
    els.bouquetMessage.textContent =
      cfg.bouquetMessage ||
      "Chúc cậu tuổi mới luôn rạng rỡ, ngọt ngào và bình yên như những đóa hoa này nhé!";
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
      litCandles.forEach((c) => c.classList.add("is-blowing"));
      blowHoldFrames += 1;

      if (rms > 0.19 && blowHoldFrames > 6) {
        blowAllCandlesSweep();
        blowHoldFrames = 0;
      } else if (blowHoldFrames >= 10 && litCandles.length > 0) {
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
     MỞ PHONG THƯ BẰNG NGÀY SINH NHẬT & HIỆU ỨNG BÓ HOA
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

    // 11 cánh hoa hồng bay nhẹ xung quanh bó hoa
    for (let i = 0; i < 11; i++) {
      const petal = document.createElement("span");
      petal.className = "floating-petal";
      const w = 10 + Math.random() * 8;
      const h = 12 + Math.random() * 10;
      petal.style.width = `${w}px`;
      petal.style.height = `${h}px`;
      petal.style.left = `${16 + Math.random() * 68}%`;
      petal.style.top = `${36 + Math.random() * 44}%`;
      petal.style.background = petalColors[i % petalColors.length];
      petal.style.setProperty("--petal-dx", `${Math.round((Math.random() - 0.5) * 110)}px`);
      petal.style.setProperty("--petal-rot", `${Math.round((Math.random() - 0.5) * 320)}deg`);
      petal.style.animationDuration = `${4.2 + Math.random() * 3.6}s`;
      petal.style.animationDelay = `${-Math.random() * 6}s`;
      els.bouquetPetals.appendChild(petal);
    }

    // 7 ngôi sao lấp lánh quanh bó hoa
    for (let i = 0; i < 7; i++) {
      const star = document.createElement("span");
      star.className = "floating-twinkle";
      star.textContent = "✦";
      star.style.left = `${14 + Math.random() * 72}%`;
      star.style.top = `${14 + Math.random() * 58}%`;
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
      window.FireworksEngine.burstAt(cx, cy, 22);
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
    els.inputCandleCount.value = activeConfig.candleCount || 5;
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
    els.inputBouquetFile.value = "";
    els.shareFeedback.textContent = "";

    els.customizerModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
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
    const candles = Math.max(3, Math.min(7, Number(els.inputCandleCount.value) || 5));

    return {
      ...activeConfig,
      recipientName: name,
      age,
      nickname: els.inputNickname.value.trim() || name,
      birthdayDate: els.inputDate.value.trim() || "Hôm nay",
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
      candleCount: cfg.candleCount,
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

    // Tương tác bánh kem & nến
    els.blowAllBtn.addEventListener("click", blowAllCandlesSweep);
    els.micBlowBtn.addEventListener("click", toggleMicBlow);
    els.stopMicBtn.addEventListener("click", stopMicListening);
    els.relightBtn.addEventListener("click", relightCandles);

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

    // Phím Space để thổi nến nhanh, Esc để đóng bảng tùy chỉnh
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.customizerModal.classList.contains("hidden")) closeCustomizer();
        return;
      }

      const tag = document.activeElement && document.activeElement.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON";
      const modalVisible =
        !els.customizerModal.classList.contains("hidden") ||
        !els.introOverlay.classList.contains("is-hidden");

      if (e.code === "Space" && !isTyping && !modalVisible && litCount > 0) {
        e.preventDefault();
        blowAllCandlesSweep();
      }
    });

    // Bấm chỗ trống sau khi đã thổi nến để bắn pháo hoa ngay vị trí bấm
    document.addEventListener("click", (e) => {
      if (!hasCelebrated) return;
      if (!els.customizerModal.classList.contains("hidden")) return;
      if (e.target.closest("button, a, input, textarea, select, label")) return;

      if (window.FireworksEngine) {
        window.FireworksEngine.burstAt(e.clientX, e.clientY, 18);
      }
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
