export const mountDeck = (tracks = {}, audio = new Audio(), onTrackEnd) => {
  const tray = document.getElementById("disc-tray");
  const side = document.getElementById("record-side");
  const controls = document.getElementById("deck-controls");
  const play = document.getElementById("deck-play");
  const mute = document.getElementById("deck-mute");
  const range = document.getElementById("deck-position");
  const status = document.getElementById("deck-status");
  audio.preload = "none";
  controls.hidden = Object.keys(tracks).length === 0;

  let source;
  let title;
  let selectedNumber;
  let enabled = false;
  let intro = false;
  let bookOpen = false;
  let openedWithGesture = false;
  let playing = false;
  let attempt = 0;
  let albumStarted = false;
  let transitioning = false;
  let transitionTimer = 0;
  const preloader = new Audio();
  preloader.preload = "auto";

  const prefetchNext = () => {
    const nextSource = tracks[Number(selectedNumber) + 1];
    if (!nextSource || preloader.src === nextSource) return;
    preloader.src = nextSource;
    preloader.load();
  };

  const render = () => {
    const hasDuration = !intro && Number.isFinite(audio.duration) && audio.duration > 0;
    const progress = hasDuration ? Math.min(1, audio.currentTime / audio.duration) : 0;
    range.disabled = !hasDuration || !audio.seekable.length || audio.seekable.end(audio.seekable.length - 1) === 0;
    range.value = String(Math.round(progress * 1000));
    range.setAttribute("aria-valuetext", `${Math.round(progress * 100)} % de la canción`);
    tray.toggleAttribute("data-playing", playing);
    mute.setAttribute("aria-pressed", String(audio.muted));
    const muteLabel = audio.muted ? "Activar sonido" : "Silenciar música";
    mute.setAttribute("aria-label", muteLabel);
    mute.title = muteLabel;
    const playLabel = !enabled ? "Activar música" : !source ? "Desactivar música" : playing ? "Pausar" : "Reproducir";
    play.toggleAttribute("data-playing", playing);
    play.setAttribute("aria-label", playLabel);
    play.title = playLabel;
  };

  // Si el navegador no deja arrancar la música sola, el siguiente toque en cualquier parte la inicia.
  let retryArmed = false;
  const armRetry = () => {
    if (retryArmed) return;
    retryArmed = true;
    const retry = () => {
      retryArmed = false;
      if (enabled && bookOpen && source && !intro && audio.paused) void start();
    };
    document.addEventListener("pointerdown", retry, { once: true });
    document.addEventListener("keydown", retry, { once: true });
  };

  const start = async () => {
    const pending = ++attempt;
    status.textContent = title ? `Preparando · ${title}` : "Preparando música…";
    render();
    try {
      await audio.play();
    } catch {
      if (pending !== attempt) return;
      status.textContent = "Toca la pantalla para escuchar la música.";
      armRetry();
      render();
    }
  };

  const pause = () => {
    attempt++;
    audio.pause();
    playing = false;
    render();
  };

  // Transición entre canciones: la actual baja en un instante y la nueva sube con suavidad.
  let rampToken = 0;
  let loadToken = 0;
  const ramp = (to, milliseconds) => new Promise(resolve => {
    const token = ++rampToken;
    const from = audio.volume;
    const began = performance.now();
    const step = now => {
      if (token !== rampToken) { resolve(); return; }
      const progress = Math.min(1, (now - began) / milliseconds);
      audio.volume = from + (to - from) * progress;
      if (progress < 1) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  });

  const loadSelected = () => {
    const token = ++loadToken;
    // Cambiar la fuente dentro del mismo gesto conserva la autorización de
    // reproducción de Safari. Esperar un fundido antes de play() la perdía.
    rampToken++;
    pause();
    if (token !== loadToken) return;
    const fadeIn = albumStarted;
    if (bookOpen && enabled && source) audio.volume = fadeIn ? 0 : 1;
    else { rampToken++; audio.volume = 1; }
    if (bookOpen && source) audio.src = source;
    else audio.removeAttribute("src");
    audio.load();
    status.textContent = source ? title : "Esta pista está disponible mediante el enlace a Spotify.";
    render();
    if (bookOpen && enabled && source) {
      albumStarted = true;
      void start();
      prefetchNext();
      // Vigilante: si pasados unos segundos no suena nada, se prepara el reintento con un toque.
      const watched = attempt;
      setTimeout(() => {
        if (watched === attempt && bookOpen && enabled && source && !intro && audio.paused) armRetry();
      }, 2500);
    }
  };

  const select = (chapter, number) => {
    side.textContent = chapter.side;
    title = chapter.title;
    selectedNumber = number;
    source = tracks[selectedNumber];
    if (!controls.hidden && !intro && bookOpen && !transitioning) loadSelected();
  };

  const updateTracks = () => {
    controls.hidden = Object.keys(tracks).length === 0;
    source = tracks[selectedNumber];
    if (!controls.hidden && !intro && bookOpen) loadSelected();
  };

  const setBookOpen = (value, { byGesture = false } = {}) => {
    if (bookOpen === value) return;
    bookOpen = value;
    if (bookOpen && byGesture && !openedWithGesture) {
      openedWithGesture = true;
      enabled = true;
    }
    if (!intro && !controls.hidden) loadSelected();
  };

  const beginIntro = () => {
    clearTimeout(transitionTimer);
    transitioning = false;
    rampToken++;
    audio.volume = 1;
    intro = true;
    enabled = true;
    audio.muted = false;
    pause();
  };

  const endIntro = ({ withSound = true } = {}) => {
    intro = false;
    enabled = withSound;
    loadSelected();
  };

  const disable = () => {
    clearTimeout(transitionTimer);
    transitioning = false;
    enabled = false;
    pause();
    status.textContent = "Música desactivada.";
  };

  audio.addEventListener("playing", () => {
    if (intro) return;
    playing = true;
    if (audio.volume < 1) void ramp(1, 900);
    status.textContent = `Sonando · ${title}`;
    render();
  });
  audio.addEventListener("ended", () => {
    if (intro || !bookOpen || !source || !audio.ended || audio.currentSrc !== audio.src) return;
    if (enabled) {
      transitioning = true;
      const advanced = onTrackEnd?.(selectedNumber);
      if (advanced) {
        playing = false;
        status.textContent = `Pasando página · ${title}`;
        render();
        clearTimeout(transitionTimer);
        transitionTimer = setTimeout(() => {
          transitioning = false;
          loadSelected();
        }, 320);
        return;
      }
      transitioning = false;
    }
    playing = false;
    status.textContent = `Terminó · ${title}`;
    render();
  });
  for (const event of ["pause", "waiting", "emptied", "error"]) {
    audio.addEventListener(event, () => {
      if (intro) return;
      if (event === "pause" && !audio.paused) return;
      playing = false;
      if (event === "error" && source) status.textContent = "El navegador no pudo leer esta pista.";
      render();
    });
  }
  audio.addEventListener("timeupdate", render);
  audio.addEventListener("durationchange", render);
  audio.addEventListener("progress", render);

  play.addEventListener("click", () => {
    if (!source) {
      enabled = !enabled;
      status.textContent = enabled
        ? "La música sonará al abrir una página que tenga audio."
        : "Música desactivada.";
      render();
      return;
    }
    if (!audio.paused) {
      pause();
      status.textContent = "En pausa";
      return;
    }
    enabled = true;
    render();
    void start();
  });
  mute.addEventListener("click", () => {
    audio.muted = !audio.muted;
    render();
  });
  range.addEventListener("input", () => {
    audio.currentTime = Number(range.value) * audio.duration / 1000;
    render();
  });

  return { select, setBookOpen, beginIntro, endIntro, disable, updateTracks };
};
