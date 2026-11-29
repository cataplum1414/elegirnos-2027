import { chapters } from "./data/chapters.js";

const createElement = (tagName, className, text) => {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
};

const createSpotifyLink = ({ title, artist }) => {
  const query = encodeURIComponent(`${title} ${artist}`);
  const link = createElement("a", "spotify-link");
  link.href = `https://open.spotify.com/search/${query}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", `Buscar “${title}” de ${artist} en Spotify; se abre en otra pestaña`);
  link.append("Buscar en Spotify ");

  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 16 16");
  icon.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M3 13 13 3M5 3h8v8");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.3");
  icon.append(path);
  link.append(icon);
  return link;
};

const createChapter = (chapter, index) => {
  const number = index + 1;
  const article = createElement("article", "chapter-card");
  article.id = `capitulo-${number}`;
  article.dataset.chapter = String(number);
  article.setAttribute("aria-labelledby", `chapter-title-${number}`);
  article.hidden = number !== 1;

  const art = createElement("figure", "chapter-art");
  art.dataset.side = chapter.side.slice(-1);
  if (number === 8) {
    const image = document.createElement("img");
    image.src = "./assets/bogota.jpg";
    image.alt = "El centro de Bogotá de noche, bajo la lluvia";
    image.loading = "lazy";
    art.append(image);
  }
  const cut = createElement("figcaption", "chapter-art__caption", `${art.dataset.side}${(index % 4) + 1}`);
  cut.setAttribute("aria-hidden", "true");
  art.append(cut);

  const story = createElement("div", "chapter-story");
  story.append(createElement("p", "chapter-label", chapter.chapter));

  const title = createElement("h3", "chapter-title", chapter.title);
  title.id = `chapter-title-${number}`;
  title.tabIndex = -1;
  story.append(title);
  story.append(createElement("p", "chapter-artist", chapter.artist));
  story.append(createElement("p", "chapter-copy", chapter.story));
  story.append(createSpotifyLink(chapter));
  story.append(createElement("p", "chapter-folio", `${chapter.side} · ${String(number).padStart(2, "0")} / ${String(chapters.length).padStart(2, "0")}`));

  article.append(art, story);
  return article;
};

const createIndexLink = (chapter, index) => {
  const number = index + 1;
  const link = createElement("a", "chapter-index__link");
  link.href = `#capitulo-${number}`;
  link.setAttribute("aria-label", `Capítulo ${number}: ${chapter.title}, ${chapter.chapter}`);
  if (index === 0) link.setAttribute("aria-current", "step");

  const cut = `${chapter.side.slice(-1)}${(index % 4) + 1}`;
  link.append(createElement("span", "chapter-index__number", cut));
  link.append(createElement("span", "chapter-index__title", chapter.title));
  return link;
};

