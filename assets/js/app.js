/* ==========================================================================
   CS 493 · Django Web Engineering — application shell
   Hash-routed static course site. No build step, no dependencies.
   ========================================================================== */

import { course, flatChapters, allPages } from "../../content/course.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* --------------------------------------------------------------------------
   1. Persisted state
   -------------------------------------------------------------------------- */
const STORE_KEY = "cs493.progress.v1";

function blankState() {
  return { complete: {}, quiz: {}, theme: null };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? { ...blankState(), ...JSON.parse(raw) } : blankState();
  } catch {
    return blankState();
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    /* private mode / quota — progress just won't persist */
  }
}

/* --------------------------------------------------------------------------
   2. Theme
   -------------------------------------------------------------------------- */
const themeBtn = $("#themeBtn");
const themeIcon = $("#themeIcon");
const SUN = '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>';
const MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>';

function effectiveTheme() {
  if (state.theme === "dark" || state.theme === "light") return state.theme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme() {
  const theme = effectiveTheme();
  document.documentElement.dataset.theme = theme;
  if (themeIcon) themeIcon.innerHTML = theme === "dark" ? SUN : MOON;
  if (themeBtn) themeBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
}

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    state.theme = effectiveTheme() === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });
}
applyTheme();

/* --------------------------------------------------------------------------
   3. Sidebar
   -------------------------------------------------------------------------- */
const navRoot = $("#sidebarNav");

function buildSidebar() {
  if (!navRoot) return;
  const html = course.modules
    .map((mod) => {
      const items = mod.items
        .map((item) => {
          const isChapter = item.kind === "chapter";
          const href = isChapter ? `#/c/${item.id}` : `#/p/${item.id}`;
          const num = isChapter ? String(item.number).padStart(2, "0") : "◆";
          return `<li>
            <a class="nav-link ${isChapter ? "" : "nav-link--page"}" href="${href}" data-nav-id="${item.id}" data-nav-kind="${item.kind}">
              <span class="nav-link__n" aria-hidden="true">${num}</span>
              <span class="nav-link__t">${item.title}</span>
              ${isChapter ? '<span class="nav-link__check" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12.5 5.2 5.2L20 6.5"/></svg></span>' : ""}
            </a>
          </li>`;
        })
        .join("");
      return `<section class="nav-module">
        <p class="nav-module__title">${mod.label ?? mod.title}</p>
        <ul class="nav-list">${items}</ul>
      </section>`;
    })
    .join("");
  navRoot.innerHTML = html;
}

function paintProgress() {
  const total = flatChapters.length;
  const done = flatChapters.filter((c) => state.complete[c.id]).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const fill = $("#progressFill");
  const pctEl = $("#progressPct");
  const note = $("#progressNote");
  if (fill) fill.style.width = `${pct}%`;
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (note) note.textContent = `${done} of ${total} chapters complete`;

  $$("[data-nav-id]").forEach((a) => {
    a.classList.toggle("is-done", Boolean(state.complete[a.dataset.navId]));
  });
}

/* --------------------------------------------------------------------------
   4. Routing + fetching
   -------------------------------------------------------------------------- */
const view = $("#view");
const cache = new Map();
let current = { kind: null, id: null };

function parseRoute() {
  const raw = location.hash.replace(/^#/, "");
  const [path, anchor] = raw.split("#");
  const segs = path.split("/").filter(Boolean);
  if (segs[0] === "c" && segs[1]) return { kind: "chapter", id: segs[1], anchor };
  if (segs[0] === "p" && segs[1]) return { kind: "page", id: segs[1], anchor };
  return { kind: "home" };
}

async function fetchText(path) {
  if (!cache.has(path)) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(`${res.status} — ${path}`);
    cache.set(path, await res.text());
  }
  return cache.get(path);
}

function findMeta(route) {
  if (route.kind === "chapter") return flatChapters.find((c) => c.id === route.id);
  if (route.kind === "page") return allPages.find((p) => p.id === route.id);
  return null;
}

function sidebarClose() {
  const sb = $("#sidebar");
  const bd = $("#backdrop");
  const btn = $("#menuBtn");
  if (sb) sb.classList.remove("is-open");
  if (bd) bd.hidden = true;
  if (btn) btn.setAttribute("aria-expanded", "false");
}

