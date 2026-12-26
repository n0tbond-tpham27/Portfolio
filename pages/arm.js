// Robot arm. The straight-line problem to try by hand, then the build in the order it happened.
{
const D = "img/sub/arm/";
const pic = (name, cap, cls = "", sizes = "100vw") => { const p = PHOTOS[name]; return `<figure class="${cls}"><img src="${p.src}" srcset="${p.small} ${p.smallW}w, ${p.src} ${p.w}w" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${p.alt}" loading="lazy" decoding="async"><figcaption>${cap}</figcaption></figure>`; };
const own = (f, w, h, alt, cap, cls = "") => `<figure class="${cls}"><img src="${D}${f}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async"><figcaption>${cap}</figcaption></figure>`;
const day = (date, body, cls = "") => `<section class="day ${cls}"><h3>${date}</h3><div class="say">${body}</div></section>`;

/* ---------- the arm, seen square from the side ----------
   Millimetres. x forward, z up from the table. Angles in degrees, positive tips the arm forward.
   Pivots, limits and lengths are the ones in the open SO-101 model file, at its zero pose. */
const RAD = Math.PI / 180, TILT = Math.cos(8 * RAD);
const S = [69.23, 119.0], V1 = [28, 112.57], V2 = [134.9, 5.2], V3 = [159.23, -7.9];
const LIM = [100, 96.8, 95];
const len = (v) => Math.hypot(v[0], v[1]), L1 = len(V1), L2 = len(V2);
const turn = (v, a) => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); return [v[0] * c + v[1] * s, v[1] * c - v[0] * s]; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const pose = (q) => { const E = add(S, turn(V1, q[0])), W = add(E, turn(V2, q[0] + q[1])), a = q[0] + q[1] + q[2]; return { E, W, a, T: add(W, turn(V3, a)) }; };
// Points on the outside of the hand, measured from the wrist, that must stay off the table and out of the base.
const HAND = [[165, -30], [62, -38], [163, 52], [75, 30]];
const clear = (q) => {
  const p = pose(q);
  if (p.E[1] < 24 || p.W[1] < 22) return "table";
  for (const h of HAND) { const c = add(p.W, turn(h, p.a)); if (c[1] < 2) return "table"; if (c[0] < 88 && c[1] < 112) return "base"; }
  return "";
};
const wrap = (a) => ((a + 540) % 360) - 180;
const angle = (v) => Math.atan2(v[1], v[0]) / RAD;
// Inverse kinematics: where the fingertip is and which way the hand points give the wrist, then two sides of a triangle give the rest.
function reach(T, a) {
  const W = sub(T, turn(V3, a)), d = sub(W, S), r = len(d);
  if (r > L1 + L2 - .01 || r < Math.abs(L1 - L2) + .01) return null;
  const k = Math.acos((L1 * L1 + r * r - L2 * L2) / (2 * L1 * r)) / RAD;   // elbow above the line from shoulder to wrist
  const E = add(S, [L1 * Math.cos((angle(d) + k) * RAD), L1 * Math.sin((angle(d) + k) * RAD)]);
  const q0 = wrap(angle(V1) - angle(sub(E, S))), b = wrap(angle(V2) - angle(sub(W, E))), q1 = wrap(b - q0), q2 = wrap(a - b);
  const q = [q0, q1, q2];
  return q.every((x, i) => Math.abs(x) <= LIM[i]) && !clear(q) ? q : null;
}
// Keep the hand at the angle asked for; if the arm can't, give way a little at a time.
function solve(T, a) { for (let k = 0; k <= 150; k += 2) for (const s of k ? [1, -1] : [1]) { const q = reach(T, a + s * k); if (q && a + s * k > -60 && a + s * k < 120) return q; } return null; }

// Between two stops the joints either all turn at the same speed, so the short moves finish first, or are slowed to finish together.
function travel(stops, together) {
  const out = [{ t: 0, q: stops[0], T: pose(stops[0]).T }]; let t = 0, hit = "";
  for (let i = 1; i < stops.length && !hit; i++) {
    const a = stops[i - 1], b = stops[i], d = b.map((x, k) => x - a[k]), m = Math.max(...d.map(Math.abs)), n = Math.max(2, Math.ceil(m / .8));
    for (let j = 1; j <= n; j++) {
      const w = m * j / n, q = a.map((x, k) => x + (together ? d[k] * j / n : Math.sign(d[k]) * Math.min(Math.abs(d[k]), w)));
      hit = clear(q); if (hit) break;
      out.push({ t: t + w, q, T: pose(q).T });
    }
    t += m;
  }
  return { path: out, time: out[out.length - 1].t, hit };
}
function offLine(path, A, B) {
  const d = sub(B, A), l2 = d[0] * d[0] + d[1] * d[1] || 1; let worst = 0;
  for (const { T } of path) { const e = sub(T, A), u = Math.min(1, Math.max(0, (e[0] * d[0] + e[1] * d[1]) / l2)); worst = Math.max(worst, Math.hypot(e[0] - u * d[0], e[1] - u * d[1])); }
  return worst;
}
function plan(qA, qB, n, together) {
  const A = pose(qA), B = pose(qB), stops = [qA], marks = [];
  for (let i = 1; i <= n; i++) { const u = i / (n + 1), T = [A.T[0] + (B.T[0] - A.T[0]) * u, A.T[1] + (B.T[1] - A.T[1]) * u], q = solve(T, A.a + (B.a - A.a) * u); if (q) { stops.push(q); marks.push(T); } }
  stops.push(qB); const r = travel(stops, together); r.marks = marks; r.off = offLine(r.path, A.T, B.T); return r;
}
const at = (r, t) => { const p = r.path; let i = 1; while (i < p.length - 1 && p[i].t < t) i++; const a = p[i - 1], b = p[i] || a, u = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 1; return { i, q: a.q.map((x, k) => x + (b.q[k] - x) * u) }; };
const mm = (x) => x < 10 ? x.toFixed(1) : Math.round(x);
/*T*/

