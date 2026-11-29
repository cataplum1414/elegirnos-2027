import { resolveAccess } from "./vip-access.js?v=20261129-d02-8";
import { renderLibreto } from "./vip-libreto.js?v=20261129-d02-8";
import { mountVipPlayer } from "./vip-player.js?v=20261129-d02-8";
import { allVipTracks } from "./data/vip-tracks.js?v=20261129-d02-8";

const gate = document.getElementById("vip-gate");
const booklet = document.getElementById("vip-booklet");
const form = document.getElementById("vip-page-form");
const input = document.getElementById("vip-page-code");
const status = document.getElementById("vip-page-status");
const exit = document.getElementById("vip-exit");
const guide = document.getElementById("vip-guide");
const indexToggle = document.getElementById("lb-index-toggle");
const indexPanel = document.getElementById("lb-index");
const prevButton = document.getElementById("lb-prev");
const nextButton = document.getElementById("lb-next");
const count = document.getElementById("lb-count");
let libreto = null;
let swipe = null;
const closeIndex = () => { indexPanel.hidden = true; indexToggle.setAttribute("aria-expanded", "false"); };
const onNavigate = ({ position, total, first, last, index }) => {
  prevButton.disabled = first;
  nextButton.disabled = last;
  const shown = position.length === 2 ? `Páginas ${position[0]}–${position[1]}` : position[0] === 0 ? "Portada" : last ? "Contraportada" : `Página ${position[0]}`;
  count.textContent = position.length === 1 && (first || last) ? shown : `${shown} de ${total - 2}`;
  indexPanel.querySelectorAll("button").forEach(button => {
    const entry = index[Number(button.dataset.entry)];
    const next = index[Number(button.dataset.entry) + 1];
    const here = position.some(p => p >= entry.at && (!next || p < next.at));
    button.toggleAttribute("aria-current", here);
  });
  const pageTrack = document.querySelector(".lb-page:not([hidden]) [data-track]");
  if (pageTrack) player.select(pageTrack.dataset.track, { autoplay: true });
};
const playerRoot = document.getElementById("vip-player");

const player = mountVipPlayer({
  root: playerRoot,
  tracks: allVipTracks,
  onChange: ({ id, playing }) => {
    for (const card of document.querySelectorAll("[data-track]")) {
      const current = card.dataset.track === id;
      card.closest(".vip-track, .vip-bonus, .lb-track")?.toggleAttribute("data-current", current);
      card.toggleAttribute("data-playing", current && playing);
      card.setAttribute("aria-pressed", String(current && playing));
    }
  }
});

document.addEventListener("click", event => {
  const button = event.target.closest(".vip-track__play");
  if (button) player.toggle(button.dataset.track);
});

const open = access => {
  libreto = renderLibreto({ access, onNavigate });
  indexPanel.replaceChildren();
  libreto.index.forEach((entry, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.entry = String(i);
    button.textContent = entry.title;
    indexPanel.append(button);
  });
  onNavigate({ position: libreto.visible(), total: libreto.count, first: true, last: false, index: libreto.index });
  const shown = libreto.count;
  guide.textContent = access.scope === "master"
    ? "Edición completa · acceso maestro (prueba)"
    : access.scope === "ornella"
      ? "Edición privada · equipo Ornella"
      : access.scope === "jeisson"
        ? "Edición privada · equipo Jeisson"
        : "Tu edición del libreto";
  gate.hidden = true;
  booklet.hidden = false;
  playerRoot.hidden = false;
  booklet.focus({ preventScroll: true });
  closeIndex();
  scrollTo(0, 0);
  // Bienvenida musical común: arranca sola al abrir el libreto (el código enviado cuenta como gesto del usuario).
  try { Promise.resolve(player.toggle("w0")).catch(() => {}); } catch { /* el navegador puede exigir un toque */ }
  return shown;
};

const close = () => {
  sessionStorage.removeItem(demoKey);
  player.stop();
  playerRoot.hidden = true;
  booklet.hidden = true;
  gate.hidden = false;
  input.value = "";
  input.focus();
};

// Solo el acceso maestro de pruebas deja una señal de sesión (como antes) para venir desde la contraportada.
// No es seguridad: con validación en servidor cada código se resuelve en cada visita.
const demoKey = "elegirnos-vip-demo";
const masterAccess = { ok: true, scope: "master", tracks: "all", profiles: {} };
if (sessionStorage.getItem(demoKey) === "unlocked") open(masterAccess);

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!input.value.trim()) {
    status.textContent = "Escribe el código incluido en tu invitación VIP.";
    input.focus();
    return;
  }
  status.textContent = "Comprobando…";
  let access;
  try {
    access = await resolveAccess(input.value);
  } catch {
    status.textContent = "No pudimos comprobar el código ahora. Inténtalo de nuevo en un momento.";
    return;
  }
  if (!access.ok) {
    status.textContent = "Ese código no pertenece a la lista de la banda.";
    input.select();
    return;
  }
  status.textContent = "";
  input.value = "";
  if (access.scope === "master") sessionStorage.setItem(demoKey, "unlocked");
  open(access);
});

exit.addEventListener("click", close);

prevButton.addEventListener("click", () => libreto?.previous());
nextButton.addEventListener("click", () => libreto?.next());
indexToggle.addEventListener("click", () => {
  const open = indexPanel.hidden;
  indexPanel.hidden = !open;
  indexToggle.setAttribute("aria-expanded", String(open));
  if (open) indexPanel.querySelector("button")?.focus();
});
indexPanel.addEventListener("click", event => {
  const button = event.target.closest("button[data-entry]");
  if (!button || !libreto) return;
  libreto.go(libreto.index[Number(button.dataset.entry)].at);
  closeIndex();
  indexToggle.focus();
});
document.addEventListener("keydown", event => {
  if (booklet.hidden || !libreto) return;
  if (event.key === "Escape" && !indexPanel.hidden) { closeIndex(); indexToggle.focus(); return; }
  if (event.target.closest("input, textarea, select")) return;
  if (event.key === "ArrowRight") libreto.next();
  if (event.key === "ArrowLeft") libreto.previous();
});
booklet.addEventListener("pointerdown", event => { if (event.pointerType === "touch" && event.target.closest(".lb-stage")) swipe = { x: event.clientX, y: event.clientY }; });
booklet.addEventListener("pointerup", event => {
  if (!swipe || !libreto) return;
  const dx = event.clientX - swipe.x, dy = event.clientY - swipe.y;
  swipe = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) dx < 0 ? libreto.next() : libreto.previous();
});
