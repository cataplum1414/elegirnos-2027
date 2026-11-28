// Capa de acceso al Backstage VIP.
//
// IMPORTANTE: este módulo es un PROTOTIPO. La validación local solo existe para visualizar el libreto
// completo durante las pruebas y NO es un mecanismo de autenticación seguro: el código está en un
// repositorio público y cualquiera puede leer o saltarse este archivo.
//
// La versión definitiva debe validar el código en el servidor. Contrato previsto para `accessEndpoint`:
//   POST { code } -> 200 { scope: "master" | "guest", tracks: ["a1", ...], profiles: { a1: { guest, dedication,
//   duties, schedule, instructions, status } } }   |   401 si el código no existe.
// El servidor devuelve únicamente las pistas y fichas de esa persona.

// Aquí no hay ninguna URL: mientras esté vacío se usa solo el acceso maestro de pruebas.
export const accessEndpoint = "";

const masterTestHash = "734a0b9d15f24e7bd0517eea2d5744163e0d79829e3ad07dea1240ea832573e1";
const privateTestEditions = Object.freeze({
  "9f037f25efebac87037e48a02384ca7436cdb7a9d2344e29be91ddbfd6dd28eb": {
    scope: "jeisson", tracks: ["w0", "a2", "b2", "c2", "d1", "e1", "bonus"]
  },
  "d7efe6242fdada97138ab8b28d2dca572575da2cf49016bfa470393730c680ed": {
    scope: "ornella", tracks: ["w0", "a1", "b1", "c1", "d2", "e1", "bonus"]
  }
});

const hash = async value => {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
};

const remoteAccess = async code => {
  const response = await fetch(accessEndpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code }),
    credentials: "omit"
  });
  if (response.status === 401 || response.status === 403) return { ok: false };
  if (!response.ok) throw new Error("access-unavailable");
  const data = await response.json();
  return { ok: true, scope: data.scope ?? "guest", tracks: data.tracks ?? [], profiles: data.profiles ?? {} };
};

// Devuelve { ok, scope, tracks, profiles }. `tracks: "all"` solo lo concede el acceso maestro de pruebas.
export const resolveAccess = async value => {
  const code = value.trim().toUpperCase();
  if (!code) return { ok: false };
  if (accessEndpoint) return remoteAccess(code);
  const digest = await hash(code);
  if (digest === masterTestHash) return { ok: true, scope: "master", tracks: "all", profiles: {} };
  if (privateTestEditions[digest]) return { ok: true, ...privateTestEditions[digest], profiles: {} };
  return { ok: false };
};

export const validateVipCode = async value => (await resolveAccess(value)).ok;
