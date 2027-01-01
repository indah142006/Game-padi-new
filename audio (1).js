/* =========================================================
   CHIBI FARM ADVENTURE – Web Audio Fantasy Music & SFX
   ========================================================= */

window.GameAudio = (function () {
  let ctx = null;
  let isMuted = false;
  let bgmTimer = null;
  let noteStep = 0;

  // Gentle pastel pentatonic fantasy melody (C major pentatonic)
  const melody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 659.25, 523.25, 392.00,
    440.00, 523.25, 659.25, 783.99,
    880.00, 783.99, 659.25, 587.33
  ];

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration = 0.25, type = 'sine', volume = 0.08, delay = 0) {
    if (isMuted) return;
    ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playClick() {
    playTone(660, 0.09, 'triangle', 0.08);
  }

  function playCorrect() {
    playTone(523.25, 0.16, 'triangle', 0.11, 0);
    playTone(659.25, 0.16, 'triangle', 0.11, 0.09);
    playTone(783.99, 0.22, 'triangle', 0.12, 0.18);
    playTone(1046.5, 0.35, 'sine', 0.12, 0.28);
  }

  function playWrong() {
    playTone(392.0, 0.18, 'sine', 0.08, 0);
    playTone(329.63, 0.28, 'sine', 0.08, 0.14);
  }

  function playLevelComplete() {
    [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      playTone(n, 0.22, 'triangle', 0.1, idx * 0.1);
    });
  }

  function playVictory() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, idx) => {
      playTone(n, 0.45, 'triangle', 0.12, idx * 0.12);
    });
  }

  function startBGM() {
    if (bgmTimer) return;
    bgmTimer = setInterval(() => {
      if (isMuted) return;
      const freq = melody[noteStep % melody.length];
      playTone(freq, 0.55, 'sine', 0.032);
      if (noteStep % 4 === 0) {
        playTone(freq * 0.5, 0.85, 'sine', 0.02);
      }
      noteStep++;
    }, 520);
  }

  function toggleMute() {
    isMuted = !isMuted;
    return isMuted;
  }

  function getMuted() {
    return isMuted;
  }

  return {
    ensureCtx,
    playClick,
    playCorrect,
    playWrong,
    playLevelComplete,
    playVictory,
    startBGM,
    toggleMute,
    getMuted
  };
})();