function straightLine(root, kit) {
  const stage = root.querySelector(".stage"), cv = stage.querySelector("canvas"), ctx = cv.getContext("2d"), grab = stage.querySelector(".grab");
  const range = root.querySelector("#arm-n"), sync = root.querySelector("#arm-sync"), said = root.querySelector(".said"), o1 = root.querySelector(".r1"), o2 = root.querySelector(".r2"), nOut = root.querySelector(".nout");
  const ghostC = document.createElement("canvas"), gx = ghostC.getContext("2d");
  const im = {}; let ready = false, dead = false, W = 0, H = 0, k = 1, ox = 0, oy = 0, dpr = 1;
  const load = async (n) => { const b = await (await fetch(D + n + ".webp")).blob(); im[n] = await createImageBitmap(b); if (dead) im[n].close(); };
  const px = (p) => [ox + p[0] * k, oy - p[1] * TILT * k];
  const mmAt = (x, y) => [(x - ox) / k, (oy - y) / TILT / k];

  let q = solve([180, 60], 70), start = q, goal = null, one = null, many = null, job = null, ghost = null, n = +range.value, touched = false;

  function size() {
    W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    const wide = W > 760;
    ox = wide ? Math.max(W * .4, 470) : 34; k = Math.min((W - ox - (wide ? 36 : 14)) / (wide ? 480 : 452), H / 455);
    ox += 32 * k; oy = H - (wide ? 84 : 46);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = ghostC.width = Math.round(W * dpr); cv.height = ghostC.height = Math.round(H * dpr); }
    draw();
  }
  function part(c, set, a, P) {
    const step = 30, lo = Math.floor(a / step) * step; let u = (a - lo) / step; u = Math.min(1, Math.max(0, (u - .3) / .4)); u = u * u * (3 - 2 * u);
    const one = (ang, alpha) => {
      const key = set + (set === "upper" ? Math.max(-90, Math.min(90, ang)) : wrap(ang)), s = ARM_SPRITES[key], pic = im[key]; if (!pic) return;
      const real = set === "upper" ? Math.max(-90, Math.min(90, ang)) : ang, z = k * dpr / s.ppm, [x, y] = px(P);
      c.save(); c.globalAlpha *= alpha; c.translate(x * dpr, y * dpr); c.rotate((a - real) * RAD); c.scale(z, z); c.drawImage(pic, -s.px, -s.py); c.restore();
    };
    if (u < 1) one(lo, 1); if (u > 0) one(lo + step, u);
  }
  const body = (c, q) => { const p = pose(q); part(c, "upper", q[0], S); part(c, "lower", q[0] + q[1], p.E); part(c, "hand", p.a, p.W); };
  function shade(q) {   // soft shadow of the raised links on the table
    const p = pose(q), pts = [S, p.E, p.W, add(p.W, turn([150, -4], p.a))];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
      const u = (j + .5) / 4, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, z = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u;
      const [sx, sy] = [ox + (x + z * .42) * k, oy - z * .06 * k], r = (36 + z * .22) * k, al = .2 / (1 + z / 70);
      ctx.save(); ctx.globalAlpha = al; ctx.translate(sx * dpr, sy * dpr); ctx.scale(r * dpr / 64, r * .2 * dpr / 64); ctx.drawImage(blob, -64, -64); ctx.restore();
    }
  }
  const blob = document.createElement("canvas"); blob.width = blob.height = 128;
  { const b = blob.getContext("2d"), g = b.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#000"); g.addColorStop(.35, "rgba(0,0,0,.62)"); g.addColorStop(.7, "rgba(0,0,0,.16)"); g.addColorStop(1, "rgba(0,0,0,0)"); b.fillStyle = g; b.fillRect(0, 0, 128, 128); }
  function stroke(pts, colour, w) { if (pts.length < 2) return; ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = px(p); i ? ctx.lineTo(x * dpr, y * dpr) : ctx.moveTo(x * dpr, y * dpr); }); ctx.strokeStyle = colour; ctx.lineWidth = w * dpr; ctx.lineJoin = ctx.lineCap = "round"; ctx.stroke(); }
  function cross(p) { const [x, y] = px(p), r = 6; ctx.beginPath(); ctx.moveTo((x - r) * dpr, (y - r) * dpr); ctx.lineTo((x + r) * dpr, (y + r) * dpr); ctx.moveTo((x + r) * dpr, (y - r) * dpr); ctx.lineTo((x - r) * dpr, (y + r) * dpr); ctx.strokeStyle = "#111"; ctx.lineWidth = 1.5 * dpr; ctx.stroke(); }
  function draw() {
    if (!ready) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    shade(q);
    { const s = ARM_SPRITES.base, z = k * dpr / s.ppm, [x, y] = px(S); ctx.save(); ctx.translate(x * dpr, y * dpr); ctx.scale(z, z); ctx.drawImage(im.base, -s.px, -s.py); ctx.restore(); }
    body(ctx, q);
    if (ghost) { gx.clearRect(0, 0, ghostC.width, ghostC.height); body(gx, ghost); ctx.globalAlpha = .34; ctx.drawImage(ghostC, 0, 0); ctx.globalAlpha = 1; }
    const A = pose(start).T, B = ghost ? pose(ghost).T : goal ? pose(goal).T : null;
    if (B) {
      stroke([A, B], "rgba(0,0,0,.45)", 1); cross(A); cross(B);
      if (!ghost) {
        const cut = (r, live) => live ? r.path.slice(0, live).map((p) => p.T).concat([pose(q).T]) : r.path.map((p) => p.T);
        if (one && (!job || job.kind !== "one" || job.i)) stroke(cut(one, job && job.kind === "one" && job.i), "#cf1b2b", 3);
        if (many && (!job || job.kind === "many")) { stroke(cut(many, job && job.i), "#1746c9", 3); }
        if (many && (!job || job.kind !== "one")) for (const m of many.marks) { const [x, y] = px(m); ctx.beginPath(); ctx.arc(x * dpr, y * dpr, 3.6 * dpr, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = "#1746c9"; ctx.lineWidth = 1.5 * dpr; ctx.stroke(); }
      }
    }
    const [hx, hy] = px(pose(ghost || q).T); grab.style.transform = `translate3d(${hx - 44}px,${hy - 44}px,0)`;
  }
  const verdict = (r) => r.hit ? `stopped by ${r.hit === "table" ? "the table" : "its own base"} partway` : `${mm(r.off)} mm off the line`;
  function tell() {
    nOut.textContent = n === 1 ? "1 point in between" : `${n || "No"} points in between`;
    range.setAttribute("aria-valuetext", nOut.textContent);
    o1.textContent = one ? verdict(one) : ""; o2.textContent = many ? verdict(many) : "";
  }
  const wake = kit.loop(stage, (now, dt) => {
    if (!ready || !job) return false;
    if (job.wait > 0) { job.wait -= dt; return true; }
    job.t += dt / job.ms; const u = Math.min(1, job.t),   // short start and stop
      f = u >= 1 ? 1 : Math.min(1, u < .08 ? u * u / .16 / .92 : u > .92 ? 1 - (1 - u) * (1 - u) / .16 / .92 : (u - .04) / .92);
    const s = at(job.r, (job.back ? 1 - f : f) * job.r.time); q = s.q; job.i = job.back ? 0 : s.i; draw();
    if (u >= 1) { const next = job.then; job = null; next && next(); draw(); }
    return !!job;
  });
  const run = (kind, r, ms, then, back, wait = 0) => { job = { kind, r, ms, then, back, wait, t: 0, i: 0 }; wake(); };
  const pace = (r) => Math.min(3600, Math.max(700, r.time * 20));
  function go() {
    ghost = null; one = plan(start, goal, 0); many = plan(start, goal, n, sync.checked); tell();
    if (kit.still) { q = goal; job = null; said.textContent = `Moved. One target: ${verdict(one)}. ${nOut.textContent}: ${verdict(many)}.`; draw(); return; }
    run("one", one, pace(one), () => run("back", one, Math.min(900, pace(one)), second, true, 450));
  }
  const second = () => run("many", many, pace(many), () => { said.textContent = `One target: ${verdict(one)}. ${nOut.textContent}: ${verdict(many)}.`; }, false, 250);
  // Restart from wherever the arm has got to.
  const hold = () => { job = null; start = q; goal = null; one = many = null; tell(); };
  const aim = (T) => { T = [Math.min(470, Math.max(120, T[0])), Math.min((oy - 20) / k / TILT, Math.max(4, T[1]))]; const c = pose(start); let g = solve(T, c.a); for (let s = .98; !g && s > .3; s -= .02) g = solve([S[0] + (T[0] - S[0]) * s, S[1] + (T[1] - S[1]) * s], c.a); return g; };

  let drag = null;
  kit.on(grab, "pointerdown", (e) => { e.preventDefault(); grab.setPointerCapture(e.pointerId); hold(); touched = true; const r = stage.getBoundingClientRect(), t = px(pose(q).T); drag = { l: r.left, t: r.top, dx: e.clientX - r.left - t[0], dy: e.clientY - r.top - t[1] }; ghost = q; draw(); });
  kit.on(grab, "pointermove", (e) => { if (!drag) return; const g = aim(mmAt(e.clientX - drag.l - drag.dx, e.clientY - drag.t - drag.dy)); if (g) { ghost = g; draw(); } });
  const drop = () => { if (!drag) return; drag = null; const a = pose(start).T, b = pose(ghost).T; if (len(sub(a, b)) < 8) { ghost = null; draw(); return; } goal = ghost; go(); };
  kit.on(grab, "pointerup", drop); kit.on(grab, "pointercancel", () => { drag = null; ghost = null; draw(); });
  kit.on(grab, "keydown", (e) => {
    const m = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
    if (m) { e.preventDefault(); touched = true; if (!ghost) { hold(); ghost = q; } const g = aim(add(pose(ghost).T, m)); if (g) ghost = g; draw(); }
    else if ((e.key === "Enter" || e.key === " ") && ghost) { e.preventDefault(); goal = ghost; go(); }
    else if (e.key === "Escape" && ghost) { e.stopPropagation(); ghost = null; draw(); }
  });
  kit.on(range, "input", () => { n = +range.value; if (goal) { if (job) { job = null; q = goal; } many = plan(start, goal, n, sync.checked); } tell(); draw(); });
  kit.on(sync, "change", () => { if (!goal) return; job = null; q = goal; many = plan(start, goal, n, sync.checked); tell(); draw(); if (!kit.still) run("back", many, 700, second, true); });
  kit.on(range, "change", () => { if (goal && !kit.still) run("back", many, 700, second, true); });
  kit.on(root.querySelector(".again"), "click", () => { if (!goal) return; q = start; go(); });

  tell(); const ro = new ResizeObserver(size); ro.observe(stage);
  Promise.all(Object.keys(ARM_SPRITES).map(load)).then(() => {
    if (dead) return; ready = true; size(); stage.classList.add("ready");
    if (touched) return;
    goal = solve([420, 60], pose(q).a); if (!goal) return;
    if (kit.still) go(); else { one = plan(start, goal, 0); many = plan(start, goal, n, sync.checked); tell(); run("one", one, pace(one), () => run("back", one, 900, second, true, 450), false, 900); }
  });
  return () => { dead = true; ro.disconnect(); Object.values(im).forEach((b) => b.close()); };
}

