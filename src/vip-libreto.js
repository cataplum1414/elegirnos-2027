// Libreto de CD del Disco 02: páginas cuadradas, pliegue central, portada y contraportada propias.
// Móvil: una página a la vez. Escritorio: dos páginas enfrentadas. Cero scroll vertical dentro de las páginas.
import { profileFields, vipBonus, vipSides } from "./data/vip-tracks.js?v=20261128-d02-6";

const pending = "Por confirmar";
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const el = (tag, cls = "", text = "") => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
};
const add = (parent, ...children) => { parent.append(...children.filter(Boolean)); return parent; };
const stamp = (text, cls = "") => el("span", `lb-stamp ${cls}`, text);
const photo = (cls, caption, src) => {
  const figure = el("figure", `lb-photo ${cls}`);
  const frame = el("div", "lb-photo__frame");
  if (src) {
    const img = el("img");
    img.src = src; img.alt = ""; img.loading = "lazy"; img.decoding = "async";
    frame.append(img);
  } else frame.append(el("span", "lb-photo__empty", "Foto por confirmar"));
  add(figure, el("i", "lb-tape"), frame, el("figcaption", "lb-hand", caption));
  return figure;
};

const playButton = track => {
  const button = el("button", "vip-track__play lb-play");
  button.type = "button";
  button.dataset.track = track.id;
  button.setAttribute("aria-pressed", "false");
  button.setAttribute("aria-label", `Reproducir ${track.song}, ${track.artist}`);
  return button;
};

// Una pista: número, canción, intérprete, duración y acreditación manuscrita de quien la recibe.
const trackEntry = (track, profile = {}, cls = "") => {
  const entry = el("article", `lb-track ${cls}`);
  entry.dataset.trackCard = track.id;
  const song = el("div", "lb-track__song");
  const names = add(el("p"), el("strong", "", track.song), el("small", "", `${track.artist} · ${clock(track.duration)}`));
  add(song, el("span", "lb-track__no", track.code), names, playButton(track));
  const pass = el("div", "lb-pass");
  add(pass, el("p", "lb-pass__role", track.role));
  if (track.companion) pass.append(el("p", "lb-hand lb-pass__companion", track.companion));
  const missing = [];
  for (const field of profileFields) {
    const value = profile[field.key];
    if (!value) { missing.push(field.label.toLowerCase()); continue; }
    const row = el("p", "lb-pass__row");
    add(row, el("small", "", field.label), el("span", field.key === "dedication" ? "lb-hand" : "", String(value)));
    pass.append(row);
  }
  if (missing.length === profileFields.length) pass.append(el("p", "lb-hand lb-pass__empty", "Tu dedicatoria llegará con tu edición."));
  else if (missing.length) pass.append(el("p", "lb-pass__todo", `${pending}: ${missing.join(", ")}.`));
  return add(entry, song, pass);
};

const paragraphs = (lines, cls = "") => lines.map(line => el("p", cls, line));
const page = (cls, ...children) => add(el("section", `lb-page ${cls}`), ...children);

const sideCover = (side, number) => page(`lb-page--cover-${side.id} lb-side-cover`,
  el("span", "lb-side-cover__label", side.label),
  el("b", "lb-side-cover__letter", side.id.toUpperCase()),
  el("h2", "", side.title),
  el("p", "lb-side-cover__cat", side.category),
  side.concept ? el("p", "lb-side-cover__concept", side.concept) : null,
  el("span", "lb-folio", String(number).padStart(2, "0")));

const folio = (node, n) => { node.append(el("span", "lb-folio", String(n).padStart(2, "0"))); return node; };

