/**
 * BỘ TỔNG HỢP ÂM THANH SINH NHẬT (WEB AUDIO API)
 * Không cần file MP3 ngoài — hoạt động hoàn toàn offline.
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

  // Giai điệu "Happy Birthday to You" giọng Fa trưởng (ấm áp kiểu hộp nhạc)
  // [nốt giai điệu, nốt đệm bass (tùy chọn), độ dài tính theo phách]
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
  let playing = false;
  let loopTimer = null;
  let stepIndex = 0;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playMusicBoxNote(freq, startTime, duration, volume = 0.14) {
    const audioCtx = ensureContext();
    if (!audioCtx || !freq) return;

    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, startTime);

    // Hài âm nhẹ ở quãng 8 trên để tạo cảm giác hộp nhạc trong trẻo
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const harmonicGain = audioCtx.createGain();
    harmonicGain.gain.setValueAtTime(0.22, startTime);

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

    // Chơi giai điệu ở quãng cao sáng kiểu hộp nhạc (dễ nghe trên cả loa điện thoại)
    playMusicBoxNote(NOTE_FREQ[noteName] * 2, now, dur, 0.12);
    if (harmonyName && NOTE_FREQ[harmonyName]) {
      playMusicBoxNote(NOTE_FREQ[harmonyName], now, dur * 1.1, 0.05);
    }

    stepIndex = (stepIndex + 1) % MELODY.length;
    const extraPause = stepIndex === 0 ? 750 : 0;

    loopTimer = window.setTimeout(scheduleNextStep, dur * 1000 + extraPause);
  }

  function startMusic() {
    ensureContext();
    if (playing) return;
    playing = true;
    stepIndex = 0;
    scheduleNextStep();
  }

  function stopMusic() {
    playing = false;
    if (loopTimer) {
      clearTimeout(loopTimer);
      loopTimer = null;
    }
  }

  function toggleMusic() {
    if (playing) {
      stopMusic();
    } else {
      startMusic();
    }
    return playing;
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
    gain.gain.linearRampToValueAtTime(0.16, audioCtx.currentTime + 0.04);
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

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    // Tia sáng lấp lánh nhẹ
    const sparkFreq = 1100 + Math.random() * 650;
    playMusicBoxNote(sparkFreq, now + 0.03, 0.22, 0.035);
  }

  // Chuỗi hợp âm ăn mừng khi thổi tắt toàn bộ nến
  function playCelebrationFanfare() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime + 0.02;
    const chord = [NOTE_FREQ.F4, NOTE_FREQ.A4, NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.F5, NOTE_FREQ.A5];
    chord.forEach((freq, idx) => {
      playMusicBoxNote(freq, now + idx * 0.075, 0.9, 0.11);
    });
  }

  // Tiếng chuông nhỏ đáng yêu khi bấm lời chúc / gửi ôm
  function playChime() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const notes = [NOTE_FREQ.C5, NOTE_FREQ.D5, NOTE_FREQ.E5, NOTE_FREQ.F5, NOTE_FREQ.G5, NOTE_FREQ.A5];
    const picked = notes[Math.floor(Math.random() * notes.length)];
    playMusicBoxNote(picked, audioCtx.currentTime + 0.01, 0.45, 0.09);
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
    gain.gain.linearRampToValueAtTime(0.14, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(now);

    // Chấm sáng lấp lánh nhẹ khi ngọn lửa bừng lên
    playMusicBoxNote(NOTE_FREQ.A5, now + 0.05, 0.42, 0.065);
  }

  // Tiếng bật lửa nhỏ khi thắp lại nến
  function playRelight() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime + 0.01;
    playMusicBoxNote(NOTE_FREQ.A4, now, 0.25, 0.07);
    playMusicBoxNote(NOTE_FREQ.C5, now + 0.06, 0.35, 0.08);
  }

  window.BirthdayAudio = {
    startMusic,
    stopMusic,
    toggleMusic,
    isPlaying: () => playing,
    playCandleBlow,
    playFireworkPop,
    playCelebrationFanfare,
    playChime,
    playMatchLight,
    playRelight
  };
})();