// Wide screens: the section holds still and scrolling runs it. Phones: it runs as the picture itself goes by.
function drive(kit, section, visual, fn) {
  const phone = matchMedia("(max-width: 760px)"), sc = kit.scroller; let top = 0, h = 1, p = -1;
  kit.scrub(section, (q) => { if (!phone.matches) fn(q); });
  const measure = () => { const r = visual.getBoundingClientRect(); top = r.top - sc.getBoundingClientRect().top + sc.scrollTop; h = r.height; p = -1; wake(); };
  const wake = kit.loop(visual, (now, dt) => {
    if (!phone.matches) return false;
    const vh = sc.clientHeight, goal = Math.min(1, Math.max(0, (sc.scrollTop + vh * .95 - top - h * .6) / Math.max(1, vh * .95 - h * .55)));
    const next = p < 0 || kit.still ? goal : p + (goal - p) * (1 - Math.exp(-dt / 90)); if (Math.abs(next - p) < .0003) return false;
    p = next; fn(p);
  });
  const ro = new ResizeObserver(measure); ro.observe(visual); ro.observe(document.getElementById("page")); kit.later(() => ro.disconnect()); kit.on(sc, "scroll", wake, { passive: true });
}

/* ---------- twelve servos become seven ---------- */
function servos(root, kit) {
  const el = root.querySelector(".order"), all = [...el.querySelectorAll(".tray img")]; if (kit.still) { el.classList.add("still"); return; }
  const gone = [11, 10, 9, 8, 7], ease = (u) => u * u * (3 - 2 * u), c = (u) => Math.min(1, Math.max(0, u));
  drive(kit, el, el.querySelector(".tray"), (p) => {
    gone.forEach((i, j) => { const u = ease(c((p - .12 - j * .1) / .2)); all[i].style.transform = `translate3d(${u * 130}vw,${u * -6}vh,0)`; });
    const u = ease(c((p - .76) / .16)); all[6].style.transform = `translate3d(${u * 118}%,${u * 6}%,0)`;
  });
}

