{
const DIR = "img/sub/photos/";
const D6 = "Canon EOS 6D Mark II", M10 = "Canon EOS M10", D70 = "Canon EOS 70D";
// Every number below is read from the file's own EXIF.
const SHOTS = [
  { id: "balloons", w: 2400, h: 1200, sw: 1100, cls: "full", title: "Five balloons, right way up.", cam: D6, exp: ["1/400 s", "f/4", "ISO 100", "24 mm"], date: "21 February 2026",
    alt: "Five hot-air balloons over a valley of dark hills. The picture is black and white except for the red balloons." },
  { id: "coast", w: 2400, h: 1350, sw: 1100, cls: "a", title: "Basalt columns, and four people under two umbrellas.", cam: M10, exp: ["1/100 s", "f/6.3", "ISO 100", "45 mm"], date: "31 August 2024",
    alt: "A headland of basalt columns in dark teal water, seen from above. Small figures with umbrellas sit on the rocks." },
  { id: "bee", w: 2400, h: 1200, sw: 1100, cls: "b", title: "A bee on a sunflower, 23 minutes before the pond.", cam: D6, exp: ["1/250 s", "f/8", "ISO 400", "105 mm"], date: "13 February 2026",
    alt: "A striped bee head down among the florets of a sunflower, petals lit from behind." },
  { id: "pond", w: 1069, h: 1900, sw: 760, cls: "c", title: "Lotus pond, low sun.", note: "The rays around the sun are diffraction, the same bending that spoils a very small pinhole. At f/22 the opening in the lens is only 1.3 mm wide, and its straight edges pull the light into a star.", cam: D6, exp: ["1/60 s", "f/22", "ISO 800", "28 mm"], date: "13 February 2026",
    alt: "Low sun through trees over a pond full of lotus leaves, with banana leaves on the left." },
  { id: "zinnia", w: 2400, h: 1200, sw: 1100, cls: "full", title: "Flowers. I kept the red.", cam: D6, exp: ["1/250 s", "f/4", "ISO 400", "105 mm"], date: "13 February 2026",
    alt: "Red flowers packed together, with their leaves in black and white." },
  { id: "dogs", w: 1425, h: 1900, sw: 760, cls: "d", title: "Two dogs, one toy.", note: "The shortest exposure on this page. It would fit into the traffic picture 60,000 times.", cam: D6, exp: ["1/4000 s", "f/5.6", "ISO 800", "105 mm"], date: "7 December 2025",
    alt: "Two dogs running across grass towards the camera. The one in front carries a green and yellow toy." },
  { id: "bottle", w: 1069, h: 1900, sw: 760, cls: "e", title: "A bottle that stayed up there.", cam: D6, exp: ["1/640 s", "f/5.6", "ISO 640", "105 mm"], date: "13 February 2026",
    alt: "A plastic bottle caught in the bare branches of a tree, against a white sky, in black and white." },
  { id: "traffic", w: 2400, h: 1200, sw: 1100, cls: "full", dark: 1, title: "Fifteen seconds of traffic.", cam: M10, exp: ["15 s", "f/3.5", "ISO 100", "15 mm"], date: "29 April 2025",
    alt: "A city street at night from above. Tail lights have drawn red lines along the road; everything else is black and white." },
  { id: "fish", w: 2400, h: 1919, sw: 1100, cls: "f", dark: 1, title: "A fish in very little light.", cam: D70, exp: ["1/100 s", "f/4", "ISO 6400", "24 mm"], date: "20 June 2025",
    alt: "A dark fish among yellow-green water plants, almost lost in black." },
  { id: "helis", w: 2400, h: 1200, sw: 1100, cls: "g", title: "Three helicopters carrying flags.", cam: D70, exp: ["1/1250 s", "f/4", "ISO 200", "105 mm"], date: "30 April 2025",
    alt: "Three helicopters with flags hanging below them, seen between two tall buildings." },
  { id: "basalt", w: 2400, h: 1348, sw: 1100, cls: "h", title: "The same coast, sixteen minutes later.", cam: M10, exp: ["1/60 s", "f/6.3", "ISO 100", "45 mm"], date: "31 August 2024",
    alt: "The broken tops of basalt columns running down into the sea." }
];
const INSTA = "https://www.instagram.com/4p3rture/";
const insta = (words) => `<a class="insta" href="${INSTA}" target="_blank" rel="noopener"><span>${words}</span><b>@4p3rture</b></a>`;

const SIZES = { full: "100vw", a: "(max-width:760px) 100vw, 74vw", b: "(max-width:760px) 100vw, 58vw", c: "(max-width:760px) 82vw, 32vw", d: "(max-width:760px) 100vw, 46vw", e: "(max-width:760px) 72vw, 30vw", f: "(max-width:760px) 100vw, 60vw", g: "(max-width:760px) 100vw, 84vw", h: "(max-width:760px) 100vw, 66vw" };
const shot = (id, extra = "") => {
  const i = SHOTS.findIndex((s) => s.id === id), s = SHOTS[i];
  return `<figure class="shot ${s.cls}">
    <button type="button" class="ph" data-i="${i}" aria-label="Full screen: ${s.title}" style="aspect-ratio:${s.w}/${s.h}"><img src="${DIR}${id}-s.webp" srcset="${DIR}${id}-s.webp ${s.sw}w, ${DIR}${id}.webp ${s.w}w" sizes="${SIZES[s.cls]}" width="${s.w}" height="${s.h}" alt="${s.alt}" loading="lazy" decoding="async"></button>
    <figcaption><p>${s.title}</p><p class="exif">${s.exp.join(", ")}<br>${s.cam}, ${s.date}</p>${s.note ? `<p class="note">${s.note}</p>` : ""}${extra}</figcaption></figure>`;
};
const STRIP = [[0.15, 27], [0.5, 8], [2, 3], [10, 10], [40, 40], [120, 120]];

/* The room: 3 m from the hole to the wall, picture 4.5 m wide (the angle a 24 mm lens sees on this camera).
   All in millimetres. The view is far away, so the hole's own shadow-disc is as wide as the hole. */
const ROOM = 3000, WALL = 4500, AIRY = 2.44 * 0.00055 * ROOM;        // Airy disc = 2.44 x wavelength x distance / hole
const HOLE0 = 0.1, SPAN = 1500;                                       // 0.1 mm to 150 mm
const holeAt = (v) => HOLE0 * SPAN ** v, atHole = (d) => Math.log(d / HOLE0) / Math.log(SPAN);
const LEVELS = [0, .0011, .0017, .0025, .0038, .0057, .0085, .0128, .019, .029, .042];   // disc width / picture width, as made in linear light

const mm = (x) => (x < 1 ? x.toFixed(2) : x < 9.95 ? x.toFixed(1) : Math.round(x)) + " mm";
const time = (t) => t < 0.35 ? "1/" + Math.round(1 / t) + " s" : t < 9.95 ? t.toFixed(1) + " s" : t < 90 ? Math.round(t) + " s" : t < 5400 ? Math.round(t / 60) + " min" : (t / 3600).toFixed(1) + " h";

const html = () => `
<section class="dark room" aria-label="Camera obscura">
  <canvas role="img" aria-label="My photograph of hot-air balloons as a pinhole would throw it on a wall: upside down, dim and soft."></canvas>
  <div class="panel">
    <div class="who"><h2>Photographs</h2><p>This is one of mine, the way a hole in a shutter throws it on the wall of a dark room.</p></div>
    <div class="hole">
      <label for="hole">Drag the size of the hole</label>
      <input id="hole" type="range" min="0" max="1000" step="5" value="${Math.round(atHole(25) * 1000)}">
      <p class="ends" aria-hidden="true"><span>0.1 mm</span><span class="best" style="left:${(atHole(2) * 100).toFixed(1)}%">2 mm</span><span>150 mm</span></p>
      <p class="acts"><button type="button" data-lens>Put a lens in the hole</button><button type="button" data-mirror>Add a mirror</button></p>
    </div>
    <div class="read"><dl>
      <div><dt>Hole</dt><dd data-r="hole"></dd></div>
      <div><dt data-r="blurname">A point becomes</dt><dd data-r="blur"></dd></div>
      <div><dt>From diffraction</dt><dd data-r="diff"></dd></div>
      <div><dt>Exposure, full sun</dt><dd data-r="time"></dd></div>
    </dl><p class="say" data-r="say" aria-live="polite"></p></div>
  </div>
</section>

<section class="lead">
  ${insta("More of them on Instagram")}
  <div class="prose">
    <p>I shoot on a Canon EOS 6D Mark II. I also modify cameras, design camera obscuras, and experiment with full-spectrum imaging.</p>
    <p>The pictures here are as I finished them, only made smaller. The numbers under each one come out of its file. Press a picture to see it alone.</p>
  </div>
</section>

<section class="sums">
  <h3>What the hole does</h3>
  <div class="strip">${STRIP.map(([d, b], i) => `<figure><img src="${DIR}strip-${i}.webp" width="520" height="520" alt="The largest balloon through a ${d} mm hole" loading="lazy" decoding="async"><figcaption>${d} mm hole<br><span>${b} mm blur</span></figcaption></figure>`).join("")}</div>
  <p class="under">The biggest balloon through six holes, all printed to the same brightness. Each square is 750 mm of wall.</p>
  <div class="prose two">
    <p>The example is a dark room, 3 m from the hole to the wall. The picture on the wall is 4.5 m wide. Light travels straight, so rays from the top of the view cross at the hole and land at the bottom of the wall. The picture hangs upside down and reads as a mirror image.</p>
    <p>Something far away sends parallel light through the hole, so every point lands as a disc as wide as the hole. Half the hole, half the blur. Half the hole also has a quarter of the area, so it lets in a quarter of the light.</p>
    <p>That stops working when the hole gets tiny. Light spreads as it leaves a small opening, into a disc 2.44 &times; wavelength &times; distance &divide; hole. For green light in this room that is 4 divided by the hole in millimetres: 2 mm of blur from a 2 mm hole, 40 mm from a 0.1 mm hole. The two blurs are equal at 2 mm, and that is the sharpest this room can be.</p>
    <p>A 2 mm hole 3 m from the wall is f/1500. In full sun at ISO 100 a photograph of that wall takes about a minute and a half. From one end of the slider to the other the light changes 2.25 million times. A screen can't do that, so I squeezed it. Your eyes would do some of that too.</p>
    <p>A lens of 3 m focal length bends each disc back to a point. The hole can then be large and the picture still sharp. The slider's lens is an ideal one. The lens does not turn the picture over. The one on a camera's sensor is upside down too, and the camera reads it out the other way up. A mirror turns it over with light instead, which is the job of the mirror in an SLR like mine.</p>
  </div>
</section>

<section class="wallspace">
  ${shot("balloons")}
  ${shot("coast")}
  <div class="pair one">${shot("pond")}${shot("bee")}</div>
  ${shot("zinnia")}
  <div class="pair two">${shot("dogs")}${shot("bottle")}</div>
</section>
<section class="dark night">
  ${shot("traffic", `<p class="again"><button type="button" data-expose>Expose it again</button> <span data-clock>It takes the real fifteen seconds.</span></p>`)}
  ${shot("fish")}
</section>
<section class="wallspace">
  ${shot("helis")}
  ${shot("basalt")}
</section>

<section class="dark full-spec">
  <h3>Full spectrum</h3>
  <div class="band" role="img" aria-label="Wavelength from 300 to 1100 nanometres. With the filter in, light passes from about 400 to 700. With it out, from about 350 to 1100.">
    <div class="open"></div><div class="blade uv"></div><div class="blade ir"></div>
  </div>
  <div class="nm" aria-hidden="true">${[300, 400, 500, 600, 700, 800, 900, 1000, 1100].map((n) => `<span style="left:${(n - 300) / 8}%"${[400, 700, 1100].includes(n) ? "" : ' class="minor"'}>${n}${n === 1100 ? " nm" : ""}</span>`).join("")}</div>
  <p class="acts"><button type="button" data-filter>Take the filter out</button></p>
  <div class="prose two">
    <p>A camera sensor is silicon, and silicon sees more than you do. It responds from the near ultraviolet to about 1100 nm. Past that a photon no longer has the energy to free an electron, and silicon turns transparent. Your eyes stop at roughly 400 and 700.</p>
    <p>So the maker puts a filter over the sensor that blocks both ends. Otherwise skin, cloth and leaves would come out the wrong colour. A full-spectrum camera has that filter taken out and clear glass put in.</p>
    <p>Above 700 nm, healthy leaves reflect a lot of light and water absorbs it, so grass goes pale and rivers go dark. Past about 800 nm the red, green and blue dyes on the sensor all let light through, so colour falls apart. Below 400 nm there is less to work with. The same dyes and most ordinary lenses absorb much of it.</p>
    <p>The clear glass is there for a mechanical reason. A sheet of glass 1 mm thick, with an index of 1.5, moves the focus back by a third of a millimetre. Take the filter away and put nothing back, and the autofocus in an SLR is off by about that much.</p>
    <p>This section is the general theory. None of the pictures on this page are full-spectrum.</p>
  </div>
</section>

<section class="last">
  ${insta("The rest are on Instagram")}
  <p class="credit">All photographs by Bond Pham. The blurred versions are calculated from the balloon photograph. The plaster on the wall is a photographed texture from Poly Haven, CC0.</p>
</section>

<dialog class="viewer" aria-label="Photograph, full screen">
  <div class="back-drop"></div>
  <div class="track">${SHOTS.map((s, i) => `<div class="slide" style="left:${i * 100}%"><img data-src="${DIR}${s.id}.webp" alt="${s.alt}" width="${s.w}" height="${s.h}" draggable="false"></div>`).join("")}</div>
  <div class="bar2"><p data-v="words" aria-live="polite"></p><p class="btns"><button type="button" data-v="prev">Previous</button><button type="button" data-v="next">Next</button><button type="button" data-v="close">Close</button></p></div>
</dialog>`;

function obscura(root, kit) {
  const room = root.querySelector(".room"), cv = room.querySelector("canvas"), ctx = cv.getContext("2d", { alpha: false });
  const slider = room.querySelector("input"), lensBtn = room.querySelector("[data-lens]"), mirBtn = room.querySelector("[data-mirror]");
  const out = {}; room.querySelectorAll("[data-r]").forEach((e) => { out[e.dataset.r] = e; });
  const pics = []; let wall = null, dead = false, W = 0, H = 0, box = null, dirty = true;
  let v = slider.value / 1000, shown = v, lens = false, mirror = false;
  let z = 1, rack = null, turn = 0, spin = null;                       // z: how far out of focus, 1 is no lens at all

  const load = async (name) => { const b = await createImageBitmap(await (await fetch(DIR + name + ".webp")).blob()); if (dead) { b.close(); return null; } dirty = true; return b; };
  (async () => {
    [pics[6], wall] = await Promise.all([load("wall-6"), load("wall")]); wake();
    for (const i of [7, 5, 0, 4, 8, 3, 2, 1, 9, 10]) { if (dead) return; pics[i] = await load("wall-" + i); wake(); }
  })().catch(() => {});
  kit.later(() => { dead = true; pics.forEach((p) => p?.close()); wall?.close(); });

  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(devicePixelRatio || 1, w < 800 ? 2 : 1.5);
    if (!w || !h) return;
    W = cv.width = Math.round(w * r); H = cv.height = Math.round(h * r);
    const k = Math.max(W / 2, H), pw = k * 2, left = Math.min(0, Math.max(W - pw, W / 2 - pw * (W < H * 1.3 ? .3 : .5)));
    box = [left, (H - k) / 2, pw, k]; dirty = true; wake();
  };
  const nearest = (i) => { for (let d = 0; d < LEVELS.length; d++) { if (pics[i + d]) return pics[i + d]; if (pics[i - d]) return pics[i - d]; } };
  const picture = (frac, flip, shift) => {
    let i = 0; while (i < LEVELS.length - 2 && frac > LEVELS[i + 1]) i++;
    const a = LEVELS[i], b = LEVELS[i + 1], t = Math.min(1, Math.max(0, i ? Math.log(frac / a) / Math.log(b / a) : frac / b));
    ctx.save(); ctx.translate(0, shift); if (flip) { ctx.translate(0, H); ctx.scale(1, -1); }
    const p = nearest(i), q = nearest(i + 1);
    ctx.drawImage(p, ...box);
    if (q !== p && t > .004) { ctx.globalAlpha = t; ctx.drawImage(q, ...box); }
    ctx.restore();
  };
  const paint = () => {
    const d = holeAt(shown), geo = d * Math.abs(z), frac = Math.hypot(geo, AIRY / d) / WALL;
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    if (turn < 1) picture(frac, true, -turn * H);
    if (turn > 0) picture(frac, false, (1 - turn) * H);
    if (wall) { ctx.globalCompositeOperation = "multiply"; ctx.drawImage(wall, ...box); ctx.globalCompositeOperation = "source-over"; }
    ctx.globalAlpha = 1 - (d / 150) ** (.6 / 2.2); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  };
  const read = () => {
    const d = holeAt(v), dif = AIRY / d, blur = lens ? dif : Math.hypot(d, dif), N = ROOM / d;
    out.hole.textContent = `${mm(d)}, f/${N < 100 ? Math.round(N) : Math.round(N / 10) * 10}`;
    out.blur.textContent = mm(blur) + " wide"; out.diff.textContent = mm(dif);
    out.time.textContent = time((N / 16) ** 2 / 100);
    slider.setAttribute("aria-valuetext", mm(d)); slider.style.setProperty("--dot", (5 + v ** 2 * 35).toFixed(1) + "px");
    const say = lens
      ? (mirror ? "Sharp, and the right way up. Now it is a camera." : d < 1.4 ? "Even a perfect lens can't fix diffraction. Make the hole bigger." : "The lens brings every disc back to a point. The hole only sets the brightness now. Still upside down.")
      : d < 1.4 ? "Too small. Light spreads as it leaves the hole, and the picture goes soft again."
      : d < 3 ? "The sharpest this room can be. And very dark."
      : d < 45 ? "Every point of the view lands as a disc the size of the hole."
      : "Bright, and too blurred to find the small balloons.";
    if (out.say.textContent !== say) out.say.textContent = say;
    lensBtn.textContent = lens ? "Take the lens out" : "Put a lens in the hole";
    mirBtn.textContent = mirror ? "Take the mirror out" : "Add a mirror";
  };
  const wake = kit.loop(cv, (now) => {
    if (!box || !pics[6] && !pics.some(Boolean)) return false;
    let busy = false;
    if (Math.abs(v - shown) > .0004 && !kit.still) { shown += (v - shown) * .22; busy = true; } else if (shown !== v) { shown = v; busy = true; }
    if (rack) {                                                          // focusing by hand: past it, back, there
      const t = Math.min(1, (now - (rack.t0 ??= now)) / rack.ms), e = rack.to ? 1 - (1 - t) ** 3 : 1 - Math.exp(-4.6 * t) * Math.cos(7.2 * t) * (1 - t);
      z = rack.from + (rack.to - rack.from) * e; busy = true; if (t === 1) { z = rack.to; rack = null; }
    }
    if (spin) {
      const t = Math.min(1, (now - (spin.t0 ??= now)) / 900), e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      turn = spin.from + (spin.to - spin.from) * e; busy = true; if (t === 1) { turn = spin.to; spin = null; }
    }
    if (busy || dirty) { dirty = false; paint(); }
    return busy;
  });
  const set = (next) => { v = Math.min(1, Math.max(0, next)); slider.value = Math.round(v * 1000); read(); wake(); };
  const setLens = (on) => { lens = on; if (kit.still) { z = on ? 0 : 1; dirty = true; } else rack = { from: z, to: on ? 0 : 1, ms: on ? 1300 : 500 }; };
  const setMirror = (on) => { mirror = on; if (kit.still) { turn = on ? 1 : 0; dirty = true; } else spin = { from: turn, to: on ? 1 : 0 }; };
  kit.on(slider, "input", () => { v = slider.value / 1000; read(); wake(); });
  kit.on(lensBtn, "click", () => { setLens(!lens); read(); wake(); });
  kit.on(mirBtn, "click", () => { setMirror(!mirror); read(); wake(); });
  let drag = null;                                                       // the picture itself can be dragged too
  kit.on(cv, "pointerdown", (e) => { if (e.button) return; drag = { x: e.clientX, v, w: cv.clientWidth }; cv.setPointerCapture(e.pointerId); });
  kit.on(cv, "pointermove", (e) => { if (drag) set(drag.v + (e.clientX - drag.x) / (drag.w * .8)); });
  for (const t of ["pointerup", "pointercancel"]) kit.on(cv, t, () => { drag = null; });
  const ro = new ResizeObserver(size); ro.observe(cv); kit.later(() => ro.disconnect());
  size(); read();
}

