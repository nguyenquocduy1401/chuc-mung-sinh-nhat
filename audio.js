/**
 * BỘ ÂM THANH SINH NHẬT ĐA THIẾT BỊ (HTML5 AUDIO + WEB AUDIO API)
 * - Nhạc nền chạy bằng thẻ <audio> phát file WAV hộp nhạc (chạy mượt trên iPhone
 *   kể cả khi bật nút gạt im lặng, trong Zalo / Messenger / Safari / Android).
 * - Hiệu ứng âm thanh (quẹt diêm, thổi nến, pháo hoa, chuông) dùng Web Audio API.
 */

(function () {
  const NOTE_FREQ = {
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.0,
    A4: 440.0,
    Bb4: 466.16,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99,
    A5: 880.0
  };

  // Dự phòng tổng hợp giai điệu nếu file WAV không tải được
  const MELODY = [
    ["C4", null, 0.75],
    ["C4", null, 0.25],
    ["D4", "F4", 1.0],
    ["C4", "A4", 1.0],
    ["F4", "C4", 1.0],
    ["E4", "C4", 2.0],
    ["C4", null, 0.75],
    ["C4", null, 0.25],
    ["D4", "G4", 1.0],
    ["C4", "Bb4", 1.0],
    ["G4", "C4", 1.0],
    ["F4", "A4", 2.0],
    ["C4", null, 0.75],
    ["C4", null, 0.25],
    ["C5", "F4", 1.0],
    ["A4", "C4", 1.0],
    ["F4", "A4", 1.0],
    ["E4", "G4", 1.0],
    ["D4", "Bb4", 1.5],
    ["Bb4", null, 0.75],
    ["Bb4", null, 0.25],
    ["A4", "F4", 1.0],
    ["F4", "C4", 1.0],
    ["G4", "C4", 1.0],
    ["F4", "A4", 2.2]
  ];

  let ctx = null;
  let audioEl = null;
  let htmlAudioFailed = false;
  let playing = false;
  let userWantedMusic = false;
  let pendingRetryOnGesture = false;
  let loopTimer = null;
  let stepIndex = 0;
  let stateListeners = [];

  function setPlaybackAudioSession() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== "playback") {
        navigator.audioSession.type = "playback";
      }
    } catch (_) {}
  }

  function notifyState() {
    stateListeners.forEach((fn) => {
      try {
        fn(playing);
      } catch (_) {}
    });
  }

  function onChange(cb) {
    if (typeof cb === "function") {
      stateListeners.push(cb);
    }
  }

  function getAudioElement() {
    if (!audioEl) {
      audioEl = document.getElementById("bgMusicAudio");
      if (!audioEl) {
        audioEl = document.createElement("audio");
        audioEl.id = "bgMusicAudio";
        audioEl.src = "audio/happy-birthday.wav";
        audioEl.loop = true;
        audioEl.preload = "auto";
        audioEl.setAttribute("playsinline", "");
        audioEl.setAttribute("webkit-playsinline", "");
        document.body.appendChild(audioEl);
      }
      audioEl.loop = true;
      audioEl.volume = 0.92;
      audioEl.addEventListener("error", () => {
        htmlAudioFailed = true;
        if (userWantedMusic && !loopTimer) {
          startSynthFallback();
        }
      });
      audioEl.addEventListener("play", () => {
        playing = true;
        pendingRetryOnGesture = false;
        notifyState();
      });
      audioEl.addEventListener("pause", () => {
        if (!document.hidden && !loopTimer) {
          playing = false;
          notifyState();
        }
      });
    }
    return audioEl;
  }

  function ensureContext() {
    setPlaybackAudioSession();
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
      } catch (_) {
        return null;
      }
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // Mở khóa Web Audio & iOS audio session ngay ở lần chạm đầu tiên
  function unlock() {
    setPlaybackAudioSession();
    const audioCtx = ensureContext();
    if (audioCtx) {
      try {
        const silent = audioCtx.createBuffer(1, 1, 22050);
        const src = audioCtx.createBufferSource();
        src.buffer = silent;
        src.connect(audioCtx.destination);
        src.start(0);
      } catch (_) {}
    }

    // Nếu trước đó người dùng đã bật nhạc nhưng trình duyệt chặn lần đầu -> thử phát ngay trong thao tác chạm này
    if (pendingRetryOnGesture && userWantedMusic) {
      pendingRetryOnGesture = false;
      startMusic();
    }
  }

  // Gắn lắng nghe toàn cục để mở khóa âm thanh iOS / Zalo ngay cú chạm đầu tiên
  function attachMobileUnlock() {
    const handler = () => {
      unlock();
      if (!pendingRetryOnGesture) {
        document.removeEventListener("touchstart", handler, true);
        document.removeEventListener("pointerdown", handler, true);
        document.removeEventListener("click", handler, true);
      }
    };
    document.addEventListener("touchstart", handler, { capture: true, passive: true });
    document.addEventListener("pointerdown", handler, { capture: true, passive: true });
    document.addEventListener("click", handler, { capture: true, passive: true });

    // Khi ẩn app Zalo / Safari thì tạm dừng nhạc, quay lại sẽ tự phát tiếp nếu đang bật
    document.addEventListener("visibilitychange", () => {
      if (!audioEl) return;
      if (document.hidden) {
        if (playing) {
          try {
            audioEl.pause();
          } catch (_) {}
          stopSynthFallback();
        }
      } else if (userWantedMusic && playing) {
        if (!htmlAudioFailed) {
          audioEl.play().catch(() => {
            pendingRetryOnGesture = true;
          });
        } else if (!loopTimer) {
          startSynthFallback();
        }
      }
    });
  }

  function playMusicBoxNote(freq, startTime, duration, volume = 0.22) {
    const audioCtx = ensureContext();
    if (!audioCtx || !freq) return;

    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const harmonicGain = audioCtx.createGain();
    harmonicGain.gain.setValueAtTime(0.24, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(duration * 1.15, 0.35));

    osc1.connect(gain);
    osc2.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + Math.max(duration * 1.25, 0.4));
    osc2.stop(startTime + Math.max(duration * 1.25, 0.4));
  }

  function scheduleNextStep() {
    if (!playing) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const beatSec = 0.46;
    const [noteName, harmonyName, beats] = MELODY[stepIndex];
    const now = audioCtx.currentTime + 0.02;
    const dur = beats * beatSec;

    playMusicBoxNote(NOTE_FREQ[noteName] * 2, now, dur, 0.2);
    if (harmonyName && NOTE_FREQ[harmonyName]) {
      playMusicBoxNote(NOTE_FREQ[harmonyName], now, dur * 1.1, 0.08);
    }

    stepIndex = (stepIndex + 1) % MELODY.length;
    const extraPause = stepIndex === 0 ? 750 : 0;

    loopTimer = window.setTimeout(scheduleNextStep, dur * 1000 + extraPause);
  }

  function startSynthFallback() {
    stopSynthFallback();
    playing = true;
    stepIndex = 0;
    scheduleNextStep();
    notifyState();
  }

  function stopSynthFallback() {
    if (loopTimer) {
      clearTimeout(loopTimer);
      loopTimer = null;
    }
  }

  function startMusic() {
    setPlaybackAudioSession();
    ensureContext();
    userWantedMusic = true;

    if (htmlAudioFailed) {
      if (!playing) startSynthFallback();
      return true;
    }

    const el = getAudioElement();
    el.muted = false;
    el.volume = 0.92;

    try {
      const playPromise = el.play();
      playing = true;
      notifyState();

      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            playing = true;
            pendingRetryOnGesture = false;
            notifyState();
          })
          .catch(() => {
            // Trình duyệt di động yêu cầu phát trực tiếp trong cú chạm tiếp theo
            playing = false;
            pendingRetryOnGesture = true;
            notifyState();
            const retry = () => {
              if (!pendingRetryOnGesture || !userWantedMusic) return;
              pendingRetryOnGesture = false;
              document.removeEventListener("touchstart", retry, true);
              document.removeEventListener("click", retry, true);
              startMusic();
            };
            document.addEventListener("touchstart", retry, { capture: true, passive: true });
            document.addEventListener("click", retry, { capture: true, passive: true });
          });
      }
    } catch (_) {
      startSynthFallback();
    }

    return playing;
  }

  function stopMusic() {
    userWantedMusic = false;
    pendingRetryOnGesture = false;
    playing = false;
    stopSynthFallback();
    if (audioEl) {
      try {
        audioEl.pause();
      } catch (_) {}
    }
    notifyState();
  }

  function toggleMusic() {
    if (playing) {
      stopMusic();
    } else {
      startMusic();
    }
    return playing;
  }

  function resumeAfterMic() {
    setPlaybackAudioSession();
    ensureContext();
    if (userWantedMusic && audioEl && !htmlAudioFailed && audioEl.paused) {
      audioEl.play().catch(() => {});
    }
  }

  // Tiếng hơi thổi nhẹ khi tắt nến
  function playCandleBlow() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const duration = 0.24;
    const bufferSize = Math.floor(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(950, audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(420, audioCtx.currentTime + duration);
    filter.Q.value = 1.4;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.24, audioCtx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start();
  }

  // Tiếng pháo hoa nổ lách tách nhẹ nhàng
  function playFireworkPop() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(190 + Math.random() * 70, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    const sparkFreq = 1100 + Math.random() * 650;
    playMusicBoxNote(sparkFreq, now + 0.03, 0.22, 0.06);
  }

  // Chuỗi hợp âm ăn mừng khi thổi tắt nến
  function playCelebrationFanfare() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime + 0.02;
    const chord = [NOTE_FREQ.F4, NOTE_FREQ.A4, NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.F5, NOTE_FREQ.A5];
    chord.forEach((freq, idx) => {
      playMusicBoxNote(freq, now + idx * 0.075, 0.9, 0.16);
    });
  }

  // Tiếng chuông nhỏ đáng yêu khi bấm chọn thiệp / bó hoa
  function playChime() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const notes = [NOTE_FREQ.C5, NOTE_FREQ.D5, NOTE_FREQ.E5, NOTE_FREQ.F5, NOTE_FREQ.G5, NOTE_FREQ.A5];
    const picked = notes[Math.floor(Math.random() * notes.length)];
    playMusicBoxNote(picked, audioCtx.currentTime + 0.01, 0.45, 0.14);
  }

  // Tiếng quẹt diêm & bén lửa ấm áp khi thắp nến
  function playMatchLight() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const duration = 0.22;
    const bufferSize = Math.floor(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 1.4);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + duration);
    filter.Q.value = 1.2;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(now);

    playMusicBoxNote(NOTE_FREQ.A5, now + 0.05, 0.42, 0.11);
  }

  function playRelight() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime + 0.01;
    playMusicBoxNote(NOTE_FREQ.A4, now, 0.25, 0.12);
    playMusicBoxNote(NOTE_FREQ.C5, now + 0.06, 0.35, 0.14);
  }

  attachMobileUnlock();

  window.BirthdayAudio = {
    unlock,
    startMusic,
    stopMusic,
    toggleMusic,
    resumeAfterMic,
    onChange,
    isPlaying: () => playing,
    playCandleBlow,
    playFireworkPop,
    playCelebrationFanfare,
    playChime,
    playMatchLight,
    playRelight
  };
})();