function errorView(route, err) {
  const title = route.kind === "chapter" ? "Chapter not found" : "Page not found";
  view.innerHTML = `<div class="error-card">
    <h1>${title}</h1>
    <p>This part of the course could not be loaded.</p>
    <p><code>${String(err?.message ?? err)}</code></p>
    <p>If you opened <code>index.html</code> straight from disk, the browser blocks loading chapter files.
    Run a local server instead — see the setup chapter.</p>
    <p><a class="btn" href="#/p/syllabus">Back to the syllabus</a></p>
  </div>`;
}

async function render() {
  const route = parseRoute();

  if (route.kind === "home") {
    location.replace("#/p/syllabus");
    return;
  }

  const meta = findMeta(route);
  if (!meta) {
    errorView(route, new Error(`unknown ${route.kind}: ${route.id}`));
    return;
  }

  // Same page, different anchor: don't re-render, just scroll.
  if (current.kind === route.kind && current.id === route.id && view.querySelector(".lesson")) {
    if (route.anchor) scrollToAnchor(route.anchor);
    sidebarClose();
    return;
  }

  const path =
    route.kind === "chapter" ? `content/chapters/${meta.id}.html` : `content/pages/${meta.id}.html`;

  view.innerHTML = '<div class="loading">Loading…</div>';

  let html;
  try {
    html = await fetchText(path);
  } catch (err) {
    errorView(route, err);
    return;
  }

  const pageClass = route.kind === "page" ? "lesson--page" : "";
  view.innerHTML = `<div class="lesson-wrap">
      <article class="lesson ${pageClass}" data-kind="${route.kind}" data-id="${meta.id}">${html}</article>
      <aside class="toc-rail" aria-label="On this page"><div class="toc" id="toc"></div></aside>
    </div>`;

  const article = $(".lesson", view);
  current = { kind: route.kind, id: meta.id };

  document.title = `${meta.title} · ${course.code}`;
  $("[data-nav-id]").classList.remove("is-active"); // cheap reset
  $$("[data-nav-id]").forEach((a) => a.classList.remove("is-active"));
  const navLink = $(`[data-nav-id="${meta.id}"]`);
  if (navLink) navLink.classList.add("is-active");

  enhance(article, meta, route);
  sidebarClose();

  if (route.anchor) scrollToAnchor(route.anchor);
  else window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });

  requestAnimationFrame(updateReadBar);
}

function scrollToAnchor(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ block: "start", behavior: "smooth" });
}

/* --------------------------------------------------------------------------
   5. Enhancing injected content
   -------------------------------------------------------------------------- */
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function enhance(article, meta, route) {
  labelHeadings(article, meta, route);
  prepareCodeBlocks(article);
  buildToc(article);
  initQuizzes(article, meta);
  initCompleteButton(article, meta, route);
  addReadingTime(article);
  appendLessonNav(article, meta, route);

  if (window.Prism?.highlightAllUnder) {
    try {
      window.Prism.highlightAllUnder(article);
    } catch {
      /* highlighting is cosmetic */
    }
  }
}

function labelHeadings(article, meta, route) {
  const used = new Set();
  $$("h2, h3", article).forEach((h) => {
    if (!h.id) {
      let slug = slugify(h.textContent);
      let n = 2;
      while (used.has(slug) || (document.getElementById(slug) && !article.contains(document.getElementById(slug)))) {
        slug = `${slugify(h.textContent)}-${n++}`;
      }
      h.id = slug;
    }
    used.add(h.id);

    if (!h.querySelector("a.anchor")) {
      const a = document.createElement("a");
      a.className = "anchor";
      a.href = route.kind === "chapter" ? `#/c/${meta.id}#${h.id}` : `#/p/${meta.id}#${h.id}`;
      a.textContent = "#";
      a.setAttribute("aria-label", `Link to “${h.textContent}”`);
      h.appendChild(a);
    }
  });
}

function prepareCodeBlocks(article) {
  $$(".code", article).forEach((block) => {
    const codeEl = block.querySelector("pre > code");
    if (!codeEl) return;

    const lang = block.dataset.lang || (codeEl.className.match(/language-([\w-]+)/) || [])[1] || "";
    if (lang && !codeEl.className.includes("language-")) codeEl.classList.add(`language-${lang}`);

    let bar = block.querySelector(".code__bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "code__bar";
      const file = block.dataset.file || "";
      bar.innerHTML = `<span class="code__file">${file || "snippet"}</span>${
        lang ? `<span class="code__lang">${lang}</span>` : ""
      }`;
      block.insertBefore(bar, block.firstChild);
    }

    if (!bar.querySelector(".code__copy")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code__copy";
      btn.textContent = "Copy";
      btn.addEventListener("click", async () => {
        const text = codeEl.textContent;
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand("copy");
          } catch {
            /* ignore */
          }
          ta.remove();
        }
        btn.textContent = "Copied ✓";
        btn.classList.add("is-copied");
        setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("is-copied");
        }, 1400);
      });
      bar.appendChild(btn);
    }
  });
}

