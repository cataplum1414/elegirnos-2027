import { ceremony } from "./scene-story.js?v=20261128-2";

// Capa viva de la escena: pájaros, corte que recibe a los invitados, aura de Ornella,
// brillo del anillo y chispas del sobre. Todo responde al dedo o al puntero.
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const species = [
  { body: "#4c93d9", belly: "#f6d7a0", wing: "#2f6fb5", dark: "#245a96", tail: "#1f4e82", beak: "#f2a03d" },
  { body: "#d1344a", belly: "#ee6b72", wing: "#a82038", dark: "#8a1a2e", tail: "#8a1a2e", beak: "#f5a03a" },
  { body: "#ffd447", belly: "#fff0a0", wing: "#e8ae22", dark: "#c78f12", tail: "#d9a11b", beak: "#f08a2e" },
  { body: "#fff7ea", belly: "#ffffff", wing: "#ebe0cb", dark: "#cfc0a8", tail: "#d8cab4", beak: "#f0a58a" },
  { body: "#a58be0", belly: "#f1dcff", wing: "#7e63c7", dark: "#6347ad", tail: "#5b3f9f", beak: "#f2a03d" }
];

const birdSvg = c => `
  <svg viewBox="0 -8 100 72" aria-hidden="true" focusable="false">
    <g class="bird__wing bird__wing--far"><path d="M50 31C48 8 32-2 12 3c14 6 24 16 30 32Z" fill="${c.dark}"/></g>
    <path d="M24 36 3 29q-2 7 1 12-3 6 2 9l20-7Z" fill="${c.tail}"/>
    <path d="M20 38c0-14 20-18 38-12 14 4 24 9 24 14 0 9-20 15-40 13-14-1-22-6-22-15Z" fill="${c.body}"/>
    <path d="M30 46c14 10 36 6 48-4-4 8-22 16-40 12Z" fill="${c.belly}"/>
    <circle cx="72" cy="32" r="12" fill="${c.body}"/>
    <path d="M62 38c6 8 18 6 21 0-5 4-15 4-21 0Z" fill="${c.belly}" opacity=".9"/>
    <circle cx="76" cy="29" r="2.6" fill="#1b1018"/><circle cx="77" cy="28" r=".9" fill="#fff"/>
    <path d="m83 30 13 4-13 4Z" fill="${c.beak}"/>
    <g class="bird__wing"><path d="M54 33C52 6 33-5 12 2c15 6 26 18 32 35Z" fill="${c.wing}"/><path d="M44 24 26 8M49 29 31 15M52 33 38 22" stroke="${c.dark}" stroke-width="1.4" stroke-linecap="round" opacity=".55" fill="none"/></g>
  </svg>`;

const skins = ["#f0c8a0", "#c98f64", "#8a5a3c", "#e3b088"];
const robes = ["#7a1230", "#a8283f", "#2b2438", "#8f3a1d"];
const hairs = ["#2a1a14", "#5a3320", "#1d1d22", "#a0522d"];

const figureSvg = ({ skin, robe, hair, long }) => `
  <svg viewBox="0 0 60 120" aria-hidden="true" focusable="false">
    <ellipse cx="30" cy="117" rx="22" ry="3.5" fill="#000" opacity=".28"/>
    <g class="fig__body">
      <path d="M13 56q17-8 34 0l7 60H6Z" fill="${robe}"/>
      <path d="M27 52h6v64h-6Z" fill="#e0a64a" opacity=".92"/>
      <path d="M16 70h28" stroke="#e0a64a" stroke-width="3"/>
      <g class="fig__arm fig__arm--wave"><path d="M15 58 5 84" stroke="${robe}" stroke-width="9" stroke-linecap="round"/><circle cx="4" cy="86" r="4.2" fill="${skin}"/></g>
      <path d="M45 58l2 18" stroke="${robe}" stroke-width="9" stroke-linecap="round"/>
      <g class="fig__card">
        <rect x="37" y="60" width="19" height="26" rx="2.6" fill="#fff0c8" stroke="#e8b45a" stroke-width="1.2"/>
        <path d="M40.5 69h12v9h-12Z" fill="#c9304a"/><path d="m40.5 69 6 5 6-5" stroke="#fff0c8" fill="none" stroke-width="1.1"/>
        <circle cx="46.5" cy="75" r="1.6" fill="#e0a64a"/>
      </g>
      <circle cx="46" cy="85" r="4.2" fill="${skin}"/>
      <g class="fig__head">
        ${long ? `<path d="M16 32c-4 18-2 26 5 26l1-22ZM44 32c4 18 2 26-5 26l-1-22Z" fill="${hair}"/>` : ""}
        <circle cx="30" cy="34" r="14" fill="${skin}"/>
        <path d="M16 33C13 13 47 11 44 33c-4-11-23-12-28 0Z" fill="${hair}"/>
        <circle cx="25" cy="36" r="1.7" fill="#1b1018"/><circle cx="35" cy="36" r="1.7" fill="#1b1018"/>
        <circle cx="21.5" cy="41" r="3" fill="#e9707a" opacity=".32"/><circle cx="38.5" cy="41" r="3" fill="#e9707a" opacity=".32"/>
        <path d="M25 42q5 5 10 0" stroke="#7a2e2e" fill="none" stroke-width="1.5" stroke-linecap="round"/>
      </g>
    </g>
  </svg>`;

