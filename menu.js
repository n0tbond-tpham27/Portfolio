// The pictures in the menu and at the end of a page. cut: it has a clear ground; the others are whole photographs.
const PICS = {
  code: { src: "img/ui/i-code.webp", w: 1600, h: 900 },
  scrimyard: { src: "img/ui/i-scrimyard.webp", w: 1600, h: 900 },
  photos: { src: "img/ui/i-photos.webp", w: 1800, h: 1012 },
  robokids: { src: "img/ui/i-robokids.webp", w: 1600, h: 729, cut: 1 },
  keyboard: { src: "img/ui/i-keyboard.webp", w: 1600, h: 498, cut: 1 },
  thinkpad: { src: "img/ui/i-thinkpad.webp", w: 1265, h: 1253, cut: 1 },
  arm: { src: "img/ui/i-arm.webp", w: 1600, h: 825, cut: 1 },
  vest: { src: "img/ui/i-vest.webp", w: 1400, h: 1170, cut: 1 },
  concept: { src: "img/ui/i-concept.webp", w: 1245, h: 801, cut: 1 },
  chilicola: { src: "img/ui/i-chilicola.webp", w: 1023, h: 890, cut: 1 },
  frc: { src: "img/ui/i-frc.webp", w: 1364, h: 1183, cut: 1 },
};

// The shell around the pages: the menu, the bar on top of a page, "On this page", and the tape
// that is pulled out along the bottom while you read. app.js says when a page opens and closes.