let tocObserver = null;

function buildToc(article) {
  const toc = $("#toc");
  if (!toc) return;
  const headings = $$("h2", article);
  if (headings.length < 2) {
    toc.innerHTML = "";
    return;
  }

  const items = headings.map((h) => {
    const id = h.id;
    const text = h.textContent.replace(/#$/, "").trim();
    return `<li class="lvl-2"><a href="#${location.hash.slice(1).split("#")[0]}#${id}" data-toc="${id}">${text}</a></li>`;
  });
  toc.innerHTML = `<p>On this page</p><ul>${items.join("")}</ul>`;

  if (tocObserver) tocObserver.disconnect();
  const links = new Map($$("[data-toc]", toc).map((a) => [a.dataset.toc, a]));

  tocObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.remove("is-active"));
        links.get(entry.target.id)?.classList.add("is-active");
      });
    },
    { rootMargin: "-72px 0px -68% 0px", threshold: 0 }
  );
  headings.forEach((h) => tocObserver.observe(h));
}

/* -------------------------------- quizzes -------------------------------- */
function initQuizzes(article, meta) {
  const questions = $$(".quiz__q", article);
  if (!questions.length) return;

  questions.forEach((q, index) => {
    const key = `${meta.id}:${index}`;
    const correct = (q.dataset.answer || "").trim().toLowerCase();
    const opts = $$(".quiz__opt", q);
    const explain = $(".quiz__explain", q);

    const paint = (chosen, persist) => {
      opts.forEach((b) => {
        b.classList.remove("is-correct", "is-wrong");
        b.setAttribute("aria-pressed", String(b.dataset.opt === chosen));
      });
      const picked = opts.find((b) => b.dataset.opt === chosen);
      const right = opts.find((b) => b.dataset.opt === correct);
      if (picked) picked.classList.add(chosen === correct ? "is-correct" : "is-wrong");
      if (right && chosen !== correct) right.classList.add("is-correct");
      if (explain) explain.classList.add("is-shown");
      q.classList.toggle("is-right", chosen === correct);
      if (persist) {
        state.quiz[key] = chosen;
        saveState();
      }
      updateQuizScore(article);
    };

    opts.forEach((btn) => {
      btn.type = "button";
      btn.addEventListener("click", () => paint(btn.dataset.opt, true));
    });

    const previous = state.quiz[key];
    if (previous) paint(previous, false);
  });

  updateQuizScore(article);
}

function updateQuizScore(article) {
  const questions = $$(".quiz__q", article);
  if (!questions.length) return;
  const answered = questions.filter((q) => q.querySelector(".quiz__opt.is-correct, .quiz__opt.is-wrong"));
  const right = questions.filter((q) => q.classList.contains("is-right"));

  let score = $(".quiz__score", article);
  if (!score) {
    score = document.createElement("p");
    score.className = "quiz__score";
    const quiz = $(".quiz", article);
    if (quiz) quiz.appendChild(score);
  }
  if (!answered.length) {
    score.innerHTML = `<b>${questions.length}</b> questions · click an answer to check it`;
    return;
  }
  const allRight = right.length === questions.length;
  score.innerHTML = `<b>${right.length} / ${questions.length}</b> correct · ${
    allRight
      ? "all correct — nice. Mark the chapter complete at the bottom of the page."
      : `${answered.length} answered, keep going`
  }`;
}

/* ---------------------------- chapter completion --------------------------- */
function initCompleteButton(article, meta, route) {
  const btn = article.querySelector("[data-complete]");
  if (!btn || route.kind !== "chapter") return;
  btn.classList.add("btn", "btn--primary");
  btn.type = "button";
  btn.removeAttribute("data-complete");

  const paint = () => {
    const done = Boolean(state.complete[meta.id]);
    btn.textContent = done ? "✓ Chapter complete" : "Mark chapter complete";
    btn.classList.toggle("is-done", done);
    btn.setAttribute("aria-pressed", String(done));
  };

  btn.addEventListener("click", () => {
    state.complete[meta.id] = !state.complete[meta.id];
    if (!state.complete[meta.id]) delete state.complete[meta.id];
    saveState();
    paint();
    paintProgress();
  });

  paint();
}

