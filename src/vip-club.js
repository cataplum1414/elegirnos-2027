import { validateVipCode } from "./vip-access.js?v=20261128-d02-3";

export { validateVipCode };

export const mountVipClub = () => {
  const form = document.getElementById("vip-form");
  const input = document.getElementById("vip-code");
  const status = document.getElementById("vip-status");
  const pass = document.getElementById("vip-pass");
  if (!form || !input || !status || !pass) return;

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const code = input.value.trim().toUpperCase();
    if (!code) {
      status.textContent = "Escribe el código incluido en tu invitación VIP.";
      input.focus();
      return;
    }

    const valid = await validateVipCode(code);
    if (!valid) {
      status.textContent = "Ese código no pertenece a la lista de la banda.";
      input.select();
      return;
    }

    status.textContent = "";
    sessionStorage.setItem("elegirnos-vip-demo", "unlocked");
    form.hidden = true;
    pass.hidden = false;
    pass.focus();
  });
};
