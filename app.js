// The tape measure. Scroll position decides how many mm of tape are out (P).
// The case stays put on screen, the floor slides under it. Everything is placed in
// mm, turned into px by S (px per mm), and moved with transforms only.

const $ = (id) => document.getElementById(id);
const stage = $("stage"), track = $("track"), world = $("world"), slide = $("slide"),
  near = $("carpetNear"), far = $("carpetFar"), bladeClip = $("bladeClip"), bladeBox = $("blade"),
  caseBox = $("caseBox"), captionsBox = $("captions"), readout = $("readout"),
  zeroBtn = $("zero"), allBtn = $("all"), rows = $("rows"),
  sheet = $("sheet"), under = $("under"), page = $("page"), strip = $("strip");

const IMG = 3.2;                 // image px per mm of the blade, case and carpet
const FORESHORTEN = 0.7071;      // the camera looks down at 45 degrees
const FAR = 0.25;                // the far carpet layer is drawn at a quarter size
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* ---------- build the floor ---------- */

// later: the picture is only asked for when fetchIn() gets to it.
function picture(src, w, h, alt = "", later = false) {
  const img = new Image(w, h);
  if (later) { img.dataset.src = src; img.fetchPriority = "low"; } else img.src = src;
  img.alt = alt; img.draggable = false; img.decoding = "async";
  return img;
}

// The pictures of a thing: its sprite, and for Chilicola the turret standing on the taped square.
function drawing(spr, later) {
  const box = document.createDocumentFragment();
  if (spr.play) {                // a screen that is on: it runs under the picture, whose glass is clear
    const v = document.createElement("video"), p = spr.play;
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "none", width: p.w, height: p.h, className: "on" });
    v.setAttribute("aria-hidden", "true"); v.dataset.src = p.src; v.dataset.poster = p.poster; if (!later) v.poster = p.poster; v.style.cssText = p.css;
    box.append(v);
  }
  box.append(picture(spr.src, spr.w, spr.h, spr.alt, later));
  if (spr.on) {
    const img = picture(spr.on.src, spr.on.w, spr.on.h, spr.on.alt, later);
    img.className = "on"; img.style.cssText = spr.on.css;
    box.append(img);
  }
  return box;
}

// Place an element whose picture is spr so that its point (px, py) lands on 0,0.
function sizeTo(el, spr, scale) {
  el.style.width = spr.w * scale + "px";
  el.style.height = spr.h * scale + "px";
}

// The name in masking tape, stuck to the carpet behind the start of the blade. Only decoration.
const nameTape = { ...FLOOR.name, el: document.createElement("div"), shown: false };
nameTape.el.className = "piece name off";
nameTape.el.append(picture(nameTape.src, nameTape.w, nameTape.h, "", true));
slide.append(nameTape.el);

const things = THINGS.map((t) => {
  const spr = SPRITES[t.id];
  const link = document.createElement("a");
  link.className = "thing off"; link.href = "#" + t.page; link.tabIndex = -1; link.draggable = false;
  link.append(drawing(spr, true));
  slide.append(link);

  const cap = document.createElement("div");
  cap.className = "caption";
  cap.innerHTML = `<h2><a href="#${t.page}">${t.name}</a></h2>
    <div class="more"><p>${t.line}</p><p>${t.size}${t.todo ? ". Photo to come." : ""}</p></div>`;
  captionsBox.append(cap);

  // up: from the top of its picture down to its front edge, in mm. high: the same for what stands tallest.
  const it = { ...t, spr, link, cap, up: spr.ground / spr.ppm, high: Math.max(spr.ground / spr.ppm, spr.on?.high || 0), shown: false };
  for (const el of [link, cap]) {
    // Only a hand that really moves counts, not the floor sliding under a still mouse.
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse" && hovered !== it && (e.movementX || e.movementY)) { hovered = it; wake(); }
    }, { passive: true });
    el.addEventListener("pointerleave", () => { if (hovered === it) { hovered = null; wake(); } });
    el.addEventListener("click", () => { openedFrom = it; });
  }
  cap.querySelector("a").addEventListener("focus", (e) => {
    if (e.target.matches(":focus-visible") && !wide) goTo(it.stop);
  });
  return it;
});

const intro = { id: "intro", x: 0, w: 0, cap: document.createElement("div") };
intro.cap.className = "caption intro";
intro.cap.innerHTML = `<p>${INTRO}</p>`;
captionsBox.prepend(intro.cap);

const pieces = FLOOR.blade.map((b) => {
  const el = document.createElement("div");
  el.className = "piece off";
  el.append(picture(b.src, b.w, b.h, "", b.x > 0));
  bladeBox.append(el);
  return { ...b, el, shown: false, ready: !b.x };
});
caseBox.append(picture(FLOOR.case.src, FLOOR.case.w, FLOOR.case.h));

const blurs = [];                // pictures that show only at speed
function addBlur(spr, parent, cls) {
  if (!spr) return;
  const el = document.createElement("div");
  el.className = cls; el.style.opacity = 0;
  el.style.backgroundImage = `url(${spr.src})`;
  parent.append(el);
  blurs.push({ el, spr });
}
addBlur(FLOOR.bladeBlur, bladeBox, "blur");

/* ---------- measurements, taken only on load and resize ---------- */

let W = 0, H = 0, S = 1, caseX = 0, bladeY = 0, P0 = 0, tile = 0, maxY = 1, edge = 28;
let stops = [];                  // {P, z, it}: where the tape rests for each thing
let widePose = null, ext = null, farExt = null;