/* ------------------------------- reading time ------------------------------ */
function addReadingTime(article) {
  const words = (article.textContent || "").trim().split(/\s+/).filter(Boolean).length;
  if (!words) return;
  const minutes = Math.max(1, Math.round(words / 210));
  const row = article.querySelector(".meta-row");
  if (row && !row.querySelector("[data-reading-time]")) {
    const li = document.createElement("li");
    li.dataset.readingTime = "1";
    li.textContent = `≈ ${minutes} min read`;
    row.appendChild(li);
  }
}

/* ------------------------------ prev / next ------------------------------- */
function appendLessonNav(article, meta, route) {
  if (route.kind !== "chapter") return;
  const index = flatChapters.findIndex((c) => c.id === meta.id);
  const prev = flatChapters[index - 1];
  const next = flatChapters[index + 1];
  if (!prev && !next) return;

  const parts = [];
  parts.push(
    prev
      ? `<a class="prev" href="#/c/${prev.id}"><small>Chapter ${String(prev.number).padStart(2, "0")}</small><b>${prev.title}</b></a>`
      : "<span></span>"
  );
  parts.push(
    next
      ? `<a class="next" href="#/c/${next.id}"><small>Chapter ${String(next.number).padStart(2, "0")}</small><b>${next.title}</b></a>`
      : "<span></span>"
  );

  const nav = document.createElement("nav");
  nav.className = "lesson-nav";
  nav.setAttribute("aria-label", "Chapter navigation");
  nav.innerHTML = parts.join("");
  article.appendChild(nav);
}

/* --------------------------------------------------------------------------
   6. Global UI: menu, reading bar, palette, keyboard
   -------------------------------------------------------------------------- */
const menuBtn = $("#menuBtn");
const sidebar = $("#sidebar");
const backdrop = $("#backdrop");

function sidebarOpen() {
  if (!sidebar) return;
  sidebar.classList.add("is-open");
  if (backdrop) backdrop.hidden = false;
  if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
}

if (menuBtn) {
  menuBtn.addEventListener("click", () => {
    if (sidebar?.classList.contains("is-open")) sidebarClose();
    else sidebarOpen();
  });
}
if (backdrop) backdrop.addEventListener("click", sidebarClose);

let rafPending = false;
function updateReadBar() {
  rafPending = false;
  const bar = $("#readBar");
  if (!bar) return;
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  const pct = max > 0 ? Math.min(100, Math.max(0, (h.scrollTop / max) * 100)) : 0;
  bar.style.width = `${pct}%`;
}

window.addEventListener(
  "scroll",
  () => {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateReadBar);
    }
  },
  { passive: true }
);

window.addEventListener("resize", updateReadBar);

/* --------------------------------- palette -------------------------------- */
const palette = $("#palette");
const paletteInput = $("#paletteInput");
const paletteResults = $("#paletteResults");
let searchIndex = null;
let indexPromise = null;
let activeIndex = 0;
let shownResults = [];

function fallbackIndex() {
  return {
    entries: [...flatChapters, ...allPages].map((item) => ({
      id: item.id,
      kind: item.kind,
      url: item.kind === "chapter" ? `#/c/${item.id}` : `#/p/${item.id}`,
      title: item.title,
      summary: item.summary || "",
      module: item.moduleLabel || "",
      sections: [],
    })),
  };
}