// Posiciones en la ilustración del castillo (fracciones de la imagen cuadrada).
const court = [
  { u: 0.20, v: 0.835, h: 0.19, long: true },
  { u: 0.285, v: 0.775, h: 0.15 },
  { u: 0.335, v: 0.715, h: 0.115, long: true },
  { u: 0.80, v: 0.835, h: 0.19 },
  { u: 0.715, v: 0.775, h: 0.15, long: true },
  { u: 0.665, v: 0.715, h: 0.115 }
];

const sprite = draw => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  draw(canvas.getContext("2d"));
  return canvas;
};
const glowSprite = rgb => sprite(g => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, `rgba(${rgb},1)`);
  r.addColorStop(0.3, `rgba(${rgb},.38)`);
  r.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
});
const starSprite = sprite(g => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 12);
  r.addColorStop(0, "rgba(255,250,220,.95)");
  r.addColorStop(1, "rgba(255,220,130,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#fff6cf";
  g.beginPath();
  g.moveTo(32, 0); g.lineTo(37, 27); g.lineTo(64, 32); g.lineTo(37, 37);
  g.lineTo(32, 64); g.lineTo(27, 37); g.lineTo(0, 32); g.lineTo(27, 27);
  g.closePath();
  g.fill();
});
const glows = { gold: glowSprite("255,226,150"), rose: glowSprite("255,168,190"), white: glowSprite("255,250,236") };

