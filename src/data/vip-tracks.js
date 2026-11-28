// Catálogo público del Disco 02 — Backstage VIP.
// Solo contiene datos que pueden vivir en un repositorio público: lados, pistas y canciones.
// Nada de nombres de invitados, dedicatorias, funciones, horarios ni códigos: eso llegará del servidor
// (ver src/vip-access.js) y, mientras no exista, cada ficha muestra «Por confirmar».
const audio = file => `./vip-audio/${file}`;

export const vipSides = [
  {
    id: "w", label: "Bienvenida", title: "La canción de bienvenida",
    tracks: [
      { id: "w0", code: "00", role: "Bienvenida al backstage", song: "You're My Best Friend", artist: "Queen", src: audio("w0-youre-my-best-friend.m4a"), duration: 172 }
    ]
  },
  {
    id: "a", label: "Lado A", title: "Las despedidas",
    tracks: [
      { id: "a1", code: "A1", role: "Despedida de Ornella", song: "Girls Just Want to Have Fun", artist: "Cyndi Lauper", src: audio("a1-girls-just-want-to-have-fun.m4a"), duration: 235 },
      { id: "a2", code: "A2", role: "Despedida de Jeisson", song: "The Boys Are Back in Town", artist: "Thin Lizzy", src: audio("a2-the-boys-are-back-in-town.m4a"), duration: 267 }
    ]
  },
  {
    id: "b", label: "Lado B", title: "El cortejo",
    tracks: [
      { id: "b1", code: "B1", role: "Damas de honor", song: "I'll Be There for You", artist: "The Rembrandts", src: audio("b1-ill-be-there-for-you.m4a"), duration: 187 },
      { id: "b2", code: "B2", role: "Caballeros de honor", song: "With a Little Help from My Friends", artist: "Joe Cocker", src: audio("b2-with-a-little-help-from-my-friends.m4a"), duration: 312 }
    ]
  },
  {
    id: "c", label: "Lado C", title: "Los padrinos",
    tracks: [
      { id: "c1", code: "C1", role: "Madrinas", song: "You've Got a Friend", artist: "Carole King", src: audio("c1-youve-got-a-friend.m4a"), duration: 311 },
      { id: "c2", code: "C2", role: "Padrinos", song: "Stand by Me", artist: "Ben E. King", src: audio("c2-stand-by-me.m4a"), duration: 178 }
    ]
  },
  {
    id: "d", label: "Lado D", title: "La entrada al escenario",
    tracks: [
      { id: "d1", code: "D1", role: "Entrada de Jeisson", song: "Mama, I'm Coming Home", artist: "Ozzy Osbourne", src: audio("d1-mama-im-coming-home.m4a"), duration: 251 },
      { id: "d2", code: "D2", role: "Entrada de Ornella", song: "What a Wonderful World", artist: "Louis Armstrong", src: audio("d2-what-a-wonderful-world.m4a"), duration: 139 }
    ]
  },
  {
    id: "e", label: "Lado E", title: "Que reviente el amplificador",
    subtitle: "La celebración está en sus manos.",
    motto: "Una mesa. Una banda. Una noche inolvidable.",
    intro: [
      "Toda gran banda necesita personas capaces de mantener viva la energía del público. Por eso hemos elegido a personas especiales para liderar cada mesa y convertir nuestra celebración en una noche inolvidable.",
      "Su misión no es cuidar una mesa. Es convertirla en la más divertida de toda la celebración.",
      "Prohibido quedarse sentado."
    ],
    dutiesTitle: "Funciones propuestas",
    duties: [
      "Animar e integrar a las personas de su mesa.",
      "Motivar la participación en las actividades.",
      "Liderar los brindis y las dinámicas asignadas.",
      "Facilitar la comunicación con la organización de la boda.",
      "Mantener viva la energía de la celebración."
    ],
    dutiesNote: "Estas funciones son preliminares y podrán actualizarse.",
    tracks: [
      { id: "e1", code: "E1", role: "Tour Managers", song: "Walking on Sunshine", artist: "Katrina and the Waves", src: audio("e1-walking-on-sunshine.m4a"), duration: 239 }
    ]
  }
];

export const vipBonus = {
  id: "bonus", code: "★", role: "Pista oculta", song: "Good Riddance (Time of Your Life)", artist: "Green Day",
  src: audio("bonus-good-riddance.m4a"), duration: 155,
  message: [
    "Gracias por estar del otro lado del escenario.",
    "Hay personas que escuchan nuestra historia y otras que forman parte de ella.",
    "Ustedes son de las segundas.",
    "Nos vemos en el escenario."
  ],
  signature: "Jeisson & Ornella · 2027"
};

// Campos que toda pista debe poder mostrar. Mientras el servidor no los entregue, quedan por confirmar.
export const profileFields = [
  { key: "guest", label: "Invitado o invitada" },
  { key: "dedication", label: "Dedicatoria de Jeisson y Ornella" },
  { key: "duties", label: "Funciones en la celebración" },
  { key: "table", label: "Número de mesa" },
  { key: "code", label: "Código VIP individual" },
  { key: "schedule", label: "Fecha, hora y lugar" },
  { key: "instructions", label: "Instrucciones" }
];

export const allVipTracks = [...vipSides.flatMap(side => side.tracks), vipBonus];
