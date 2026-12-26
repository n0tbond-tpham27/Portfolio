// Shared helpers for the project pages. Each page file registers itself:
//   SUB.arm = { html: () => "...", mount(root, kit) { ...; return () => cleanup } };
// html() replaces the page's contents. mount() runs once it is in the document.
const SUB = {};

// Image sequences travel as one animated WebP each (work/pack.py makes them): fewer requests, same pictures.
// frameBlob("img/sub/frc/r07.webp") finds picture 7 inside img/sub/frc/r.webp and hands it back as a still.
// Pictures are given out as they arrive, coarse ones first. A frame's duration in the file is its number + 1.
const PACKS = { "img/sub/chilicola/i/": "img/sub/chilicola/i.webp", "img/sub/arm/walk-": "img/sub/arm/walk.webp",
  "img/sub/vest/d": "img/sub/vest/d.webp", "img/sub/vest/m": "img/sub/vest/m.webp" };
const unpacked = new Map();
const unpack = (file) => {
  if (unpacked.has(file)) return unpacked.get(file);
  const got = new Map(), asked = new Map(); let failed = null;
  const give = (n, blob) => { got.set(n, blob); asked.get(n)?.forEach((a) => a[0](blob)); asked.delete(n); };
  const fail = (e) => { failed = e; unpacked.delete(file); asked.forEach((l) => l.forEach((a) => a[1](e))); asked.clear(); };
  const still = (f) => {                                  // f: one ANMF chunk's contents
    const n = (f[12] | f[13] << 8 | f[14] << 16) - 1, parts = [f.slice(16)];
    const name = (o) => String.fromCharCode(...parts[0].subarray(o, o + 4));
    if (name(0) === "ALPH") parts.unshift(new Uint8Array([86, 80, 56, 88, 10, 0, 0, 0, 16, 0, 0, 0, ...f.subarray(6, 12)]));   // VP8X, with alpha
    const size = parts.reduce((t, x) => t + x.length, 4), head = new Uint8Array(12);
    head.set([82, 73, 70, 70]); new DataView(head.buffer).setUint32(4, size, true); head.set([87, 69, 66, 80], 8);   // RIFF, WEBP
    give(n, new Blob([head, ...parts], { type: "image/webp" }));
  };
  (async () => {
    const r = await fetch(file); if (!r.ok) throw new Error(file);
    const reader = r.body.getReader(); let buf = new Uint8Array(1 << 20), end = 0, at = 12;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      if (end + value.length > buf.length) { const b = new Uint8Array(Math.max(buf.length * 2, end + value.length)); b.set(buf.subarray(0, end)); buf = b; }
      buf.set(value, end); end += value.length;
      while (at + 8 <= end) {
        const n = new DataView(buf.buffer).getUint32(at + 4, true); if (at + 8 + n > end) break;
        if (buf[at] === 65 && buf[at + 3] === 70) still(buf.subarray(at + 8, at + 8 + n));   // ANMF
        at += 8 + n + (n & 1);
      }
    }
    if (asked.size) throw new Error("missing picture in " + file);
  })().catch(fail);
  const pack = { get: (n) => new Promise((ok, no) => { if (got.has(n)) ok(got.get(n)); else if (failed) no(failed); else asked.set(n, [...(asked.get(n) || []), [ok, no]]); }) };
  unpacked.set(file, pack); return pack;
};
const frameBlob = async (url) => {
  const m = url.match(/^(.*?)(\d\d)\.webp$/), file = m && PACKS[m[1]];
  return file ? unpack(file).get(+m[2]) : (await fetch(url)).blob();
};

// Live CAD models are models/<name>.webp: a one-pixel picture with the zipped .glb in a chunk of its own, because the host won't hand out .glb. work/cad/ship.py writes them.
const CAD_EXT = "webp";