export const mountLife = (screen, reducedMotion) => {
  const courtLayer = screen.querySelector(".chase__court");
  const flock = screen.querySelector(".chase__flock");
  const canvas = screen.querySelector(".chase__fx");
  const ctx = canvas.getContext("2d");
  const letter = screen.querySelector(".chase__cut-in--letter");
  const ringImage = screen.querySelector(".chase__ring-cut img");
  const narrow = matchMedia("(max-width: 620px)");

  const courtArt = document.createElement("img");
  courtArt.className = "chase__court-art";
  courtArt.src = new URL("fairytale-court-v3.png", import.meta.url).href;
  courtArt.alt = "";
  courtArt.decoding = "async";
  courtLayer.append(courtArt);
  const figures = [{ u: 0.5, v: 0.985, h: 0.57, el: courtArt }];

  const birds = Array.from({ length: 1 }, (_, index) => {
    const el = document.createElement("div");
    el.className = "bird";
    const image = document.createElement("img");
    image.src = new URL("fairytale-birds-v3.png", import.meta.url).href;
    image.alt = "";
    image.decoding = "async";
    el.append(image);
    flock.append(el);
    return {
      el, x: 0, y: 0, vx: 0, vy: 0, scale: rand(0.72, 1.1), angle: rand(0, TAU), spin: rand(0.5, 0.95) * (index % 2 ? 1 : -1),
      rx: rand(0.1, 0.2), ry: rand(0.08, 0.16), launch: index * 0.16, tx: 0, ty: 0, retarget: 0, speed: rand(0.8, 1.25), dir: 1, scatter: 0
    };
  });

  let width = 0;
  let height = 0;
  let size = 1;
  let dpr = 1;
  let phase = "none";
  let phaseStart = 0;
  let last = performance.now();
  let tilt = { x: 0, y: 0 };
  let ringTwinkle = 0;
  let sealPing = 0;
  const particles = [];
  const pointer = { x: 0, y: 0, active: false, seen: -1e9, down: false };

  const imagePoint = (u, v, posX, posY) => {
    const side = Math.max(width, height);
    return { x: (width - side) * posX + u * side, y: (height - side) * posY + v * side };
  };
  const castlePoint = (u, v) => (narrow.matches ? imagePoint(u, v, 0.5, 0.75) : imagePoint(u, v, 0.47, 0.73));

  const layout = () => {
    const box = screen.getBoundingClientRect();
    if (!box.width) return;
    width = box.width;
    height = box.height;
    size = Math.max(width, height);
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    for (const figure of figures) {
      const point = castlePoint(figure.u, figure.v);
      figure.el.style.left = `${point.x}px`;
      figure.el.style.top = `${point.y}px`;
      figure.el.style.width = `${Math.min(width * 0.98, figure.h * size * 1.72)}px`;
    }
    const birdWidth = clamp(size * 0.46, 170, 430);
    flock.style.setProperty("--bird", `${birdWidth}px`);
  };
  new ResizeObserver(layout).observe(screen);
  layout();

  const emit = (x, y, options = {}) => {
    const angle = options.angle ?? rand(0, TAU);
    const speed = options.speed ?? rand(8, 40);
    particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed + (options.rise ?? 0),
      age: 0, life: options.life ?? rand(0.9, 1.9), size: (options.size ?? rand(0.012, 0.03)) * size,
      sprite: options.sprite ?? (Math.random() < 0.28 ? "star" : pick(["gold", "gold", "rose", "white"])),
      spin: rand(-2, 2), swirl: options.swirl ?? 0, cx: options.cx, cy: options.cy
    });
    if (particles.length > 420) particles.shift();
  };
  const burst = (x, y, count = 22, sprite) => {
    for (let i = 0; i < count; i++) emit(x, y, { speed: rand(40, 190), life: rand(0.7, 1.5), size: rand(0.014, 0.034), sprite: sprite ?? (i % 3 === 0 ? "star" : undefined) });
  };

  const bounds = () => canvas.getBoundingClientRect();
  const setPointer = (event, down) => {
    const box = bounds();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
    pointer.active = true;
    pointer.seen = performance.now();
    if (down !== undefined) pointer.down = down;
  };
  canvas.addEventListener("pointermove", event => setPointer(event));
  canvas.addEventListener("pointerdown", event => {
    setPointer(event, true);
    burst(pointer.x, pointer.y, phase === "letter" ? 26 : 18, phase === "letter" ? "gold" : undefined);
    for (const bird of birds) {
      const dx = bird.x - pointer.x;
      const dy = bird.y - pointer.y;
      const distance = Math.hypot(dx, dy) || 1;
      if (distance < size * 0.45) {
        bird.vx += (dx / distance) * size * 0.5;
        bird.vy += (dy / distance) * size * 0.5 - size * 0.12;
        bird.scatter = 0.9;
      }
    }
    if (phase === "gate") {
      let near = null;
      let best = size * 0.3;
      for (const figure of figures) {
        const point = castlePoint(figure.u, figure.v);
        const distance = Math.hypot(point.x - pointer.x, point.y - figure.h * size * 0.65 - pointer.y);
        if (distance < best) { best = distance; near = figure; }
      }
      for (const figure of figures) figure.el.classList.toggle("is-cheer", figure === near || !near);
      setTimeout(() => figures.forEach(figure => figure.el.classList.remove("is-cheer")), 900);
    }
    if (phase === "ring") sealPing = 1;
    if (phase === "letter") sealPing = 1;
  });
  const release = () => { pointer.down = false; };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", () => { release(); pointer.active = false; });
  canvas.addEventListener("pointerleave", () => { pointer.active = false; });

  const flockActive = () => phase === "gate" || phase === "plate";

  const enterPhase = (next, elapsed) => {
    phase = next;
    phaseStart = performance.now();
    if (next === "gate") {
      const start = imagePoint(0.5, 0.55, 0.5, 0.5);
      for (const bird of birds) {
        bird.x = start.x; bird.y = start.y; bird.vx = 0; bird.vy = 0; bird.retarget = 0;
        // Las aves salen del interior solamente cuando las puertas ya terminaron de abrirse.
        bird.launch = 3.15 + birds.indexOf(bird) * 0.2;
        bird.el.style.opacity = "0";
      }
    } else if (next === "plate") {
      for (const bird of birds) {
        if (bird.el.style.opacity === "0" || !bird.el.style.opacity) {
          bird.x = Math.random() < 0.5 ? -40 : width + 40;
          bird.y = rand(0.1, 0.5) * height;
        }
        bird.launch = 0;
      }
    }
    screen.dataset.life = next;
    canvas.style.pointerEvents = next === "none" || next === "end" ? "none" : "auto";
    return elapsed;
  };

  const moveBirds = (dt, now) => {
    const t = (now - phaseStart) / 1000;
    const aura = imagePoint(0.3, 0.3, 0.5, 0.55);
    const pointerOn = pointer.active && now - pointer.seen < 2600;
    const base = size / 900;
    for (const bird of birds) {
      if (phase === "gate" && t < bird.launch) { bird.el.style.opacity = "0"; continue; }
      bird.el.style.opacity = "1";
      let tx; let ty;
      if (phase === "plate") {
        const center = pointerOn ? pointer : aura;
        bird.angle += bird.spin * dt * (pointerOn ? 1.8 : 1);
        const radius = pointerOn ? 0.7 : 1;
        tx = center.x + Math.cos(bird.angle) * bird.rx * size * radius;
        ty = center.y + Math.sin(bird.angle) * bird.ry * size * radius - size * 0.02;
      } else {
        if (now > bird.retarget || Math.hypot(bird.tx - bird.x, bird.ty - bird.y) < 30) {
          bird.tx = rand(0.06, 0.94) * width;
          bird.ty = rand(0.08, 0.6) * height;
          bird.retarget = now + rand(1600, 3200);
        }
        tx = bird.tx; ty = bird.ty;
        if (pointerOn) {
          const dx = bird.x - pointer.x;
          const dy = bird.y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < size * 0.16) { bird.vx += (dx / distance) * 900 * base * dt; bird.vy += (dy / distance) * 900 * base * dt; }
        }
      }
      const dx = tx - bird.x;
      const dy = ty - bird.y;
      const distance = Math.hypot(dx, dy) || 1;
      const speed = (phase === "plate" ? 230 : 150) * bird.speed * base * (bird.scatter > 0 ? 1.6 : 1);
      const follow = Math.min(1, dt * (phase === "plate" ? 3.2 : 1.8));
      bird.vx += ((dx / distance) * speed - bird.vx) * follow;
      bird.vy += ((dy / distance) * speed - bird.vy) * follow;
      bird.scatter = Math.max(0, bird.scatter - dt);
      bird.x += bird.vx * dt;
      bird.y += bird.vy * dt + Math.sin(now * 0.006 + bird.launch * 9) * 0.35;
      if (Math.abs(bird.vx) > 8) bird.dir = bird.vx > 0 ? 1 : -1;
      const roll = clamp(bird.vy / Math.max(80, Math.abs(bird.vx)), -0.8, 0.8) * 24 * bird.dir;
      bird.el.style.transform = `translate(${bird.x.toFixed(1)}px,${bird.y.toFixed(1)}px) translate(-50%,-50%) rotate(${roll.toFixed(1)}deg) scaleX(${bird.dir}) scale(${bird.scale})`;
    }
  };

  const drawSprite = (image, x, y, radius, alpha, rotation = 0) => {
    if (alpha <= 0 || radius <= 0) return;
    ctx.globalAlpha = Math.min(1, alpha);
    if (rotation) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.drawImage(image, -radius, -radius, radius * 2, radius * 2);
      ctx.restore();
    } else {
      ctx.drawImage(image, x - radius, y - radius, radius * 2, radius * 2);
    }
  };

  const gemPoint = () => {
    const box = ringImage.getBoundingClientRect();
    const screenBox = screen.getBoundingClientRect();
    const side = Math.min(box.width, box.height);
    return {
      x: box.left - screenBox.left + box.width / 2 + (0.49 - 0.5) * side,
      y: box.top - screenBox.top + box.height / 2 + (0.3 - 0.5) * side,
      side
    };
  };

  const drawEffects = (dt, now, elapsed) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";
    const pointerOn = pointer.active && now - pointer.seen < 2600;
    const pulse = 0.5 + 0.5 * Math.sin(now * 0.0042);

    if (phase === "plate") {
      const aura = imagePoint(0.3, 0.3, 0.5, 0.55);
      drawSprite(glows.rose, aura.x, aura.y, size * (0.26 + 0.03 * pulse), 0.26 + 0.1 * pulse);
      for (let i = 0; i < 2; i++) {
        const angle = rand(0, TAU);
        const radius = rand(0.05, 0.2) * size;
        emit(aura.x + Math.cos(angle) * radius, aura.y + Math.sin(angle) * radius * 1.15, {
          angle: angle + Math.PI / 2, speed: rand(20, 55), rise: -14, swirl: 1.4, cx: aura.x, cy: aura.y, size: rand(0.01, 0.026)
        });
      }
      if (pointerOn) {
        for (let i = 0; i < (pointer.down ? 4 : 2); i++) emit(pointer.x + rand(-12, 12), pointer.y + rand(-12, 12), { speed: rand(20, 90), rise: -20 });
      }
      // El anillo de Jeisson brilla en la propuesta.
      const ring = imagePoint(0.545, 0.385, 0.5, 0.55);
      const near = pointerOn && Math.hypot(pointer.x - ring.x, pointer.y - ring.y) < size * 0.14;
      const power = near || pointer.down ? 1.7 : 1;
      drawSprite(glows.gold, ring.x, ring.y, size * 0.05 * power * (0.8 + 0.4 * pulse), 0.4 + 0.25 * pulse);
      drawSprite(starSprite, ring.x, ring.y, size * 0.036 * power * (0.6 + 0.5 * pulse), 0.8, now * 0.0006);
      drawSprite(starSprite, ring.x, ring.y, size * 0.022 * power * (1.2 - 0.5 * pulse), 0.65, -now * 0.0009 + 0.6);
      ringTwinkle -= dt;
      if (ringTwinkle <= 0 || near) {
        ringTwinkle = near ? 0.06 : rand(0.25, 0.5);
        emit(ring.x + rand(-0.035, 0.035) * size, ring.y + rand(-0.03, 0.03) * size, { speed: rand(4, 24), life: rand(0.5, 1), size: rand(0.014, 0.03), sprite: "star" });
      }
    }

    if (phase === "ring") {
      const gem = gemPoint();
      const near = pointerOn && Math.hypot(pointer.x - gem.x, pointer.y - gem.y) < gem.side * 0.28;
      const power = near || pointer.down ? 1.55 : 1;
      drawSprite(glows.gold, gem.x, gem.y, gem.side * 0.3 * power, 0.5 + 0.28 * pulse);
      drawSprite(glows.white, gem.x, gem.y, gem.side * 0.12 * power, 0.55 + 0.35 * pulse);
      drawSprite(starSprite, gem.x, gem.y, gem.side * 0.2 * power * (0.7 + 0.45 * pulse), 0.95, now * 0.0005);
      drawSprite(starSprite, gem.x, gem.y, gem.side * 0.12 * power * (1.25 - 0.5 * pulse), 0.85, -now * 0.0008);
      ringTwinkle -= dt;
      if (ringTwinkle <= 0) {
        ringTwinkle = near ? 0.04 : rand(0.1, 0.22);
        emit(gem.x + rand(-0.17, 0.17) * gem.side, gem.y + rand(-0.12, 0.2) * gem.side, { speed: rand(4, 30), life: rand(0.5, 1.1), size: rand(0.012, 0.03), sprite: "star" });
      }
      if (sealPing > 0) {
        sealPing = Math.max(0, sealPing - dt * 1.4);
        const ripple = 1 - sealPing;
        drawSprite(glows.white, gem.x, gem.y, gem.side * (0.15 + 0.5 * ripple), sealPing * 0.7);
      }
    }

    if (phase === "letter") {
      // Parallax suave hacia el puntero; el sobre y la corte se inclinan hacia quien mira.
      const targetX = pointerOn ? clamp((pointer.x / width - 0.5) * 2, -1, 1) : Math.sin(now * 0.0006) * 0.35;
      const targetY = pointerOn ? clamp((pointer.y / height - 0.5) * 2, -1, 1) : Math.cos(now * 0.0005) * 0.25;
      tilt.x += (targetX - tilt.x) * Math.min(1, dt * 3);
      tilt.y += (targetY - tilt.y) * Math.min(1, dt * 3);
      letter.style.setProperty("--lx", (-tilt.x).toFixed(3));
      letter.style.setProperty("--ly", (-tilt.y).toFixed(3));
      const zoom = 1.05 + parseFloat(screen.style.getPropertyValue("--letter-time") || "0") * 0.075;
      const origin = { x: width * 0.5, y: height * 0.56 };
      const place = (u, v) => {
        const p = imagePoint(u, v, 0.5, 0.5);
        return {
          x: origin.x + (p.x - origin.x) * zoom - tilt.x * width * 0.012,
          y: origin.y + (p.y - origin.y) * zoom - tilt.y * height * 0.012
        };
      };
      const seal = place(0.485, 0.672);
      drawSprite(glows.gold, seal.x, seal.y, size * (0.1 + 0.025 * pulse), 0.38 + 0.25 * pulse);
      drawSprite(starSprite, seal.x - size * 0.012, seal.y - size * 0.012, size * 0.02 * (0.7 + 0.6 * pulse), 0.55 * pulse + 0.15, now * 0.0004);
      sealPing -= dt * 0.6;
      if (sealPing < -1.6) sealPing = 1;
      if (sealPing > 0) drawSprite(glows.white, seal.x, seal.y, size * (0.06 + 0.2 * (1 - sealPing)), sealPing * 0.55);
      // Luz del proyector con parpadeo.
      const projector = place(0.52, 0.14);
      const flicker = 0.7 + 0.3 * Math.sin(now * 0.021) * Math.sin(now * 0.0071);
      drawSprite(glows.gold, projector.x, projector.y, size * 0.16, 0.22 * flicker);
      // Barrido de luz sobre el sobre.
      const sweep = ((now / 2600) % 1.6) - 0.3;
      const sweepPoint = place(0.25 + sweep * 0.55, 0.63);
      drawSprite(glows.white, sweepPoint.x, sweepPoint.y, size * 0.12, 0.2);
      // Polvo dorado que sube.
      if (Math.random() < 0.7) emit(rand(0, width), rand(0.55, 1) * height, { angle: -Math.PI / 2 + rand(-0.5, 0.5), speed: rand(10, 36), life: rand(1.6, 3), size: rand(0.008, 0.02), sprite: pick(["gold", "gold", "white"]) });
      if (pointerOn && Math.random() < 0.8) emit(pointer.x + rand(-10, 10), pointer.y + rand(-10, 10), { speed: rand(20, 80), rise: -20, size: rand(0.01, 0.024) });
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) { particles.splice(i, 1); continue; }
      if (p.swirl && p.cx !== undefined) {
        const dx = p.x - p.cx;
        const dy = p.y - p.cy;
        const distance = Math.hypot(dx, dy) || 1;
        p.vx += (-dy / distance) * 36 * p.swirl * dt - (dx / distance) * 8 * dt;
        p.vy += (dx / distance) * 36 * p.swirl * dt - (dy / distance) * 8 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 1 - 0.7 * dt;
      p.vy *= 1 - 0.7 * dt;
      const k = p.age / p.life;
      const alpha = Math.sin(Math.PI * Math.min(1, k * 1.15)) * 0.95;
      if (p.sprite === "star") drawSprite(starSprite, p.x, p.y, p.size * (1.1 - 0.4 * k), alpha, p.spin * p.age);
      else drawSprite(glows[p.sprite] ?? glows.gold, p.x, p.y, p.size * 1.6, alpha);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  const update = elapsed => {
    const now = performance.now();
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    const next = elapsed < ceremony.meet ? "none"
      : elapsed < ceremony.court ? "gate"
        : elapsed >= ceremony.reply ? (elapsed < ceremony.end ? "letter" : "end")
          : elapsed >= ceremony.ringIn && elapsed < ceremony.ringOut ? "ring" : "plate";
    if (next !== phase) enterPhase(next, elapsed);
    if (reducedMotion.matches) {
      ctx.clearRect(0, 0, width, height);
      return;
    }
    flock.style.opacity = flockActive() ? "1" : "0";
    if (flockActive()) moveBirds(dt, now);
    if (phase === "none" || phase === "end") {
      if (particles.length) particles.length = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    drawEffects(dt, now, elapsed);
  };

  return { update };
};
