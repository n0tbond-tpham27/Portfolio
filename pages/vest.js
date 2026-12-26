{
const DIR = "img/sub/vest/", N = 20, NEAR = .6, FAR = 6.547, POST = { ppm: 440, left: -.36, top: 5.75, wide: .14 };
const SETS = { d: { w: 1440, h: 810, f: 940, hor: 360 }, m: { w: 720, h: 1280, f: 760, hor: 600 } };
// YOLOX-s, 640 px input, on photo-d.webp. x, y, w, h in that picture's pixels. Nothing else scored 0.05 or more.
const FOUND = [["car", .886, 896.5, 391.4, 64.6, 40.5], ["car", .586, 786.8, 372.3, 53.5, 28.1], ["car", .564, 726.1, 383.9, 26.8, 46.6],
  ["car", .309, 705, 383.1, 46, 49.2], ["car", .177, 683.5, 364.2, 21.7, 37.7], ["stop sign", .11, 407.5, 230.1, 26.1, 60.9]];
const COCO = "person,bicycle,car,motorcycle,airplane,bus,train,truck,boat,traffic light,fire hydrant,stop sign,parking meter,bench,bird,cat,dog,horse,sheep,cow,elephant,bear,zebra,giraffe,backpack,umbrella,handbag,tie,suitcase,frisbee,skis,snowboard,sports ball,kite,baseball bat,baseball glove,skateboard,surfboard,tennis racket,bottle,wine glass,cup,fork,knife,spoon,bowl,banana,apple,sandwich,orange,broccoli,carrot,hot dog,pizza,donut,cake,chair,couch,potted plant,bed,dining table,toilet,tv,laptop,mouse,remote,keyboard,cell phone,microwave,oven,toaster,sink,refrigerator,book,clock,vase,scissors,teddy bear,hair drier,toothbrush".split(",");
const STREET = new Set("person,bicycle,car,motorcycle,bus,train,truck,traffic light,fire hydrant,stop sign,parking meter,bench".split(","));
const ALT = "A pavement of small grey stones beside a road. A black street lamp stands on it, straight ahead.";
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

SUB.vest = { html: () => `
<header class="top"><h2>Haptic navigation vest</h2>
<p class="size">About 450 x 500 mm, not measured yet</p></header>
<div class="prose lead">
<p>A vest for walking without seeing. A phone on the chest looks ahead, finds obstacles such as trees and poles, and estimates how far away they are. Vibration motors in the vest warn the person wearing it. There was also a stick.</p>
<p>Six of us built it in about three weeks. I was the programmer, the builder and the lead on ideas.</p>
<p>A friend tested it wearing a blindfold. Occasionally it missed an obstacle. Once that was a pole, and he walked into it.</p>
</div>

<section class="test" data-at="start" aria-label="The blindfold test, re-created">
<canvas aria-hidden="true"></canvas><div class="cloth"></div>
<i class="sig l"></i><i class="sig c"></i><i class="sig r"></i>
<button class="pad" type="button" hidden aria-label="Walk. Hold the up arrow or space, steer with left and right. Enter starts and stops walking without holding."></button>
<div class="intro">
<h3>The blindfold test, re‑created</h3>
<p>This is a stand-in, made for this page. It is not the vest, and the street is a photograph.</p>
<p class="touch">Hold your thumb on the black to walk. Slide it left or right to steer.</p>
<p class="keys">Hold the up arrow to walk, and steer with left and right. Or hold the mouse button and slide.</p>
<p>A grey bar on the left or right means something is beside your path. A bar in the middle means it is straight ahead. The nearer it is, the faster the bar pulses. It takes about 20 seconds.</p>
<p class="acts"><button type="button" data-go>Put the blindfold on</button><button type="button" data-skip>Skip to the picture</button><button type="button" data-sound aria-pressed="false">Sound: off</button></p>
</div>
<p class="say" role="status"></p>
<p class="run acts"><button type="button" data-stop>Take it off</button></p>
</section>
<div class="after">
<div class="prose">
<p class="told">At the end of that walk is a street lamp. Three things before it are signalled. The lamp is not.</p>
<p>Here the pole is left out of the warnings on purpose, and the last few steps steer you into it. You could not have avoided it. In the real test the vest missed the pole by itself.</p>
<p class="acts"><button type="button" data-again>Do the test</button></p>
</div>
<figure class="plan"><canvas role="img" aria-label="The same pavement seen from above, with the line of the walk drawn on it. The line passes three circles, then ends at the lamp."></canvas>
<figcaption><span class="whose">An example walk, not yours yet.</span> The same pavement from above, worked out from the same photograph. Line: the walk. Dots: each time a bar came on. Circles: the three things that were signalled, which are made up. Black square: the lamp, which is really there.</figcaption></figure>
</div>

<section class="det"><h3>What a detector sees</h3>
<div class="prose">
<p>A detector like YOLO is trained on pictures where people have drawn boxes around things and named them. Afterwards it can draw boxes only around the things on that list of names. Each box comes with a score from 0 to 1, and you choose the score below which boxes are thrown away.</p>
<p>This is one, run on the photograph the walk is made from. These are its real answers. Move the cut-off as low as it goes. One box crosses the lamp, but it is for the car parked behind it. The lamp never gets one.</p></div>
<figure class="seen"><div class="crop"><div class="pic"><img src="${DIR}photo-d.webp" width="1440" height="810" alt="${ALT} Cars are parked and driving further away." loading="lazy" decoding="async">${FOUND.map(([, , x, y, w, h]) => `<i style="left:${x / 14.4}%;top:${y / 8.1}%;width:${w / 14.4}%;height:${h / 8.1}%"></i>`).join("")}</div></div>
<div class="ctl"><label for="cut">Cut-off</label><input id="cut" type="range" min="0.05" max="0.95" step="0.01" value="0.5"><output for="cut"></output></div>
<figcaption>Detector: YOLOX-s, trained on COCO. This is an open model run for this page. It is not the one in the vest.</figcaption></figure>
<div class="pair">
<figure><img src="${DIR}hydrant.webp" width="1200" height="900" alt="A red fire hydrant standing in front of a hedge, with one white box around it." loading="lazy" decoding="async"><i style="left:${562 / 12}%;top:${390.1 / 9}%;width:${102.7 / 12}%;height:${275.3 / 9}%"></i>
<figcaption>Same street, looking left. Fire hydrant, 0.88.</figcaption></figure>
<div class="prose">
<p>The hydrant is also a thin upright thing beside a pavement. The detector finds it straight away, because hydrants are on its list.</p>
<p>It was also given 20 re-created views of the walk up to the lamp, from 6.5 m away down to 0.6 m. It never found the lamp in any of them, at any score down to 0.05. At low scores it did take the round sign on the wall for a stop sign.</p></div></div>
<div class="names"><p class="prose">COCO is a common set of training pictures. These are all 80 names in it. The ones you would expect on a street are in black.</p>
<p class="list80">${COCO.map((c) => STREET.has(c) ? `<b>${c}</b>` : c).join(", ")}.</p>
<p class="prose">There is no pole. There is no tree, no kerb and no open drain. A detector trained only on this list has no name to give them, however close they get. That is true of such detectors in general. It is not offered here as the reason ours missed.</p></div>
</section>

<section class="dist"><div class="hold"><canvas role="img" aria-label="Walking up to the street lamp. It gets wider in the picture as it gets nearer."></canvas>
<div class="sum"><h3>How far away is it?</h3>
<p>One camera cannot measure distance. It can count pixels. If you know how wide a thing really is, the rest is division: twice as near, twice as wide.</p>
<p class="maths" aria-hidden="true"></p></div></div></section>
<div class="car"><div class="prose">
<p>The camera is described by one number, its focal length in pixels. For the photograph with the boxes it is 940. Distance is that number times the real size, divided by the size in the picture.</p>
<p>So you have to know the real size, which means you have to know what the thing is. The detector's box around the silver car is 40.5 pixels tall. Nobody measured the car. Guess its height:</p></div>
<div class="ctl"><label for="tall">Real height</label><input id="tall" type="range" min="1.2" max="2" step="0.01" value="1.5"><output for="tall"></output></div>
<div class="prose">
<p class="res"></p>
<p>There is a second way: see where the wheels touch the road, and assume the road is flat and the camera is 1.6 m up. That puts the same car at 21 m. The two answers do not agree, so at least one of the assumptions is wrong.</p>
<p>The lamp's 140 mm and its distance rest on the same 1.6 m guess.</p></div></div>

<section class="end"><h3>Not done</h3>
<div class="prose"><p>No blind or low-vision person ever tried the vest. I've never asked one what they need.</p>
<p>It is in a drawer. There are no photographs of it yet.</p></div>
<p class="credit">Street photograph: Zawiszy Czarnego, Poland, by Grzegorz Wronkowski, Poly Haven, CC0. It is not Ho Chi Minh City. The picture with the detector's boxes is the photograph itself. The steps nearer to the lamp are worked out from it, with the lamp cut out and put back at the right size. Detector: YOLOX-s by Megvii, Apache 2.0. Class names: COCO. The plain vest lying by the tape is not mine. It is a picture from the <a href="https://github.com/alexeygrigorev/clothing-dataset" target="_blank" rel="noopener">Clothing dataset</a> by Alexey Grigorev and contributors, CC0, cut out and turned to the angle of the floor. I covered its size label.</p></section>`,

mount(root, kit) {
  const $ = (q) => root.querySelector(q), { on, still } = kit;
  const test = $(".test"), pad = $(".pad"), say = $(".say"), cloth = $(".cloth"), sig = { l: $(".sig.l"), c: $(".sig.c"), r: $(".sig.r") };
  let dead = false; const timers = new Set();
  const wait = (ms) => new Promise((ok) => { const t = setTimeout(() => { timers.delete(t); if (!dead) ok(); }, ms); timers.add(t); });
  kit.later(() => { dead = true; timers.forEach(clearTimeout); });

  /* ---- the picture: a background for each step, and the lamp drawn over it at its exact size ---- */
  const kind = innerWidth / innerHeight < .9 ? "m" : "d", S = SETS[kind], bgs = [], waiting = new Set();
  let lamp = null, asked = false;
  const get = async (u) => createImageBitmap(await frameBlob(DIR + u));
  const load = async () => {
    if (asked) return; asked = true;
    const order = still ? [N - 1, 0] : [0, N - 1, 9, 5, 14]; for (let i = 0; i < N && !still; i++) if (!order.includes(i)) order.push(i);
    try { lamp = await get("post.webp"); } catch { return; }
    const pull = async () => { while (order.length && !dead) { const i = order.shift(); try { bgs[i] = await get(`${kind}${String(i).padStart(2, "0")}.webp`); waiting.forEach((f) => f()); } catch {} } };
    pull(); pull(); pull();
  };
  kit.later(() => { bgs.forEach((b) => b && b.close()); lamp && lamp.close(); });
  const scene = (cv) => {
    const cx = cv.getContext("2d"); let W = 0, H = 0, at = NEAR, mark = false;
    const paint = () => {
      if (!W || !lamp) return;
      const q = clamp(Math.log(at / NEAR) / Math.log(FAR / NEAR), 0, 1) * (N - 1), i = Math.floor(q), t = q - i;
      let a = bgs[i], b = t > .02 && bgs[i + 1];
      if (!a) for (let k = 1; k < N && !a; k++) a = bgs[i - k] || bgs[i + k];
      if (!a) return;
      const z = Math.max(W / S.w, H / S.h), x = (W - S.w * z) / 2, y = clamp(H * .47 - S.hor * z, H - S.h * z, 0);
      cx.globalAlpha = 1; cx.drawImage(a, x, y, S.w * z, S.h * z);
      if (b) { cx.globalAlpha = t; cx.drawImage(b, x, y, S.w * z, S.h * z); cx.globalAlpha = 1; }
      const m = S.f * z / at, k = m / POST.ppm;                       // screen pixels per metre at the lamp
      cx.drawImage(lamp, W / 2 + POST.left * m, y + S.hor * z - POST.top * m, lamp.width * k, lamp.height * k);
      if (mark) {
        const r = POST.wide * m / 2, my = Math.round(y + S.hor * z), l = Math.max(10, W * .012), u = Math.max(2, W / 700);
        cx.fillStyle = "#fff";
        for (const s of [-1, 1]) { const e = W / 2 + s * (r + u); cx.fillRect(e - u / 2, my - l, u, l * 2); cx.fillRect(s < 0 ? e - l * 3 : e, my - u / 2, l * 3, u); }
      }
    };
    const ro = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (w && (w !== W || h !== H)) { W = cv.width = w; H = cv.height = h; paint(); } });
    ro.observe(cv); waiting.add(paint); kit.later(() => ro.disconnect());
    return { to(d, m) { at = d; mark = !!m; paint(); } };
  };
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, { root: kit.scroller, rootMargin: "60%" });
  near.observe(test); kit.later(() => near.disconnect());
  const view = scene(test.querySelector("canvas"));

  /* ---- seen from above ---- */
  const START = -10.5, END = FAR - .38, planCv = $(".plan canvas"), planIm = new Image();
  const example = { track: [], beeps: [], things: [] };
  let walk = example;
  const drawPlan = () => {
    const w = planCv.clientWidth, tall = innerWidth <= 760; if (!w || !planIm.naturalWidth) return;
    const d = Math.min(2, devicePixelRatio || 1), P = 60, long = planIm.naturalWidth, short = planIm.naturalHeight;
    const k = (tall ? w / short : w / long) * d;
    planCv.width = Math.round((tall ? short : long) * k); planCv.height = Math.round((tall ? long : short) * k);
    const c = planCv.getContext("2d");
    if (tall) c.setTransform(0, -k, k, 0, 0, long * k); else c.setTransform(k, 0, 0, k, 0, 0);
    c.drawImage(planIm, 0, 0);
    const X = (s) => (s + 11.6) * P, Y = (x) => (x + 3.4) * P, u = d / k;      // u: one css pixel
    c.lineWidth = 2 * u; c.strokeStyle = c.fillStyle = "#fff"; c.lineJoin = "round";
    for (const o of walk.things) { c.beginPath(); c.arc(X(o.s), Y(o.x), .35 * P, 0, 7); c.stroke(); }
    c.beginPath(); walk.track.forEach(([s, x], i) => c[i ? "lineTo" : "moveTo"](X(s), Y(x))); c.stroke();
    for (const [s, x] of walk.beeps) { c.beginPath(); c.arc(X(s), Y(x), 4 * u, 0, 7); c.fill(); }
    c.fillStyle = "#000"; c.fillRect(X(FAR) - .16 * P, Y(0) - .16 * P, .32 * P, .32 * P);
    c.strokeRect(X(FAR) - .16 * P, Y(0) - .16 * P, .32 * P, .32 * P);
  };
  planIm.onload = () => !dead && drawPlan(); planIm.src = DIR + "plan.webp";
  { let w = 0; const ro = new ResizeObserver(([e]) => { if (Math.abs(e.contentRect.width - w) > 1) { w = e.contentRect.width; drawPlan(); } }); ro.observe(planCv); kit.later(() => ro.disconnect()); }

  /* ---- walking: one step of it, shared by the visitor and the example ---- */
  const STEP = 1.15, AT = [START + 4.4, START + 8.2, START + 11.6];
  const newWalk = () => ({ s: START, x: -.9, next: 0, track: [[START, -.9]], beeps: [], things: [], pulse: 0, side: "" });
  // returns "l", "c" or "r" when a bar should come on, "hit" on touching something signalled, "pole" at the end
  const go = (w, dt, steer) => {
    let out = "";
    w.s += STEP * dt; w.x = clamp(w.x + steer * .95 * dt, -2.6, .45);
    if (w.s > 1.9) w.x += (0 - w.x) * (1 - Math.exp(-dt * (w.s - 1.9) * 1.1));
    const last = w.track[w.track.length - 1]; if (w.s - last[0] > .08) w.track.push([w.s, w.x]);
    if (!w.near && w.next < 3 && AT[w.next] - w.s < 3.8) {              // it is placed in your way when it comes into range
      w.near = { s: AT[w.next], x: clamp(w.x + [0, -.2, .2][w.next], -1.8, -.3) }; w.things.push(w.near); w.next++; w.pulse = 0;
    }
    const o = w.near;
    if (o) {
      const d = o.s - w.s, off = o.x - w.x;
      if (d < -.1) w.near = null;
      else if (d < .3 && Math.abs(off) < .4) { w.near = null; return "hit"; }
      else if ((w.pulse -= dt) <= 0 && Math.abs(off) < 1.4) {
        w.pulse = 1 / (.9 + 1.6 * clamp(1 - (d - .4) / 3.2, 0, 1));      // 0.9 to 2.5 a second
        out = Math.abs(off) < .42 ? "c" : off < 0 ? "l" : "r"; w.beeps.push([w.s, w.x]);
      }
    }
    if (w.s >= END) { w.x = 0; w.track.push([END, 0]); return "pole"; }
    return out;
  };
  { const w = Object.assign(example, newWalk()); for (let i = 0, r = ""; r !== "pole" && i < 4000; i++) { const o = w.near, dir = o && Math.abs(o.x - w.x) < .62 ? (w.things.length === 2 ? 1 : -1) : 0; r = go(w, .02, dir); } }

  /* ---- the test ---- */
  let me = null, hold = false, from = 0, steer = 0, keys = {}, state = "start", busy = false, sound = false, ac = null, wakeWalk = () => {};
  const NAMES = { l: "Left.", c: "Straight ahead.", r: "Right." }; let spoken = "";
  const set = (s) => { state = test.dataset.at = s; pad.hidden = s !== "walk"; };
  const tell = (t) => { if (say.textContent !== t) say.textContent = t; };
  const tone = (side) => {
    if (!sound || !ac) return;
    try {
      const o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null, t = ac.currentTime;
      o.frequency.value = 110; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .04); g.gain.linearRampToValueAtTime(0, t + .17);
      o.connect(g); if (p) { p.pan.value = { l: -.9, c: 0, r: .9 }[side]; g.connect(p).connect(ac.destination); } else g.connect(ac.destination);
      o.start(t); o.stop(t + .2);
    } catch {}
  };
  let lastBar = 0;                                                       // never more than 2.5 a second, whatever happens
  const bar = (side) => {
    const now = performance.now(); if (now - lastBar < 390) return; lastBar = now;
    try { sig[side].animate([{ opacity: 0 }, { opacity: .62, offset: .35 }, { opacity: 0 }], { duration: 280, easing: "ease-in-out" }); } catch {}
    try { navigator.vibrate?.(60); } catch {}
    tone(side);
    if (spoken !== side) { spoken = side; tell(NAMES[side]); }
  };
  if (!still) wakeWalk = kit.loop(test, (now, dt) => {
    if (state !== "walk" || busy) return false;
    const k = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
    if (!hold && !keys.up && !keys.auto) return false;
    const r = go(me, dt / 1000, k || steer);
    if (r === "pole") contact(); else if (r === "hit") bump(); else if (r) bar(r);
    if (!me.near && spoken) { spoken = ""; tell(""); }
  });
  const bump = async () => { busy = true; spoken = ""; tell("You touched something. That one was signalled. Keep going."); await wait(1300); busy = false; wakeWalk(); };
  const letGo = () => { hold = false; steer = 0; keys = {}; };
  const contact = async () => {
    letGo(); set("contact"); tell("You walked into a pole."); walk = me; $(".whose").textContent = "Your walk."; drawPlan();
    await wait(2100); reveal(true);
  };
  let runId = 0;
  const reveal = async (walked) => {
    const id = ++runId; letGo(); await load(); view.to(NEAR); set("lift"); tell("");
    await wait(still ? 0 : 2600); if (id !== runId) return;
    // step back to where the photograph was taken
    await new Promise((done) => {
      const t0 = performance.now(), T = 4200;
      const w = kit.loop(test, (now) => { if (id !== runId) return done(), false; const q = clamp((now - t0) / T, 0, 1), e = q * q * (3 - 2 * q); view.to(NEAR * (FAR / NEAR) ** e); if (q >= 1) { done(); return false; } });
      w();
    });
    if (id !== runId) return;
    set("seen"); tell(walked ? "Nothing warned you about this one." : "The pole that is never signalled.");
    $(".told").textContent = walked ? "Three things were signalled. The lamp was not." : $(".told").textContent;
    $("[data-again]").textContent = walked ? "Do it again" : "Do the test";
  };
  const begin = () => {
    runId++; load(); me = newWalk(); busy = false; spoken = ""; letGo(); set("walk"); tell("Hold to walk.");
    test.scrollIntoView({ block: "start", behavior: "instant" }); pad.focus({ preventScroll: true });
  };
  const moving = () => { if (say.textContent === "Hold to walk.") tell(""); wakeWalk(); };
  const quit = () => { runId++; letGo(); set("start"); tell(""); $("[data-go]").focus({ preventScroll: true }); };

  on(root, "click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.matches("[data-go], [data-again]")) begin();
    else if (b.matches("[data-skip]")) reveal(false);
    else if (b.matches("[data-stop]")) quit();
    else if (b.matches("[data-sound]")) {
      sound = !sound; b.textContent = "Sound: " + (sound ? "on" : "off"); b.setAttribute("aria-pressed", sound);
      if (sound) try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); tone("c"); } catch { ac = null; }
    }
  });
  kit.later(() => { try { ac && ac.close(); } catch {} try { navigator.vibrate?.(0); } catch {} });
  on(pad, "pointerdown", (e) => { if (e.button) return; hold = true; from = e.clientX; steer = 0; try { pad.setPointerCapture(e.pointerId); } catch {} moving(); });
  on(pad, "pointermove", (e) => { if (hold) { const d = e.clientX - from; steer = Math.abs(d) < 8 ? 0 : clamp(d / 55, -1, 1); if (Math.abs(d) > 75) from = e.clientX - Math.sign(d) * 75; } });
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) on(pad, t, () => { hold = false; steer = 0; });
  on(pad, "contextmenu", (e) => e.preventDefault());
  on(pad, "keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); return quit(); }
    if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) { keys.auto = !keys.auto; moving(); } return; }
    if (e.key === "ArrowUp" || e.key === " ") { e.preventDefault(); keys.up = true; moving(); }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); keys[e.key] = true; }
  });
  on(pad, "keyup", (e) => { if (e.key === "ArrowUp" || e.key === " ") { e.preventDefault(); keys.up = false; } else delete keys[e.key]; });
  on(pad, "blur", letGo); on(window, "blur", letGo);

  /* ---- the detector's cut-off ---- */
  const cut = $("#cut"), boxes = [...root.querySelectorAll(".pic i")];
  const showCut = () => {
    const v = +cut.value, in_ = FOUND.filter((f) => f[1] >= v), cars = in_.filter((f) => f[0] === "car").length, sign = in_.length > cars;
    boxes.forEach((b, i) => { b.hidden = FOUND[i][1] < v; });
    cut.nextElementSibling.textContent = `${v.toFixed(2)}: ${cars ? cars + (cars > 1 ? " cars" : " car") : "nothing"}${sign ? ", and a stop sign that is not one" : ""}. Lamp: nothing.`;
  };
  on(cut, "input", showCut); showCut();

  /* ---- distance ---- */
  const tall = $("#tall"), res = $(".res");
  const showTall = () => { const h = +tall.value, m = (H) => (940 * H / 40.5).toFixed(1); tall.nextElementSibling.textContent = h.toFixed(2) + " m";
    res.textContent = `940 × ${h.toFixed(2)} ÷ 40.5 = ${m(h)} m away. Guess 10 cm more and the car moves ${(94 / 40.5).toFixed(1)} m further off, without having moved.`; };
  on(tall, "input", showTall); showTall();
  const maths = $(".maths"), far = scene($(".dist canvas"));
  const atDist = (d) => { far.to(d, true); const px = S.f * POST.wide / d; maths.textContent = `${S.f} × 0.14 m ÷ ${px < 100 ? px.toFixed(1) : px.toFixed(0)} px = ${d.toFixed(2)} m`; };
  if (still) {
    // Still version: the picture where the walk ends, no walking, no moving camera.
    set("still"); load(); view.to(NEAR); atDist(FAR);
    $(".test h3").textContent = "Where the walk ended";
    $(".test .intro").innerHTML = `<h3>Where the walk ended</h3><p>Your device asks for less motion, so the re-created walk is left out. In it the screen is black, three things are signalled and avoided, and then this pole is not signalled at all.</p>`;
    $("[data-again]").parentNode.remove(); $(".told").nextElementSibling.textContent = "In the re-creation the pole is left out of the warnings on purpose. In the real test the vest missed the pole by itself.";
  } else kit.scrub($(".dist"), (p) => atDist(FAR * (NEAR / FAR) ** clamp((p - .04) / .9, 0, 1)));
}};
}