function layout() {
  W = stage.clientWidth; H = stage.clientHeight;
  const phone = W <= 760;
  edge = clamp(W * 0.028, 18, 64);
  S = Math.min(0.78 + W * 0.00057, (H * 1.6) / 860);
  caseX = Math.round(W * 0.78);
  // Room is kept under the blade for the captions, also on short screens.
  bladeY = Math.round(Math.min(H * (phone ? 0.62 : 0.7), H - 150));

  // Where the tape rests for each thing, and how far the camera stands back so it fits.
  // On every screen the first 690 mm are out, so the opening is always the same picture.
  const startZ = Math.min(1.3, (caseX - edge) / (690 * S));
  P0 = (caseX - edge) / (S * startZ);
  stops = [{ P: P0, z: startZ, by: bladeY, it: intro }];
  const headroom = phone ? 62 : 74, low = Math.round(Math.max(bladeY, Math.min(H * (phone ? 0.66 : 0.79), H - 170)));
  const fits = (t, by) => Math.min(1, (caseX - edge) / ((t.w + 60) * S), (by - headroom) / ((t.high + FLOOR.gap) * S));
  things.forEach((t, i) => {
    const next = things[i + 1];
    const by = fits(t, low) > fits(t, bladeY) * 1.05 ? low : bladeY;   // tall things need the blade lower
    const own = fits(t, by);
    // The next thing already shows past the case, so step back for it too, but not all the way.
    const z = next ? Math.min(own, Math.max(fits(next, by), own * 0.62)) : own;
    const middle = (caseX - W * (phone ? 0.42 : 0.44)) / (S * z);
    // hold: mm of extra tape before it rests, so it stays longer. Never so far that it leaves the screen.
    const rest = Math.max(t.x + t.w / 2 + middle, t.x + t.w + 40);
    const P = clamp(t.hold ? Math.max(rest, Math.min(rest + t.hold, t.x + (caseX - edge) / (S * z))) : rest, stops.at(-1).P + 60, TAPE_END);
    t.stop = { P, z, by, it: t };
    stops.push(t.stop);
  });

  const caseW = FLOOR.case.w / IMG;
  const wz = (W - edge * 2 - 10) / ((TAPE_END + caseW) * S);
  widePose = { P: TAPE_END, z: wz, cx: edge + 10 + TAPE_END * S * wz, by: Math.round(H * 0.6) };

  // Carpet layers: just big enough for the furthest the camera steps back.
  tile = FLOOR.carpet.w / IMG * S;
  const tileH = FLOOR.carpet.h / IMG * S;
  const zMin = Math.min(...stops.map((s) => s.z));
  const zNear = Math.max(zMin, 0.5);
  ext = { l: Math.ceil(caseX / zNear / tile) * tile, t: Math.ceil(Math.max(low / zNear, H) / tileH) * tileH };
  near.style.width = ext.l + Math.max((W - caseX) / zNear, 1.9 * W) + tile + "px";
  const inCase = ((FLOOR.case.bladeEndX ?? FLOOR.case.mouthX) - FLOOR.case.mouthX) / IMG * S;   // the blade runs on a little under the case
  bladeClip.style.cssText = `left:${-ext.l * 6}px;width:${ext.l * 6 + inCase}px`;
  near.style.height = ext.t + Math.max((H - bladeY) / zNear, 0.6 * H) + "px";
  near.style.backgroundSize = `${tile}px ${tileH}px`;
  const zf = Math.min(zMin, W >= 900 ? wz : zMin) / FAR;
  farExt = { l: Math.ceil(W / zf / (tile * FAR)) * tile * FAR, t: Math.ceil(low / zf / (tileH * FAR)) * tileH * FAR };
  far.style.width = farExt.l + (W - caseX) / Math.min(zMin / FAR, zf * 3) + tile + "px";
  far.style.height = farExt.t + (H * 0.45) / zf + "px";
  far.style.backgroundSize = `${tile * FAR}px ${tileH * FAR}px`;

  const k = S / IMG;             // css px per image px
  for (const t of things) {
    const q = S / t.spr.ppm;
    sizeTo(t.link, t.spr, q);
    t.link.style.transform = `translate3d(${t.x * S - t.spr.left * q}px, ${-(FLOOR.gap + t.up) * S}px, 0)`;
  }
  // The name fills the bare floor between the menu and the first things, smaller on low screens.
  const nameTall = 160, room = (bladeY - 60) / S, clear = 146;   // mm on screen: letters, floor above the blade, first things
  const nq = clamp((room / Math.max(1, startZ) - clear) / (nameTall + 12), 0.3, phone ? (W - 2 * edge) / (627 * S * startZ) : 1);
  const up = Math.min((room / startZ + clear) / 2 - (nameTall * nq) / 2, room - nameTall * nq) + 12 * nq;
  sizeTo(nameTape.el, nameTape, k * nq);
  nameTape.el.style.transform = `translate3d(${6 * S - nameTape.left * k * nq}px, ${-up * S - nameTape.ground * k * nq}px, 0)`;
  for (const b of pieces) {
    sizeTo(b.el, b, k);
    b.el.style.transform = `translate3d(${b.x * S - b.left * k}px, ${-b.axis * k}px, 0)`;
  }
  sizeTo(caseBox, FLOOR.case, k);
  for (const { el, spr } of blurs) {
    el.style.backgroundSize = `${spr.w * k}px ${spr.h * k}px`;
    el.style.cssText += `position:absolute;left:0;top:${-spr.axis * k}px;width:${(TAPE_END + 400) * S}px;height:${spr.h * k}px;`;
  }

  for (const it of [intro, ...things]) {   // caption sizes, so the loop never has to measure
    const head = it.cap.querySelector("h2");
    it.fw = it.cap.offsetWidth; it.fh = it.cap.offsetHeight;
    it.nw = head ? head.offsetWidth : 0; it.nh = head ? head.offsetHeight : 0;
  }

  const travel = (TAPE_END - P0) * S;
  track.style.height = Math.round(travel + H) + "px";
  maxY = Math.max(1, Math.round(travel + H) - H);
  if (!rows.hidden) buildRows();
}

// Between two stops the camera moves smoothly from one distance and height to the other.
const view = { z: 1, by: 0 };
function viewAt(p) {
  let i = 1;
  while (i < stops.length - 1 && p > stops[i].P) i++;
  const a = stops[i - 1], b = stops[i], q = smooth(a.P, b.P, p);
  view.z = a.z * Math.pow(b.z / a.z, q);
  view.by = mix(a.by, b.by, q);
  return view;
}
const zoomAt = (p) => viewAt(p).z;
const yOf = (p) => ((p - P0) / (TAPE_END - P0)) * maxY;
const pOf = (y) => P0 + (clamp(y, 0, maxY) / maxY) * (TAPE_END - P0);

/* ---------- state ---------- */