const Kit = (scroller) => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const undo = [];
  const live = new Set();            // things that want a frame, only while on screen
  let raf = 0, last = 0;

  const tick = (now) => {
    raf = 0;
    const dt = last ? Math.min(50, now - last) : 16; last = now;
    let again = false;
    for (const it of live) if (it.seen && it.fn(now, dt) !== false) again = true;
    if (again) wake(); else last = 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

  const on = (el, type, fn, opt) => { el.addEventListener(type, fn, opt); undo.push(() => el.removeEventListener(type, fn, opt)); };

  // Run fn(now, dt) each frame while el is on screen. Return false from fn to sleep; call wake() to resume.
  const loop = (el, fn) => {
    const it = { fn, seen: false };
    const io = new IntersectionObserver(([e]) => { it.seen = e.isIntersecting; if (it.seen) wake(); }, { root: scroller, rootMargin: "10%" });
    io.observe(el); live.add(it);
    undo.push(() => { io.disconnect(); live.delete(it); });
    return wake;
  };

  // fn(p) with p from 0 to 1 while el (taller than the screen, with a sticky child) scrolls through.
  // The measuring happens once per layout, not per frame.
  const scrub = (el, fn, smooth = 90) => {
    let top = 0, span = 1, p = -1;
    const measure = () => {
      top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
      span = Math.max(1, el.offsetHeight - scroller.clientHeight);
    };
    const ro = new ResizeObserver(() => { measure(); wake(); });
    ro.observe(el); ro.observe(scroller.firstElementChild.parentNode === scroller ? document.getElementById("page") : el);
    undo.push(() => ro.disconnect());
    measure();
    loop(el, (now, dt) => {
      const goal = Math.min(1, Math.max(0, (scroller.scrollTop - top) / span));
      const next = p < 0 || still ? goal : p + (goal - p) * (1 - Math.exp(-dt / smooth));
      if (Math.abs(next - p) < 0.00005) return false;
      p = Math.abs(goal - next) < 0.0002 ? goal : next; fn(p);
    });
    on(scroller, "scroll", wake, { passive: true });
  };

  // An image sequence on a canvas. Loads coarse first, then fills in; show(q) takes 0 to 1.
  const frames = (canvas, urls) => {
    const ctx = canvas.getContext("2d"), got = new Array(urls.length); let want = 0, shown = -1, dead = false;
    const paint = () => {
      let i = want; for (let d = 0; d < urls.length; d++) { if (got[want - d]) { i = want - d; break; } if (got[want + d]) { i = want + d; break; } }
      const im = got[i]; if (!im || i === shown) return;
      if (canvas.width !== im.width) { canvas.width = im.width; canvas.height = im.height; }
      ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(im, 0, 0); shown = i;
    };
    const queue = []; for (let step = 16; step >= 1; step >>= 1) for (let i = 0; i < urls.length; i += step) if (!queue.includes(i)) queue.push(i);
    const pull = async () => {
      while (queue.length && !dead) {
        const i = queue.shift();
        try { const b = await frameBlob(urls[i]); const im = await createImageBitmap(b); if (dead) im.close(); else { got[i] = im; if (Math.abs(i - want) <= 16 || shown < 0) { shown = -1; paint(); } } } catch {}
      }
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); pull(); pull(); pull(); } }, { root: scroller, rootMargin: "150%" });
    io.observe(canvas);
    undo.push(() => { dead = true; io.disconnect(); got.forEach((g) => g && g.close()); });
    return { show(q) { want = Math.round(Math.min(1, Math.max(0, q)) * (urls.length - 1)); paint(); }, at(i) { want = ((i % urls.length) + urls.length) % urls.length; paint(); } };
  };

  // A live CAD model on a canvas (see cad.js). Nothing is fetched until the canvas is about a screen away.
  // Where there is no WebGL, or the file won't come, the still picture o.still takes the canvas's place and the promise gives null.
  const cad = (canvas, o) => new Promise((ok) => {
    let gone = false;
    const say = document.createElement("p"); say.className = "cadload"; say.textContent = "Loading the CAD";
    const got = (q) => { const t = q < 1 ? `Loading the CAD, ${Math.floor(q * 100)}%` : "Building it"; if (say.textContent !== t) say.textContent = t; };
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      canvas.after(say); say.style.left = canvas.offsetLeft + canvas.offsetWidth / 2 + "px"; say.style.top = canvas.offsetTop + canvas.offsetHeight / 2 + "px";
      try { const m = await import("./cad.js"); if (gone) return ok(null); undo.push(m.forget); const v = await m.open(canvas, kit, { ...o, got, url: `models/${o.model}.${CAD_EXT}` }); if (v) v.first.then(() => { canvas.classList.add("ready"); say.remove(); }); ok(v); }
      catch (err) {
        say.remove();
        if (!gone && o.still) { const im = new Image(); im.src = o.still; im.alt = canvas.getAttribute("aria-label") || ""; im.className = "cadstill"; canvas.replaceWith(im); }
        if (!gone) console.warn("CAD viewer:", err.message); ok(null);
      }
    }, { root: scroller, rootMargin: "110%" });
    io.observe(canvas); undo.push(() => { gone = true; io.disconnect(); });
  });

  // A silent film that runs while it can be seen. Its button and a tap on it stop and start it. small is for screens that can't show more.
  const film = (v, b, src, small = src) => {
    let off = still, seen = false; const wide = Math.min(innerWidth, 1.78 * innerHeight) * Math.min(2, devicePixelRatio || 1) > 1100;
    const go = () => { b.textContent = off ? "Play" : "Pause"; if (seen && !off) { if (!v.src) v.src = wide ? src : small; v.play().catch(() => {}); } else v.pause(); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { root: scroller, rootMargin: "15%" });
    io.observe(v); undo.push(() => { io.disconnect(); v.pause(); v.removeAttribute("src"); v.load(); });
    for (const x of [b, v]) on(x, "click", () => { off = !off; go(); });
    go();
  };

  const kit = { still, on, loop, wake, scrub, frames, cad, film, scroller, later: (fn) => undo.push(fn), end() { cancelAnimationFrame(raf); live.clear(); undo.splice(0).forEach((f) => f()); } };
  return kit;
};
