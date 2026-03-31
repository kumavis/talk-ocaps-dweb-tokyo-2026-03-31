import "./style.css";
import { slides, type Slide } from "./slides";

// ── State ─────────────────────────────────────────────────────────────────────

let current = 0;
let pendingIndex: number | null = null; // slide we're currently animating to
let animId = 0;

// ── Routing ───────────────────────────────────────────────────────────────────

function indexFromHash(): number {
  const n = parseInt(location.hash.slice(1), 10);
  if (Number.isFinite(n) && n >= 1 && n <= slides.length) return n - 1;
  return 0;
}

function updateHash(index: number): void {
  const hash = `#${index + 1}`;
  if (location.hash !== hash) history.pushState(null, "", hash);
}

// ── DOM helpers ───────────────────────────────────────────────────────────────

const deck = document.getElementById("deck")!;
const btnPrev = document.getElementById("btn-prev")!;
const btnNext = document.getElementById("btn-next")!;
const slideCurrentEl = document.getElementById("slide-current")!;
const slideTotalEl = document.getElementById("slide-total")!;
const dotsContainer = document.getElementById("slide-dots")!;

// ── Slide renderer ────────────────────────────────────────────────────────────

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderCode(code: string, lang?: string): string {
  // Apply highlights in an order that avoids span-tag collisions.
  // After escapeHtml, double-quotes become &quot; so string literals
  // won't be confused with HTML attribute quotes in injected spans.
  let out = escapeHtml(code)
    .replace(
      /(&quot;.*?&quot;|'[^']*'|`[^`]*`)/g,
      "<span class='str'>$1</span>"
    )
    .replace(/(\/\/.*)/g, "<span class='cm'>$1</span>");

  if (lang === "solidity") {
    out = out
      .replace(
        /\b(pragma|solidity|contract|is|function|modifier|event|emit|mapping|require|returns?|public|private|internal|external|view|pure|payable|memory|storage|calldata|virtual|override|constant|immutable|if|else|for|while|new|import|using|struct|enum|interface|abstract|library)\b/g,
        "<span class='kw'>$1</span>"
      )
      .replace(
        /\b(address|uint256|uint|int|bool|string|bytes\d*)\b/g,
        "<span class='typ'>$1</span>"
      )
      .replace(/\b(\w+)\s*\(/g, "<span class='fn'>$1</span>(");
  } else {
    out = out
      .replace(
        /\b(import|export|from|const|let|var|function|return|await|async|new|if|else|for|of|in)\b/g,
        "<span class='kw'>$1</span>"
      )
      .replace(/\b(\w+)\s*\(/g, "<span class='fn'>$1</span>(");
  }

  return out;
}

// ── Orbit animation ───────────────────────────────────────────────────────────

const RAINBOW = ["#ff0066", "#ff8800", "#ffee00", "#00ff88", "#00aaff", "#8800ff"];
const ORBIT_PERIOD = 8000; // ms per full loop
const TRAIL_DURATION = 1800; // ms of trail history

let orbitCanvas: HTMLCanvasElement | null = null;
let orbitRaf: number | null = null;

interface Pt { x: number; y: number }

function lerpColorAlpha(t: number, alpha: number, brightness = 1.0): string {
  t = ((t % 1) + 1) % 1;
  const idx = t * RAINBOW.length;
  const i = Math.floor(idx);
  const f = idx - i;
  const c1 = RAINBOW[i % RAINBOW.length];
  const c2 = RAINBOW[(i + 1) % RAINBOW.length];
  const r = Math.round((parseInt(c1.slice(1,3),16) + (parseInt(c2.slice(1,3),16) - parseInt(c1.slice(1,3),16)) * f) * brightness);
  const g = Math.round((parseInt(c1.slice(3,5),16) + (parseInt(c2.slice(3,5),16) - parseInt(c1.slice(3,5),16)) * f) * brightness);
  const b = Math.round((parseInt(c1.slice(5,7),16) + (parseInt(c2.slice(5,7),16) - parseInt(c1.slice(5,7),16)) * f) * brightness);
  return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
}

function catmullRom(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const t2 = t * t, t3 = t2 * t;
  return {
    x: 0.5 * ((2*p1.x) + (-p0.x+p2.x)*t + (2*p0.x-5*p1.x+4*p2.x-p3.x)*t2 + (-p0.x+3*p1.x-3*p2.x+p3.x)*t3),
    y: 0.5 * ((2*p1.y) + (-p0.y+p2.y)*t + (2*p0.y-5*p1.y+4*p2.y-p3.y)*t2 + (-p0.y+3*p1.y-3*p2.y+p3.y)*t3),
  };
}

function getOrbitPoints(w: number, h: number): Pt[] {
  return [
    { x: 0.20 * w, y: 0.20 * h },
    { x: 0.80 * w, y: 0.28 * h },
    { x: 0.54 * w, y: 0.78 * h },
  ];
}

function getOrbitPos(t: number, pts: Pt[]): Pt {
  const n = pts.length;
  const norm = ((t % 1) + 1) % 1;
  const seg = Math.floor(norm * n);
  const segT = norm * n - seg;
  return catmullRom(
    pts[(seg - 1 + n) % n],
    pts[seg % n],
    pts[(seg + 1) % n],
    pts[(seg + 2) % n],
    segT
  );
}

function startOrbit(canvas: HTMLCanvasElement): void {
  stopOrbit();
  const ctx = canvas.getContext("2d")!;
  let startTime: number | null = null;
  const trail: Array<{ x: number; y: number; t: number; ts: number }> = [];

  function syncSize(): { w: number; h: number } {
    const rect = canvas.getBoundingClientRect();
    const pw = Math.round(rect.width * devicePixelRatio);
    const ph = Math.round(rect.height * devicePixelRatio);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
      ctx.scale(devicePixelRatio, devicePixelRatio);
    }
    return { w: rect.width, h: rect.height };
  }

  function draw(timestamp: number): void {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const t = (elapsed / ORBIT_PERIOD) % 1;

    const { w, h } = syncSize();
    const pts = getOrbitPoints(w, h);
    const pos = getOrbitPos(t, pts);

    trail.push({ x: pos.x, y: pos.y, t, ts: timestamp });
    const cutoff = timestamp - TRAIL_DURATION;
    while (trail.length > 1 && trail[0].ts < cutoff) trail.shift();

    ctx.clearRect(0, 0, w, h);

    // Draw trail as tapered colored line segments
    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i++) {
        const age = (trail[i].ts - trail[0].ts) / (trail[trail.length - 1].ts - trail[0].ts + 1);
        const brightness = age * 0.7;
        const lineWidth = 1.5 + age * 5;
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        ctx.strokeStyle = lerpColorAlpha(trail[i].t, 1.0, brightness);
        ctx.lineWidth = lineWidth;
        ctx.lineCap = "round";
        ctx.stroke();
      }
    }

    // White dot with soft glow
    ctx.shadowColor = "rgba(255,255,255,0.9)";
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.shadowBlur = 0;

    orbitRaf = requestAnimationFrame(draw);
  }

  orbitRaf = requestAnimationFrame(draw);
}