let P = 0, V = 0, target = 0;    // mm out, mm per s, mm asked for
let stiff = 24;                  // how tightly P follows: 24 while scrolling, 7 when settling
let wide = false, wideQ = 0;     // "See everything"
let focus = null, focusQ = 0;    // moving in on a tapped thing
let slip = 0;                    // the small creep at the start, mm
let snap = null;                 // running "Zero"
let kick = 0;                    // when the hook last hit the case
let hovered = null, openedFrom = null, route = "";
let running = false, last = 0, tweens = new Map();

function tween(name, from, to, ms, set, curve = ease, done) {
  if (reduced.matches || ms === 0) { set(to); tweens.delete(name); done?.(); wake(); return; }
  tweens.set(name, { from, to, ms, set, curve, done, t0: 0 });
  wake();
}

/* ---------- the one loop. It sleeps when nothing moves. ---------- */

function wake() {
  if (running) return;
  running = true; last = 0;
  requestAnimationFrame(frame);
}

function frame(now) {
  const dt = last ? Math.min(now - last, 40) / 1000 : 1 / 120;
  last = now;
  const before = P;
  let busy = false;

  if (snap) busy = stepSnap(now);
  else {
    const goal = target - slip;
    if (reduced.matches) { P = goal; V = 0; }
    else {                       // critically damped spring, exact for any frame time
      const x = P - goal, c = V + stiff * x, e = Math.exp(-stiff * dt);
      P = goal + (x + c * dt) * e;
      V = (V - stiff * c * dt) * e;
      if (Math.abs(P - goal) < 0.02 && Math.abs(V) < 0.5) { P = goal; V = 0; } else busy = true;
    }
  }

  for (const [name, t] of tweens) {
    t.t0 ||= now;
    const q = clamp((now - t.t0) / t.ms, 0, 1);
    t.set(mix(t.from, t.to, t.curve(q)));
    if (q === 1) { tweens.delete(name); t.done?.(); } else busy = true;
  }

  let hit = 0;
  if (kick) {
    const t = (now - kick) / 1000;
    if (t < 0.45) { hit = 11 * Math.exp(-t * 13) * Math.sin(t * 42); busy = true; } else kick = 0;
  }

  draw(Math.abs(P - before) / dt, hit, !busy);
  if (busy) requestAnimationFrame(frame);
  else running = false;
}

function stepSnap(now) {
  snap.t0 ||= now;
  const t = now - snap.t0;
  if (t < snap.ms) {             // the spring pulls evenly, so the blade only gets faster
    const q = t / snap.ms;
    P = snap.from * (1 - q * q);
    return true;
  }
  if (!snap.hit) { snap.hit = true; kick = now; }
  const out = (t - snap.ms - 260) / 640;
  P = out <= 0 ? 0 : P0 * ease(Math.min(out, 1));
  if (out < 1) return true;
  snap = null; P = target = P0; V = 0;
  stage.classList.remove("quiet");
  scrollTo(0, 0);
  return false;
}

/* ---------- drawing ---------- */

const pose = { P: 0, z: 1, cx: 0, by: 0 };
const set = (el, value) => { if (el._t !== value) { el._t = value; el.style.transform = value; } };
const show = (o, el, on) => { if (o.shown !== on) { o.shown = on; el.classList.toggle("off", !on); } };

function draw(speed, hit, still) {
  viewAt(P);
  pose.P = P; pose.z = view.z; pose.cx = caseX; pose.by = view.by;
  if (wideQ > 0) {
    // Keep the hook and the case moving evenly while the camera backs off.
    const z = pose.z * Math.pow(widePose.z / pose.z, wideQ);
    const e = Math.abs(widePose.z - pose.z) < 1e-4 ? wideQ : (1 / z - 1 / pose.z) / (1 / widePose.z - 1 / pose.z);
    pose.P = mix(P, widePose.P, e);
    pose.cx = mix(caseX, widePose.cx, wideQ);
    pose.by = mix(view.by, widePose.by, wideQ);
    pose.z = z;
  }
  if (focusQ > 0 && focus) {
    const high = focus.high;
    const fit = Math.min((W * 0.8) / (focus.w * S), (H * 0.72) / (high * S), 3.2);
    const z = pose.z * Math.pow(Math.max(fit, pose.z) / pose.z, focusQ);
    const sx = pose.cx + (focus.x + focus.w / 2 - pose.P) * S * pose.z;
    const sy = pose.by - (FLOOR.gap + high / 2) * S * pose.z;
    pose.cx = mix(sx, W / 2, focusQ) - (focus.x + focus.w / 2 - pose.P) * S * z;
    pose.by = mix(sy, H * 0.47, focusQ) + (FLOOR.gap + high / 2) * S * z;
    pose.z = z;
  }

  const px = S * pose.z, k = S / IMG;
  const camera = `translate3d(${pose.cx}px, ${pose.by}px, 0) scale(${pose.z})`;
  set(world, camera);
  set(slide, `translate3d(${-pose.P * S}px, 0, 0)`);
  const nearOn = smooth(0.5, 0.62, pose.z);
  near.style.opacity = nearOn;
  near.style.visibility = nearOn ? "visible" : "hidden";
  far.style.visibility = nearOn < 1 ? "visible" : "hidden";
  if (nearOn) set(near, camera + ` translate3d(${-((pose.P * S) % tile) - ext.l}px, ${-ext.t}px, 0)`);
  if (nearOn < 1) {
    const f = pose.z / FAR, t = tile * FAR;
    set(far, `translate3d(${pose.cx}px, ${pose.by}px, 0) scale(${f}) translate3d(${-((pose.P * S * FAR) % t) - farExt.l}px, ${-farExt.t}px, 0)`);
  }

  // The blade is cut off at the mouth of the case by the edge of its clipping box.
  set(bladeBox, `translate3d(${ext.l * 6 - pose.P * S}px, 0, 0)`);
  const c = FLOOR.case;
  set(caseBox, `translate3d(${-c.mouthX * k + hit}px, ${-c.axis * k}px, 0) rotate(${-hit * 0.12}deg)`);

  const from = pose.P - pose.cx / px - 40, to = pose.P + (W - pose.cx) / px + 40, spare = snap ? 0 : 250;
  show(nameTape, nameTape.el, from - spare < 660);
  for (const t of things) show(t, t.link, t.ready && t.x + t.w + 120 > from - spare && t.x - 60 < to + spare);
  runScreens();
  for (const b of pieces) show(b, b.el, b.ready && b.x + (b.w - b.left) / IMG > from - spare && b.x - b.left / IMG < Math.min(to + spare, pose.P + 300));

  const fast = snap ? smooth(2500, 6500, speed) : 0;
  for (const b of blurs) if (b.o !== fast) { b.o = fast; b.el.style.opacity = fast; }

  drawCaptions(px, still);

  const mm = Math.round(P);
  if (readout._v !== mm) { readout._v = mm; readout.textContent = mm + " mm"; }
  set(readout, `translate3d(${caseX}px, ${Math.round(view.by + FLOOR.caseFront * S * pose.z + 9)}px, 0)`);
}

