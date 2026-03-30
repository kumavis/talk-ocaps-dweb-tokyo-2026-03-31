import "./style.css";
import { slides, type Slide } from "./slides";

// ── State ─────────────────────────────────────────────────────────────────────

let current = 0;
let animating = false;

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

function renderCode(code: string): string {
  // Minimal syntax highlighting without a library dependency
  return escapeHtml(code)
    .replace(
      /\b(import|export|from|const|let|var|function|return|await|async|new|if|else|for|of|in)\b/g,
      '<span class="kw">$1</span>'
    )
    .replace(/(".*?"|'.*?'|`[\s\S]*?`)/g, '<span class="str">$1</span>')
    .replace(/(\/\/.*)/g, '<span class="cm">$1</span>')
    .replace(/\b(\w+)\s*\(/g, '<span class="fn">$1</span>(')
    .replace(/(\bDid\b|\bUCAN\b|ipfs:\/\/\S+)/g, '<span class="val">$1</span>');
}

function buildSlideEl(slide: Slide): HTMLElement {
  const el = document.createElement("div");
  el.className = `slide slide--${slide.kind}`;
  if (slide.accent) {
    el.style.setProperty("--accent", slide.accent);
  }

  const inner = document.createElement("div");
  inner.className = "slide__inner";

  if (slide.kind === "title") {
    inner.innerHTML = `
      <div class="slide__eyebrow">ocaps × dweb</div>
      <h1 class="slide__title">${(slide.title ?? "").replace(/\n/g, "<br>")}</h1>
      ${slide.subtitle ? `<p class="slide__subtitle">${slide.subtitle}</p>` : ""}
    `;
  } else if (slide.kind === "quote") {
    inner.innerHTML = `
      ${slide.title ? `<h2 class="slide__label">${slide.title}</h2>` : ""}
      <blockquote class="slide__quote">${slide.body ?? ""}</blockquote>
      ${slide.subtitle ? `<cite class="slide__cite">${slide.subtitle}</cite>` : ""}
    `;
  } else if (slide.kind === "code") {
    inner.innerHTML = `
      <h2 class="slide__title">${slide.title ?? ""}</h2>
      ${slide.body ? `<p class="slide__body">${slide.body}</p>` : ""}
      <pre class="slide__code"><code>${renderCode(slide.code ?? "")}</code></pre>
    `;
  } else if (slide.kind === "split") {
    inner.innerHTML = `
      <h2 class="slide__title">${slide.title ?? ""}</h2>
      <div class="slide__split">${slide.body ?? ""}</div>
    `;
  } else {
    // content
    inner.innerHTML = `
      <h2 class="slide__title">${slide.title ?? ""}</h2>
      <div class="slide__body">${slide.body ?? ""}</div>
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
    if (i === 0) el.classList.add("is-active");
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

function goTo(index: number, dir: "next" | "prev" = "next"): void {
  if (index === current || animating || index < 0 || index >= slides.length) return;

  animating = true;
  const slideEls = deck.querySelectorAll<HTMLElement>(".slide");
  const outEl = slideEls[current];
  const inEl = slideEls[index];

  inEl.classList.add("is-entering", dir === "next" ? "from-right" : "from-left");

  requestAnimationFrame(() => {
    outEl.classList.add(dir === "next" ? "to-left" : "to-right");
    inEl.classList.remove("from-right", "from-left");
    inEl.classList.add("is-active");

    const done = () => {
      outEl.classList.remove("is-active", "to-left", "to-right");
      inEl.classList.remove("is-entering");
      current = index;
      animating = false;
      updateUI();
    };

    inEl.addEventListener("transitionend", done, { once: true });
  });
}

function next(): void {
  goTo(current + 1, "next");
}

function prev(): void {
  goTo(current - 1, "prev");
}

function updateUI(): void {
  slideCurrentEl.textContent = String(current + 1);
  (btnPrev as HTMLButtonElement).disabled = current === 0;
  (btnNext as HTMLButtonElement).disabled = current === slides.length - 1;

  const dots = dotsContainer.querySelectorAll(".dot");
  dots.forEach((d, i) => d.classList.toggle("dot--active", i === current));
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

// Touch / swipe support
let touchStartX = 0;
document.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].clientX;
});
document.addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
});

// ── Boot ──────────────────────────────────────────────────────────────────────

initDeck();
