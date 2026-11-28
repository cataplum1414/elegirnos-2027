import { profileFields, vipBonus, vipSides } from "./data/vip-tracks.js?v=20261128-d02-5";

const pending = "Por confirmar";
const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const playButton = track => {
  const button = el("button", "vip-track__play");
  button.type = "button";
  button.dataset.track = track.id;
  button.setAttribute("aria-label", `Reproducir ${track.song}, ${track.artist}`);
  button.innerHTML = '<svg class="vip-icon vip-icon--play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5 20 12 8 19.5z"/></svg><svg class="vip-icon vip-icon--pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="3.5" height="14" rx="1.2"/><rect x="14" y="5" width="3.5" height="14" rx="1.2"/></svg>';
  return button;
};

const songRow = track => {
  const row = el("div", "vip-track__song");
  row.append(playButton(track));
  const names = el("p");
  names.append(el("strong", "", track.song), el("small", "", track.artist));
  row.append(names, el("time", "", clock(track.duration)));
  return row;
};

// Los datos personales llegan solo del servidor (profile) y se insertan siempre como texto.
const trackCard = (track, profile = {}) => {
  const card = el("article", "vip-track");
  card.id = `pista-${track.id}`;
  card.dataset.trackCard = track.id;
  const head = el("header", "vip-track__head");
  head.append(el("span", "vip-track__code", track.code), el("h3", "", track.role), ...(track.companion ? [el("small", "vip-track__companion", track.companion)] : []), el("strong", "vip-track__state", profile.status || pending));
  const details = el("details", "vip-track__sheet");
  details.append(el("summary", "", "Ficha de la pista"));
  const list = el("dl");
  for (const field of profileFields) {
    const wrap = el("div");
    const value = profile[field.key];
    wrap.append(el("dt", "", field.label), el("dd", value ? "" : "is-pending", value || pending));
    list.append(wrap);
  }
  details.append(list);
  card.append(head, songRow(track), details);
  return card;
};

export const renderBooklet = ({ sides = document.getElementById("vip-sides"), bonus = document.getElementById("vip-bonus"), access }) => {
  const allowed = access.tracks === "all" ? null : new Set(access.tracks);
  const visible = track => !allowed || allowed.has(track.id);
  sides.replaceChildren();
  let shown = 0;
  for (const side of vipSides) {
    const tracks = side.tracks.filter(visible);
    if (!tracks.length) continue;
    const section = el("section", "vip-side");
    section.setAttribute("aria-labelledby", `vip-side-${side.id}`);
    const head = el("header");
    const title = el("h2", "", side.title);
    title.id = `vip-side-${side.id}`;
    head.append(el("span", "", side.label), title);
    if (side.category) head.append(el("em", "", side.category));
    section.append(head);
    if (side.concept) section.append(el("p", "vip-side__concept", side.concept));
    if (side.note) section.append(el("p", "vip-side__note", side.note));
    if (side.intro) {
      const extra = el("div", "vip-side__extra");
      if (side.subtitle) extra.append(el("p", "vip-side__subtitle", side.subtitle), el("p", "vip-side__motto", side.motto));
      side.intro.forEach(line => extra.append(el("p", "", line)));
      if (side.duties) {
        const duties = el("div", "vip-side__duties");
        duties.append(el("h3", "", side.dutiesTitle));
        const list = el("ul");
        side.duties.forEach(item => list.append(el("li", "", item)));
        duties.append(list, el("small", "", side.dutiesNote));
        extra.append(duties);
      }
      section.append(extra);
    }
    const grid = el("div", "vip-side__tracks");
    for (const track of tracks) { grid.append(trackCard(track, access.profiles?.[track.id])); shown++; }
    section.append(grid);
    sides.append(section);
  }
  bonus.hidden = Boolean(allowed) && !allowed.has(vipBonus.id);
  if (!bonus.hidden) {
    bonus.replaceChildren();
    const lcd = el("p", "vip-bonus__lcd");
    lcd.append(el("span", "", "PISTA 99"), el("span", "", "BONUS TRACK"));
    const title = el("h2", "", "Hasta el próximo concierto");
    title.id = "vip-bonus-title";
    const message = el("div", "vip-bonus__message");
    vipBonus.message.forEach(line => message.append(el("p", "", line)));
    message.append(el("p", "vip-bonus__signature", vipBonus.signature));
    bonus.append(lcd, title, songRow(vipBonus), message);
  }
  return shown;
};
