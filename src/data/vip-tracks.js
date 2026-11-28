// Catálogo público del Disco 02 — Backstage VIP.
// Solo contiene datos que pueden vivir en un repositorio público: lados, pistas y canciones.
// Nada de nombres de invitados, dedicatorias, funciones, horarios ni códigos: eso llegará del servidor
// (ver src/vip-access.js) y, mientras no exista, cada ficha muestra «Por confirmar».
// El Disco 02 usa únicamente audios ya incorporados a la invitación.
// La carpeta vip-audio nunca se publicó y dejaba todos los controles en 0:00.
const audio = file => `./experience/${file}`;

export const vipSides = [
  {
    id: "w", label: "Opening Track", title: "Bienvenidos al backstage", category: "Canción de bienvenida",
    intro: [
      "No todas las personas que asisten a un concierto forman parte de la banda. Algunas tienen un lugar especial detrás del escenario.",
      "Si estás aquí, es porque queremos que seas parte de algo mucho más grande que una celebración: nuestra historia."
    ],
    tracks: [
      { id: "w0", code: "00", role: "Bienvenida al backstage", song: "Chapinero nos encontró", artist: "Jeisson & Ornella", src: audio("chapinero-nos-encontro.m4a"), duration: 196 }
    ]
  },
  {
    id: "a", label: "Lado A", title: "La última gira de solteros", category: "Las despedidas",
    concept: "Una última gira con nuestras amistades antes de comenzar una nueva etapa.",
    tracks: [
      { id: "a1", code: "A1", role: "Despedida de Ornella", song: "Bailarás con alegría", artist: "Los Chichos", src: audio("bailaras-con-alegria.m4a"), duration: 205 },
      { id: "a2", code: "A2", role: "Despedida de Jeisson", song: "Que reviente el amplificador", artist: "Jeisson & Ornella", src: audio("que-reviente-el-amplificador.m4a"), duration: 302 }
    ]
  },
  {
    id: "b", label: "Lado B", title: "La banda que nos acompaña", category: "El cortejo",
    concept: "Las personas que han formado parte de nuestra historia y que queremos tener a nuestro lado durante este momento.",
    tracks: [
      { id: "b1", code: "B1", role: "Damas de honor", song: "Creo en ti", artist: "Reik", src: audio("creo-en-ti.m4a"), duration: 217 },
      { id: "b2", code: "B2", role: "Caballeros de honor", song: "Antes de ti", artist: "Diamante Eléctrico", src: audio("antes-de-ti.m4a"), duration: 211 }
    ]
  },
  {
    id: "c", label: "Lado C", title: "Los guardianes de nuestra historia", category: "Padrinos y madrinas",
    concept: "La confianza, la amistad, el acompañamiento y el compromiso con nuestra nueva etapa como pareja.",
    tracks: [
      { id: "c1", code: "C1", role: "Madrinas", song: "Miel", artist: "Lauri García", src: audio("miel.m4a"), duration: 204 },
      { id: "c2", code: "C2", role: "Padrinos", song: "Cuando quieras llegar", artist: "Diamante Eléctrico", src: audio("cuando-quieras-llegar.m4a"), duration: 300 }
    ]
  },
  {
    id: "d", label: "Lado D", title: "La entrada al escenario", category: "Acompañantes al altar",
    concept: "Un homenaje a nuestras familias y a quienes nos acompañarán hasta el altar.",
    note: "Las canciones corresponden a la experiencia digital. Su utilización durante la ceremonia está pendiente de confirmación.",
    tracks: [
      { id: "d1", code: "D1", role: "Entrada de Jeisson", companion: "Acompañante: su mamá", song: "Que nos alcance la vida", artist: "Jeisson & Ornella", src: audio("que-nos-alcance-la-vida.m4a"), duration: 332 },
      { id: "d2", code: "D2", role: "Entrada de Ornella", companion: "Acompañante: su papá o, en caso de que no pueda, su mamá", song: "Ahí estabas tú", artist: "Carín León", src: audio("ahi-estabas-tu.m4a"), duration: 210 }
    ]
  },
  {
    id: "e", label: "Lado E", title: "Que reviente el amplificador", category: "La celebración",
    note: "Los Tour Managers sustituyen la denominación tradicional de capitanes y capitanas de mesa.",
    subtitle: "La celebración está en sus manos.",
    motto: "Una mesa. Una banda. Una noche inolvidable.",
    intro: [
      "Toda gran banda necesita personas capaces de mantener viva la energía del público.",
      "Su misión no es cuidar una mesa. Es convertirla en la más divertida de toda la celebración.",
      "¡Prohibido quedarse sentado!"
    ],
    dutiesTitle: "Funciones preliminares",
    duties: [
      "Integrar a las personas de su mesa.",
      "Animar la celebración.",
      "Liderar los brindis y las dinámicas asignadas.",
      "Motivar la participación en las actividades.",
      "Facilitar la comunicación con la organización.",
      "Mantener viva la energía de la fiesta."
    ],
    dutiesNote: "Estas funciones son preliminares y podrán actualizarse.",
    tracks: [
      { id: "e1", code: "E1", role: "Tour Managers", song: "Once cuadras más allá", artist: "Jeisson & Ornella", src: audio("once-cuadras-mas-alla.m4a"), duration: 207 }
    ]
  }
];

export const vipBonus = {
  id: "bonus", code: "★", role: "Hasta el próximo concierto", song: "Suéltame, Bogotá", artist: "Diamante Eléctrico",
  src: audio("bogota.m4a"), duration: 219,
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
