const clock = seconds => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
};

// Reproductores sueltos (portada y contraportada). Cada uno suena solo cuando
// la persona pulsa Reproducir, comparte un único elemento de audio y cede el
// turno a la música del cancionero y a las demás pistas.
export const mountSingles = ({ audio: albumAudio } = {}) => {
  const singles = [...document.querySelectorAll("[data-single]")];
  if (!singles.length) return;

  const player = new Audio();
  player.preload = "none";
  let active = null;

  const parts = new Map(singles.map(single => [single, {
    play: single.querySelector("[data-single-play]"),
    seek: single.querySelector("[data-single-seek]"),
    time: single.querySelector("[data-single-time]"),
    status: single.querySelector("[data-single-status]"),
    title: single.querySelector(".single__title").textContent.trim(),
    duration: Number(single.dataset.duration) || 0,
    startAt: Number(single.dataset.startAt) || 0
  }]));

  const render = () => {
    for (const [single, ui] of parts) {
      const current = single === active;
      const playing = current && !player.paused && !player.ended;
      const duration = current && Number.isFinite(player.duration) && player.duration > 0 ? player.duration : ui.duration;
      const position = current ? player.currentTime : 0;

      single.toggleAttribute("data-playing", playing);
      ui.play.setAttribute("aria-pressed", String(playing));
      ui.play.setAttribute("aria-label", `${playing ? "Pausar" : "Reproducir"} ${ui.title}`);
      ui.time.textContent = `${clock(position)} / ${clock(duration)}`;

      const seekable = current && player.seekable.length > 0 && Number.isFinite(player.duration) && player.duration > 0;
      ui.seek.disabled = !seekable;
      ui.seek.value = String(seekable ? Math.round(Math.min(1, position / player.duration) * 1000) : 0);
      ui.seek.setAttribute("aria-valuetext", `${clock(position)} de ${clock(duration)}`);
    }
  };

  const toggle = async (single, { auto = false } = {}) => {
    const ui = parts.get(single);
    let seekToStart = false;
    if (active === single && !player.paused) {
      if (!auto) player.pause();
      return;
    }
    if (active !== single) {
      if (active) parts.get(active).status.textContent = "";
      active = single;
      player.src = new URL(single.dataset.src, document.baseURI).href;
      seekToStart = ui.startAt > 0;
    } else if (player.ended || auto) {
      // Arranque automático o repetición: siempre desde el principio (o desde su punto de inicio).
      if (ui.startAt > 0) seekToStart = true;
      else player.currentTime = 0;
    }
    // Un solo sonido a la vez: el cancionero y la escena de apertura se silencian.
    albumAudio?.pause();
    document.dispatchEvent(new CustomEvent("elegirnos:external-audio", { detail: player }));
    ui.status.textContent = "";
    try {
      if (seekToStart) {
        if (player.readyState < HTMLMediaElement.HAVE_METADATA) {
          player.load();
          await new Promise((resolve, reject) => {
            player.addEventListener("loadedmetadata", resolve, { once: true });
            player.addEventListener("error", reject, { once: true });
          });
        }
        player.currentTime = Math.min(ui.startAt, Math.max(0, player.duration - 0.1));
      }
      await player.play();
    } catch {
      // Si el navegador bloquea el arranque automático, queda el botón Reproducir.
      if (active === single && !auto) ui.status.textContent = "No pudimos reproducir la canción. Inténtalo de nuevo.";
    }
    render();
  };

  for (const [single, ui] of parts) {
    single.hidden = false;
    ui.play.addEventListener("click", () => void toggle(single));
    ui.seek.addEventListener("input", () => {
      if (active !== single || !Number.isFinite(player.duration)) return;
      player.currentTime = Number(ui.seek.value) * player.duration / 1000;
      render();
    });

    // Al salir de la portada o de la contraportada la canción se detiene.
    const scope = single.closest("section");
    if (scope) {
      new MutationObserver(() => {
        if (scope.hidden) {
          if (active === single) {
            player.pause();
            try { player.currentTime = 0; } catch { /* aún sin metadatos */ }
          }
        // Al abrir la sección con un clic (volver a la portada, dar vuelta al disco) suena sola.
        } else if (navigator.userActivation?.isActive && !albumAudio?.muted && scope.querySelector("[data-single]") === single) {
          void toggle(single, { auto: true });
        }
      }).observe(scope, { attributes: true, attributeFilter: ["hidden"] });
    }
  }

  for (const event of ["play", "pause", "ended", "timeupdate", "durationchange", "loadedmetadata", "progress", "emptied"]) {
    player.addEventListener(event, render);
  }
  // Al terminar un sencillo empieza solo el siguiente de la misma sección.
  player.addEventListener("ended", () => {
    const following = active?.nextElementSibling;
    if (following?.matches("[data-single]")) void toggle(following, { auto: true });
  });
  player.addEventListener("error", () => {
    if (!active) return;
    parts.get(active).status.textContent = "El navegador no pudo leer esta canción.";
    render();
  });
  albumAudio?.addEventListener("playing", () => {
    if (!player.paused) player.pause();
  });
  document.addEventListener("elegirnos:external-audio", event => {
    if (event.detail !== player && !player.paused) player.pause();
  });

  // Al romper el sello del sobre se revela la portada y empieza «Chapinero nos encontró».
  const cover = singles.find(single => single.classList.contains("single--cover"));
  if (cover) {
    document.addEventListener("click", event => {
      if (event.target.closest(".invitation-envelope__open") && !albumAudio?.muted) void toggle(cover, { auto: true });
    });
  }

  render();
};