// Screens run only while they can be seen.
const screens = things.map((t) => [t, t.link.querySelector("video")]).filter(([, v]) => v);
function runScreens() {
  for (const [t, v] of screens) {
    const run = ready && t.shown && !document.hidden && !reduced.matches && stage.style.visibility !== "hidden";
    if (v._run === run) continue;
    v._run = run;
    if (run) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }
}
addEventListener("visibilitychange", runScreens);

// Captions lie in front of the blade, under the left edge of their thing. The active one is
// open; another one shows its name only if there is room for it.
const taken = [];
function free(l, t, r, b) {
  for (const o of taken) if (l < o[2] && r > o[0] && t < o[3] && b > o[1]) return false;
  return true;
}
function drawCaptions(px, still) {
  taken.length = 0;
  const inWide = wideQ > 0.5;
  const top = pose.by + FLOOR.caseFront * px + 9;
  const right = inWide ? W - edge : caseX - 14;
  const active = hovered || (inWide ? null : nearest(P).it);
  place(active, true);
  for (const it of things) if (it !== active) place(it, false);
  if (active !== intro) place(intro, false);

  function place(it, full) {
    if (!it) return;
    let x = pose.cx + (it.x - pose.P) * px, y = top, ok = true;
    const w = full ? it.fw : it.nw, h = full ? it.fh : it.nh;
    if (it === intro && !full) ok = false;
    else if (it === intro && !inWide) x = Math.min(x, edge);   // on the same edge as the rest of the type
    else if (full) x = clamp(x, edge, Math.max(edge, right - w));
    else if (inWide) {
      x = Math.min(x, right - w);
      for (let n = 0; n < 4 && !free(x - 8, y, x + w + 8, y + h); n++) y += it.nh + 3;
      ok = free(x - 8, y, x + w + 8, y + h);
    } else ok = x >= edge - 6 && x + w <= right && free(x - 18, y, x + w + 18, y + h);
    if (ok) {
      taken.push([x, y, x + w, y + h]);
      if (still) { x = Math.round(x); y = Math.round(y); }
      set(it.cap, `translate3d(${x}px, ${y}px, 0)`);
    }
    if (it.on !== ok) { it.on = ok; it.cap.classList.toggle("on", ok); }
    if (it.full !== full) { it.full = full; it.cap.classList.toggle("full", full); }
  }
}

function nearest(p) {
  let best = stops[0];
  for (const s of stops) if (Math.abs(s.P - p) < Math.abs(best.P - p)) best = s;
  return best;
}

/* ---------- pulling ---------- */

let scrollY0 = 0, goalY = -1, direction = 0, idle = 0, drag = null, moved = false;

function goTo(stop) {            // let the tape come to rest at a stop
  stiff = 7;
  goalY = Math.round(yOf(stop.P));
  scrollTo(0, goalY);
  target = stop.P; wake();
}

addEventListener("scroll", () => {
  const y = scrollY;
  if (route || snap) return;
  hovered = null;
  if (Math.abs(y - goalY) < 2) { scrollY0 = y; return; }   // our own scroll, already on its way
  goalY = -1;
  if (wide && Math.abs(y - scrollY0) > 2) setWide(false);
  if (y !== scrollY0) direction = Math.sign(y - scrollY0);
  scrollY0 = y;
  if (slip) dropSlip();
  stiff = 24; target = pOf(y); wake();
  clearTimeout(idle); idle = setTimeout(settle, 170);
}, { passive: true });

// When the scrolling stops, drift on to the next thing if it is close by.
function settle() {
  if (drag || route || snap || wide || goalY >= 0) return;
  const reach = (W * 0.24) / (S * zoomAt(target));
  let best = null;
  for (const s of stops) {
    const d = s.P - target;
    const limit = Math.sign(d) === direction ? reach : reach * 0.2;
    if (Math.abs(d) <= limit && (!best || Math.abs(d) < Math.abs(best.P - target))) best = s;
  }
  if (best) goTo(best);
}

stage.addEventListener("wheel", (e) => {
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) scrollBy(0, e.deltaX);
}, { passive: true });

// Sideways drag. The floor follows the hand; the case can be pulled the other way.
stage.addEventListener("pointerdown", (e) => {
  moved = false;
  if (e.button || wide || snap || e.target.closest(".bar, button")) return;
  drag = { id: e.pointerId, x: e.clientX, y: scrollY, sign: caseBox.contains(e.target) ? 1 : -1, v: 0, lx: e.clientX, lt: e.timeStamp };
});
addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x;
  if (!moved && Math.abs(dx) < 6) return;
  if (!moved) { moved = true; stage.classList.add("dragging"); }
  const dt = e.timeStamp - drag.lt;
  if (dt > 0) { drag.v = mix(drag.v, (e.clientX - drag.lx) / dt, 0.4); drag.lx = e.clientX; drag.lt = e.timeStamp; }
  scrollTo(0, drag.y + (drag.sign * dx) / zoomAt(P));
}, { passive: true });
function endDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  stage.classList.remove("dragging");
  if (!moved) return;
  const v = e.type === "pointerup" && e.timeStamp - d.lt < 80 ? d.v : 0;
  direction = Math.sign(d.sign * v) || direction;
  if (Math.abs(v) > 0.2) {
    const throwTo = clamp(scrollY + d.sign * v * 260, 0, maxY);
    scrollTo(0, throwTo);
  }
  clearTimeout(idle); idle = setTimeout(settle, 170);
}
addEventListener("pointerup", endDrag);
addEventListener("pointercancel", endDrag);
stage.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
  if (e.key === "Escape") {
    if (route) location.hash = "floor"; else if (wide) setWide(false); else if (!rows.hidden) closeRows();
    return;
  }
  if (route || snap || !rows.hidden) return;
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  if (wide) return setWide(false);
  if (slip) dropSlip();
  const here = goalY >= 0 ? target : pOf(scrollY);
  const list = step > 0 ? stops : [...stops].reverse();
  const next = list.find((s) => (s.P - here) * step > 4);
  if (next) goTo(next);
});