/* ---------- one plate, two photographs ---------- */
function plate(root, kit) {
  const el = root.querySelector(".printing"), win = el.querySelector(".late"), pic = win.firstElementChild, edge = el.querySelector(".edge");
  const show = (p) => { const u = Math.min(1, Math.max(0, (p - .1) / .78)), y = 100 - u * 100; win.style.transform = `translate3d(0,${y}%,0)`; pic.style.transform = `translate3d(0,${-y}%,0)`; edge.style.transform = `translate3d(0,${y}%,0)`; };
  drive(kit, el, el.querySelector(".plate"), show);
}

/* ---------- contact: level against rate of change ----------
   An invented signal with the shapes the notebook describes: a slow climb while the arm reaches out, and two sharp touches. */
const SIG = (() => {
  const N = 600, v = []; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 - .5; let low = 0;
  for (let i = 0; i < N; i++) {
    const t = i / N, s = (a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
    const reachOut = .52 * s(.3, .52) - .52 * s(.6, .76), touch = (c, h) => t < c ? 0 : h * Math.min(1, (t - c) / .006) * Math.exp(-Math.max(0, t - c - .006) / .03);
    low = low * .7 + rnd() * .3; v.push(.13 + reachOut + touch(.14, .3) + touch(.88, .24) + low * .035);
  }
  const d = v.map((x, i) => { const a = v[Math.max(0, i - 3)], b = v[Math.min(N - 1, i + 3)]; return (b - a) / 6; });
  return { v, d: d.map((x) => Math.max(-.2, x / .042 * .8)) };
})();
function contact(root, kit) {
  const el = root.querySelector(".plot"), svg = el.querySelector("svg"), line = svg.querySelector(".trace"), hits = svg.querySelector(".hits"), bar = svg.querySelector(".level"), grab = el.querySelector(".lift");
  const range = el.querySelector("input"), out = el.querySelector(".fires"), tabs = [...el.querySelectorAll("button[data-v]")]; let mode = "v", w = 0, h = 0, lvl = { v: .36, d: .4 };
  const y = (a) => h - 26 - (a + (mode === "d" ? .22 : 0)) / (mode === "d" ? 1.1 : .9) * (h - 50);
  function draw() {
    const a = SIG[mode]; svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    line.setAttribute("d", a.map((x, i) => (i ? "L" : "M") + (i / (a.length - 1) * w).toFixed(1) + " " + y(x).toFixed(1)).join(""));
    const L = lvl[mode], Y = y(L); bar.setAttribute("d", `M0 ${Y}H${w}`); let runs = [], on = -1;
    a.forEach((x, i) => { if (x > L && on < 0) on = i; if ((x <= L - .03 || i === a.length - 1) && on >= 0) { const m = (on + i) / 2 / a.length; runs.push([on, i, m > .25 && m < .8]); on = -1; } });
    hits.setAttribute("d", runs.map(([s, e]) => { let d = `M${s / (a.length - 1) * w} ${y(a[s])}`; for (let i = s; i <= e; i++) d += `L${(i / (a.length - 1) * w).toFixed(1)} ${y(a[i]).toFixed(1)}`; return d; }).join(""));
    const good = [[.1, .25], [.84, 1]].filter(([p, q]) => runs.some(([s, e, f]) => !f && s / a.length > p && s / a.length < q)).length, bad = runs.some((r) => r[2]);
    out.textContent = `${["Missed both touches", "Caught one touch of two", "Caught both touches"][good]}${bad ? ", and went off for nothing while the arm was only reaching out." : good === 2 ? ", and nothing else." : ". Quiet while the arm reached out."}`;
    range.value = Math.round(L * 100);
  }
  const size = () => { w = svg.clientWidth; h = svg.clientHeight; draw(); };
  const ro = new ResizeObserver(size); ro.observe(svg); kit.later(() => ro.disconnect());
  tabs.forEach((b) => kit.on(b, "click", () => { mode = b.dataset.v; tabs.forEach((t) => t.setAttribute("aria-pressed", t === b)); el.dataset.mode = mode; draw(); }));
  kit.on(range, "input", () => { lvl[mode] = range.value / 100; draw(); });
}

/* ---------- pinion and racks ----------
   Module 1.5: pitch circle = 1.5 x teeth, so 24 mm for these 16. A finger moves by radius x angle. */
function gripper(root, kit) {
  const el = root.querySelector(".grip"), box = el.querySelector(".works"), L = box.querySelector(".gl"), R = box.querySelector(".gr"), P = box.querySelector(".gp"), range = el.querySelector("input"), out = el.querySelector(".open");
  let o = 56, k = 1, goal = 56, moved = false;
  const paint = () => {
    const each = o / 2, a = each / 12 / RAD; L.style.transform = `translate3d(${-each * k}px,0,0)`; R.style.transform = `translate3d(${each * k}px,0,0)`; P.style.transform = `rotate(${-a}deg)`;
    out.textContent = `Open ${o.toFixed(0)} mm. The pinion has turned ${a.toFixed(0)}°, or ${(each / (Math.PI * 1.5)).toFixed(1)} teeth.`; range.value = o;
  };
  const wake = kit.loop(box, (now, dt) => { if (Math.abs(goal - o) < .05) { if (o !== goal) { o = goal; paint(); } return false; } o += (goal - o) * (1 - Math.exp(-dt / (moved ? 40 : 420))); paint(); });
  const ro = new ResizeObserver(() => { k = box.clientWidth / 164; paint(); }); ro.observe(box); kit.later(() => ro.disconnect());
  const to = (v) => { goal = Math.min(56, Math.max(0, v)); if (kit.still) { o = goal; paint(); } else wake(); };
  kit.on(range, "input", () => { moved = true; to(+range.value); });
  let d = null;
  kit.on(box, "pointerdown", (e) => { const r = box.getBoundingClientRect(), side = e.clientX - r.left > r.width / 2 ? 1 : -1; box.setPointerCapture(e.pointerId); moved = true; d = { x: e.clientX, o, side }; });
  kit.on(box, "pointermove", (e) => { if (d) to(d.o + (e.clientX - d.x) * d.side * 2 / k); });
  kit.on(box, "pointerup", () => { d = null; }); kit.on(box, "pointercancel", () => { d = null; });
  if (!kit.still) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !moved) { io.disconnect(); to(18); } }, { root: kit.scroller, threshold: .7 }); io.observe(box); kit.later(() => io.disconnect()); }
}

