(() => {
  const config = window.ROMA_CONFIG;
  if (!config) throw new Error("ROMA_CONFIG is missing. Load config.js before script.js.");

  const byId = (id) => document.getElementById(id);
  const intro = byId("intro");
  const herOutput = byId("her-name-output");
  const senderOutput = byId("sender-name-output");
  const music = new Audio();
  music.loop = true;
  music.preload = "none";
  if (config.musicSource) music.src = config.musicSource;
  let musicPlaying = false;

  document.querySelectorAll("[data-nickname]").forEach((el) => { el.textContent = config.herNickname; });
  document.querySelectorAll("[data-sender]").forEach((el) => { el.textContent = config.senderName; });

  function makeHearts() {
    const root = byId("hearts");
    const createHeart = () => {
      const heart = document.createElement("span");
      heart.className = "floating-heart";
      heart.textContent = Math.random() > 0.65 ? "♡" : "♥";
      heart.style.left = `${Math.random() * 100}%`;
      heart.style.fontSize = `${9 + Math.random() * 14}px`;
      heart.style.animationDuration = `${13 + Math.random() * 13}s`;
      root.append(heart);
      heart.addEventListener("animationend", () => heart.remove(), { once: true });
    };
    for (let i = 0; i < 13; i += 1) {
      setTimeout(createHeart, i * 750);
    }
    setInterval(createHeart, 1250);
  }

  function burstHearts(x, y, count = 24) {
    const symbols = ["♥", "♡", "✦", "✧"];
    for (let i = 0; i < count; i += 1) {
      const particle = document.createElement("span");
      const angle = Math.random() * Math.PI * 2;
      const distance = 55 + Math.random() * 150;
      particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      particle.setAttribute("aria-hidden", "true");
      Object.assign(particle.style, {
        position: "fixed",
        zIndex: "30",
        left: `${x}px`,
        top: `${y}px`,
        color: i % 3 === 0 ? "#e4bd91" : "#df8799",
        fontSize: `${12 + Math.random() * 16}px`,
        pointerEvents: "none",
        transition: "transform 950ms cubic-bezier(.15,.7,.25,1), opacity 950ms ease",
      });
      document.body.append(particle);
      requestAnimationFrame(() => {
        particle.style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance - 35}px) rotate(${Math.random() * 100 - 50}deg)`;
        particle.style.opacity = "0";
      });
      setTimeout(() => particle.remove(), 1000);
    }
  }

  function animateName(target, value, className = "") {
    target.classList.remove("name-reveal--revealed", "name-reveal--arabic");
    target.replaceChildren();
    target.dir = /[\u0600-\u06FF]/.test(value) ? "rtl" : "ltr";
    if (/[\u0600-\u06FF]/.test(value)) target.classList.add("name-reveal--arabic");
    const span = document.createElement("span");
    span.textContent = value;
    target.append(span);
    requestAnimationFrame(() => {
      target.classList.add("name-reveal--revealed");
      if (className) target.classList.add(className);
    });
  }

  let nameSequence = 0;
  byId("reveal-her-name").addEventListener("click", async (event) => {
    const sequence = ++nameSequence;
    const button = event.currentTarget;
    button.disabled = true;
    const subtitle = byId("her-subtitle");
    animateName(herOutput, "");
    herOutput.replaceChildren();
    const typed = document.createElement("span");
    herOutput.append(typed);
    const fullName = config.herName.toUpperCase();
    for (const letter of fullName) {
      if (sequence !== nameSequence) return;
      typed.textContent += letter;
      await new Promise((resolve) => setTimeout(resolve, 95));
    }
    if (sequence !== nameSequence) return;
    await new Promise((resolve) => setTimeout(resolve, 700));
    animateName(herOutput, `${config.herNickname.toUpperCase()} ♥`);
    subtitle.textContent = "My Beautiful Roma";
    burstHearts(window.innerWidth / 2, window.innerHeight * 0.5, 28);
    setTimeout(() => { button.disabled = false; }, 700);
  });

  let senderSequence = 0;
  byId("reveal-sender-name").addEventListener("click", async (event) => {
    const sequence = ++senderSequence;
    const button = event.currentTarget;
    button.disabled = true;
    const subtitle = byId("sender-subtitle");
    animateName(senderOutput, "");
    senderOutput.replaceChildren();
    const typed = document.createElement("span");
    senderOutput.append(typed);
    for (const letter of config.senderName) {
      if (sequence !== senderSequence) return;
      typed.textContent += letter;
      await new Promise((resolve) => setTimeout(resolve, 110));
    }
    if (sequence !== senderSequence) return;
    animateName(senderOutput, config.senderName);
    subtitle.textContent = config.senderSubtitle;
    burstHearts(window.innerWidth / 2, window.innerHeight * 0.5, 18);
    setTimeout(() => { button.disabled = false; }, 500);
  });

  const modal = byId("message-modal");
  document.querySelectorAll(".letter-card").forEach((card) => {
    card.addEventListener("click", () => {
      const message = config.messages[Number(card.dataset.message)];
      if (!message) throw new Error(`Missing message for card ${card.dataset.message}.`);
      byId("modal-eyebrow").textContent = message.eyebrow;
      byId("modal-title").textContent = message.title;
      byId("modal-body").textContent = message.body;
      byId("modal-signoff").textContent = message.signoff;
      modal.showModal();
    });
  });
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });

  byId("open-surprise").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const bounds = button.getBoundingClientRect();
    burstHearts(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2, 42);
    intro.classList.add("is-dismissed");
    document.body.classList.remove("is-intro-open");
    document.body.classList.add("is-ready");
    setTimeout(() => intro.setAttribute("aria-hidden", "true"), 950);
  });
  document.body.classList.add("is-intro-open");

  const countdownTarget = new Date("2027-01-01T00:00:00").getTime();
  function updateCountdown() {
    const remaining = countdownTarget - Date.now();
    if (remaining <= 0) {
      byId("countdown").hidden = true;
      byId("countdown-arrived").hidden = false;
      return;
    }
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    byId("count-days").textContent = String(days).padStart(3, "0");
    byId("count-hours").textContent = String(hours).padStart(2, "0");
    byId("count-minutes").textContent = String(minutes).padStart(2, "0");
    byId("count-seconds").textContent = String(seconds).padStart(2, "0");
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

  const canvas = byId("fireworks");
  const context = canvas.getContext("2d");
  const particles = [];
  let lastBurst = 0;
  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function addFirework(x = Math.random() * canvas.clientWidth, y = 60 + Math.random() * canvas.clientHeight * 0.42) {
    const hue = 345 + Math.random() * 48;
    const amount = 24 + Math.floor(Math.random() * 12);
    for (let i = 0; i < amount; i += 1) {
      const angle = (Math.PI * 2 * i) / amount;
      const speed = 0.6 + Math.random() * 2.2;
      particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.75 + Math.random() * 0.35, hue });
    }
  }
  function drawFireworks(timestamp = 0) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    context.clearRect(0, 0, width, height);
    if (!document.hidden && !reduceMotion && timestamp - lastBurst > 1700) {
      addFirework();
      lastBurst = timestamp;
    }
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const particle = particles[i];
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.018;
      particle.life -= 0.009;
      if (particle.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      context.globalAlpha = Math.min(1, particle.life * 1.7);
      context.fillStyle = `hsl(${particle.hue} 72% 77%)`;
      context.beginPath();
      context.arc(particle.x, particle.y, 1.25, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    if (!reduceMotion) requestAnimationFrame(drawFireworks);
  }
  resizeCanvas();
  if (!reduceMotion) requestAnimationFrame(drawFireworks);
  window.addEventListener("resize", resizeCanvas);

  byId("celebrate").addEventListener("click", (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    burstHearts(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2, 38);
    for (let i = 0; i < 5; i += 1) {
      setTimeout(() => addFirework(
        canvas.clientWidth * (0.18 + Math.random() * 0.64),
        canvas.clientHeight * (0.16 + Math.random() * 0.42),
      ), i * 180);
    }
  });

  function updateMusicButton() {
    const toggle = byId("sound-toggle");
    toggle.setAttribute("aria-pressed", String(musicPlaying));
    toggle.setAttribute("aria-label", musicPlaying ? "إيقاف الموسيقى" : "تشغيل الموسيقى");
    byId("sound-label").textContent = musicPlaying ? "إيقاف" : "موسيقى";
  }
  music.addEventListener("error", () => {
    byId("sound-status").textContent = "حددي ملفًا صوتيًا تملكين حق استخدامه في musicSource داخل config.js.";
    musicPlaying = false;
    updateMusicButton();
    console.error(`Could not load the configured music file: ${config.musicSource}`);
  });
  byId("sound-toggle").addEventListener("click", async () => {
    if (!config.musicSource) {
      byId("sound-status").textContent = "حددي ملفًا صوتيًا تملكين حق استخدامه في musicSource داخل config.js.";
      return;
    }
    if (musicPlaying) {
      music.pause();
      music.currentTime = 0;
      musicPlaying = false;
    } else {
      try {
        await music.play();
        musicPlaying = true;
        byId("sound-status").textContent = "";
      } catch (error) {
        byId("sound-status").textContent = `مش قادر أشغّل الملف: ${config.musicSource}`;
        console.error("Could not start the configured music file:", error);
      }
    }
    updateMusicButton();
  });

  makeHearts();
})();