function stopOrbit(): void {
  if (orbitRaf !== null) {
    cancelAnimationFrame(orbitRaf);
    orbitRaf = null;
  }
  if (orbitCanvas) {
    const ctx = orbitCanvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, orbitCanvas.width, orbitCanvas.height);
  }
}

// ── Slide builder ─────────────────────────────────────────────────────────────

function buildSlideEl(slide: Slide): HTMLElement {
  const el = document.createElement("div");
  el.className = `slide slide--${slide.kind}`;

  const inner = document.createElement("div");
  inner.className = "slide__inner";

  const titleHtml = (slide.title ?? "").replace(/\n/g, "<br>");
  const noteHtml = slide.note
    ? `<p class="slide__note">${slide.note}</p>`
    : "";

  if (slide.kind === "title") {
    const canvas = document.createElement("canvas");
    canvas.className = "slide__orbit";
    el.appendChild(canvas);
    orbitCanvas = canvas;

    inner.innerHTML = `
      ${slide.accent ? `<div class="slide__eyebrow">${slide.accent}</div>` : ""}
      <h1 class="slide__title">${titleHtml}</h1>
      ${slide.subtitle ? `<p class="slide__subtitle">${slide.subtitle}</p>` : ""}
    `;
  } else if (slide.kind === "quote") {
    inner.innerHTML = `
      ${slide.title ? `<h2 class="slide__label">${titleHtml}</h2>` : ""}
      <blockquote class="slide__quote">${slide.body ?? ""}</blockquote>
      ${slide.subtitle ? `<cite class="slide__cite">${slide.subtitle}</cite>` : ""}
      ${noteHtml}
    `;
  } else if (slide.kind === "code") {
    inner.innerHTML = `
      <h2 class="slide__title">${titleHtml}</h2>
      ${noteHtml}
      <pre class="slide__code"><code>${renderCode(slide.code ?? "", slide.lang)}</code></pre>
    `;
  } else if (slide.kind === "split") {
    inner.innerHTML = `
      <h2 class="slide__title">${titleHtml}</h2>
      <div class="slide__split">${slide.body ?? ""}</div>
      ${noteHtml}
    `;
  } else {
    inner.innerHTML = `
      <h2 class="slide__title">${titleHtml}</h2>
      <div class="slide__body">${slide.body ?? ""}</div>
      ${noteHtml}
    `;
  }

  el.appendChild(inner);
  return el;
}

