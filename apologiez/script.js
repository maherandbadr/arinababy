(() => {
  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // Typewriter
  function runTypewriter(el) {
    const text = el.getAttribute("data-typewriter-text") || "";
    const startDelay = Number(el.getAttribute("data-typewriter-delay") || "0");
    const speed = prefersReducedMotion() ? 0 : 28;

    el.textContent = "";

    if (!text) return;
    if (speed === 0) {
      setTimeout(() => {
        el.textContent = text;
      }, startDelay);
      return;
    }

    setTimeout(() => {
      let i = 0;
      const tick = () => {
        el.textContent = text.slice(0, i);
        i += 1;
        if (i <= text.length) {
          setTimeout(tick, speed);
        }
      };
      tick();
    }, startDelay);
  }

  // Reveal on scroll (whileInView-like)
  function setupReveal() {
    const targets = Array.from(document.querySelectorAll("[data-reveal], [data-reveal-group]"));
    if (!targets.length) return;

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      for (const el of targets) el.classList.add("is-visible");
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.2 }
    );

    for (const el of targets) io.observe(el);
  }

  // Floating hearts
  function setupFloatingHearts() {
    const container = document.getElementById("floating-hearts");
    if (!container) return;

    if (prefersReducedMotion()) {
      container.style.display = "none";
      return;
    }

    const tpl = document.getElementById("tpl-heart");
    if (!tpl || !(tpl instanceof HTMLTemplateElement)) return;

    const makeHeart = () => {
      const wrap = document.createElement("div");
      wrap.className = "floating-heart";

      const size = 12 + Math.random() * 22;
      const left = Math.random() * 100;
      const drift = (Math.random() - 0.5) * 120;
      const dur = 7 + Math.random() * 7;
      const rot = (Math.random() - 0.5) * 40;
      const alpha = 0.08 + Math.random() * 0.16;

      wrap.style.setProperty("--size", `${size}px`);
      wrap.style.setProperty("--left", `${left}%`);
      wrap.style.setProperty("--drift", `${drift}px`);
      wrap.style.setProperty("--dur", `${dur}s`);
      wrap.style.setProperty("--rot", `${rot}deg`);
      wrap.style.setProperty("--alpha", `${alpha}`);

      const svg = tpl.content.firstElementChild.cloneNode(true);
      wrap.appendChild(svg);
      container.appendChild(wrap);

      setTimeout(() => wrap.remove(), dur * 1000 + 800);
    };

    // Start with a few, then keep it subtle
    for (let i = 0; i < 10; i += 1) setTimeout(makeHeart, i * 220);
    setInterval(makeHeart, 520);
  }

  // Background music
  function setupBackgroundMusic() {
    const audio = document.getElementById("bg-audio");
    const btn = document.getElementById("music-toggle");
    const stateEl = document.querySelector("[data-music-state]");

    if (!(audio instanceof HTMLAudioElement) || !(btn instanceof HTMLButtonElement) || !stateEl) return;
    if (prefersReducedMotion()) return; // treat as a "calm mode"

    const KEY = "apologiez:bgMusic";
    const wanted = (localStorage.getItem(KEY) || "on").toLowerCase(); // default ON (will start after first gesture)

    audio.volume = 0.6;

    const setUI = (playing) => {
      btn.classList.toggle("is-on", playing);
      btn.setAttribute("aria-pressed", playing ? "true" : "false");
      btn.setAttribute("aria-label", playing ? "Выключить музыку" : "Включить музыку");
      stateEl.textContent = playing ? "Вкл" : "Выкл";
    };

    const tryPlay = async () => {
      try {
        await audio.play();
        setUI(true);
        return true;
      } catch {
        setUI(false);
        return false;
      }
    };

    const stop = () => {
      audio.pause();
      audio.currentTime = 0;
      setUI(false);
    };

    btn.addEventListener("click", async () => {
      if (audio.paused) {
        localStorage.setItem(KEY, "on");
        await tryPlay();
      } else {
        localStorage.setItem(KEY, "off");
        stop();
      }
    });

    audio.addEventListener("play", () => setUI(true));
    audio.addEventListener("pause", () => setUI(false));

    if (wanted === "on") {
      // Attempt immediately (may be blocked), then retry on the first user gesture.
      tryPlay();
      const resume = async () => {
        if (localStorage.getItem(KEY) === "on" && audio.paused) await tryPlay();
      };
      window.addEventListener("pointerdown", resume, { once: true });
      window.addEventListener("keydown", resume, { once: true });
      setUI(!audio.paused);
    } else {
      setUI(false);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    for (const el of document.querySelectorAll("[data-typewriter-text]")) runTypewriter(el);
    setupReveal();
    setupFloatingHearts();
    setupBackgroundMusic();
  });
})();