function loadIndex() {
  if (!indexPromise) {
    indexPromise = fetch("content/search.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : fallbackIndex()))
      .catch(() => fallbackIndex());
  }
  return indexPromise;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function highlight(text, query) {
  const safe = escapeHtml(text);
  if (!query) return safe;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return safe.replace(new RegExp(`(${escaped})`, "ig"), "<mark>$1</mark>");
}

function scoreEntry(entry, terms) {
  const haystack = [entry.title, entry.summary, ...(entry.sections || []).map((s) => `${s.h} ${s.text}`)]
    .join(" ")
    .toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (!haystack.includes(term)) return 0;
    if (entry.title.toLowerCase().includes(term)) score += 12;
    if ((entry.summary || "").toLowerCase().includes(term)) score += 4;
    score += 1;
  }
  return score;
}

function runSearch(query) {
  const q = query.trim().toLowerCase();
  if (!q) {
    shownResults = (searchIndex?.entries || []).slice(0, 8).map((e) => ({ entry: e, fragment: e.summary || "", anchor: "" }));
    renderResults(query);
    return;
  }
  const terms = q.split(/\s+/).filter(Boolean);
  const ranked = (searchIndex?.entries || [])
    .map((entry) => ({ entry, score: scoreEntry(entry, terms) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 14);

  shownResults = ranked.map(({ entry }) => {
    let fragment = entry.summary || "";
    let anchor = "";
    for (const section of entry.sections || []) {
      const text = `${section.h} ${section.text}`.toLowerCase();
      if (terms.every((t) => text.includes(t) || entry.title.toLowerCase().includes(t))) {
        fragment = section.h ? `${section.h} — ${section.text}` : section.text;
        anchor = section.anchor || "";
        break;
      }
    }
    return { entry, fragment, anchor };
  });
  renderResults(query);
}

function renderResults(query) {
  if (!paletteResults) return;
  activeIndex = 0;
  if (!shownResults.length) {
    paletteResults.innerHTML = `<p class="palette__empty">No matches for “${escapeHtml(query)}”. Try “orm”, “csrf”, “celery”, “docker”.</p>`;
    return;
  }
  paletteResults.innerHTML = shownResults
    .map(({ entry, fragment, anchor }, i) => {
      const url = anchor ? `${entry.url}#${anchor}` : entry.url;
      const label = entry.kind === "chapter" ? `Chapter · ${entry.module || ""}` : "Page";
      return `<a class="palette__item ${i === 0 ? "is-active" : ""}" href="${url}" data-i="${i}" role="option">
        <small>${escapeHtml(label)}</small>
        <b>${highlight(entry.title, query)}</b>
        ${fragment ? `<span>${highlight(fragment.slice(0, 150), query)}</span>` : ""}
      </a>`;
    })
    .join("");
}

function paintActive() {
  $$(".palette__item", paletteResults).forEach((el, i) => {
    el.classList.toggle("is-active", i === activeIndex);
    if (i === activeIndex) el.scrollIntoView({ block: "nearest" });
  });
}

async function openPalette() {
  if (!palette) return;
  palette.hidden = false;
  document.body.style.overflow = "hidden";
  if (!searchIndex) searchIndex = await loadIndex();
  if (paletteInput) {
    paletteInput.value = "";
    paletteInput.focus();
  }
  runSearch("");
}

function closePalette() {
  if (!palette) return;
  palette.hidden = true;
  document.body.style.overflow = "";
  if (paletteInput) paletteInput.blur();
}

$("#searchBtn")?.addEventListener("click", openPalette);

paletteInput?.addEventListener("input", () => runSearch(paletteInput.value));

paletteInput?.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") {
    e.preventDefault();
    activeIndex = Math.min(activeIndex + 1, shownResults.length - 1);
    paintActive();
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    activeIndex = Math.max(activeIndex - 1, 0);
    paintActive();
  } else if (e.key === "Enter") {
    e.preventDefault();
    const pick = shownResults[activeIndex];
    if (pick) {
      location.hash = pick.anchor ? `${pick.entry.url.slice(1)}#${pick.anchor}` : pick.entry.url.slice(1);
      closePalette();
    }
  }
});

palette?.addEventListener("click", (e) => {
  if (e.target === palette) closePalette();
});

paletteResults?.addEventListener("click", (e) => {
  if (e.target.closest("a")) closePalette();
});

document.addEventListener("keydown", (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (palette?.hidden) openPalette();
    else closePalette();
    return;
  }
  if (e.key === "Escape") {
    if (palette && !palette.hidden) closePalette();
    sidebarClose();
  }
  if (e.key === "/" && !typing && palette?.hidden) {
    e.preventDefault();
    openPalette();
  }
});

/* --------------------------------------------------------------------------
   7. Boot
   -------------------------------------------------------------------------- */
buildSidebar();
paintProgress();
window.addEventListener("hashchange", render);
render();

if ("requestIdleCallback" in window) {
  window.requestIdleCallback(() => loadIndex());
} else {
  setTimeout(() => loadIndex(), 1600);
}
