const clock = seconds => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
};

export const mountReleasePlayer = ({ albumAudio } = {}) => {
  const root = document.querySelector("[data-release-player]");
  if (!root) return;
  const backCover = document.getElementById("celebracion");

  const select = root.querySelector("[data-release-select]");
  const play = root.querySelector("[data-release-play]");
  const previous = root.querySelector("[data-release-previous]");
  const next = root.querySelector("[data-release-next]");
  const mute = root.querySelector("[data-release-mute]");
  const seek = root.querySelector("[data-release-seek]");
  const title = root.querySelector("[data-release-title]");
  const kicker = root.querySelector("[data-release-kicker]");
  const time = root.querySelector("[data-release-time]");
  const status = root.querySelector("[data-release-status]");
  const tracks = [...select.options].map(option => ({
    title: option.textContent.replace(/^\d+\s*·\s*/, ""),
    src: option.dataset.src,
    duration: Number(option.dataset.duration) || 0,
  }));
  const audio = new Audio();
  audio.preload = "metadata";
  let active = 0;

  const render = () => {
    const track = tracks[active];
    const playing = !audio.paused && !audio.ended;
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : track.duration;
    const position = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    title.textContent = track.title;
    kicker.textContent = `Sencillo ${String(active + 1).padStart(2, "0")} de ${String(tracks.length).padStart(2, "0")}`;
    select.value = String(active);
    time.textContent = `${clock(position)} / ${clock(duration)}`;
    play.setAttribute("aria-pressed", String(playing));
    play.setAttribute("aria-label", `${playing ? "Pausar" : "Reproducir"} ${track.title}`);
    root.toggleAttribute("data-playing", playing);
    previous.disabled = active === 0;
    next.disabled = active === tracks.length - 1;
    mute.setAttribute("aria-pressed", String(audio.muted));
    mute.setAttribute("aria-label", audio.muted ? "Activar sonido de los sencillos" : "Silenciar sencillos");
    const seekable = Number.isFinite(audio.duration) && audio.duration > 0 && audio.seekable.length > 0;
    seek.disabled = !seekable;
    seek.value = String(seekable ? Math.round(Math.min(1, position / audio.duration) * 1000) : 0);
  };

  const load = (index, { autoplay = false } = {}) => {
    active = Math.max(0, Math.min(tracks.length - 1, index));
    audio.src = new URL(tracks[active].src, document.baseURI).href;
    audio.load();
    status.textContent = "";
    render();
    if (autoplay) void start();
  };

  const start = async () => {
    albumAudio?.pause();
    document.dispatchEvent(new CustomEvent("elegirnos:external-audio", { detail: audio }));
    try {
      await audio.play();
    } catch {
      status.textContent = "Toca reproducir para escuchar este sencillo.";
    }
    render();
  };

  play.addEventListener("click", () => audio.paused ? void start() : audio.pause());
  previous.addEventListener("click", () => load(active - 1, { autoplay: true }));
  next.addEventListener("click", () => load(active + 1, { autoplay: true }));
  mute.addEventListener("click", () => { audio.muted = !audio.muted; render(); });
  select.addEventListener("change", () => load(Number(select.value), { autoplay: true }));
  document.addEventListener("elegirnos:back-page-track", event => {
    const index = Number(event.detail?.index);
    if (Number.isInteger(index)) load(index, { autoplay: true });
  });
  seek.addEventListener("input", () => {
    if (!Number.isFinite(audio.duration)) return;
    audio.currentTime = Number(seek.value) * audio.duration / 1000;
  });
  audio.addEventListener("ended", () => {
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : tracks[active].duration;
    if (audio.currentTime + 0.75 < duration) {
      void start();
      return;
    }
    if (active < tracks.length - 1) {
      document.dispatchEvent(new CustomEvent("elegirnos:release-next-page", { detail: { index: active + 1 } }));
    }
    else render();
  });
  for (const event of ["play", "pause", "timeupdate", "durationchange", "loadedmetadata", "progress", "emptied"]) {
    audio.addEventListener(event, render);
  }
  audio.addEventListener("error", () => { status.textContent = "El navegador no pudo leer este sencillo."; render(); });
  albumAudio?.addEventListener("playing", () => {
    if (!backCover?.hidden && !audio.paused) {
      albumAudio.pause();
      return;
    }
    if (!audio.paused) audio.pause();
  });
  document.addEventListener("elegirnos:external-audio", event => { if (event.detail !== audio && !audio.paused) audio.pause(); });

  if (backCover) {
    new MutationObserver(() => {
      if (backCover.hidden) {
        if (!audio.paused) audio.pause();
      } else if (navigator.userActivation?.isActive) {
        // Al ir a la contraportada con un clic, el primer sencillo suena solo desde 0:00.
        load(0, { autoplay: true });
      }
    }).observe(backCover, { attributes: true, attributeFilter: ["hidden"] });
  }
  load(0);
};
