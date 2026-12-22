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
  const muteToggleBtn = document.getElementById("mute-toggle-btn");
  const muteIconEl = muteToggleBtn.querySelector(".mute-icon");
  const muteLabelEl = muteToggleBtn.querySelector(".mute-label");
  const bgMusic = document.getElementById("bg-music");
  const giftBtn = document.getElementById("gift-btn");
  const giftReveal = document.getElementById("gift-reveal");

  const candles = Array.from(document.querySelectorAll(".candle"));
  const wishStatus = document.getElementById("wish-status");
  const wishMessage = document.getElementById("wish-message");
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

  // Velitas interactivas (número 34)
  function refreshCandlesStatus() {
    const litCount = candles.filter((c) => !c.classList.contains("blown")).length;
    if (litCount === 0) {
      wishStatus.textContent = "🎉 ¡Deseo pedido! ¡Felices 34, Sinduly!";
      wishMessage.classList.remove("hidden");
      relightBtn.classList.remove("hidden");
      launchConfetti(140);
    } else if (litCount === 1) {
      wishStatus.textContent = "¡Ya casi! Falta 1 velita por apagar ✨";
      wishMessage.classList.add("hidden");
      relightBtn.classList.add("hidden");
    } else {
      wishStatus.textContent = `${litCount} velitas encendidas ✨`;
      wishMessage.classList.add("hidden");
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

  // Música de fondo en loop automático ("musica.mp3") con botón de silencio en la esquina izquierda
  let autoplayBlocked = false;
  let userMuted = false;

  function updateMusicUI() {
    const isAudible = !bgMusic.paused && !bgMusic.muted;
    muteToggleBtn.classList.toggle("is-muted", !isAudible);
    muteToggleBtn.classList.toggle("needs-interaction", autoplayBlocked && bgMusic.paused && !userMuted);

    if (bgMusic.paused && autoplayBlocked && !userMuted) {
      muteIconEl.textContent = "🔇";
      muteLabelEl.textContent = "Activar música";
      muteToggleBtn.setAttribute("aria-label", "Activar música de fondo");
      musicBtn.textContent = "🎵 Activar música";
    } else if (!isAudible) {
      muteIconEl.textContent = "🔇";
      muteLabelEl.textContent = "Silenciado";
      muteToggleBtn.setAttribute("aria-label", "Activar sonido de la música");
      musicBtn.textContent = "🔇 Música silenciada";
    } else {
      muteIconEl.textContent = "🔊";
      muteLabelEl.textContent = "Silenciar";
      muteToggleBtn.setAttribute("aria-label", "Silenciar música de fondo");
      musicBtn.textContent = "🔊 Silenciar música";
    }
  }

  function tryStartMusic() {
    if (userMuted) {
      updateMusicUI();
      return;
    }

    bgMusic.volume = 0.85;
    bgMusic.muted = false;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          autoplayBlocked = false;
          removeUnlockListeners();
          updateMusicUI();
        })
        .catch(() => {
          autoplayBlocked = true;
          updateMusicUI();
        });
    } else {
      autoplayBlocked = bgMusic.paused;
      updateMusicUI();
    }
  }

  function handleFirstInteraction(event) {
    if (event.target && (muteToggleBtn.contains(event.target) || musicBtn.contains(event.target))) {
      return;
    }
    if (bgMusic.paused && !userMuted) {
      tryStartMusic();
    }
  }

  function removeUnlockListeners() {
    document.removeEventListener("pointerdown", handleFirstInteraction);
    document.removeEventListener("touchstart", handleFirstInteraction);
    document.removeEventListener("keydown", handleFirstInteraction);
  }

  document.addEventListener("pointerdown", handleFirstInteraction);
  document.addEventListener("touchstart", handleFirstInteraction);
  document.addEventListener("keydown", handleFirstInteraction);

  function toggleMusicMute() {
    if (bgMusic.paused) {
      userMuted = false;
      autoplayBlocked = false;
      bgMusic.muted = false;
      bgMusic.volume = 0.85;
      bgMusic.play().then(updateMusicUI).catch(updateMusicUI);
      removeUnlockListeners();
      return;
    }

    bgMusic.muted = !bgMusic.muted;
    userMuted = bgMusic.muted;
    updateMusicUI();
  }

  muteToggleBtn.addEventListener("click", toggleMusicMute);
  musicBtn.addEventListener("click", toggleMusicMute);
  bgMusic.addEventListener("play", updateMusicUI);
  bgMusic.addEventListener("pause", updateMusicUI);
  bgMusic.addEventListener("volumechange", updateMusicUI);

  // Inicialización
  updateCountdown();
  if (!hasUnlockedNaturally) {
    countdownInterval = setInterval(updateCountdown, 250);
  }
  tryStartMusic();
})();
