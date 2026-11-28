import { resolveAccess } from "./vip-access.js?v=20261128-d02-3";
import { renderBooklet } from "./vip-booklet.js?v=20261128-d02-3";
import { mountVipPlayer } from "./vip-player.js?v=20261128-d02-3";
import { allVipTracks } from "./data/vip-tracks.js?v=20261128-d02-3";

const gate = document.getElementById("vip-gate");
const booklet = document.getElementById("vip-booklet");
const form = document.getElementById("vip-page-form");
const input = document.getElementById("vip-page-code");
const status = document.getElementById("vip-page-status");
const exit = document.getElementById("vip-exit");
const guide = document.getElementById("vip-guide");
const playerRoot = document.getElementById("vip-player");

const player = mountVipPlayer({
  root: playerRoot,
  tracks: allVipTracks,
  onChange: ({ id, playing }) => {
    for (const card of document.querySelectorAll("[data-track]")) {
      const current = card.dataset.track === id;
      card.closest(".vip-track, .vip-bonus")?.toggleAttribute("data-current", current);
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
  const shown = renderBooklet({ access });
  guide.textContent = access.scope === "master"
    ? "Edición de prueba · acceso maestro. En la versión definitiva, cada código mostrará solamente la pista asignada a esa persona."
    : "Estas son las pistas de tu participación en la celebración.";
  gate.hidden = true;
  booklet.hidden = false;
  playerRoot.hidden = false;
  booklet.focus({ preventScroll: true });
  scrollTo(0, 0);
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
