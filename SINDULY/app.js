(() => {
  // Fecha objetivo: 23 de diciembre de 2026 a las 00:00:00 (hora local)
  const TARGET_DATE = new Date(2026, 11, 23, 0, 0, 0, 0);
  const PREVIEW_KEY = "Ade123";

  const countdownView = document.getElementById("countdown-view");
  const birthdayView = document.getElementById("birthday-view");
  const previewBanner = document.getElementById("preview-banner");

  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  const secretPreviewBtn = document.getElementById("secret-preview-btn");
  const previewModal = document.getElementById("preview-modal");
  const modalCard = previewModal.querySelector(".modal-card");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const previewForm = document.getElementById("preview-form");
  const passwordInput = document.getElementById("preview-password");
  const passwordError = document.getElementById("password-error");
  const exitPreviewBtn = document.getElementById("exit-preview-btn");

  const celebrateBtn = document.getElementById("celebrate-btn");
  const musicBtn = document.getElementById("music-btn");
  const giftBtn = document.getElementById("gift-btn");
  const giftReveal = document.getElementById("gift-reveal");

  const candles = Array.from(document.querySelectorAll(".candle"));
  const wishStatus = document.getElementById("wish-status");
  const relightBtn = document.getElementById("relight-btn");

  let isPreviewMode = false;
  let hasUnlockedNaturally = false;
  let countdownInterval = null;

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function showBirthdayPage({ preview }) {
    countdownView.classList.add("hidden");
    birthdayView.classList.remove("hidden");
    previewBanner.classList.toggle("hidden", !preview);
    window.scrollTo(0, 0);
    launchConfetti(140);
  }

  function showCountdownPage() {
    birthdayView.classList.add("hidden");
    previewBanner.classList.add("hidden");
    countdownView.classList.remove("hidden");
    stopBirthdayMelody();
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = TARGET_DATE.getTime() - now;

    if (diff <= 0) {
      if (!hasUnlockedNaturally) {
        hasUnlockedNaturally = true;
        isPreviewMode = false;
        showBirthdayPage({ preview: false });
      }
      if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
      }
      return;
    }

    if (isPreviewMode) {
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
  }

  // Modal de vista previa oculta
  function openPreviewModal() {
    passwordInput.value = "";
    passwordError.classList.add("hidden");
    modalCard.classList.remove("shake");
    previewModal.classList.remove("hidden");
    setTimeout(() => passwordInput.focus(), 40);
  }

  function closePreviewModal() {
    previewModal.classList.add("hidden");
  }

  secretPreviewBtn.addEventListener("click", openPreviewModal);
  closeModalBtn.addEventListener("click", closePreviewModal);

  previewModal.addEventListener("click", (event) => {
    if (event.target === previewModal) {
      closePreviewModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !previewModal.classList.contains("hidden")) {
      closePreviewModal();
    }
  });

  previewForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (passwordInput.value === PREVIEW_KEY) {
      isPreviewMode = true;
      closePreviewModal();
      showBirthdayPage({ preview: true });
      return;
    }

    passwordError.classList.remove("hidden");
    modalCard.classList.remove("shake");
    void modalCard.offsetWidth;
    modalCard.classList.add("shake");
    passwordInput.select();
  });

  exitPreviewBtn.addEventListener("click", () => {
    isPreviewMode = false;
    if (Date.now() >= TARGET_DATE.getTime()) {
      showBirthdayPage({ preview: false });
      return;
    }
    showCountdownPage();
    updateCountdown();
  });

  // Velitas interactivas
  function refreshCandlesStatus() {
    const litCount = candles.filter((c) => !c.classList.contains("blown")).length;
    if (litCount === 0) {
      wishStatus.textContent = "🎉 ¡Deseo pedido! ¡Feliz cumpleaños, Sinduly!";
      relightBtn.classList.remove("hidden");
      launchConfetti(120);
    } else if (litCount === 1) {
      wishStatus.textContent = "1 velita encendida ✨";
      relightBtn.classList.add("hidden");
    } else {
      wishStatus.textContent = `${litCount} velitas encendidas ✨`;
      relightBtn.classList.add("hidden");
    }
  }

  candles.forEach((candle) => {
    candle.addEventListener("click", () => {
      if (!candle.classList.contains("blown")) {
        candle.classList.add("blown");
        refreshCandlesStatus();
      }
    });
  });

  relightBtn.addEventListener("click", () => {
    candles.forEach((c) => c.classList.remove("blown"));
    refreshCandlesStatus();
  });

  // Botón de regalo sorpresa
  giftBtn.addEventListener("click", () => {
    giftReveal.classList.remove("hidden");
    giftBtn.textContent = "🎁 ¡Sorpresa abierta!";
    launchConfetti(110);
  });

  celebrateBtn.addEventListener("click", () => launchConfetti(130));

  // Confeti en canvas
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  const CONFETTI_COLORS = ["#ffd17a", "#ff6fb5", "#a875ff", "#7ce8ff", "#ffffff", "#ff8e72"];
  let particles = [];
  let animationFrameId = null;

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function launchConfetti(count = 100) {
    const originX = window.innerWidth / 2;
    const originY = window.innerHeight * 0.25;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      particles.push({
        x: originX + (Math.random() - 0.5) * 180,
        y: originY + (Math.random() - 0.5) * 60,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 6 + Math.random() * 6,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        alpha: 1,
      });
    }

    if (!animationFrameId) {
      animationFrameId = requestAnimationFrame(renderConfetti);
    }
  }

  function renderConfetti() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    particles = particles.filter((p) => p.alpha > 0.02 && p.y < window.innerHeight + 30);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.99;
      p.rotation += p.rotationSpeed;
      p.alpha -= 0.0055;

      ctx.save();
      ctx.globalAlpha = Math.max(p.alpha, 0);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
      ctx.restore();
    }

    if (particles.length > 0) {
      animationFrameId = requestAnimationFrame(renderConfetti);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      animationFrameId = null;
    }
  }

  // Melodía de "Cumpleaños Feliz" con Web Audio API (funciona sin archivos externos)
  let audioCtx = null;
  let isPlayingMelody = false;
  let melodyTimer = null;

  const MELODY_NOTES = [
    [261.63, 0.3], [261.63, 0.3], [293.66, 0.55], [261.63, 0.55], [349.23, 0.55], [329.63, 1.0],
    [261.63, 0.3], [261.63, 0.3], [293.66, 0.55], [261.63, 0.55], [392.00, 0.55], [349.23, 1.0],
    [261.63, 0.3], [261.63, 0.3], [523.25, 0.55], [440.00, 0.55], [349.23, 0.55], [329.63, 0.55], [293.66, 0.9],
    [466.16, 0.3], [466.16, 0.3], [440.00, 0.55], [349.23, 0.55], [392.00, 0.55], [349.23, 1.1],
  ];

  function stopBirthdayMelody() {
    isPlayingMelody = false;
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
    }
    if (audioCtx && audioCtx.state !== "closed") {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
    musicBtn.textContent = "🎵 Música de cumpleaños";
  }

  function playBirthdayMelody() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }

    audioCtx = new AudioContextClass();
    isPlayingMelody = true;
    musicBtn.textContent = "⏹️ Detener música";

    let offset = audioCtx.currentTime + 0.05;
    for (const [freq, duration] of MELODY_NOTES) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, offset);

      gain.gain.setValueAtTime(0.001, offset);
      gain.gain.exponentialRampToValueAtTime(0.14, offset + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, offset + duration - 0.03);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(offset);
      osc.stop(offset + duration);
      offset += duration;
    }

    const totalMs = (offset - audioCtx.currentTime) * 1000;
    melodyTimer = setTimeout(() => {
      if (isPlayingMelody) {
        stopBirthdayMelody();
      }
    }, totalMs + 100);
  }

  musicBtn.addEventListener("click", () => {
    if (isPlayingMelody) {
      stopBirthdayMelody();
    } else {
      playBirthdayMelody();
    }
  });

  // Inicialización
  updateCountdown();
  if (!hasUnlockedNaturally) {
    countdownInterval = setInterval(updateCountdown, 250);
  }
})();