// ── Initial render ────────────────────────────────────────────────────────────

function initDeck(): void {
  deck.innerHTML = "";
  slides.forEach((slide, i) => {
    const el = buildSlideEl(slide);
    el.dataset.index = String(i);
    if (i === current) el.classList.add("is-active");
    deck.appendChild(el);
  });

  slideTotalEl.textContent = String(slides.length);
  buildDots();
  updateUI();
}

function buildDots(): void {
  dotsContainer.innerHTML = "";
  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "dot";
    dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsContainer.appendChild(dot);
  });
}

// ── Navigation ────────────────────────────────────────────────────────────────

// Snap any in-progress animation to its destination instantly, update current.
function cancelAllAnimations(): void {
  const target = pendingIndex ?? current;
  animId++; // invalidate pending rAF callbacks from old animation

  const slideEls = deck.querySelectorAll<HTMLElement>(".slide");
  slideEls.forEach(el => { el.style.transition = "none"; });
  deck.getBoundingClientRect();
  slideEls.forEach((el, i) => {
    el.classList.remove("is-entering", "from-right", "from-left", "to-left", "to-right");
    if (i === target) el.classList.add("is-active");
    else el.classList.remove("is-active");
  });
  deck.getBoundingClientRect();
  slideEls.forEach(el => { el.style.transition = ""; });

  current = target;
  pendingIndex = null;
  updateUI();
}

function goTo(index: number, dir?: "next" | "prev"): void {
  if (index < 0 || index >= slides.length) return;

  cancelAllAnimations(); // advances current to pendingIndex if one was in flight

  if (index === current) return;

  const resolvedDir = dir ?? (index > current ? "next" : "prev");
  pendingIndex = index;
  const myId = ++animId;

  const slideEls = deck.querySelectorAll<HTMLElement>(".slide");
  const outEl = slideEls[current];
  const inEl = slideEls[index];
  const fromClass = resolvedDir === "next" ? "from-right" : "from-left";
  const toClass = resolvedDir === "next" ? "to-left" : "to-right";

  // First RAF: paint inEl off-screen with no transition
  inEl.classList.add("is-entering", fromClass);

  requestAnimationFrame(() => {
    // Second RAF: browser has seen the initial position; enable transitions
    requestAnimationFrame(() => {
      if (myId !== animId) return;

      inEl.classList.remove("is-entering", "from-right", "from-left");
      inEl.classList.add("is-active");
      outEl.classList.add(toClass);

      inEl.addEventListener("transitionend", () => {
        if (myId !== animId) return;
        outEl.classList.remove("is-active", "to-left", "to-right");
        current = index;
        pendingIndex = null;
        updateUI();
      }, { once: true });
    });
  });
}

// next/prev look ahead through any in-flight animation so rapid presses accumulate
function next(): void { goTo((pendingIndex ?? current) + 1, "next"); }
function prev(): void { goTo((pendingIndex ?? current) - 1, "prev"); }

function updateUI(): void {
  slideCurrentEl.textContent = String(current + 1);
  (btnPrev as HTMLButtonElement).disabled = current === 0;
  (btnNext as HTMLButtonElement).disabled = current === slides.length - 1;

  const dots = dotsContainer.querySelectorAll(".dot");
  dots.forEach((d, i) => d.classList.toggle("dot--active", i === current));

  const slideEls = deck.querySelectorAll<HTMLElement>(".slide");
  const currentCanvas = slideEls[current]?.querySelector<HTMLCanvasElement>(".slide__orbit") ?? null;
  if (currentCanvas) {
    orbitCanvas = currentCanvas;
    startOrbit(currentCanvas);
  } else {
    stopOrbit();
  }

  updateHash(current);
}

// ── Event listeners ───────────────────────────────────────────────────────────

btnNext.addEventListener("click", next);
btnPrev.addEventListener("click", prev);

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " ") {
    e.preventDefault();
    next();
  } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
    e.preventDefault();
    prev();
  }
});

let touchStartX = 0;
document.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].clientX;
});
document.addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
});

// ── Boot ──────────────────────────────────────────────────────────────────────

// Seed current slide from URL hash before building the deck.
current = indexFromHash();

window.addEventListener("popstate", () => {
  goTo(indexFromHash());
});

initDeck();