// Moves in on the torn ends of the left link: they sit 28.5% across and 82% down the photograph.
function closer(root, kit) {
  const el = root.querySelector(".broken"), box = el.querySelector(".frame"), im = el.querySelector("img"); let w = 1, h = 1, W = 1, H = 1, last = kit.still ? .55 : 0;
  const show = (p) => {
    last = p; const u = Math.min(1, Math.max(0, (p - .1) / .72)), e = u * u * (3 - 2 * u), z = 1 + 1.45 * e;
    const x0 = (w - W) * .3, y0 = (h - H) * .6, x1 = w * .5 - .285 * W * z, y1 = h * .55 - .82 * H * z;
    const x = Math.min(0, Math.max(w - W * z, x0 + (x1 - x0) * e)), y = Math.min(0, Math.max(h - H * z, y0 + (y1 - y0) * e));
    im.style.transform = `translate3d(${x}px,${y}px,0) scale(${z})`;
  };
  const ro = new ResizeObserver(() => { w = box.clientWidth; h = box.clientHeight; const s = Math.max(w / 2100, h / 1753); W = 2100 * s; H = 1753 * s; im.style.width = W + "px"; im.style.height = H + "px"; show(last); });
  ro.observe(box); kit.later(() => ro.disconnect());
  if (!kit.still) kit.scrub(el, show);
}

const G = (n, cls) => { const s = ARM_GRIP[n], f = (v) => (v / 9 / 164 * 100).toFixed(3) + "%", g = (v) => (v / 9 / 148 * 100).toFixed(3) + "%"; return `<img class="${cls}" src="${D}${n}.webp" alt="" draggable="false" style="left:${f(82 * 9 - s.px)};top:${g(42 * 9 - s.py)};width:${f(s.w)};height:${g(s.h)};transform-origin:${s.px / s.w * 100}% ${s.py / s.h * 100}%">`; };