export const mountAlbum = ({ onChapter, onOpen }) => {
  const cover = document.getElementById("portada");
  const album = document.getElementById("historia");
  const back = document.getElementById("celebracion");
  const coverLink = cover?.querySelector(".cover__entry");
  const stage = cover?.closest(".record-edition");
  const albumTitle = document.getElementById("album-title");
  const backTitle = document.getElementById("celebration-title");
  const index = document.getElementById("chapter-index");
  const container = document.getElementById("chapters");
  const status = document.getElementById("chapter-status");
  const previous = document.getElementById("chapter-previous");
  const next = document.getElementById("chapter-next");
  const turn = document.getElementById("chapter-back-cover");
  const deckPrevious = document.getElementById("deck-previous");
  const deckNext = document.getElementById("deck-next");

  if (!coverLink || !stage || !album || !albumTitle || !back || !backTitle ||
      !index || !container || !status || !previous || !next || !turn) return;

  const links = chapters.map(createIndexLink);
  const cards = chapters.map(createChapter);
  index.append(...links);
  container.append(...cards);

  let activeIndex = -1;
  let furthestIndex = -1;
  let view = null;
  const panels = { cover, album, back };
  const entryPoints = { cover: coverLink, album: albumTitle, back: backTitle };

  const show = (nextView, { focus = false, byGesture = false } = {}) => {
    if (nextView !== view) {
      view = nextView;
      for (const [name, panel] of Object.entries(panels)) panel.hidden = name !== view;
      coverLink.setAttribute("aria-expanded", String(view === "album"));
      album.classList.toggle("is-unfolding", view === "album" && focus);
      back.classList.toggle("is-turning", view === "back" && focus);
      onOpen(view === "album", { byGesture });
    }
    if (focus) {
      entryPoints[view].focus({ preventScroll: true });
      stage.scrollIntoView({ block: "start", behavior: "instant" });
    }
  };

  album.querySelector(".album-flap").addEventListener("animationend", () => {
    album.classList.remove("is-unfolding");
  });

  const activate = (requestedIndex, { updateHash = false, animate = true } = {}) => {
    const nextIndex = Math.max(0, Math.min(chapters.length - 1, requestedIndex));
    if (nextIndex === activeIndex || nextIndex > furthestIndex + 1) return;
    const previousIndex = activeIndex;
    const backwards = nextIndex < activeIndex;

    if (animate && previousIndex >= 0 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      container.querySelector(".page-turn-sheet")?.remove();
      const sheet = cards[previousIndex].cloneNode(true);
      sheet.className = "chapter-card page-turn-sheet";
      sheet.hidden = false;
      sheet.setAttribute("aria-hidden", "true");
      sheet.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
      container.append(sheet);
      void sheet.offsetWidth;
      sheet.classList.add(backwards ? "is-turning-back" : "is-turning-next");
      const removeSheet = () => sheet.remove();
      sheet.addEventListener("animationend", removeSheet, { once: true });
      setTimeout(() => {
        if (!sheet.isConnected || (sheet.getAnimations()[0]?.currentTime ?? 1) !== 0) return;
        sheet.style.animation = "none";
        const direction = backwards ? 1 : -1;
        const started = performance.now();
        const timer = setInterval(() => {
          const progress = Math.min(1, (performance.now() - started) / 670);
          const eased = 1 - Math.pow(1 - progress, 3);
          sheet.style.transform = `perspective(2200px) rotateY(${direction * 112 * eased}deg)`;
          sheet.style.filter = `brightness(${1 - eased * 0.62})`;
          sheet.style.opacity = String(1 - Math.max(0, progress - 0.72) / 0.28);
          if (progress === 1) { clearInterval(timer); removeSheet(); }
        }, 16);
      }, 80);
    }

    activeIndex = nextIndex;
    furthestIndex = Math.max(furthestIndex, activeIndex);

    cards.forEach((card, cardIndex) => {
      card.hidden = cardIndex !== activeIndex;
      card.classList.remove("is-entering", "is-entering-back");
    });

    const activeCard = cards[activeIndex];
    if (animate && previousIndex < 0) {
      activeCard.classList.add("is-entering");
      activeCard.classList.toggle("is-entering-back", backwards);
    }

    links.forEach((link, linkIndex) => {
      link.setAttribute("aria-disabled", String(linkIndex > furthestIndex + 1));
      if (linkIndex === activeIndex) {
        link.setAttribute("aria-current", "step");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    const chapter = chapters[activeIndex];
    const label = String(activeIndex + 1).padStart(2, "0");
    status.textContent = `${chapter.side} · página ${label} de ${String(chapters.length).padStart(2, "0")}`;

    previous.href = `#capitulo-${Math.max(1, activeIndex)}`;
    previous.hidden = activeIndex === 0;
    next.href = `#capitulo-${Math.min(chapters.length, activeIndex + 2)}`;
    next.hidden = activeIndex === chapters.length - 1;
    turn.hidden = !next.hidden;
    deckPrevious?.setAttribute("aria-disabled", String(previous.hidden));
    deckNext?.setAttribute("aria-disabled", String(next.hidden));

    if (updateHash) history.pushState(null, "", `#capitulo-${activeIndex + 1}`);
    onChapter(chapter, activeIndex + 1);
  };

  const navigateFromLink = (event) => {
    const link = event.target.closest('a[href^="#capitulo-"]');
    if (!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

    const requestedIndex = Number(link.getAttribute("href").slice("#capitulo-".length)) - 1;
    if (!Number.isInteger(requestedIndex) || requestedIndex < 0 || requestedIndex >= chapters.length) return;
    event.preventDefault();
    if (requestedIndex > furthestIndex + 1) return;
    activate(requestedIndex, { updateHash: true });
    cards[activeIndex].querySelector("h3").focus({ preventScroll: true });
    status.scrollIntoView({ block: "nearest" });
  };

  index.addEventListener("click", navigateFromLink);
  previous.addEventListener("click", navigateFromLink);
  next.addEventListener("click", navigateFromLink);
  const reveal = () => {
    const book = album.querySelector(".booklet");
    const rect = book?.getBoundingClientRect();
    if (!rect || (rect.top >= 0 && rect.bottom <= innerHeight)) return;
    book.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  deckPrevious?.addEventListener("click", () => { activate(activeIndex - 1, { updateHash: true }); reveal(); });
  deckNext?.addEventListener("click", () => { activate(activeIndex + 1, { updateHash: true }); reveal(); });

  index.addEventListener("keydown", (event) => {
    const current = links.indexOf(document.activeElement);
    if (current < 0) return;

    const lastAvailable = Math.min(links.length - 1, furthestIndex + 1);
    let destination = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") destination = Math.min(lastAvailable, current + 1);
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") destination = Math.max(0, current - 1);
    if (event.key === "Home") destination = 0;
    if (event.key === "End") destination = lastAvailable;
    if (destination === null) return;

    event.preventDefault();
    activate(destination, { updateHash: true });
    links[destination].focus();
  });

  const openHash = () => {
    const hash = location.hash;
    const match = hash.match(/^#capitulo-(\d+)$/);
    const requestedIndex = Number(match?.[1]) - 1;
    if (Number.isInteger(requestedIndex) && requestedIndex >= 0 && requestedIndex < chapters.length) {
      const target = Math.min(requestedIndex, furthestIndex);
      if (target !== requestedIndex) history.replaceState(null, "", `#capitulo-${target + 1}`);
      activate(target, { animate: false });
      show("album");
    } else if (hash === "#historia") {
      const savedPage = history.state?.albumPage;
      activate(Number.isInteger(savedPage) ? Math.min(savedPage, furthestIndex) : 0, { animate: false });
      show("album", { byGesture: view === null && navigator.userActivation?.hasBeenActive });
    } else if (["#celebracion", "#fecha-y-lugar", "#asistencia", "#solo-adultos", "#regalos", "#club-de-fans"].includes(hash)) {
      if (furthestIndex === chapters.length - 1) show("back");
      else {
        history.replaceState(null, "", `#capitulo-${furthestIndex + 1}`);
        activate(furthestIndex, { animate: false });
        show("album");
      }
    } else if (!hash || hash === "#portada" || view === null) {
      show("cover");
    }
  };

  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href="#historia"], a[href="#portada"], a[href="#celebracion"]');
    if (!link) return;
    event.preventDefault();
    if (link === turn && activeIndex !== chapters.length - 1) return;
    if (location.hash !== link.hash) history.pushState({ albumPage: activeIndex }, "", link.hash);
    const destination = { "#historia": "album", "#portada": "cover", "#celebracion": "back" }[link.hash];
    show(destination, { focus: true, byGesture: true });
  });

  activate(0, { animate: false });
  openHash();
  if (view !== "cover") requestAnimationFrame(() => {
    const target = back.querySelector(location.hash === "#regalos" ? "#regalos" : "#asistencia");
    const scrollTarget = ["#regalos", "#asistencia"].includes(location.hash) ? target : stage;
    scrollTarget.scrollIntoView({ block: "start", behavior: "instant" });
  });
  window.addEventListener("hashchange", openHash);
  return {
    advanceAfter(number) {
      if (view !== "album" || number !== activeIndex + 1 || number >= chapters.length) return false;
      const focused = document.activeElement;
      const focusInsidePage = cards[activeIndex].contains(focused);
      activate(activeIndex + 1, { updateHash: true });
      reveal();
      if (focusInsidePage || (focused === next && next.hidden)) {
        cards[activeIndex].querySelector("h3").focus({ preventScroll: true });
      }
      return true;
    },
    updateTrackLinks(tracks) {
      cards.forEach((card, index) => {
        card.querySelector(".spotify-link").hidden = Boolean(tracks[index + 1]);
      });
    }
  };
};
