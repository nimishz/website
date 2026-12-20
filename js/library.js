/* ==========================================================================
   My library (used only on library.html)
   1. Non-fiction bookcase: topic tabs; click a spine to pull it out and open
      its notes under the shelf.
   2. Fiction shelf: the section stays put while you scroll, and each novel
      in turn steps off the shelf, turns to show its cover, and its notes
      slide in beside it.
   Every spine gets its own height, width, color, style and number here,
   so you don't need to edit this file to add books; see the notes in
   library.html.
   ========================================================================== */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Repeating patterns so neighbouring books never look alike
  const COLORS = ["forest", "terracotta", "navy", "mustard", "plum", "cream", "oxblood", "teal", "sage", "charcoal", "apricot"];
  const FICTION_COLORS = ["navy", "cream", "oxblood", "teal", "mustard", "forest", "plum", "charcoal", "terracotta", "sage", "apricot"];
  const HEIGHTS = [0.92, 0.82, 1, 0.87, 0.78, 0.95, 0.85, 0.9, 0.8, 0.97, 0.84, 0.93];
  const WIDTHS = [54, 46, 60, 50, 64, 48, 56, 52, 62, 46, 58, 50];
  const STYLES = ["style-plate", "style-bands", "style-dark"];
  const TINTS = ["tint-sage", "tint-apricot", "tint-lilac", "tint-butter"];

  const text = (el) => (el ? el.textContent.trim() : "");
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  /* Shared: give one spine its size, color, style and number */
  function dressSpine(book, spine, i, { palette, offset = 0, label }) {
    const title = text(book.querySelector(".spine-title"));
    const authorEl = book.querySelector(".spine-author");
    const author = text(authorEl);
    const color = (book.dataset.color || palette[i % palette.length]).trim().toLowerCase();

    let width = WIDTHS[(i + offset) % WIDTHS.length];
    if (title.length > 22) width = Math.max(width, 60); // long titles need a wider spine
    book.style.setProperty("--w", width + "px");
    book.style.setProperty("--hf", HEIGHTS[(i + offset) % HEIGHTS.length]);
    book.style.setProperty("--i", i);
    book.classList.add(STYLES[(i + offset) % STYLES.length]);
    book.dataset.colorClass = "spine-" + color;
    spine.classList.add("spine-" + color);

    // Like a real spine, show only the surname; the notes show the full name
    book.dataset.author = author;
    if (authorEl) authorEl.textContent = author.split(/\s+/).pop();

    const num = document.createElement("span");
    num.className = "spine-num";
    num.setAttribute("aria-hidden", "true");
    num.textContent = String(i + 1).padStart(2, "0");
    spine.prepend(num);

    spine.setAttribute("aria-label", title + (author ? " by " + author : "") + ": " + label);
    return { title, author };
  }

  // Move focus between spines with the left/right arrow keys
  function arrowKeys(container, getBooks, spineOf) {
    container.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const book = e.target.closest("li");
      const list = getBooks();
      const next = list[list.indexOf(book) + (e.key === "ArrowRight" ? 1 : -1)];
      if (next) {
        e.preventDefault();
        spineOf(next).focus();
      }
    });
  }

  /* ======================================================================
     1. NON-FICTION BOOKCASE
     ====================================================================== */
  function initBookcase(bookcase) {
    const shelf = bookcase.querySelector(".shelf");
    const books = Array.from(bookcase.querySelectorAll(".book"));
    const filtersEl = bookcase.querySelector("[data-shelf-filters]");
    const countEl = bookcase.querySelector("[data-book-count]");
    const panel = bookcase.querySelector("[data-book-panel]");
    if (!books.length || !panel) return;

    const topicOf = (book) => (book.dataset.topic || "").trim();
    const spineOf = (book) => book.querySelector(".book-spine");

    /* ---------- Dress each spine ---------- */
    books.forEach((book, i) => {
      const spine = spineOf(book);
      dressSpine(book, spine, i, { palette: COLORS, label: "open my notes" });
      spine.setAttribute("aria-controls", panel.id);
      spine.setAttribute("aria-expanded", "false");
      spine.addEventListener("click", () => {
        if (book.classList.contains("is-open")) close();
        else open(book);
      });
    });

    if (countEl) countEl.textContent = "· " + books.length + (books.length === 1 ? " book" : " books");

    /* ---------- Topic tabs ---------- */
    const topics = [];
    books.forEach((book) => {
      const t = topicOf(book);
      if (t && !topics.includes(t)) topics.push(t);
    });

    function addTab(label, count) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shelf-filter";
      btn.dataset.topic = label;
      btn.setAttribute("aria-pressed", String(label === "All"));
      btn.append(label);
      const sup = document.createElement("sup");
      sup.textContent = count;
      btn.append(sup);
      btn.addEventListener("click", () => setTopic(label));
      filtersEl.append(btn);
    }

    if (filtersEl && topics.length > 1) {
      addTab("All", books.length);
      topics.forEach((t) => addTab(t, books.filter((b) => topicOf(b) === t).length));
    }

    const visibleBooks = () => books.filter((b) => !b.classList.contains("is-hidden"));

    function setTopic(topic) {
      filtersEl.querySelectorAll(".shelf-filter").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.topic === topic));
      });
      books.forEach((book) => {
        book.classList.toggle("is-hidden", topic !== "All" && topicOf(book) !== topic);
      });
      if (current && current.classList.contains("is-hidden")) close(false);
      else if (current) updatePosition();
    }

    /* ---------- Notes panel ---------- */
    const card = panel.querySelector(".book-panel-card");
    const cover = panel.querySelector(".panel-cover");
    const body = panel.querySelector(".panel-body");
    const tag = panel.querySelector(".post-tag");
    const statusEl = panel.querySelector(".panel-status");
    const titleEl = panel.querySelector(".panel-title");
    const authorEl = panel.querySelector(".panel-author");
    const notesEl = panel.querySelector(".panel-notes");
    const positionEl = panel.querySelector(".panel-position");
    const steps = Array.from(panel.querySelectorAll(".panel-step"));
    let current = null;

    function updatePosition() {
      const vis = visibleBooks();
      const idx = vis.indexOf(current);
      positionEl.textContent = idx >= 0 ? "Book " + (idx + 1) + " of " + vis.length : "";
      steps.forEach((btn) => { btn.disabled = vis.length < 2; });
    }

    function replay(el) {
      el.classList.remove("is-turning");
      void el.offsetWidth; // restart the animation
      el.classList.add("is-turning");
    }

    function fill(book) {
      const topic = topicOf(book);
      const title = text(book.querySelector(".spine-title"));
      const author = book.dataset.author || "";

      cover.className = "panel-cover " + book.dataset.colorClass;
      cover.querySelector(".panel-cover-topic").textContent = topic;
      cover.querySelector(".panel-cover-title").textContent = title;
      cover.querySelector(".panel-cover-author").textContent = author;

      tag.textContent = topic;
      tag.className = "post-tag " + TINTS[Math.max(0, topics.indexOf(topic)) % TINTS.length];
      tag.hidden = !topic;
      statusEl.textContent = book.dataset.status || "";
      titleEl.textContent = title;
      authorEl.textContent = author ? "by " + author : "";

      const notes = book.querySelector(".book-notes");
      notesEl.replaceChildren(...(notes ? Array.from(notes.children, (n) => n.cloneNode(true)) : []));

      updatePosition();
      replay(cover);
      replay(body);
    }

    // Scroll just enough to show the notes, without hiding the shelf when possible
    function bringIntoView() {
      const header = document.querySelector(".site-header");
      const top = (header ? header.offsetHeight : 72) + 16;
      const r = card.getBoundingClientRect();
      const needed = r.top + card.offsetHeight - (window.innerHeight - 24);
      const delta = Math.min(needed, r.top - top);
      if (delta > 0) window.scrollBy({ top: delta, behavior: reduceMotion ? "auto" : "smooth" });
    }

    function open(book, { moveFocus = true } = {}) {
      if (current) {
        current.classList.remove("is-open");
        spineOf(current).setAttribute("aria-expanded", "false");
      }
      current = book;
      book.classList.add("is-open");
      spineOf(book).setAttribute("aria-expanded", "true");
      shelf.classList.add("has-open");
      fill(book);

      panel.classList.add("is-open");
      panel.inert = false;
      panel.removeAttribute("aria-hidden");

      if (moveFocus) {
        titleEl.focus({ preventScroll: true });
        requestAnimationFrame(bringIntoView);
      }
    }

    function close(returnFocus = true) {
      if (!current) return;
      const book = current;
      current = null;
      book.classList.remove("is-open");
      spineOf(book).setAttribute("aria-expanded", "false");
      shelf.classList.remove("has-open");
      panel.classList.remove("is-open");
      panel.inert = true;
      panel.setAttribute("aria-hidden", "true");
      if (returnFocus && !book.classList.contains("is-hidden")) spineOf(book).focus();
    }

    panel.inert = true;
    panel.setAttribute("aria-hidden", "true");
    panel.querySelector(".panel-close").addEventListener("click", () => close());

    steps.forEach((btn) => {
      btn.addEventListener("click", () => {
        const vis = visibleBooks();
        if (!current || vis.length < 2) return;
        const idx = vis.indexOf(current);
        const next = vis[(idx + Number(btn.dataset.step) + vis.length) % vis.length];
        open(next, { moveFocus: false });
      });
    });

    /* ---------- Keyboard ---------- */
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && current) close();
    });
    arrowKeys(shelf, visibleBooks, spineOf);

    /* ---------- Books rise onto the shelf when it scrolls into view ---------- */
    if (!reduceMotion && "IntersectionObserver" in window) {
      bookcase.classList.add("is-ready");
      const io = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        io.disconnect();
        setTimeout(() => {
          bookcase.classList.add("is-entering", "is-shelved");
          setTimeout(() => bookcase.classList.remove("is-entering"), books.length * 60 + 800);
        }, 250);
      }, { threshold: 0.2 });
      io.observe(shelf);
    }
  }

  /* ======================================================================
     2. FICTION SHELF: books step off the shelf as you scroll
     ====================================================================== */
  function initFiction(section) {
    const scroller = section.querySelector("[data-fiction]");
    const stage = section.querySelector(".fiction-stage");
    const room = section.querySelector(".fiction-room");
    const shelfEl = section.querySelector(".fiction-shelf");
    const booksEl = section.querySelector(".fiction-books");
    const books = Array.from(section.querySelectorAll(".fbook"));
    const spot = section.querySelector(".fiction-spot");
    const cover = section.querySelector(".fiction-cover");
    const card = section.querySelector(".fiction-card");
    const dotsEl = section.querySelector("[data-fiction-dots]");
    const countEl = section.querySelector("[data-fiction-count]");
    if (!scroller || !stage || !books.length || !cover || !card) return;

    const header = document.querySelector(".site-header");
    const spineOf = (book) => book.querySelector(".book-spine");
    const N = books.length;

    // Scroll budget: a short pause before the first book, one "unit" per book, a pause at the end
    const LEAD = 0.35;
    const TAIL = 0.3;
    let unit = 600;
    let headerH = 72;
    let active = -1;
    let ticking = false;

    /* ---------- Dress each spine + build the jump dots ---------- */
    const dots = [];
    books.forEach((book, i) => {
      const spine = spineOf(book);
      const { title } = dressSpine(book, spine, i, { palette: FICTION_COLORS, offset: 5, label: "show my notes" });
      spine.addEventListener("click", () => jumpTo(i, true));

      if (dotsEl) {
        const li = document.createElement("li");
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "fiction-dot";
        dot.setAttribute("aria-label", "Book " + (i + 1) + ": " + title);
        dot.addEventListener("click", () => jumpTo(i, false));
        li.append(dot);
        dotsEl.append(li);
        dots.push(dot);
      }
    });
    if (countEl) countEl.textContent = "· " + N + (N === 1 ? " book" : " books");

    /* ---------- Cover + notes card ---------- */
    const coverTopic = cover.querySelector(".panel-cover-topic");
    const coverTitle = cover.querySelector(".panel-cover-title");
    const coverAuthor = cover.querySelector(".panel-cover-author");
    const stepEl = card.querySelector(".fiction-step");
    const tag = card.querySelector(".post-tag");
    const statusEl = card.querySelector(".panel-status");
    const titleEl = card.querySelector(".fiction-card-title");
    const authorEl = card.querySelector(".panel-author");
    const notesEl = card.querySelector(".panel-notes");

    function fill(i) {
      const book = books[i];
      const genre = (book.dataset.genre || "").trim();
      const title = text(book.querySelector(".spine-title"));
      const author = book.dataset.author || "";
      const img = (book.dataset.cover || "").trim();

      cover.className = "panel-cover fiction-cover " + book.dataset.colorClass + (img ? " has-image" : "");
      cover.style.backgroundImage = img
        ? 'linear-gradient(90deg, rgba(0,0,0,.32) 0, rgba(0,0,0,.08) 5%, rgba(0,0,0,0) 12%), url("' + img.replace(/"/g, "%22") + '")'
        : "";
      coverTopic.textContent = genre;
      coverTitle.textContent = title;
      coverAuthor.textContent = author;

      stepEl.textContent = "Book " + (i + 1) + " of " + N;
      tag.textContent = genre;
      tag.className = "post-tag " + TINTS[i % TINTS.length];
      tag.hidden = !genre;
      statusEl.textContent = book.dataset.status || "";
      titleEl.textContent = title;
      authorEl.textContent = author ? "by " + author : "";
      const notes = book.querySelector(".book-notes");
      notesEl.replaceChildren(...(notes ? Array.from(notes.children, (n) => n.cloneNode(true)) : []));
    }

    /* ---------- How far "out" the current book is (0 = on the shelf, 1 = in your hands) ---------- */
    const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    function phase(t) {
      if (t < 0.08 || t > 0.95) return 0;            // resting on the shelf
      if (t < 0.38) return ease((t - 0.08) / 0.3);   // stepping off
      if (t <= 0.68) return 1;                       // held up to read
      return ease((0.95 - t) / 0.27);                // going back
    }

    function layout() {
      headerH = header ? header.offsetHeight : 72;
      unit = Math.max(window.innerHeight * 0.85, 520);
      scroller.style.height = Math.round(stage.offsetHeight + (LEAD + N + TAIL) * unit) + "px";
    }

    function render() {
      ticking = false;
      const vh = window.innerHeight;
      const r = scroller.getBoundingClientRect();

      // Zoom in a little as the shelf arrives
      const q = clamp((vh - r.top) / Math.max(1, vh - headerH), 0, 1);
      shelfEl.style.setProperty("--zoom", reduceMotion ? 1 : (0.9 + 0.1 * (1 - Math.pow(1 - q, 3))).toFixed(4));

      const x = (headerH - r.top) / unit - LEAD;
      const inRange = x >= 0 && x < N;
      const i = clamp(Math.floor(x), 0, N - 1);
      let e = inRange ? phase(x - i) : 0;
      if (reduceMotion) e = e > 0.5 ? 1 : 0;

      if (i !== active) {
        active = i;
        fill(i);
      }

      // The rest of the shelf softens while a book is out
      booksEl.style.filter = e > 0.001 ? "blur(" + (e * 4).toFixed(2) + "px)" : "";
      booksEl.style.opacity = String(1 - 0.35 * e);
      books.forEach((b, k) => b.classList.toggle("is-out", k === active && e > 0.06));

      if (e <= 0.001) {
        cover.style.opacity = "0";
        cover.style.transform = "";
      } else {
        // Fly the cover from the spine's spot on the shelf to its place, turning it face-on
        const sr = spineOf(books[active]).getBoundingClientRect();
        const pr = spot.getBoundingClientRect();
        const cw = cover.offsetWidth;
        const ch = cover.offsetHeight;
        const cx = pr.left + cover.offsetLeft + cw / 2;
        const cy = pr.top + cover.offsetTop + ch / 2;
        const k = 1 - e;
        const s0 = sr.height / ch;
        const dx = (sr.left + sr.width / 2 - cx) * k;
        const dy = (sr.top + sr.height / 2 - cy) * k - Math.sin(Math.PI * e) * 36;
        const scale = s0 + (1 - s0) * e;
        cover.style.transform =
          "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0) perspective(1100px) rotateY(" +
          (84 * k).toFixed(2) + "deg) scale(" + scale.toFixed(4) + ")";
        cover.style.opacity = String(clamp(e / 0.06, 0, 1));
      }

      const reading = e >= 0.98;
      room.classList.toggle("has-out", e > 0.001);
      room.classList.toggle("is-reading", reading);
      card.inert = !reading;
      card.setAttribute("aria-hidden", String(!reading));
      dots.forEach((d, k) => {
        if (inRange && k === active) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
    }

    const requestRender = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(render);
      }
    };

    // Scroll to the middle of a book's turn; spines also move focus to its notes
    function jumpTo(i, moveFocus) {
      const top = window.scrollY + scroller.getBoundingClientRect().top - headerH + (LEAD + i + 0.53) * unit;
      window.scrollTo({ top: Math.round(top), behavior: reduceMotion ? "auto" : "smooth" });
      if (!moveFocus) return;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        render();
        if (!card.inert) titleEl.focus({ preventScroll: true });
      };
      if ("onscrollend" in window) window.addEventListener("scrollend", finish, { once: true });
      setTimeout(finish, reduceMotion ? 50 : 1200);
    }

    arrowKeys(booksEl, () => books, spineOf);

    room.classList.add("is-live");
    layout();
    render();
    window.addEventListener("scroll", requestRender, { passive: true });
    window.addEventListener("resize", () => { layout(); requestRender(); });
    window.addEventListener("load", () => { layout(); requestRender(); });
  }

  document.querySelectorAll(".bookcase").forEach(initBookcase);
  document.querySelectorAll("[data-fiction-section]").forEach(initFiction);
})();