SUB.arm = {
  html: () => `
<section class="hero">
  <div class="stage"><canvas aria-hidden="true"></canvas>
    <button class="grab" type="button" aria-label="The gripper. Drag it to a target, or move the target with the arrow keys and press Enter."></button></div>
  <div class="top"><h2>Robot arm</h2>
    <p>An SO-101 with one added joint near the wrist, printed at home to learn ROS and machine learning. I built it between 13 June and 1 August. One question took over July: why won't it move in a straight line?</p></div>
  <div class="ctl">
    <p class="do">Drag the gripper somewhere and let go. The arm makes the same move twice.</p>
    <p class="res"><i class="red"></i><span>One target, every servo at its own speed<br><b class="r1"></b></span></p>
    <p class="res"><i class="blue"></i><span><span class="nout">5 points in between</span><br><b class="r2"></b></span></p>
    <label class="n"><span class="vh">Points in between</span><input id="arm-n" type="range" min="0" max="20" value="5"></label>
    <label class="sync"><input id="arm-sync" type="checkbox" checked> Joints arrive at each point together</label>
    <button type="button" class="again">Run it again</button>
    <p class="said vh" aria-live="polite"></p>
  </div>
</section>

<section class="why">
  <blockquote>“The reason it wasn't straight is that all the servos get one target and each one arrives at its own speed, so I asked for at least five points in between.”</blockquote>
  <div class="say">
    <p>A servo only knows angles. Give three joints new angles at the same moment and the one with the shortest way to go arrives first, while the others are still swinging. Nothing in that instruction mentions a line, so the fingertip draws whatever the three swings add up to.</p>
    <p>Points in between cut one long swing into short ones. That alone is not enough, and you can check it above: untick the box and leave the points in. The joints that finish early still wait at every point while the slow one drags the fingertip off the line, sometimes into the table.</p>
    <p>The other half is speed. Slow the quick joints down so all three arrive at each point together, and five points are plenty. Without points, arriving together still draws a curve, because equal steps in angle are not equal steps along a line.</p>
    <p>This is a simulation, not a recording of my arm. It uses the geometry of the standard SO-101: links of 116 and 135 mm, 159 mm from the wrist to the fingertip, and the joint limits from its model file. With the box unticked every joint turns at the same speed. The arm stops if it would hit the table. The parts are rendered from the open files in the colours I printed. The grey copy that shows where it is about to go is an idea from my own control program.</p>
    <p>On 1 July, on the real one, five points didn't work. That is further down.</p>
  </div>
</section>

<section class="order"><div class="pin">
  <div class="words"><h3>13 to 20 June</h3>
    <p>The parts list for the SO-101 is public, but almost nothing on it is sold here under the names in the documentation. The first evening went on a table of search terms for Shopee and Lazada. <i lang="vi">Tán đồng ép nhiệt</i> is a heat-set insert.</p>
    <p>My first real list had twelve servos on it, with four spare, because they ship from overseas and a dead one in the middle of the build would cost me weeks.</p>
    <p>The shop I could afford had seven. So: six for the arm and one spare. The force sensors I'd planned for the gripper came off the order too. The whole thing came to 5,317,000 VND, and the notes column in my parts list still says “May or may not be the correct type” next to the power supply.</p></div>
  <div class="tray" role="img" aria-label="Twelve servos on a table. Five are taken away. Six stay together and one is set apart as the spare.">${Array.from({ length: 12 }, () => `<img src="${D}servo0.webp" alt="" width="${ARM_GRIP.servo0.w}" height="${ARM_GRIP.servo0.h}">`).join("")}</div>
  <p class="cap">STS3215 servos, rendered from the open SO-101 files.</p>
</div></section>

<section class="printing"><div class="pin">
  <div class="words"><h3>21 to 26 June</h3>
    <p>Printing. The parts are big, the prints are long, and there's nothing to do between them except check the first layer and come back later.</p>
    <p>This is one plate, photographed twice. The first picture is from 22:02 on 25 June. The second is from 15:45 the next day.</p>
    <p>Everything white is transparent PETG. It looks white because light scatters at every layer. The parts list has a note to myself to check whether transparent is any good for structural parts.</p></div>
  <div class="plate"><img src="${D}plate-a.webp" width="1400" height="1572" alt="The printer at night, a few layers into a plate of transparent parts." loading="lazy">
    <div class="late"><img src="${D}plate-b.webp" width="1400" height="1571" alt="The same plate the next afternoon with all the arm parts finished." loading="lazy"></div>
    <div class="edge"><span>22:02</span><span>15:45</span></div></div>
</div></section>

<section class="walk"><div class="pin">
  <canvas width="800" height="890" role="img" aria-label="Walking around the finished arm, which is taped to a black table with masking tape. The camera ends on the tape."></canvas>
  <div class="words"><h3>25 to 28 June</h3>
    <p>Assembly. Bolt the parts together, put the six servos in, wire the chain.</p>
    <p>All six share one cable, so each needs its own number. They leave the factory with the same one. If you chain them first, two servos answer at once, and you can't see that from the outside. So every servo gets its ID alone, before it joins the others.</p>
    <p>This is 27 June, 14:36, with the power on. The arm holds still. I'm the one moving. The clamp is masking tape.</p></div>
</div></section>

<section class="pair">
  ${own("board", 900, 900, "A red servo controller board with its power light on, a USB cable plugged in.", "The FE-URT-2 that all six servos hang from. I had ordered the FE-URT-1. It was the one swap in this build that went in my favour.", "small")}
  ${pic("arm-first-power", "27 June, 14:28. The laptop is the T480.", "", "(max-width: 760px) 100vw, 50vw")}
</section>

<div class="log">
${day("29 June", `<p>The day it stopped being a shopping list. I set up LeRobot to run the arm without a second arm to lead it. By midday it was clear the command line wasn't enough for the amount of testing I wanted, so I started a desktop program with sliders.</p><p>The first version said it was connected. No encoder values came back and the sliders did nothing. When the arm did move, it lagged. The calibration locked the joints stiff when it should have let them go loose.</p><p>I got live inverse kinematics working, and then saw this:</p><blockquote>“The arm sits at a different height depending on where it is along X, so a move that should be flat isn't.”</blockquote><p>I reverted the day's changes and stopped.</p>`)}
${day("30 June", `<p>Threw out the IK system and started a new one. Added collision checks between the links, and a floor limit so it can't drive itself into the table.</p>`)}
${day("1 July", `<blockquote class="big">“Worst day of the project.”</blockquote><p>I asked for the five points in between, to make the servos travel together. It still swung up through the middle of a move that should have been flat. It did that in the simulation as well as on the table, which at least told me the problem was in the maths and not the hardware.</p><p>Then a fix made it worse, with more jumping than before. I also tried to lock the direction the fingers point. It got stuck every time I turned it on.</p><p>The notebook never says what the bug was. The simulation at the top of this page goes wrong as well, if you leave the points in and let each servo keep its own speed.</p>`, "worst")}
${day("2 to 4 July", `<p>Didn't work on it.</p>`, "quiet")}
${day("5 to 11 July", `<p>Worked on the arm itself, at the bench, so none of it shows up in a terminal. When I came back on the 13th I asked for a plan instead of another fix.</p>`, "quiet two")}
</div>

<section class="touch">
  <div class="words"><h3>13 July</h3>
    <p>Best day of the project. The arm had to know when the gripper touches something, and I had cut the force sensors from the order. But a servo that pushes against something draws more current, and it reports its own current.</p>
    <p>It worked, and it also went off whenever the arm was simply stretched out. Holding itself up against gravity takes current too.</p>
    <p>Raise the alarm level and the false alarm stops, but then a light touch is missed. Try it. No level gets both touches and nothing else.</p>
    <p>So I stopped looking at how much current there is and looked at how fast it changes. A touch is a sharp spike. Over-exertion is a slow climb. That's the part of this project I'm happiest with.</p></div>
  <div class="plot" data-mode="v">
    <div class="which"><button type="button" data-v="v" aria-pressed="true">Current</button><button type="button" data-v="d" aria-pressed="false">Rate of change</button></div>
    <div class="paper"><svg role="img" aria-label="A drawn signal over time: a sharp spike for a touch, a slow rise while the arm stretches out, then another sharp spike." preserveAspectRatio="none"><path class="trace"/><path class="hits"/><path class="level"/></svg>
      <span class="a">touch</span><span class="b">arm stretches out</span><span class="c">lighter touch</span></div>
    <label><span>Alarm level</span><input type="range" min="0" max="85" value="36"></label>
    <p class="fires" aria-live="polite"></p>
    <p class="cap">Drawn to explain the idea. These are not measurements from my arm.</p>
  </div>
</section>

<section class="grip">
  <div class="works">${G("rods", "")}${G("jawL", "gl")}${G("jawR", "gr")}${G("pinion", "gp")}</div>
  <div class="words"><h3>That evening</h3>
    <p>I wrote the spec for a new gripper. One servo turns one pinion, module 1.5, between two racks. Turn it one way and both fingers come in, stay parallel, and meet in the middle. No second motor.</p>
    <p class="open"></p>
    <label><span class="vh">Gripper opening in millimetres</span><input type="range" min="0" max="56" value="56"></label>
    <p>On a module 1.5 rack the teeth are π x 1.5 = 4.71 mm apart. Each tooth of the pinion moves each finger that far, so the gap changes by 9.42 mm a tooth, and the full 56 mm takes about six teeth. That holds however many teeth the pinion has.</p>
    <p>The fingers ride on two 5 mm steel rods, so the teeth only carry the grip and not the bending. In theory the servo could squeeze with about 210 N at stall. The plan was to cap it in software at 25 to 35 N and still build every part to survive the full 210.</p>
    <p class="cap">A model made for this page from the numbers in the spec: module 1.5, two racks, 5 mm rods, 56 mm. The shapes and the 16 teeth are stand-ins. Not my CAD.</p></div>
</section>

<section class="broken"><div class="pin">
  <div class="frame"><img src="${D}links.webp" width="2100" height="1753" alt="Two black printed arm links on a wooden table. The ends that held the servos are torn open." loading="lazy"></div>
  <div class="words"><h3>17 July</h3><p>Two links, photographed at 07:35. Both broke in the same place, at the servo mount, where the load goes through a thin ring of plastic and four screws.</p></div>
</div></section>

<div class="log">
${day("Same day", `<p>I'd added extra limb segments for more reach, so the first job was recalibrating. The calibration read the real limits fine. The program then overrode them with its own, and dragging the shoulder slider made the joint collapse back to where it thought the limit was.</p><p>I tried to make it find other routes to a target, like spinning around and reaching instead of refusing. It came out worse. “It moved in curves where it used to move straight.” Anything behind the base became a place it could get into but not out of.</p>`)}
${day("18 to 19 July", `<p>Nothing.</p>`, "quiet")}
</div>

<section class="wide">
  ${pic("arm-desk-bowls", "20 July. Two bowls, a roll of tape, the controller board, a webcam.")}
</section>
<div class="log">
${day("20 July", `<p>The good addition was a translucent grey model that shows the estimated pose all the time, so I can see what the arm plans to do before it does it. I also drew a boundary around the tripod, so the arm stops treating the thing holding the camera as empty space.</p><p>Most of the rest of the day went on a window that was too tall for the screen.</p>`)}
</div>
<section class="wide full">
  ${pic("arm-stretched", "21 July, 23:06. Everything on this table it was supposed to see.")}
</section>
<div class="log">
${day("21 July", `<p>I turned on object detection.</p><blockquote class="big">“It found my hand every time and nothing else, no tape rolls and no bowls, which are the exact things I want it to pick up.”</blockquote><p>So I put a second camera on the wrist, next to the overhead one, and recorded both.</p>`)}
</div>
<section class="pair even">
  ${own("offplate", 1400, 882, "Two black printed parts on the printer's build plate, one with a large round hole.", "21 July, 22:33. Two parts off the printer.")}
  ${own("inserts", 1300, 911, "A small black printed part held in the fingers, with two brass threaded inserts in its end.", "22:43. Brass inserts, melted in so a screw has metal to bite.")}
</section>
<div class="log">
${day("22 July", `<p>Twenty episodes. An episode is me moving the arm by hand through one whole job while it records the cameras and the joint angles. The job was to move a roll of tape between two bowls. I also learned how to delete a bad one.</p><p>The last thing I wrote that day was a question about how to test what I'd recorded, and I still haven't answered it.</p>`)}
</div>

<section class="gear">
  ${own("pinion-photo", 1500, 1383, "A small black printed gear held between two fingers, its teeth rough and one of them torn.", "23 July, 17:49. A printed pinion.")}
  <div class="words"><h3>23 to 30 July</h3><p>Off the software completely and back on the gripper. On the 17th I'd found the hole for the servo wires on the wrong face, and then that it is two ports side by side and not one in the middle. I had been looking at the servo and guessing. This time I worked off the servo's drawing. The model was finished on the 30th.</p></div>
</section>
<section class="pair">
  ${pic("arm-link-macro", "23 July. A printed link and four screws.", "small", "(max-width: 760px) 100vw, 40vw")}
  ${pic("arm-inventor-cad", "The assembly in Inventor, 15 July.", "", "(max-width: 760px) 100vw, 60vw")}
</section>

<div class="log">
${day("1 August", `<p>Before spending print time on the gripper I started simulating it, since a rack and pinion that binds is much cheaper to find in software than after a long print.</p><p>One thing has to be redone first. I worked out the forces for a servo at 7.4 V, and the arm runs on 5 V. Stall torque falls roughly in step with voltage, so the 210 N should be nearer 140, and every part I sized against it needs checking.</p>`)}
</div>
<p class="credit">The arm is based on the SO-101 by TheRobotStudio and Hugging Face. The renders on this page use its open files, github.com/TheRobotStudio/SO-ARM100, Apache License 2.0. All photographs are mine.</p>`,

  mount(root, kit) {
    const stop = straightLine(root, kit);
    servos(root, kit); plate(root, kit); contact(root, kit); gripper(root, kit); closer(root, kit);
    { const el = root.querySelector(".walk"), f = kit.frames(el.querySelector("canvas"), Array.from({ length: 32 }, (_, i) => `${D}walk-${String(i).padStart(2, "0")}.webp`)); drive(kit, el, el.querySelector("canvas"), (p) => f.show(Math.min(1, p / .92))); }
    return stop;
  }
};
/* sprites:start */
const ARM_SPRITES = {"base": {"w": 1259, "h": 663, "px": 544.7, "py": 91.7, "ppm": 3.4}, "upper-90": {"w": 517, "h": 224, "px": 459.6, "py": 153.5, "ppm": 3.4}, "upper-60": {"w": 476, "h": 411, "px": 418.2, "py": 340.7, "ppm": 3.4}, "upper-30": {"w": 329, "h": 518, "px": 271.1, "py": 447.7, "ppm": 3.4}, "upper0": {"w": 205, "h": 536, "px": 57.8, "py": 466.2, "ppm": 3.4}, "upper30": {"w": 395, "h": 494, "px": 57.8, "py": 424.0, "ppm": 3.4}, "upper60": {"w": 503, "h": 348, "px": 57.8, "py": 278.3, "ppm": 3.4}, "upper90": {"w": 517, "h": 224, "px": 57.8, "py": 70.2, "ppm": 3.4}, "lower-180": {"w": 568, "h": 172, "px": 510.3, "py": 76.2, "ppm": 3.4}, "lower-150": {"w": 527, "h": 354, "px": 469.1, "py": 284.2, "ppm": 3.4}, "lower-120": {"w": 368, "h": 524, "px": 310.4, "py": 454.2, "ppm": 3.4}, "lower-90": {"w": 159, "h": 583, "px": 91.5, "py": 513.4, "ppm": 3.4}, "lower-60": {"w": 338, "h": 541, "px": 57.8, "py": 471.7, "ppm": 3.4}, "lower-30": {"w": 509, "h": 384, "px": 57.8, "py": 314.6, "ppm": 3.4}, "lower0": {"w": 568, "h": 177, "px": 57.8, "py": 100.8, "ppm": 3.4}, "lower30": {"w": 527, "h": 351, "px": 57.8, "py": 67.0, "ppm": 3.4}, "lower60": {"w": 368, "h": 520, "px": 57.8, "py": 66.3, "ppm": 3.4}, "lower90": {"w": 159, "h": 580, "px": 68.0, "py": 66.1, "ppm": 3.4}, "lower120": {"w": 338, "h": 538, "px": 279.8, "py": 66.3, "ppm": 3.4}, "lower150": {"w": 509, "h": 381, "px": 451.4, "py": 67.0, "ppm": 3.4}, "hand-180": {"w": 642, "h": 288, "px": 584.2, "py": 139.9, "ppm": 3.4}, "hand-150": {"w": 618, "h": 400, "px": 559.9, "py": 332.3, "ppm": 3.4}, "hand-120": {"w": 452, "h": 587, "px": 394.4, "py": 519.3, "ppm": 3.4}, "hand-90": {"w": 286, "h": 646, "px": 147.3, "py": 578.0, "ppm": 3.4}, "hand-60": {"w": 393, "h": 622, "px": 57.8, "py": 553.8, "ppm": 3.4}, "hand-30": {"w": 582, "h": 458, "px": 57.8, "py": 389.9, "ppm": 3.4}, "hand0": {"w": 642, "h": 290, "px": 57.8, "py": 147.3, "ppm": 3.4}, "hand30": {"w": 618, "h": 400, "px": 57.8, "py": 67.9, "ppm": 3.4}, "hand60": {"w": 452, "h": 587, "px": 57.8, "py": 67.9, "ppm": 3.4}, "hand90": {"w": 286, "h": 647, "px": 138.7, "py": 67.9, "ppm": 3.4}, "hand120": {"w": 393, "h": 623, "px": 335.3, "py": 67.9, "ppm": 3.4}, "hand150": {"w": 582, "h": 460, "px": 524.1, "py": 67.9, "ppm": 3.4}};
const ARM_GRIP = {"servo0": {"w": 469, "h": 399, "px": 185.6, "py": 251.9}, "rods": {"w": 1404, "h": 693, "px": 666.0, "py": 328.5}, "jawL": {"w": 855, "h": 1314, "px": 396.0, "py": 360.0}, "jawR": {"w": 855, "h": 1314, "px": 387.0, "py": 360.0}, "pinion": {"w": 279, "h": 279, "px": 139.4, "py": 139.4}};
/* sprites:end */
}
