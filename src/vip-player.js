// Reproductor del Backstage VIP: un único <audio>, sin reproducciones simultáneas ni autoplay sin gesto.
const clock = seconds => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
};

export const mountVipPlayer = ({ root, tracks, onChange = () => {} }) => {
  const q = name => root.querySelector(`[data-vip-${name}]`);
  const code = q("code");
  const title = q("title");
  const artist = q("artist");
  const play = q("play");
  const previous = q("previous");
  const next = q("next");
  const seek = q("seek");
  const time = q("time");
  const mute = q("mute");
  const volume = q("volume");
  const status = q("status");
  const audio = new Audio();
  audio.preload = "none";
  let active = -1;

  // iOS ignora audio.volume: en ese caso se oculta el deslizador y queda el botón de silencio.
  audio.volume = 0.5;
  const volumeWorks = audio.volume === 0.5;
  audio.volume = 1;
  volume.hidden = !volumeWorks;

  const track = () => tracks[active];
  const render = () => {
    const current = track();
    const playing = !audio.paused && !audio.ended;
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : current?.duration ?? 0;
    const position = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    root.dataset.state = current ? "ready" : "idle";
    root.toggleAttribute("data-playing", playing);
    code.textContent = current ? current.code : "—";
    title.textContent = current ? current.song : "Elige una pista";
    artist.textContent = current ? `${current.role} · ${current.artist}` : "Toca una canción del libreto para escucharla.";
    time.textContent = `${clock(position)} / ${clock(duration)}`;
    play.disabled = !current;
    play.setAttribute("aria-pressed", String(playing));
    play.setAttribute("aria-label", current ? `${playing ? "Pausar" : "Reproducir"} ${current.song}` : "Reproducir");
    previous.disabled = active <= 0;
    next.disabled = active < 0 || active >= tracks.length - 1;
    mute.setAttribute("aria-pressed", String(audio.muted));
    mute.setAttribute("aria-label", audio.muted ? "Activar sonido" : "Silenciar");
    const seekable = Number.isFinite(audio.duration) && audio.duration > 0 && audio.seekable.length > 0;
    seek.disabled = !seekable;
    seek.value = String(seekable ? Math.round(Math.min(1, position / audio.duration) * 1000) : 0);
    onChange({ id: current?.id ?? null, playing });
  };

  const setMediaSession = () => {
    if (!("mediaSession" in navigator) || !track()) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: track().song, artist: track().artist, album: "Disco 02 — Backstage VIP" });
  };

  const start = async () => {
    status.textContent = "";
    document.dispatchEvent(new CustomEvent("elegirnos:external-audio", { detail: audio }));
    try {
      await audio.play();
    } catch (error) {
      if (error?.name === "NotAllowedError") status.textContent = "Toca reproducir para escuchar esta pista.";
      else if (error?.name !== "AbortError") status.textContent = "Esta pista todavía no está disponible en esta versión.";
    }
    render();
  };

  const load = (id, { autoplay = false } = {}) => {
    const index = tracks.findIndex(item => item.id === id);
    if (index < 0) return;
    if (active === index && audio.getAttribute("src")) {
      if (autoplay && audio.paused) void start();
      else render();
      return;
    }
    active = index;
    audio.src = new URL(tracks[index].src, document.baseURI).href;
    audio.load();
    status.textContent = "";
    setMediaSession();
    render();
    if (autoplay) void start();
  };

  const stop = () => {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    active = -1;
    status.textContent = "";
    render();
  };

  play.addEventListener("click", () => (audio.paused ? void start() : audio.pause()));
  previous.addEventListener("click", () => load(tracks[active - 1].id, { autoplay: true }));
  next.addEventListener("click", () => load(tracks[active + 1].id, { autoplay: true }));
  mute.addEventListener("click", () => { audio.muted = !audio.muted; render(); });
  volume.querySelector("input").addEventListener("input", event => { audio.volume = Number(event.target.value); audio.muted = audio.volume === 0; render(); });
  seek.addEventListener("input", () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value) * audio.duration / 1000;
  });
  audio.addEventListener("ended", () => {
    if (active < tracks.length - 1) load(tracks[active + 1].id, { autoplay: true });
    else render();
  });
  audio.addEventListener("error", () => {
    if (audio.getAttribute("src")) status.textContent = "Esta pista todavía no está disponible en esta versión.";
    render();
  });
  for (const event of ["play", "pause", "timeupdate", "durationchange", "loadedmetadata", "emptied"]) audio.addEventListener(event, render);
  document.addEventListener("elegirnos:external-audio", event => { if (event.detail !== audio && !audio.paused) audio.pause(); });
  addEventListener("pagehide", () => audio.pause());
  if ("mediaSession" in navigator) {
    navigator.mediaSession.setActionHandler("play", () => void start());
    navigator.mediaSession.setActionHandler("pause", () => audio.pause());
    navigator.mediaSession.setActionHandler("previoustrack", () => { if (active > 0) load(tracks[active - 1].id, { autoplay: true }); });
    navigator.mediaSession.setActionHandler("nexttrack", () => { if (active < tracks.length - 1) load(tracks[active + 1].id, { autoplay: true }); });
  }

  render();
  return {
    // Cambia de pista; solo suena si el usuario lo pidió con un gesto.
    select: (id, options) => load(id, options),
    toggle: id => {
      if (track()?.id === id) { audio.paused ? void start() : audio.pause(); }
      else load(id, { autoplay: true });
    },
    stop
  };
};