const buildGroups = (access) => {
  const allowed = access.tracks === "all" ? null : new Set(access.tracks);
  const may = id => !allowed || allowed.has(id);
  const profile = id => access.profiles?.[id] ?? {};
  const groups = [];
  const sideById = Object.fromEntries(vipSides.map(side => [side.id, side]));
  const welcome = sideById.w;

  groups.push({ key: "creditos", title: "Edición limitada", pages: [
    page("lb-page--liner",
      el("p", "lb-liner__kicker", "Notas del libreto"),
      el("h2", "", "Esta edición nunca salió a la venta."),
      ...paragraphs([
        "Es un disco que no se vende y no se regala a cualquiera. Lo guardamos para las personas que forman parte de nuestra historia.",
        "Cada lado del libreto es una categoría; cada canción, una persona. Pasa las páginas con calma y escucha."
      ]),
      stamp("Edición limitada · Acceso exclusivo"),
      el("p", "lb-hand lb-liner__sign", "— Jeisson & Ornella")),
    page("lb-page--welcome",
      photo("lb-photo--wide", "Detrás del escenario", "./assets/libreto-turntable.webp"),
      el("span", "lb-welcome__label", welcome.label),
      el("h2", "", welcome.title),
      ...paragraphs(welcome.intro),
      trackEntry(welcome.tracks[0], profile("w0"), "lb-track--flat"))
  ] });

  for (const side of vipSides) {
    if (side.id === "w") continue;
    const tracks = side.tracks.filter(track => may(track.id));
    if (!tracks.length) continue;
    const g = { key: `lado-${side.id}`, title: `${side.label} · ${side.title}`, pages: [] };
    g.pages.push(sideCover(side, 0));
    if (side.id === "e") {
      g.pages.push(page("lb-page--e-intro",
        el("p", "lb-e__subtitle", side.subtitle),
        el("p", "lb-e__motto", side.motto),
        ...paragraphs(side.intro),
        el("p", "lb-hand lb-e__note", side.note)));
      const duties = page("lb-page--e-duties", el("h3", "", side.dutiesTitle));
      const list = el("ol");
      side.duties.forEach(item => list.append(el("li", "", item)));
      add(duties, list, el("p", "lb-hand", side.dutiesNote), stamp("Prohibido quedarse sentado", "lb-stamp--inv"));
      g.pages.push(duties);
    }
    // Una persona o equipo por página. Así la edición maestra también mantiene
    // separadas las despedidas y cada código privado puede omitir páginas completas.
    tracks.forEach((track, trackIndex) => {
      const tracksPage = page(`lb-page--tracks lb-page--tracks-${side.id}`,
        side.id !== "e" ? el("p", "lb-tracks__cat", side.category) : null,
        trackEntry(track, profile(track.id)));
      if (side.note && side.id === "d") tracksPage.append(el("p", "lb-hand lb-tracks__note", side.note));
      if (trackIndex === 0 && side.id === "a") tracksPage.append(photo("lb-photo--small", track.role, ""));
      if (trackIndex === 0 && side.id === "b") tracksPage.append(photo("lb-photo--small", track.role, ""));
      if (trackIndex === 0 && side.id === "c") tracksPage.append(photo("lb-photo--small", track.role, "./assets/libreto-bogota.webp"));
      g.pages.push(tracksPage);
    });
    groups.push(g);
  }

  if (may(vipBonus.id)) {
    const lcd = el("p", "vip-bonus__lcd lb-lcd");
    add(lcd, el("span", "", "PISTA 99"), el("span", "", "HIDDEN TRACK"));
    groups.push({ key: "pista-oculta", title: "Hidden Track · Hasta el próximo concierto", pages: [
      page("lb-page--hidden-a", lcd, el("h2", "", "Hasta el próximo concierto"), el("p", "lb-hidden__cat", "La pista oculta"), stamp("Cierre común", "lb-stamp--inv")),
      page("lb-page--hidden-b",
        el("div", "lb-hidden__msg", ""),
        trackEntry({ ...vipBonus, role: "Pista oculta" }, {}, "lb-track--flat lb-track--dark"))
    ] });
    const msg = groups.at(-1).pages[1].querySelector(".lb-hidden__msg");
    vipBonus.message.forEach(line => msg.append(el("p", "", line)));
    msg.append(el("p", "lb-hand", vipBonus.signature));
  }
  return groups;
};