const Shell = (() => {
  const el = (id) => document.getElementById(id);
  const sheet = el("sheet"), page = el("page"), bar = el("pagebar"), menu = el("menu"), menuBtn = el("menuBtn"),
    toc = el("toc"), tocBtn = el("tocBtn"), tocNow = el("tocNow"), prev = el("prev"), next = el("next"),
    out = document.querySelector("#strip .out"), hold = document.querySelector("#strip .hold"), reel = document.querySelector("#strip .reel");
  const behind = [el("stage"), el("rows"), sheet, bar];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let name = "", marks = [], here = null, menuOpen = false, wasInert = [];

  /* ---------- the menu: the names, and the photograph of the one you point at ---------- */

  menu.innerHTML = `<a class="home" href="#floor">Bond Pham</a>
    <div class="shots" aria-hidden="true">${MENU.map((m) => { const p = PICS[m.id]; return `<div class="shot${p.cut ? "" : " photo"}"><div class="win"><img data-src="${p.src}" width="${p.w}" height="${p.h}" alt="" decoding="async" draggable="false"></div></div>`; }).join("")}</div>
    <ul class="index">${MENU.map((m) => `<li><a href="#${m.id}"><span class="name"><span>${PAGES[m.id].title}</span></span><span class="vh">, ${m.words}</span></a></li>`).join("")}</ul>
    <p class="words" aria-hidden="true"></p>
    <div class="foot"><a href="#about">About</a><a href="#contact">Contact</a><a href="#projects">Projects<span class="w">, as a list</span></a>
      <a href="${PHOTO_INSTAGRAM.url}" target="_blank" rel="noopener" aria-label="Photographs on Instagram, ${PHOTO_INSTAGRAM.handle}">${PHOTO_INSTAGRAM.handle}</a></div>`;
  menu.style.setProperty("--n", MENU.length);               // the names are as big as their number allows
  const list = menu.querySelector(".index"), rowsOf = [...list.children], words = menu.querySelector(".words"), shots = menu.querySelector(".shots");
  const links = [...list.querySelectorAll("a"), ...menu.querySelectorAll(".foot a")], stops = [menu.querySelector(".home"), menuBtn, ...links];
  const pics = [...menu.querySelectorAll(".shot")].map((el) => ({ el, win: el.firstChild, img: el.querySelector("img") }));
  const narrow = matchMedia("(max-width: 760px)");
  let on = -1;

  // The reveal is the one in Codrops' RapidImageHoverMenu (MIT, vendor/codrops-LICENSE.txt): a window slides in from
  // one side while the picture in it slides in from the other, so the picture stands still and is uncovered.
  // Here it runs up and down, the way the list is read, and the picture leaving goes out ahead of it.
  function reveal(p, dir, quick) {
    gsap.killTweensOf([p.win, p.img]); p.el.style.visibility = "visible";
    if (quick || calm.matches) return gsap.set([p.win, p.img], { yPercent: 0 });
    gsap.timeline({ defaults: { duration: .46, ease: "power3.out" } })
      .fromTo(p.win, { yPercent: 100 * dir }, { yPercent: 0 })
      .fromTo(p.img, { yPercent: -100 * dir }, { yPercent: 0 }, 0);
  }
  function cover(p, dir) {
    gsap.killTweensOf([p.win, p.img]);
    const gone = () => { p.el.style.visibility = "hidden"; };
    if (calm.matches) return gone();
    gsap.timeline({ defaults: { duration: .46, ease: "power3.out" }, onComplete: gone })
      .to(p.win, { yPercent: -100 * dir }).to(p.img, { yPercent: 100 * dir }, 0);
  }
  function pick(i, quick) {
    if (i === on) return;
    const was = on, dir = i > was ? 1 : -1; on = i;
    if (was >= 0) { rowsOf[was].classList.remove("on"); if (quick) pics[was].el.style.visibility = "hidden"; else cover(pics[was], dir); }
    rowsOf[i].classList.add("on"); words.textContent = MENU[i].words;
    reveal(pics[i], dir, quick); api.lift?.(MENU[i].id);
  }
  rowsOf.forEach((li, i) => {
    const a = li.firstChild;
    a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") pick(i); });
    a.addEventListener("focus", () => { if (a.matches(":focus-visible")) { if (narrow.matches) toRow(i); pick(i); } });
  });
  // On a phone the list itself scrolls, and the name that reaches the line under the picture is the one shown.
  const rowH = () => rowsOf[1].offsetTop - rowsOf[0].offsetTop;
  const toRow = (i) => { list.scrollTop = i * rowH(); };
  list.addEventListener("scroll", () => { if (menuOpen && narrow.matches) pick(Math.min(MENU.length - 1, Math.max(0, Math.round(list.scrollTop / rowH())))); }, { passive: true });

  // The picture gives a little against the hand. The loop stops when it has caught up.
  const lerp = (a, b, n) => (1 - n) * a + n * b;
  let gx = 0, gy = 0, dx = 0, dy = 0, turning = 0;
  function drift() {
    dx = lerp(dx, gx, .08); dy = lerp(dy, gy, .08);
    shots.style.transform = `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0)`;
    turning = menuOpen && Math.abs(dx - gx) + Math.abs(dy - gy) > .1 ? requestAnimationFrame(drift) : 0;
  }
  menu.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || calm.matches) return;
    gx = (e.clientX / innerWidth - .5) * -22; gy = (e.clientY / innerHeight - .5) * -22;
    if (!turning) turning = requestAnimationFrame(drift);
  }, { passive: true });

  const fetchPics = () => pics.forEach((p) => { if (!p.img.src) { p.img.src = p.img.dataset.src; p.img.decode().catch(() => {}); } });
  function openMenu() {
    if (menuOpen) return;
    closeToc(); menuOpen = true; fetchPics();
    for (const a of links) a.removeAttribute("aria-current");
    links.find((a) => a.getAttribute("href") === "#" + name)?.setAttribute("aria-current", "page");
    const at = Math.max(0, MENU.findIndex((m) => m.id === (PICS[name] ? name : api.near?.())));
    wasInert = behind.map((b) => b.inert); behind.forEach((b) => { b.inert = true; });
    menu.hidden = false; document.body.classList.add("menued"); api.floor?.(true);
    if (narrow.matches) toRow(at); else list.scrollTop = 0;
    if (on >= 0) { rowsOf[on].classList.remove("on"); pics[on].el.style.visibility = "hidden"; on = -1; }
    menu.getBoundingClientRect();
    menu.classList.add("open"); pick(at);
    if (!calm.matches) gsap.fromTo(menu.querySelectorAll(".name > span"), { yPercent: 104 }, { yPercent: 0, duration: .55, ease: "expo.out", stagger: .018, overwrite: true });
    menuBtn.textContent = "Close"; menuBtn.setAttribute("aria-expanded", "true");
    if (menuBtn.matches(":focus-visible")) links[at].focus({ preventScroll: true });
  }
  function closeMenu(focus = true) {
    if (!menuOpen) return;
    menuOpen = false;
    behind.forEach((b, i) => { b.inert = wasInert[i]; });
    menu.classList.remove("open"); document.body.classList.remove("menued"); api.floor?.(false);
    menuBtn.textContent = "Menu"; menuBtn.setAttribute("aria-expanded", "false");
    if (focus) menuBtn.focus({ preventScroll: true });
    setTimeout(() => { if (!menuOpen) menu.hidden = true; }, calm.matches ? 0 : 220);
  }
  menuBtn.addEventListener("click", () => (menuOpen ? closeMenu() : openMenu()));
  menu.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a && !a.target) closeMenu(false); });
  // Nothing behind the menu scrolls while it is open.
  const still = (e) => { if (!e.target.closest(".index") || list.scrollHeight <= list.clientHeight) e.preventDefault(); };
  menu.addEventListener("wheel", still, { passive: false });
  menu.addEventListener("touchmove", still, { passive: false });

  addEventListener("keydown", (e) => {
    if (!menuOpen) return;
    e.stopImmediatePropagation();                         // the pages listen for keys too
    const back = e.key === "ArrowUp" || e.key === "ArrowLeft";
    if (e.key === "Escape") { e.preventDefault(); closeMenu(); }
    else if (/^Arrow/.test(e.key)) {
      const i = links.indexOf(document.activeElement);
      e.preventDefault(); links[i < 0 ? on : (i + (back ? -1 : 1) + links.length) % links.length].focus({ focusVisible: true, preventScroll: true });
    } else if (e.key === "Tab") {
      const i = stops.indexOf(document.activeElement);
      e.preventDefault(); stops[(i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus({ focusVisible: true, preventScroll: true });
    }
  }, true);

  /* ---------- on this page: the page's own headings ---------- */

  // Where a heading comes up. One inside a pinned scene comes up when its scene does; where several take
  // turns in one scene, data-at says how far through (0 to 1), otherwise they share it evenly.
  function survey() {
    if (!name) return;
    const base = sheet.getBoundingClientRect().top - sheet.scrollTop, pins = new Map();
    const heads = [...page.querySelectorAll("h2, h3")].filter((h) => h.textContent.trim() && !h.closest(".vh, dialog, [hidden]"));
    marks = heads.map((h) => {
      let pin = null;
      for (let n = h.parentElement; n && n !== page; n = n.parentElement) if (getComputedStyle(n).position === "sticky") { pin = n; break; }
      const m = { h, pin, text: h.textContent.trim(), y: 0 };
      if (!pin) m.y = h.getBoundingClientRect().top - base - bar.offsetHeight - 24;
      else { if (!pins.has(pin)) pins.set(pin, []); pins.get(pin).push(m); }
      return m;
    });
    for (const [pin, list] of pins) {
      const scene = pin.parentElement.getBoundingClientRect(), span = Math.max(0, scene.height - sheet.clientHeight);
      list.forEach((m, i) => {
        const at = m.h.closest("[data-at]")?.dataset.at;
        const q = at != null ? +at + .012 : list.length > 1 ? .02 + .96 * i / (list.length - 1) : 0;
        m.y = scene.top - base + (q ? q * span : 2);
      });
    }
    marks.sort((a, b) => a.y - b.y);
    if (marks.length) marks[0].y = Math.min(marks[0].y, 0);
    tocBtn.hidden = marks.length < 2;
    here = null; follow();
  }
  function follow() {
    const y = sheet.scrollTop + sheet.clientHeight * .1; let now = marks[0];
    for (const m of marks) if (m.y <= (m.pin ? sheet.scrollTop + 4 : y) && (m === now || m.y - now.y > 4)) now = m;
    if (now === here) return;
    here = now; tocNow.textContent = !now ? "" : now.text === el("here").textContent ? "On this page" : now.text;
    if (!toc.hidden) markToc();
  }
  function markToc() {
    toc.querySelectorAll("button").forEach((b, i) => { if (marks[i] === here) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  }
  function openToc() {
    survey();
    const row = (a) => (a.hidden ? "" : `<a href="${a.getAttribute("href")}"><span>${a === prev ? "Previous" : "Next"}</span> ${a.dataset.title}</a>`);
    toc.innerHTML = `<ol>${marks.map((m) => `<li><button type="button"></button></li>`).join("")}</ol><p class="along">${row(prev)}${row(next)}</p>`;
    toc.querySelectorAll("button").forEach((b, i) => {
      b.textContent = marks[i].text;
      b.addEventListener("click", () => { const m = marks[i]; closeToc(false); go(m); });
    });
    toc.style.setProperty("--left", tocBtn.getBoundingClientRect().left + "px"); bar.classList.add("listing");
    markToc(); toc.hidden = false; toc.getBoundingClientRect(); toc.classList.add("open");
    tocBtn.setAttribute("aria-expanded", "true");
    const at = toc.querySelector("[aria-current]") || toc.querySelector("button"); at.scrollIntoView({ block: "center" }); at.focus({ preventScroll: true });
  }
  function closeToc(focus = false) {
    if (toc.hidden) return;
    toc.hidden = true; toc.classList.remove("open"); bar.classList.remove("listing"); tocBtn.setAttribute("aria-expanded", "false");
    if (focus) tocBtn.focus({ preventScroll: true });
  }
  function go(m) {
    const near = Math.abs(m.y - sheet.scrollTop) < sheet.clientHeight * 1.5;
    sheet.scrollTo({ top: Math.max(0, m.y), behavior: near && !calm.matches ? "smooth" : "instant" });
    m.h.tabIndex = -1; m.h.focus({ preventScroll: true });
    if (document.activeElement !== m.h) setTimeout(() => m.h.focus({ preventScroll: true }), 600);   // its scene has to come round first
  }
  tocBtn.addEventListener("click", () => (toc.hidden ? openToc() : closeToc(true)));
  document.addEventListener("pointerdown", (e) => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });
  toc.addEventListener("click", (e) => { if (e.target.closest("a")) closeToc(); });
  addEventListener("keydown", (e) => {
    if (toc.hidden) return;
    const all = [...toc.querySelectorAll("button, a")], i = all.indexOf(document.activeElement);
    if (e.key === "Escape") closeToc(true);
    else if (e.key === "ArrowDown") all[(i + 1) % all.length].focus();
    else if (e.key === "ArrowUp") all[(i - 1 + all.length) % all.length].focus();
    else { if (e.key === "Tab" && ((e.shiftKey && i === 0) || (!e.shiftKey && i === all.length - 1))) { e.preventDefault(); closeToc(true); } return; }
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  /* ---------- reading pulls the tape ---------- */

  let asked = 0, full = 1, width = 0, last = -1;
  const api = { reel: null };
  function progress(now) {
    if (now !== true) { asked = 0; follow(); }
    const r = api.reel; if (!r || !name) return;
    const x = r.from + (r.to - r.from) * Math.min(1, Math.max(0, sheet.scrollTop / full));
    if (now !== true && Math.abs(x - last) < .1) return;
    last = x; const d = width - x - r.inside;
    out.style.transform = `translate3d(${-d}px,0,0)`; hold.style.transform = `translate3d(${d}px,0,0)`;
    reel.style.transform = `translate3d(${x}px,0,0)`;
  }
  sheet.addEventListener("scroll", () => { if (!asked) asked = requestAnimationFrame(progress); }, { passive: true });
  const measure = () => {
    full = Math.max(1, sheet.scrollHeight - sheet.clientHeight); width = sheet.clientWidth; survey(); progress(true); };
  let late = 0;
  new ResizeObserver(() => { clearTimeout(late); late = setTimeout(measure, 120); }).observe(page);
  addEventListener("resize", () => { closeToc(); clearTimeout(late); late = setTimeout(measure, 160); });

  /* ---------- called by app.js ---------- */

  api.progress = (now) => { width = innerWidth; progress(now); };
  api.page = (id, title) => {
    closeToc(); name = id; here = null; marks = [];
    el("here").textContent = title; bar.dataset.id = id;
    const n = order.indexOf(id), link = (a, to) => {
      a.hidden = !to; if (!to) return;
      a.href = "#" + to; a.dataset.title = a.title = PAGES[to].title; a.setAttribute("aria-label", `${a === prev ? "Previous" : "Next"}: ${PAGES[to].title}`);
    };
    link(prev, n > 0 && order[n - 1]); link(next, n >= 0 && order[n + 1]);
    tocBtn.hidden = true; tocNow.textContent = "";
    clearTimeout(late); late = setTimeout(measure, 60);
  };
  api.show = () => { bar.hidden = false; bar.getBoundingClientRect(); bar.classList.add("open"); document.body.classList.add("paged"); measure(); };
  api.hide = () => { closeToc(); name = ""; bar.classList.remove("open"); document.body.classList.remove("paged"); setTimeout(() => { if (!name) bar.hidden = true; }, 420); };

  // The menu's pictures are fetched and decoded when the browser is idle, so it opens at once.
  addEventListener("tapein", () => (window.requestIdleCallback || setTimeout)(fetchPics));   // app.js says when the tape is in
  return api;
})();