/* ---------- Zero ---------- */

function letGo() {
  if (snap) return;
  if (wide) { wide = false; stage.classList.remove("wide"); allBtn.textContent = "See everything"; allBtn.setAttribute("aria-pressed", "false"); tweens.delete("wide"); wideQ = 0; P = widePose.P; }
  clearTimeout(idle); goalY = 0; scrollY0 = 0; slip = 0; tweens.delete("slip"); hovered = null; V = 0;
  target = P0;
  scrollTo(0, 0);
  if (reduced.matches) { P = P0; wake(); return; }
  stage.classList.add("quiet");
  snap = { from: P, ms: clamp(700 * Math.sqrt(P / TAPE_END), 300, 700), t0: 0, hit: false };
  wake();
}
zeroBtn.addEventListener("click", letGo);
function dropSlip() { tween("slip", slip, 0, 200, (v) => { slip = v; }); }

/* ---------- See everything ---------- */

function setWide(on) {
  wide = on; hovered = null;
  stage.classList.toggle("wide", on);
  allBtn.textContent = on ? "Back to the tape" : "See everything";
  allBtn.setAttribute("aria-pressed", on);
  tween("wide", wideQ, on ? 1 : 0, 900, (v) => { wideQ = v; });
}
allBtn.addEventListener("click", () => {
  if (snap) return;
  if (W < 900) openRows(); else setWide(!wide);
});

// On a narrow screen the tape is cut into rows, all at one scale.
const CUTS = [[0, 1050], [1050, 1900], [1900, 2700], [2700, 3750], [3750, 4970], [4970, 6260], [6260, TAPE_END]];
function buildRows() {
  const box = document.createDocumentFragment();
  const k = (W - 2 * edge) / 1300, i = k / IMG;
  rows.style.backgroundImage = "var(--rug, none)";
  rows.style.backgroundSize = `${FLOOR.carpet.w * i * 1.6}px auto`;
  box.append(document.querySelector("#stage .bar").cloneNode(true));
  const back = document.createElement("button");
  back.type = "button"; back.textContent = "Back to the tape"; back.onclick = closeRows;
  box.append(back);
  CUTS.forEach(([a, b], n) => {
    const row = document.createElement("div"); row.className = "row";
    const inside = things.filter((t) => t.x >= a && t.x < b);
    const high = Math.max(...inside.map((t) => t.high)) * k;
    const line = high + FLOOR.gap * k + 22;               // y of the blade in this row
    for (const t of inside) {
      const link = document.createElement("a"); link.href = "#" + t.page; link.tabIndex = -1;
      link.append(drawing(t.spr));
      const q = k / t.spr.ppm;
      link.className = "thing";
      link.style.cssText = `width:${t.spr.w * q}px;height:${t.spr.h * q}px;left:${edge + (t.x - a) * k - t.spr.left * q}px;top:${line - (FLOOR.gap + t.up) * k}px`;
      link.onclick = () => { openedFrom = t; };
      row.append(link);
    }
    const cut = document.createElement("div"); cut.className = "cut"; cut.setAttribute("aria-hidden", "true");
    const lead = n === 0 ? edge : edge / 2;
    cut.style.cssText = `left:${edge - lead}px;width:${Math.min(W - edge + lead, (b - a) * k + lead + (n === CUTS.length - 1 ? 0 : edge / 2))}px;top:${line - 30}px;height:60px`;
    for (const p of pieces) {
      const x = lead + (p.x - a) * k - p.left * i;
      if (x > W || x + p.w * i < 0) continue;
      const img = picture(p.src, p.w, p.h);
      img.style.cssText = `left:${x}px;top:${30 - p.axis * i}px;width:${p.w * i}px;height:${p.h * i}px`;
      cut.append(img);
    }
    row.append(cut);
    if (n === CUTS.length - 1) {
      const c = FLOOR.case, img = picture(c.src, c.w, c.h);
      img.style.cssText = `position:absolute;left:${edge + (b - a) * k - c.mouthX * i}px;top:${line - c.axis * i}px;width:${c.w * i}px;height:${c.h * i}px`;
      row.append(img);
    }
    let bottom = 0; const ends = [];
    for (const t of inside) {                             // names, dropped a line when crowded
      const link = document.createElement("a"); link.className = "label"; link.href = "#" + t.page; link.textContent = t.name;
      const w = t.nw, x = Math.min(edge + (t.x - a) * k, W - edge - w);
      let r = 0; while (ends[r] > x) r++;
      ends[r] = x + w + 14;
      link.style.cssText = `left:${x}px;top:${line + 10 + r * 24}px`;
      link.onclick = () => { openedFrom = t; };
      row.append(link); bottom = Math.max(bottom, r);
    }
    row.style.height = line + 44 + bottom * 24 + "px";
    box.append(row);
  });
  rows.replaceChildren(box);
}
function openRows() {
  buildRows(); rows.hidden = false; stage.inert = true; rows.scrollTop = 0;
  rows.querySelector("button").focus({ preventScroll: true });
}
function closeRows() { rows.hidden = true; stage.inert = false; allBtn.focus({ preventScroll: true }); }

/* ---------- paper: project pages, list, about, contact ---------- */

const thingFor = (name) => things.find((t) => t.id === name);
const order = Object.keys(PAGES).filter(thingFor);
const paras = (list) => list.map((t) => `<p>${t}</p>`).join("");