function expose(root, kit) {
  const btn = root.querySelector("[data-expose]"), clock = root.querySelector("[data-clock]"), img = btn.closest("figure").querySelector("img");
  let anim = null, timer = 0;
  const stop = () => { anim?.cancel(); anim = null; clearInterval(timer); btn.textContent = "Expose it again"; };
  kit.later(stop);
  kit.on(btn, "click", () => {
    if (anim) { stop(); clock.textContent = "It takes the real fifteen seconds."; return; }
    // Light adds up evenly on a sensor; on a screen that is opacity to the power 1/2.2.
    const keys = []; for (let i = 0; i <= 60; i++) keys.push({ opacity: (i / 60) ** (1 / 2.2) });
    const t0 = performance.now(); btn.textContent = "Close the shutter";
    anim = img.animate(keys, { duration: 15000, easing: "linear" });
    const say = () => { clock.textContent = `Shutter open, ${Math.min(15, Math.floor((performance.now() - t0) / 1000))} of 15 s`; };
    say(); timer = setInterval(say, 250);
    anim.onfinish = () => { stop(); clock.textContent = "Fifteen seconds. That is the whole picture."; };
  });
}

function viewer(root, kit) {
  const dlg = root.querySelector(".viewer"), track = dlg.querySelector(".track"), back = dlg.querySelector(".back-drop"), slides = [...track.children];
  const part = {}; dlg.querySelectorAll("[data-v]").forEach((e) => { part[e.dataset.v] = e; });
  const last = SHOTS.length - 1; let at = 0, closing = false;
  const place = (i, dx = 0, ease = 0) => {
    track.style.transition = ease && !kit.still ? `transform ${ease}ms cubic-bezier(.2,.75,.2,1)` : "none";
    track.style.transform = `translate3d(calc(${-i * 100}% + ${dx}px),0,0)`;
  };
  const words = () => {
    const s = SHOTS[at]; part.words.innerHTML = `${s.title}<br><span>${s.exp.join(", ")}. ${s.cam}, ${s.date}</span>`;
    part.prev.disabled = !at; part.next.disabled = at === last;
    for (const i of [at, at + 1, at - 1]) { const im = slides[i]?.firstChild; if (im && !im.src) im.src = im.dataset.src; }
    slides.forEach((s, i) => { s.inert = i !== at; });
  };
  const go = (i) => { at = Math.min(last, Math.max(0, i)); words(); place(at, 0, 420); };
  const thumb = (i) => root.querySelector(`.ph[data-i="${i}"]`);
  const fly = (i) => {                                                   // where the picture hangs on the page, relative to where it is in here
    const a = thumb(i).getBoundingClientRect(), b = slides[i].firstChild.getBoundingClientRect();
    return `translate3d(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px,0) scale(${a.width / b.width})`;
  };
  const open = (i) => {
    at = i; closing = false; dlg.showModal(); place(i); words(); part.close.focus({ preventScroll: true });
    if (kit.still) return;
    const o = { duration: 380, easing: "cubic-bezier(.2,.75,.2,1)" };
    slides[i].firstChild.animate([{ transform: fly(i) }, { transform: "none" }], o);
    back.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
  };
  const close = () => {
    if (closing || !dlg.open) return; closing = true;
    const t = thumb(at), r = t.getBoundingClientRect(), done = () => { slides[at].firstChild.getAnimations().forEach((a) => a.cancel()); track.style.opacity = ""; dlg.close(); t.focus({ preventScroll: true }); closing = false; };
    if (r.bottom < 80 || r.top > innerHeight - 80) t.scrollIntoView({ block: "center" });
    if (kit.still) return done();
    back.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).finished.then((a) => a.cancel(), () => {});
    place(at); slides[at].firstChild.animate([{ transform: pull || "none" }, { transform: fly(at) }], { duration: 300, easing: "cubic-bezier(.3,0,.2,1)", fill: "forwards" }).finished.then(done, done);
    pull = "";
  };
  let pull = "";
  root.querySelectorAll(".ph").forEach((b) => kit.on(b, "click", () => open(+b.dataset.i)));
  kit.on(part.prev, "click", () => go(at - 1)); kit.on(part.next, "click", () => go(at + 1)); kit.on(part.close, "click", close);
  kit.on(dlg, "cancel", (e) => { e.preventDefault(); close(); });
  kit.on(dlg, "keydown", (e) => {                                        // the page behind has its own keys
    e.stopPropagation();
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); go(at + 1); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); go(at - 1); }
    else if (e.key === "Home") go(0); else if (e.key === "End") go(last);
    else if (e.key === "Escape") { e.preventDefault(); close(); }
  });
  kit.on(dlg, "wheel", (e) => e.preventDefault(), { passive: false });       // the page behind stays put
  let d = null;
  kit.on(track, "pointerdown", (e) => { if (e.button || closing) return; d = { x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, dy: 0, way: "" }; track.setPointerCapture(e.pointerId); });
  kit.on(track, "pointermove", (e) => {
    if (!d) return; d.dx = e.clientX - d.x; d.dy = e.clientY - d.y;
    if (!d.way && Math.hypot(d.dx, d.dy) > 8) d.way = Math.abs(d.dx) > Math.abs(d.dy) ? "x" : "y";
    if (d.way === "x") place(at, d.dx * ((at === 0 && d.dx > 0) || (at === last && d.dx < 0) ? .3 : 1));
    if (d.way === "y") slides[at].firstChild.style.transform = `translate3d(${d.dx}px,${d.dy}px,0) scale(${1 - Math.min(.3, Math.abs(d.dy) / 1600)})`;
  });
  const drop = (e) => {
    if (!d) return; const q = d, im = slides[at].firstChild; d = null;
    if (q.way === "x") { const fast = Math.abs(q.dx) / Math.max(1, e.timeStamp - q.t) > .4; go(at + (Math.abs(q.dx) > innerWidth * .22 || (fast && Math.abs(q.dx) > 24) ? -Math.sign(q.dx) : 0)); }
    else if (q.way === "y") {
      const t = im.style.transform; im.style.transform = "";
      if (Math.abs(q.dy) > 90) { pull = t; close(); } else if (!kit.still) im.animate([{ transform: t }, { transform: "none" }], { duration: 220, easing: "ease-out" });
    } else if (e.type === "pointerup" && e.target !== im && !im.contains(document.elementFromPoint(e.clientX, e.clientY))) close();
  };
  kit.on(track, "pointerup", drop); kit.on(track, "pointercancel", drop);
  kit.later(() => { if (dlg.open) dlg.close(); });
}

SUB.photos = {
  html,
  mount(root, kit) {
    obscura(root, kit); expose(root, kit); viewer(root, kit);
    const spec = root.querySelector(".full-spec"), btn = spec.querySelector("[data-filter]");
    kit.on(btn, "click", () => { btn.textContent = spec.classList.toggle("out") ? "Put the filter back" : "Take the filter out"; });
  }
};
}
