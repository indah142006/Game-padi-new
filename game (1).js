/* =========================================================
   CHIBI FARM ADVENTURE – Main RPG Quiz Game Controller
   ========================================================= */

(function () {
  const STORAGE_KEY = 'chibi_farm_session_v1';

  const state = {
    playerName: 'Petualang Cilik',
    unlockedLevel: 1,
    completedLevels: [],
    answers: {}, // { [questionId]: { selected: 'A', isCorrect: true, points: 7 } }
    currentLevel: 1,
    currentQPosInLevel: 0,
    bossRestored: false
  };

  let openingTimers = [];
  let petalInterval = null;

  // DOM Elements
  const screens = {
    opening: document.getElementById('screen-opening'),
    menu: document.getElementById('screen-menu'),
    map: document.getElementById('screen-map'),
    quiz: document.getElementById('screen-quiz'),
    boss: document.getElementById('screen-boss'),
    results: document.getElementById('screen-results')
  };

  const topControls = document.getElementById('top-controls');
  const fxOverlay = document.getElementById('fx-overlay');
  const petalContainer = document.getElementById('petal-container');

  /* =========================================================
     SESSION STORAGE
     ========================================================= */
  function saveSession() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function loadSession() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        Object.assign(state, parsed);
      }
    } catch (e) {}
  }

  function resetProgress() {
    state.unlockedLevel = 1;
    state.completedLevels = [];
    state.answers = {};
    state.currentLevel = 1;
    state.currentQPosInLevel = 0;
    state.bossRestored = false;
    saveSession();
  }

  /* =========================================================
     SCORE & STAR CALCULATION
     ========================================================= */
  function computeStats() {
    const entries = Object.values(state.answers);
    const answered = entries.length;
    const correct = entries.filter((e) => e.isCorrect).length;
    const wrong = entries.filter((e) => !e.isCorrect).length;
    const points = entries.reduce((sum, e) => sum + (e.isCorrect ? e.points : 0), 0);

    let stars = 0;
    if (points >= 90) stars = 3;
    else if (points >= 75) stars = 2;
    else if (points >= 60) stars = 1;

    return { answered, correct, wrong, points, stars };
  }

  /* =========================================================
     SCREEN & TRANSITION HELPERS
     ========================================================= */
  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      if (key === name) {
        el.classList.remove('hidden');
        el.classList.add('active');
      } else {
        el.classList.remove('active');
        el.classList.add('hidden');
      }
    });

    if (name === 'opening') {
      topControls.classList.add('hidden');
    } else {
      topControls.classList.remove('hidden');
    }
  }

  function playRPGTransition(icon, text, callback) {
    const curtain = document.getElementById('rpg-transition');
    document.getElementById('transition-icon').textContent = icon;
    document.getElementById('transition-text').textContent = text;
    curtain.classList.remove('hidden');

    setTimeout(() => {
      if (callback) callback();
    }, 450);

    setTimeout(() => {
      curtain.classList.add('hidden');
    }, 1100);
  }

  function spawnPetal() {
    if (!petalContainer) return;
    const glyphs = ['🌸', '🍃', '✨', '🌼'];
    const p = document.createElement('span');
    p.className = 'petal';
    p.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    p.style.left = Math.random() * 100 + 'vw';
    p.style.animationDuration = 4 + Math.random() * 4 + 's';
    petalContainer.appendChild(p);
    setTimeout(() => p.remove(), 8000);
  }

  function startPetals() {
    if (petalInterval) return;
    petalInterval = setInterval(spawnPetal, 650);
  }

  /* =========================================================
     OPENING CINEMATIC (20 SECONDS, SKIPPABLE)
     ========================================================= */
  function clearOpeningTimers() {
    openingTimers.forEach((t) => clearTimeout(t));
    openingTimers = [];
  }

  function startOpening() {
    clearOpeningTimers();
    showScreen('opening');
    if (window.World3D) World3D.setMode('opening');

    const badge = document.getElementById('opening-scene-badge');
    const dlgBox = document.getElementById('opening-dialogue');
    const dlgText = document.getElementById('opening-dialogue-text');
    const titleRev = document.getElementById('opening-title-reveal');

    dlgBox.classList.add('hidden');
    titleRev.classList.add('hidden');
    badge.textContent = 'Adegan 1 • Kerajaan Padi yang Indah';

    // Scene 2 (5s)
    openingTimers.push(setTimeout(() => {
      badge.textContent = 'Adegan 2 • Kristal Kehidupan Padi Meredup';
    }, 5000));

    // Scene 3 (10s - 16s): Hana & Piko Dialogue
    openingTimers.push(setTimeout(() => {
      badge.textContent = 'Adegan 3 • Misi Dimulai';
      dlgBox.classList.remove('hidden');
      dlgText.textContent = '"Selamat datang di Kerajaan Padi!"';
    }, 10000));

    openingTimers.push(setTimeout(() => {
      dlgText.textContent = '"Kristal Kehidupan Padi telah kehilangan kekuatannya!"';
    }, 12200));

    openingTimers.push(setTimeout(() => {
      dlgText.textContent = '"Hanya petualang yang cerdas dan berani yang dapat mengembalikan kekuatannya."';
    }, 14400));

    // Scene 4 (16.5s - 20.5s): Title Reveal
    openingTimers.push(setTimeout(() => {
      badge.textContent = 'Adegan 4 • Chibi Farm Adventure';
      dlgBox.classList.add('hidden');
      titleRev.classList.remove('hidden');
      for (let i = 0; i < 8; i++) spawnPetal();
    }, 16800));

    // Scene 5 (21s): Start Menu
    openingTimers.push(setTimeout(() => {
      goToMenu();
    }, 21000));
  }

  function goToMenu() {
    clearOpeningTimers();
    showScreen('menu');
    if (window.World3D) World3D.setMode('menu');
    document.getElementById('input-player-name').value = state.playerName;
  }

  /* =========================================================
     LEVEL SELECTION MAP
     ========================================================= */
  function renderMap() {
    showScreen('map');
    if (window.World3D) World3D.setMode('map');

    const stats = computeStats();
    document.getElementById('map-player-name').textContent = state.playerName;
    document.getElementById('map-total-stars').textContent = stats.stars;
    document.getElementById('map-total-points').textContent = stats.points;
    document.getElementById('map-total-answered').textContent = stats.answered;

    const container = document.getElementById('map-nodes-container');
    container.innerHTML = '';

    window.GAME_LEVELS.forEach((lvl) => {
      const isUnlocked = lvl.id <= state.unlockedLevel;
      const isCompleted = state.completedLevels.includes(lvl.id);

      const node = document.createElement('article');
      node.className = `level-node ${isUnlocked ? 'unlocked' : 'locked'} ${isCompleted ? 'completed' : ''}`;

      let statusHTML = '<span class="level-status-badge status-lock">🔒 Terkunci</span>';
      if (isCompleted) {
        statusHTML = '<span class="level-status-badge status-done">✅ Selesai</span>';
      } else if (isUnlocked) {
        statusHTML = '<span class="level-status-badge status-open">✨ Terbuka</span>';
      }

      const qStart = lvl.questionIndices[0] + 1;
      const qEnd = lvl.questionIndices[lvl.questionIndices.length - 1] + 1;

      node.innerHTML = `
        <div class="level-node-top">
          <span class="level-badge">${lvl.icon} LEVEL ${lvl.id} (Soal ${qStart}–${qEnd})</span>
          ${statusHTML}
        </div>
        <h3 class="level-title">${lvl.name}</h3>
        <p class="level-desc">${lvl.material}</p>
        <div class="level-companion">${lvl.companionEmoji} Pendamping: ${lvl.companion}</div>
      `;

      const btn = document.createElement('button');
      btn.className = `rpg-btn ${isCompleted ? 'secondary-btn' : 'primary-btn'} level-btn`;
      btn.disabled = !isUnlocked;
      btn.textContent = isCompleted
        ? 'Mainkan Ulang Level 🔄'
        : isUnlocked
        ? 'Masuki Wilayah ➜'
        : 'Selesaikan Level Sebelumnya 🔒';

      btn.addEventListener('click', () => {
        GameAudio.playClick();
        startLevel(lvl.id);
      });

      node.appendChild(btn);
      container.appendChild(node);
    });

    const bossBtn = document.getElementById('btn-enter-boss');
    if (stats.answered >= 15) {
      bossBtn.classList.remove('hidden');
    } else {
      bossBtn.classList.add('hidden');
    }
  }

  /* =========================================================
     QUIZ GAMEPLAY
     ========================================================= */
  function startLevel(levelId) {
    const lvl = window.GAME_LEVELS.find((l) => l.id === levelId);
    if (!lvl) return;

    state.currentLevel = levelId;
    state.currentQPosInLevel = 0;

    playRPGTransition(lvl.icon, `Level ${lvl.id}: ${lvl.name}`, () => {
      showScreen('quiz');
      if (window.World3D) World3D.setMode('quiz', levelId);
      renderQuestion();
    });
  }

  function updateQuizHUD() {
    const stats = computeStats();
    const lvl = window.GAME_LEVELS.find((l) => l.id === state.currentLevel);
    const qIdx = lvl.questionIndices[state.currentQPosInLevel];
    const q = window.GAME_QUESTIONS[qIdx];

    document.getElementById('quiz-level-tag').textContent = `Level ${lvl.id} • ${lvl.name}`;
    document.getElementById('hud-progress').textContent = `Soal ${q.id} dari 15`;
    document.getElementById('hud-correct').textContent = stats.correct;
    document.getElementById('hud-wrong').textContent = stats.wrong;
    document.getElementById('hud-points').textContent = stats.points;
    document.getElementById('hud-stars').textContent = stats.stars;
  }

  function renderQuestion() {
    const lvl = window.GAME_LEVELS.find((l) => l.id === state.currentLevel);
    const qIdx = lvl.questionIndices[state.currentQPosInLevel];
    const q = window.GAME_QUESTIONS[qIdx];

    updateQuizHUD();

    document.getElementById('companion-avatar').textContent = lvl.companionEmoji;
    document.getElementById('companion-name').textContent = `${lvl.companion} & Chibi Hana`;
    document.getElementById('companion-msg').textContent = 'Ayo baca soal dengan cermat sebelum memilih jawaban!';

    document.getElementById('q-topic-badge').textContent = q.topic;
    document.getElementById('q-weight-badge').textContent = `Bobot: ${q.points} Poin`;
    document.getElementById('question-text').textContent = q.question;

    const feedbackBox = document.getElementById('feedback-box');
    feedbackBox.classList.add('hidden');
    feedbackBox.classList.remove('is-correct', 'is-wrong');
    fxOverlay.classList.remove('glow-success');

    const grid = document.getElementById('options-grid');
    grid.innerHTML = '';

    ['A', 'B', 'C', 'D'].forEach((letter) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.dataset.letter = letter;
      btn.innerHTML = `
        <span class="option-letter">${letter}</span>
        <span class="option-label">${q.options[letter]}</span>
      `;
      btn.addEventListener('click', () => handleAnswer(q, letter, btn));
      grid.appendChild(btn);
    });
  }

  function handleAnswer(q, selectedLetter, clickedBtn) {
    const allBtns = document.querySelectorAll('#options-grid .option-btn');
    allBtns.forEach((b) => (b.disabled = true));

    const isCorrect = selectedLetter === q.answer;
    state.answers[q.id] = {
      selected: selectedLetter,
      isCorrect,
      points: q.points
    };
    saveSession();

    const feedbackBox = document.getElementById('feedback-box');
    const feedbackEmoji = document.getElementById('feedback-emoji');
    const feedbackTitle = document.getElementById('feedback-title');
    const feedbackExp = document.getElementById('feedback-explanation');
    const companionMsg = document.getElementById('companion-msg');

    if (isCorrect) {
      clickedBtn.classList.add('correct');
      GameAudio.playCorrect();
      fxOverlay.classList.add('glow-success');
      if (window.World3D) World3D.setHanaAction('jump', 1.8);

      feedbackBox.classList.add('is-correct');
      feedbackEmoji.textContent = '🌟';
      feedbackTitle.textContent = `Hebat! Jawabanmu benar! (+${q.points} Poin)`;
      feedbackExp.textContent = q.explanation;
      companionMsg.textContent = 'Piko: "Hebat! Jawabanmu benar!"';
    } else {
      clickedBtn.classList.add('wrong');
      allBtns.forEach((b) => {
        if (b.dataset.letter === q.answer) b.classList.add('correct');
      });
      GameAudio.playWrong();
      if (window.World3D) World3D.setHanaAction('think', 1.8);

      feedbackBox.classList.add('is-wrong');
      feedbackEmoji.textContent = '💡';
      feedbackTitle.textContent = 'Belum tepat, ayo pelajari kembali!';
      feedbackExp.textContent = `Jawaban yang benar adalah ${q.answer} (${q.options[q.answer]}). ${q.explanation}`;
      companionMsg.textContent = 'Chibi Hana: "Tidak apa-apa, yuk kita pelajari pembahasannya!"';
    }

    feedbackBox.classList.remove('hidden');
    updateQuizHUD();
    feedbackBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function nextQuestion() {
    GameAudio.playClick();
    const lvl = window.GAME_LEVELS.find((l) => l.id === state.currentLevel);

    if (state.currentQPosInLevel < lvl.questionIndices.length - 1) {
      state.currentQPosInLevel++;
      renderQuestion();
    } else {
      // Completed this level!
      if (!state.completedLevels.includes(lvl.id)) {
        state.completedLevels.push(lvl.id);
      }
      if (state.unlockedLevel < 5 && state.unlockedLevel === lvl.id) {
        state.unlockedLevel = lvl.id + 1;
      }
      saveSession();
      GameAudio.playLevelComplete();

      const stats = computeStats();
      if (lvl.id === 5 && stats.answered >= 15) {
        enterBossScene();
      } else {
        playRPGTransition('🗺️', `Level ${lvl.id} Selesai!`, () => {
          renderMap();
        });
      }
    }
  }

  /* =========================================================
     FINAL BOSS – THE DARKNESS OF WASTE
     ========================================================= */
  function enterBossScene() {
    playRPGTransition('💎', 'Menuju Istana Kristal Kehidupan Padi...', () => {
      showScreen('boss');
      if (window.World3D) World3D.setMode('boss');
      document.getElementById('boss-action-area').classList.remove('hidden');
      document.getElementById('boss-victory-area').classList.add('hidden');
    });
  }

  function handleRestoreCrystal() {
    GameAudio.playVictory();
    if (window.World3D) World3D.restoreCrystal();
    fxOverlay.classList.add('glow-success');
    for (let i = 0; i < 15; i++) spawnPetal();

    state.bossRestored = true;
    saveSession();

    document.getElementById('boss-action-area').classList.add('hidden');
    document.getElementById('boss-victory-area').classList.remove('hidden');
  }

  /* =========================================================
     EVALUATION RESULTS & REVIEW
     ========================================================= */
  function showResults() {
    showScreen('results');
    if (window.World3D) World3D.setMode('menu');
    const stats = computeStats();

    document.getElementById('res-player-name').textContent = state.playerName;
    document.getElementById('res-score').textContent = stats.points;
    document.getElementById('res-answered').textContent = stats.answered;
    document.getElementById('res-correct').textContent = stats.correct;
    document.getElementById('res-wrong').textContent = stats.wrong;
    document.getElementById('res-star-count').textContent = stats.stars;

    const starStr = stats.stars > 0 ? '⭐'.repeat(stats.stars) : '🌱';
    document.getElementById('results-stars').textContent = starStr;

    let category = 'Petualang Pembelajar';
    let motivation = 'JANGAN MENYERAH! Terus belajar dan coba kembali!';
    if (stats.points >= 90) {
      category = 'Pahlawan Kerajaan Padi (Bintang 3)';
      motivation = 'LUAR BIASA! Kamu adalah Pahlawan Kerajaan Padi!';
    } else if (stats.points >= 75) {
      category = 'Penjaga Sawah Cerdas (Bintang 2)';
      motivation = 'HEBAT! Pengetahuanmu semakin berkembang!';
    } else if (stats.points >= 60) {
      category = 'Petualang Muda Padi (Bintang 1)';
      motivation = 'KERJA BAGUS! Terus tingkatkan pengetahuanmu!';
    }

    document.getElementById('res-category').textContent = category;
    document.getElementById('res-motivation').textContent = motivation;
  }

  function openReviewModal() {
    const list = document.getElementById('review-list');
    list.innerHTML = '';

    window.GAME_QUESTIONS.forEach((q) => {
      const ans = state.answers[q.id];
      const isCorrect = ans && ans.isCorrect;
      const item = document.createElement('div');
      item.className = `review-item ${isCorrect ? 'rev-correct' : 'rev-wrong'}`;

      const userAnsText = ans ? `${ans.selected}. ${q.options[ans.selected]}` : 'Belum dijawab';
      item.innerHTML = `
        <div class="review-q">${q.id}. ${q.question}</div>
        <div class="review-ans">Jawabanmu: <strong>${userAnsText}</strong> ${isCorrect ? '✅' : '❌'}</div>
        <div class="review-ans">Kunci Jawaban: <strong>${q.answer}. ${q.options[q.answer]}</strong> (${q.points} poin)</div>
        <div class="review-exp">💡 ${q.explanation}</div>
      `;
      list.appendChild(item);
    });

    document.getElementById('modal-review').classList.remove('hidden');
  }

  /* =========================================================
     EVENT LISTENERS & INITIALIZATION
     ========================================================= */
  function bindEvents() {
    // Unlock audio on first user interaction
    document.addEventListener('pointerdown', () => {
      GameAudio.ensureCtx();
      GameAudio.startBGM();
    }, { once: true });

    document.getElementById('btn-skip-intro').addEventListener('click', () => {
      GameAudio.playClick();
      goToMenu();
    });

    document.getElementById('btn-audio-toggle').addEventListener('click', () => {
      const muted = GameAudio.toggleMute();
      document.getElementById('audio-icon').textContent = muted ? '🔇' : '🔊';
    });

    document.getElementById('btn-home-quick').addEventListener('click', () => {
      GameAudio.playClick();
      goToMenu();
    });

    document.getElementById('input-player-name').addEventListener('input', (e) => {
      state.playerName = e.target.value.trim() || 'Petualang Cilik';
      saveSession();
    });

    document.getElementById('btn-start-adventure').addEventListener('click', () => {
      GameAudio.playClick();
      const inputVal = document.getElementById('input-player-name').value.trim();
      state.playerName = inputVal || 'Petualang Cilik';
      saveSession();
      playRPGTransition('🗺️', 'Membuka Peta Kerajaan Padi...', () => renderMap());
    });

    document.getElementById('btn-how-to-play').addEventListener('click', () => {
      GameAudio.playClick();
      document.getElementById('modal-howto').classList.remove('hidden');
    });

    document.getElementById('btn-about-game').addEventListener('click', () => {
      GameAudio.playClick();
      document.getElementById('modal-about').classList.remove('hidden');
    });

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        GameAudio.playClick();
        document.getElementById(btn.dataset.close).classList.add('hidden');
      });
    });

    document.getElementById('btn-back-to-map').addEventListener('click', () => {
      GameAudio.playClick();
      renderMap();
    });

    document.getElementById('btn-next-question').addEventListener('click', nextQuestion);

    document.getElementById('btn-enter-boss').addEventListener('click', () => {
      GameAudio.playClick();
      enterBossScene();
    });

    document.getElementById('btn-restore-crystal').addEventListener('click', handleRestoreCrystal);

    document.getElementById('btn-view-results').addEventListener('click', () => {
      GameAudio.playClick();
      showResults();
    });

    document.getElementById('btn-replay-game').addEventListener('click', () => {
      GameAudio.playClick();
      resetProgress();
      playRPGTransition('🔄', 'Memulai Petualangan Baru...', () => renderMap());
    });

    document.getElementById('btn-review-answers').addEventListener('click', () => {
      GameAudio.playClick();
      openReviewModal();
    });

    document.getElementById('btn-back-main-menu').addEventListener('click', () => {
      GameAudio.playClick();
      goToMenu();
    });
  }

  function init() {
    loadSession();
    if (window.World3D) World3D.init();
    bindEvents();
    startPetals();
    startOpening();
  }

  window.addEventListener('DOMContentLoaded', init);
})();