const coverPage = () => page("lb-page--front",
  el("span", "lb-front__edition", "Disco 02 · Backstage VIP · 2027"),
  el("div", "lb-front__disc", ""),
  el("h1", "", "El libreto secreto de la banda"),
  el("p", "lb-front__artists", "Jeisson & Ornella"),
  el("p", "lb-front__album", "Los muchachos se nos casan"),
  stamp("Edición limitada · Fuera de venta", "lb-stamp--gold"));

const backPage = () => page("lb-page--back",
  el("h2", "", "Créditos y agradecimientos"),
  el("dl", "lb-credits"),
  el("p", "lb-hand lb-back__thanks", "Gracias por estar del otro lado del escenario."),
  el("p", "lb-back__legal", "Edición limitada para el Club de Fans. Prohibida su venta. Las canciones pertenecen a sus artistas y se incluyen únicamente en esta experiencia digital."),
  el("div", "lb-barcode", ""));

export const renderLibreto = ({ root = document.getElementById("vip-libreto"), access, onNavigate = () => {} }) => {
  const groups = buildGroups(access);
  const pages = [coverPage()];
  const index = [{ title: "Portada", at: 0 }];
  for (const group of groups) {
    index.push({ title: group.title, at: pages.length });
    pages.push(...group.pages);
  }
  const back = backPage();
  const credits = back.querySelector(".lb-credits");
  [["Concepto y dirección", "Jeisson & Ornella"], ["Edición", "Disco 02 · Backstage VIP · 2027"]].forEach(([a, b]) => add(credits, el("dt", "", a), el("dd", "", b)));
  index.push({ title: "Contraportada", at: pages.length });
  pages.push(back);
  // Folios (numeración) en páginas interiores.
  pages.forEach((node, i) => { if (i > 0 && i < pages.length - 1) { node.querySelectorAll(".lb-folio").forEach(f => f.remove()); node.append(el("span", "lb-folio", String(i).padStart(2, "0"))); } });
  pages.forEach((node, i) => { node.dataset.page = String(i); node.hidden = true; });

  root.replaceChildren();
  const book = el("div", "lb-book");
  book.setAttribute("role", "group");
  book.setAttribute("aria-roledescription", "libreto");
  book.setAttribute("aria-label", "Libreto del Disco 02");
  const left = el("div", "lb-slot lb-slot--left");
  const right = el("div", "lb-slot lb-slot--right");
  add(book, left, el("i", "lb-gutter"), right);
  root.append(book);
  pages.forEach(node => right.append(node));

  const wide = matchMedia("(min-width: 900px)");
  let current = 0;
  const visibleSet = () => {
    if (!wide.matches) return [current];
    if (current === 0) return [0];
    if (current === pages.length - 1) return [current];
    const first = current % 2 === 1 ? current : current - 1;
    return [first, first + 1];
  };
  const show = (direction = 0) => {
    const set = visibleSet();
    current = set[0];
    pages.forEach((node, i) => {
      const on = set.includes(i);
      node.hidden = !on;
      node.classList.remove("is-turn-next", "is-turn-prev");
      if (on) (set.length === 2 && i === set[0] ? left : right).append(node);
    });
    book.dataset.mode = set.length === 2 ? "spread" : set[0] === 0 ? "front" : set[0] === pages.length - 1 ? "back" : "single";
    if (direction && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const turning = direction > 0 ? pages[set.at(-1)] : pages[set[0]];
      void turning.offsetWidth;
      turning.classList.add(direction > 0 ? "is-turn-next" : "is-turn-prev");
    }
    onNavigate({ position: set, total: pages.length, last: set.at(-1) === pages.length - 1, first: set[0] === 0, index });
  };
  const step = delta => {
    const set = visibleSet();
    const target = delta > 0 ? set.at(-1) + 1 : set[0] - 1;
    if (target < 0 || target > pages.length - 1) return;
    current = delta > 0 ? target : (wide.matches && target > 0 ? (target % 2 === 1 ? target : target - 1) : target);
    show(delta);
  };
  const go = target => { current = Math.max(0, Math.min(pages.length - 1, target)); show(1); };
  wide.addEventListener("change", () => show(0));
  show(0);
  return { next: () => step(1), previous: () => step(-1), go, index, pages, count: pages.length, visible: visibleSet };
};