function figure([name, caption], cls, sizes) {
  const f = PHOTOS[name], ratio = f.w / f.h;
  return `<figure class="${cls}" style="--ratio:${ratio.toFixed(4)}">
    <img src="${f.src}" srcset="${f.small} ${f.smallW}w, ${f.src} ${f.w}w" sizes="${sizes}" width="${f.w}" height="${f.h}" alt="${f.alt}" decoding="async">
    ${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;
}
function hero(p, name) {
  if (p.patch) return floorPatch(name);
  if (!p.photos.length || p.photos[0].length > 1) return "";
  const f = PHOTOS[p.photos[0][0][0]];
  return figure(p.photos[0][0], "hero" + (f.w / f.h < 1.2 ? " tall" : ""), "100vw");
}

// On a project page the strip of blade along the bottom has the thing's left edge at
// stripLeft and a scale at which the whole thing fits, so it measures what is taped above it.
const stripX = () => edge + (W <= 760 ? 14 : 64);
const stripLeft = (t) => (PAGES[t.id]?.centre ? (W - t.w * stripScale(t)) / 2 : stripX());
const stripScale = (t) => Math.min(S, (W - 2 * stripX()) / t.w, (H * 0.44) / t.high);

// For things with no photo yet: the piece of floor where their outline is taped.
function floorPatch(name) {
  const t = thingFor(name), px = stripScale(t), k = px / t.spr.ppm, c = FLOOR.carpet;
  const h = Math.round(Math.max(t.high * px + 110, H * (W <= 760 ? 0.3 : 0.5)));
  const x = stripLeft(t) - (W <= 760 ? 0 : edge) - t.spr.left * k, y = (h + t.high * px) / 2 - t.up * px;
  const inner = document.createElement("div"); inner.append(drawing(t.spr));
  return `<figure class="hero"><div class="patch" style="height:${h}px;background:var(--rug) 0 0/${c.w * px / IMG}px auto">
    <div class="thing" style="width:${t.spr.w * k}px;height:${t.spr.h * k}px;left:${x}px;top:${y}px">${inner.innerHTML}</div>
  </div><figcaption>${PAGES[name].patch}</figcaption></figure>`;
}

function projectPage(name) {
  const p = PAGES[name], lead = hero(p, name);
  const rest = lead && !p.patch ? p.photos.slice(1) : p.photos;
  return `<div class="project">
    ${lead}
    <div class="head"><h2>${p.title}</h2><p class="size">${p.size}</p></div>
    <div class="prose">${paras(p.text)}
      ${p.journal ? `<div class="journal"><p>From my build journal:</p>${p.journal.map((q) => `<blockquote>&ldquo;${q}&rdquo;</blockquote>`).join("")}</div>` : ""}
    </div>
    ${rest.map((row) => `<div class="shots">${row.map((f) => figure(f, "", row.length > 1 ? "(max-width: 760px) 100vw, 50vw" : "100vw")).join("")}</div>`).join("")}
  </div>`;
}
const instagram = `<a href="${INSTAGRAM.url}" target="_blank" rel="noopener">Instagram, ${INSTAGRAM.handle}</a>`;
const photoInstagram = `<a href="${PHOTO_INSTAGRAM.url}" target="_blank" rel="noopener">My photographs, ${PHOTO_INSTAGRAM.handle}</a>`;
const plain = {
  projects: ["Projects", () => `<h2>Projects</h2><ul class="list">${LIST.map(([name, size, line, to]) =>
    `<li>${to ? `<a href="#${to}">` : "<div>"}<b>${name}</b><span>${size}</span><span>${line}</span>${to ? "</a>" : "</div>"}</li>`).join("")}</ul>`],
  about: ["About", () => `<div class="plain"><h2>About</h2><div class="prose">${paras(ABOUT)}<p>${instagram}</p></div></div>`],
  contact: ["Contact", () => `<div class="plain"><h2>Contact</h2><div class="prose"><p>${instagram}</p><p>${photoInstagram}</p><p>Ho Chi Minh City</p></div></div>`]
};

// Each page's own script and styles come when they are first wanted, or once the tape is in.
const asked = new Map(), lost = new Set();
const need = (name) => {
  if (SUB[name] || lost.has(name)) return Promise.resolve();
  if (!asked.has(name)) asked.set(name, Promise.all([["link", { rel: "stylesheet", href: `pages/${name}.css` }], ["script", { src: `pages/${name}.js` }]].map(([tag, what]) => new Promise((ok, no) => {
    document.head.append(Object.assign(document.createElement(tag), what, { onload: ok, onerror: no }));
  }))).catch(() => { lost.add(name); }));
  return asked.get(name);
};
const ALIAS = { links: "arm", pollen: "chilicola", fuel: "frc" };
let hideStage = 0;
function readRoute() {
  let name = location.hash.slice(1);
  name = ALIAS[name] || name;
  const next = PAGES[name] || plain[name] ? name : "";
  if (PAGES[next] && !SUB[next] && !lost.has(next)) { need(next).then(readRoute); return; }   // it comes back here with the page's own file
  if (next === route) { openedFrom = null; return; }
  const was = route; route = next;
  if (next) openSheet(next, was); else if (was) closeSheet();
}
addEventListener("hashchange", readRoute);

// Pages with their own file in pages/ draw themselves; the line to the next thing is shared.
let mounted = null;
function subPage(name) {
  return SUB[name].html();
}
// Past the end of the sheet the floor is bare, and the next thing on the tape lies there.
function onward(name) {
  const n = order.indexOf(name), next = n < 0 ? "" : order[n + 1], box = $("onward");
  box.className = next ? "thing-" + next : "";
  if (!PAGES[name]) { box.innerHTML = ""; return; }
  if (n >= 0 && !next) { box.innerHTML = `<p class="end">That is the end of the tape. <a href="#floor" data-zero>Zero</a></p>`; return; }
  const to = next || order[0], m = PICS[to], t = thingFor(to);
  box.innerHTML = `<a href="#${to}"><p>${next ? `Next, ${t.x - thingFor(name).x} mm further along` : "On the tape, starting at " + t.x + " mm"}</p>
    <h2>${PAGES[to].title}</h2><img src="${m.src}" width="${m.w}" height="${m.h}" alt="" loading="lazy" decoding="async" style="--ar:${(m.w / m.h).toFixed(3)}"></a>`;
}
function startSub() {
  if (!mounted || mounted.on) return;
  mounted.on = true; mounted.stop = SUB[mounted[1]].mount?.(page, mounted[0]);
}
function unmount() { if (mounted) { mounted.stop?.(); mounted[0].end(); mounted = null; } }

// Paper covers the floor, so the floor need not be drawn. The list, About and Contact lie straight on it.
function cover() {
  clearTimeout(hideStage);
  hideStage = setTimeout(() => {
    if (PAGES[route] && !document.body.classList.contains("menued")) stage.style.visibility = rows.style.visibility = "hidden";
    runScreens();
  }, 480);
}
function uncover() {
  clearTimeout(hideStage);
  stage.style.visibility = rows.style.visibility = "";
  tweens.delete("focus"); focusQ = 0; wake();
}
Shell.floor = (on) => {          // the menu always lies over the live floor
  if (route) on ? uncover() : cover();
  if (on) world.style.setProperty("--drop", Math.round(H - (W <= 760 ? 64 : 58) - (wide ? widePose : viewAt(P)).by) + "px");
};
Shell.lift = (id) => { for (const t of things) t.link.classList.toggle("up", t.page === id); };
Shell.near = () => (wide ? "" : nearest(P).it.page || "");

function openSheet(name, was) {
  const project = PAGES[name], thing = project && (openedFrom || thingFor(name));
  openedFrom = null; hovered = null;
  clearTimeout(idle); clearTimeout(hideStage);
  unmount();
  document.body.classList.toggle("onfloor", !project);
  page.innerHTML = SUB[name] ? subPage(name) : project ? projectPage(name) : plain[name][1]();
  page.className = SUB[name] ? "sub sub-" + name : "";
  if (SUB[name]) mounted = [Kit(sheet), name];
  document.title = (project ? project.title : plain[name][0]) + " - Bond Pham";
  onward(name); Shell.page(name, project ? project.title : plain[name][0]);
  if (snap) { snap = null; P = target; stage.classList.remove("quiet"); }
  if (slip) dropSlip();

  strip.classList.toggle("open", order.includes(name));
  if (order.includes(name)) pullStrip(thingFor(name), thingFor(was));

  const lay = () => {
    sheet.hidden = under.hidden = strip.hidden = false; sheet.scrollTop = 0;
    sheet.getBoundingClientRect();                       // so the slide starts from below
    sheet.classList.add("open"); under.classList.add("open"); Shell.show();
    stage.inert = true; page.focus({ preventScroll: true });
    startSub();
    cover();
  };
  if (was) {
    sheet.scrollTop = 0; page.focus({ preventScroll: true }); startSub();
    if (thing) { focusQ = 0; park(thing); }
    if (project) cover(); else uncover();
    return;
  }
  if (thing && rows.hidden && ready) {
    if (!thing.shown && !wide) park(thing);
    focus = thing; stage.classList.add("quiet");
    tween("focus", focusQ, 1, 460, (v) => { focusQ = v; });
    setTimeout(() => route && lay(), reduced.matches ? 0 : 250);
  } else {
    if (thing) park(thing);
    lay();
  }
}

// Leave the tape resting at a thing while a page covers it.
function park(thing) {
  if (!thing.stop) return;
  P = target = thing.stop.P; V = 0; goalY = Math.round(yOf(P)); scrollY0 = goalY; scrollTo(0, goalY); wake();
}

function closeSheet() {
  unmount();
  clearTimeout(hideStage);
  document.title = "Bond Pham";
  stage.style.visibility = rows.style.visibility = "";
  stage.inert = !rows.hidden;
  sheet.classList.remove("open"); under.classList.remove("open"); strip.classList.remove("open"); Shell.hide();
  stage.classList.remove("quiet");
  goalY = Math.round(yOf(target)); scrollY0 = goalY; scrollTo(0, goalY);
  tween("focus", focusQ, 0, 520, (v) => { focusQ = v; });
  (focus?.cap.querySelector("a") || allBtn).focus({ preventScroll: true });
  if (zeroNext) { zeroNext = false; focusQ = 0; tweens.delete("focus"); setTimeout(letGo, 260); }
}

let zeroNext = false;
sheet.addEventListener("click", (e) => { if (e.target.closest("[data-zero], [data-home]")) zeroNext = true; });
document.querySelector("#stage h1 a").addEventListener("click", (e) => { e.preventDefault(); letGo(); });

// The strip along the bottom of a project page is the same tape, at one scale on every page.
// It starts at the thing's own place on the tape, and reading the page pulls it out (Shell.progress).
const STRIP = () => (W <= 760 ? 0.38 : 0.46);           // px per mm
function pullStrip(thing, before) {
  const run = strip.querySelector(".run"), reel = strip.querySelector(".reel"), scale = STRIP(), k = scale / IMG, c = FLOOR.case;
  const at = (t) => `translate3d(${Math.round(-Math.min(t.x, TAPE_END - W / scale) * scale)}px, 0, 0)`;   // there is tape left until the end of the page
  if (!run.childElementCount) { for (const p of pieces) run.append(picture(p.src, p.w, p.h, "", true)); reel.append(picture(c.src, c.w, c.h)); }
  pieces.forEach((p, i) => {
    run.children[i].style.cssText = `width:${p.w * k}px;height:${p.h * k}px;left:${p.x * scale - p.left * k}px;top:${-p.axis * k}px`;
  });
  // Only the metres that can be seen.
  const seen = Math.min(thing.x, TAPE_END - W / scale);
  pieces.forEach((p, i) => { const im = run.children[i]; if (im.dataset.src && p.x < seen + W / scale + 100 && p.x + p.w / IMG > seen - 100) { im.src = im.dataset.src; delete im.dataset.src; } });
  reel.firstChild.style.cssText = `width:${c.w * k}px;height:${c.h * k}px;left:${-c.mouthX * k}px;top:${-c.axis * k}px`;
  Shell.reel = { from: 22, to: W - (c.w - c.mouthX) * k - edge * .4, inside: (c.bladeEndX - c.mouthX) * k };
  Shell.progress(true);
  run.style.transition = "none"; run.style.transform = at(before || thing);
  if (!before) return;
  run.getBoundingClientRect(); run.style.transition = ""; run.style.transform = at(thing);
}

/* ---------- start ---------- */

let ready = false;
history.scrollRestoration = "manual";

// Ask for the pictures inside an element, and wait until they can be drawn without a hitch.
const fetchIn = (root) => Promise.all([...root.querySelectorAll("img, video")].map((el) => {
  if (el.tagName === "VIDEO") { const still = new Image(); still.src = el.dataset.poster; return still.decode().catch(() => {}).then(() => { el.poster = el.dataset.poster; }); }
  if (el.dataset.src) { el.src = el.dataset.src; delete el.dataset.src; }
  return el.decode().catch(() => {});
}));

// One of the big ones, counted while it arrives. Gives an address that can be drawn at once.
async function download(src, plain, got) {
  const drawn = async (url) => { const i = new Image(); i.src = url; await i.decode(); return url; };
  try {
    const r = await (window.FIRST?.[src] || fetch(src)); if (!r.ok) throw r.status;
    const all = +r.headers.get("content-length"), reader = r.body.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); n += value.length; if (all) got(Math.min(1, n / all)); }
    return await drawn(URL.createObjectURL(new Blob(parts, { type: "image/" + src.split(".").pop() })));
  } catch { return drawn(src).catch(() => plain); }
}

async function start() {
  stage.classList.add("loading");
  layout(); P = target = 0; scrollTo(0, 0); draw(0, 0, true);
  // A link straight to a page: the paper needn't wait for the floor under it.
  if (PAGES[ALIAS[location.hash.slice(1)] || location.hash.slice(1)]) readRoute();

  // What the first screen is made of, with about how many kB each is.
  const soon = things.filter((t) => t.x < P0 + (W - caseX) / (S * stops[0].z) + 40);
  const share = [], bring = (kb, job) => { const s = { kb, q: 0 }; share.push(s); const p = job((q) => { s.q = q; pull(); }); return p.then((v) => { s.q = 1; pull(); return v; }); };
  let shown = false, typed = false;
  const pull = () => { if (!shown || ready || route) return; target = P0 * share.reduce((n, s) => n + s.kb * s.q, 0) / share.reduce((n, s) => n + s.kb, 0); stiff = 11; wake(); };
  const all = Promise.all([
    bring(390, (got) => download(FLOOR.carpet.src, FLOOR.carpet.plain, got)).then((url) => { document.documentElement.style.setProperty("--rug", `url(${url})`); near.style.backgroundImage = far.style.backgroundImage = "var(--rug)"; }),
    bring(168, (got) => download(FLOOR.name.src, FLOOR.name.src, got)).then((url) => { const im = nameTape.el.firstChild; delete im.dataset.src; im.src = url; return im.decode().catch(() => {}); }),
    bring(27, () => { const i = new Image(); i.src = FLOOR.light.src; return i.decode().catch(() => {}); }).then(() => { $("light").style.backgroundImage = `url(${FLOOR.light.src})`; }),
    ...soon.map((t) => bring(50, () => fetchIn(t.link)).then(() => { t.ready = true; })),
    bring(60, () => document.fonts.load('600 20px "Mona Sans"').catch(() => {})).then(() => { typed = true; stage.classList.add("typed"); })
  ]);
  let done = false; all.then(() => { done = true; });
  await fetchIn(caseBox);
  if (!done) stage.classList.add("tape");
  await Promise.all(pieces.filter((b) => b.ready).map((b) => fetchIn(b.el)));
  if (!done) {                   // nothing to show if it is all here already
    shown = true; pull();
    await all;
    if (!route && !reduced.matches) { target = P0; stiff = 14; wake(); for (const t0 = performance.now(); P0 - P > 1.5 && performance.now() - t0 < 900 && !route;) await new Promise(requestAnimationFrame); }
  }
  layout();
  if (!route) { P = target = P0; V = 0; scrollTo(0, 0); }
  stiff = 24; ready = true;
  stage.classList.add("fresh"); stage.classList.remove("loading", "tape", "typed"); setTimeout(() => stage.classList.remove("fresh"), 700);
  draw(0, 0, true);
  readRoute();
  theRest();
}

// Everything further along the tape, whatever is nearest first, a few at a time. Then the pages' files and the menu's pictures.
async function theRest() {
  const left = new Set([...things, ...pieces].filter((o) => !o.ready)), view = W / S;
  const away = (o) => { const a = o.x, b = o.x + (o.link ? o.w : 1000); return Math.max(a - P - view * .3, P - view - b, 0) + (a < P - view ? 400 : 0); };
  // While a page is open it goes first: only what lies near its own place on the tape is fetched meanwhile, for up to 8 seconds.
  const pause = () => new Promise((ok) => setTimeout(ok, 250)), until = performance.now() + 8000;
  const one = async () => { while (left.size) { while (PAGES[route] && performance.now() < until && Math.min(...[...left].map(away)) > 0) await pause(); if (!left.size) return; const o = [...left].reduce((m, n) => (away(n) < away(m) ? n : m)); left.delete(o); await fetchIn(o.link || o.el); o.ready = true; wake(); } };
  await Promise.all([one(), one(), one(), one()]);
  for (const name of Object.keys(PAGES)) await need(name);
  dispatchEvent(new Event("tapein"));
}
start().then(() => setTimeout(() => {
  if (!route && !snap && !wide && scrollY < 2 && !reduced.matches) tween("slip", 0, 7, 420, (v) => { slip = v; }, (q) => q * q);
}, 700));

let resizing = 0;
addEventListener("resize", () => {
  // Phone browsers change the height a little when their bars hide; the stage follows by itself.
  if (!ready || (stage.clientWidth === W && Math.abs(stage.clientHeight - H) < 1)) return;
  clearTimeout(resizing);
  resizing = setTimeout(() => {
    const at = nearest(target), offset = target - at.P;
    layout();
    P = target = clamp(at.P + offset, P0, TAPE_END); V = 0;
    goalY = Math.round(yOf(target)); scrollY0 = goalY; scrollTo(0, goalY);
    if (W < 900 && wide) { wide = false; wideQ = 0; stage.classList.remove("wide"); allBtn.textContent = "See everything"; }
    if (order.includes(route)) pullStrip(thingFor(route));
    wake();
  }, 80);
});
