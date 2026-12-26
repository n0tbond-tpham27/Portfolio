// FRC Team 10951.
{
// The robot as live CAD: run work/cad/frc.py on the Onshape export, which writes site/models/frc.glb, then set this to true.
const LIVE = true;
const D = "img/sub/frc/";
const pic = (f, w, h, alt) => `<img src="${D}${f}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async">`;
const pair = (id, w, h, alt, text) => `<figure class="pair ${id}"><div>${pic("d-" + id, w, h, "CAD: " + alt[0])}${pic("b-" + id, w, h, "Photo: " + alt[1])}</div><figcaption>${text}</figcaption></figure>`;

SUB.frc = {
  html: () => `
<header class="top">
  <h2>FRC Team 10951</h2>
  <p class="size">Saigon South Dragons. 2026 robot, bumpers about 855 mm a side.</p>
</header>

<figure class="robot">${pic("built", 1600, 1600, "The 2026 robot on the workshop carpet: blue bumpers marked 109 and 51, a clear hopper, orange cables and a small Vietnamese flag.")}<figcaption>In our workshop.</figcaption></figure>

<section class="cols">
  <div class="prose">
    <p>We are about 64 people in 7 subteams, from Saigon South International School in Ho Chi Minh City. 2026 was our first season.</p>
    <p>I was mechanical lead in grade 11 and I'm captain in grade 12.</p>
  </div>
  <div class="prose">
    <p>The robot started as the AM14U6 kitbot: a tank drive with four CIM motors. We modified it. It picks foam balls off the floor, keeps them in a clear hopper and throws them into a goal.</p>
    <p>My part was the shooter gear ratios, the water-jet-cut aluminium plates and the path from CAD to finished part.</p>
  </div>
</section>

${LIVE ? `<figure class="live"><canvas tabindex="0" role="img" aria-label="Live CAD model of the 2026 robot. Drag or use the arrow keys to look around it."></canvas><figcaption>The same robot in CAD. Drag to turn it. A double tap puts it back.</figcaption></figure>` : ""}

<section class="diff">
  <h3>What the CAD leaves out</h3>
  ${pair("num", 900, 512, ["the number 10951 in one piece on the bumper", "the number split into 109 and 51 by a seam in the bumper"], "On this side the CAD has the number in one piece. The bumper has a seam there, and the seam won. We are 109 and 51.")}
  ${pair("flag", 620, 452, ["side plate with a bare motor", "the same place with a flag plate, handwriting and a bundle of orange cable"], "There are no wires in the CAD. The plate with the flag says “I love Vietnam”. ON and OFF are handwritten.")}
  ${pair("lid", 620, 455, ["hopper wall leaning out past the bumper", "the wall lying flat on top of the hopper"], "In the CAD the end wall of the hopper leans out past the bumper. In the photo it lies on top like a lid. The red arrow is tape.")}
  ${pair("light", 620, 452, ["signal light on its bracket", "signal light with its cable running down the plate"], "The signal light went where it was drawn. Its cable took the scenic route, held by zip ties.")}
  ${pair("corner", 620, 453, ["bumper corner and electronics", "a wood block under the hopper and tape on the bumper corner"], "A block of wood under the corner of the hopper, and clear tape on the corner of the bumper. Neither has a part number.")}
</section>

<section class="wide">
  <figure>${pic("field", 1600, 1120, "The robot with its clear hopper piled with yellow foam balls, facing the camera on the workshop carpet, in front of a wooden practice goal.")}
  <figcaption>A full hopper, in front of our plywood goal. This is the end that both collects and shoots.</figcaption></figure>
</section>

<section class="ball">
  <div class="prose">
    <h3>One shaft decides</h3>
    <p>Collecting and shooting use the same opening. The floor rollers pull inward both times. What changes is the loader, the row of green wheels with blue flaps behind them.</p>
    <p>Turning one way, it drags the ball under itself into the hopper. Turning the other way, it pushes balls out of the hopper into the rollers, which lift them between the flywheel and the curved guides.</p>
  </div>
  <div class="view">
    <canvas class="side" role="img" aria-label="Side view of the CAD with balls moving between the floor, the hopper and the flywheel"></canvas>
    <p class="keys"><button type="button" data-do="shoot">Shoot</button><button type="button" data-do="collect">Collect</button><span class="count" aria-live="polite">8 balls in the hopper</span></p>
    <p class="note">Side view from our CAD, seen through the near plate. The balls are renders, sized for the game's 150 mm ball. Their path is traced from where the parts sit. Slowed down.</p>
  </div>
  <div class="prose after">
    <p>The loader waits for the flywheel. In our code it stays at zero until the flywheel reaches 80% of its target speed, because a ball that arrives early takes speed the flywheel doesn't have yet.</p>
    <p>Balls also jam. So while it shoots, the code drives the whole robot forward and back, a tenth of a second each way. It looks nervous. It is clearing the hopper.</p>
  </div>
  <figure class="pit"><img src="img/p-frc-intake-pit.webp" width="1800" height="1520" alt="Hands working on the robot in the pit, with a yellow ball in the clear hopper and the loader motor and its large black gear on the side plate." loading="lazy" decoding="async"><figcaption>The loader motor and its gear, in the pit in Vancouver. The big black gear turns slower than the motor and pushes harder.</figcaption></figure>
</section>

<section class="shop">
  <figure class="shafts">${pic("shafts", 1000, 1333, "A hand holding a bundle of cut aluminium shafts above a clear plate full of drilled holes, with a spanner and safety glasses on the bench.")}<figcaption>Cut shafts, and a clear plate with its holes drilled.</figcaption></figure>
  <div class="prose">
    <h3>From CAD to a part</h3>
    <p>The side plates are flat on purpose. A flat part leaves CAD as one outline, and a water jet can follow an outline.</p>
    <p>The jet has a width of its own, usually around a millimetre. Cut along the line and every hole comes out too big and every plate too small, so the path is moved half a jet width to the waste side.</p>
    <p>The cut face also leans slightly, because the jet loses energy on the way down. Holes that have to locate a bearing or a shaft are safer cut small and finished with a drill or a reamer.</p>
    <p>I set up our way from CAD to the machine, and I've trained more than 25 people on the shop tools.</p>
  </div>
  <figure class="nuts">${pic("nuts", 1400, 875, "A bin of nylon-insert lock nuts filling the whole picture.")}<figcaption>Lock nuts. The nylon ring grips the thread, so the nut stays put while the robot shakes. We have enough.</figcaption></figure>
</section>

<section class="events">
  <h3>Two regionals</h3>
  <figure class="van">${pic("van", 1800, 1215, "The arena at the Pacific Coliseum seen from the stands, with the field, two FIRST banners and the scoreboard.")}</figure>
  <div class="prose">
    <h4>Vancouver</h4>
    <p>Canadian Pacific Regional, 5 to 7 March 2026. 11,769 km from Ho Chi Minh City, or about 13.8 million of our robots, bumper to bumper.</p>
    <p>We won 6 and lost 7, and ranked 19 of 44. Alliance 6 picked us first.</p>
  </div>
  <figure class="ist">${pic("ist", 1800, 772, "An inspection sticker on the clear hopper: 2026 Inspection, team 10951, event Avrasya, with a tick after Qualifying OK.")}</figure>
  <div class="prose">
    <h4>Istanbul</h4>
    <p>Avrasya Regional, week 5. 8,202 km from Ho Chi Minh City.</p>
    <p>We won 5 and lost 7, and ranked 16 of 40. Alliance 4 picked us first. The sticker says the robot passed inspection for the qualifying matches.</p>
  </div>
</section>

<section class="unbuilt">
  <h3>The one we didn't build</h3>
  <figure class="live"><canvas tabindex="0" role="img" aria-label="Live CAD model of a concept robot that was never built. Drag or use the arrow keys to look around it."></canvas><figcaption>A concept robot. It never got past CAD. The file is called “Mass dumper robot”, and it is 910 x 1,037 mm and 551 mm tall. Drag to turn it.</figcaption></figure>
</section>

<section class="swerve">
  <figure>${pic("swerve", 1180, 710, "The swerve chassis on the workshop carpet: four wheel modules in the corners, a battery, a grey robot controller and a lot of cable.")}</figure>
  <div class="prose">
    <h3>Season two steers every wheel</h3>
    <p>The next robot sits on a swerve chassis: four SDS MK4i modules, each with one motor to drive its wheel and one to turn it. It can drive sideways, which the first one could not.</p>
    <p>The motors turn too fast to put on the ground directly. In each module, three pairs of gears bring that down. Turn any gear here.</p>
  </div>
  <div class="train">
    <canvas tabindex="0" role="slider" aria-label="Turn the gear train" aria-valuemin="0" aria-valuemax="1000" aria-valuenow="0"></canvas>
    <p class="read"><span>Motor <b class="m">0.00</b> turns</span><span>Wheel <b class="w">0.00</b> turns</span><span>Carpet <b class="c">0</b>&nbsp;mm</span></p>
    <p class="note">Renders, with the real tooth counts: 14 into 50, 27 into 17, 15 into 45. In the module the last pair are bevel gears, set at a right angle. Here they lie flat so you can see them.</p>
  </div>
  <div class="prose sum">
    <p>50/14 × 17/27 × 45/15 = 6.746. That is the number in our code, and SDS rounds it to 6.75.</p>
    <p>It also lets you check the top speed. A Kraken X60 is listed at 5,800 rpm with nothing to push. Divide by 6.746 and the wheel turns 860 times a minute. A 4 inch wheel covers 319 mm a turn, so that is 4.57 m/s. Our code says 4.54.</p>
    <p>Both are free speeds at 12 V. The robot will be slower, because it weighs something.</p>
  </div>
</section>
<p class="links">Robot CAD, code and more photos are on the team's own pages: <a href="https://github.com/FRC10951" target="_blank" rel="noopener">github.com/FRC10951</a>, <a href="https://www.instagram.com/ssis_frc/" target="_blank" rel="noopener">@ssis_frc</a>. CAD pictures and photographs: Team 10951. Kraken X60 speed: WestCoast Products.</p>
`,

  mount(root, kit) {
    if (LIVE) kit.cad(root.querySelector(".live canvas"), { model: "frc", home: { az: -58, el: 20 } });
    kit.cad(root.querySelector(".unbuilt canvas"), { model: "dumper", home: { az: -50, el: 24 } });
    ballPath(root.querySelector(".ball"), kit);
    gears(root.querySelector(".train"), kit);
  }
};

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);
const bitmap = async (url, w) => { const b = await frameBlob(url); return w ? createImageBitmap(b, { resizeWidth: w, resizeQuality: "high" }) : createImageBitmap(b); };
const size = (c, most = 2) => { const r = Math.min(most, devicePixelRatio || 1), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } };
const near = (el, kit, fn) => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { root: kit.scroller, rootMargin: "120%" }); io.observe(el); kit.later(() => io.disconnect()); };

/* ---------- the ball's path ----------
   Coordinates are pixels of the CAD side view (1000 x 738). 0.744 px is 1 mm, so a 150 mm ball is 112 px. */
function ballPath(sec, kit) {
  const c = sec.querySelector(".side"), ctx = c.getContext("2d"), count = sec.querySelector(".count"), keys = [...sec.querySelectorAll("button")];
  const R = 56, SLOT = [[545, 440], [440, 398], [528, 328], [512, 215], [424, 284], [320, 239], [336, 352], [232, 308]];
  const curve = (pts) => {                                // smooth line through the points, stepped evenly
    const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
      for (let t = 0; t < 1; t += .02) { const f = (j) => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t); out.push([f(0), f(1)]); } }
    const L = [0]; for (let i = 1; i < out.length; i++) L.push(L[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
    return { len: L[L.length - 1], at(d) { let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = clamp((d - L[i - 1]) / (L[i] - L[i - 1] || 1)); return [out[i - 1][0] + (out[i][0] - out[i - 1][0]) * k, out[i - 1][1] + (out[i][1] - out[i - 1][1]) * k]; } };
  };
  const IN = curve([[1130, 512], [960, 512], [860, 512], [780, 508], [715, 492], [640, 468], [585, 455], SLOT[0]]);
  const OUT = curve([SLOT[0], [590, 458], [645, 466], [700, 452], [733, 405], [744, 335], [742, 262], [732, 195], [708, 110], [672, 0], [630, -130], [600, -230]]);
  let side, front, ball, held = SLOT.map((s) => ({ x: s[0], y: s[1] })), moving = [], mode = "", clock = 0, dirty = true;

  const draw = () => {
    size(c); const s = c.width / 960; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(s, 0, 0, s, -90 * s, 110 * s); ctx.imageSmoothingQuality = "high";
    if (!side) return; ctx.drawImage(side, 0, 0, 1000, 738);
    if (ball) for (const b of [...held, ...moving]) ctx.drawImage(ball, b.x - R, b.y - R, 2 * R, 2 * R);
    if (front) ctx.drawImage(front, 0, 0, 1000, 738);
  };
  const tell = () => { const n = held.length; count.textContent = n ? `${n} ball${n > 1 ? "s" : ""} in the hopper` : "Hopper empty"; };
  const wake = kit.loop(c, (now, dt) => {
    let busy = false;
    held.forEach((b, i) => { const [x, y] = SLOT[i], k = 1 - Math.exp(-dt / 110); if (Math.hypot(x - b.x, y - b.y) > .3) { b.x += (x - b.x) * k; b.y += (y - b.y) * k; busy = true; } });
    if (mode) {
      clock -= dt;
      if (clock <= 0) {
        if (mode === "shoot" && held.length) { const b = held.shift(); moving.push({ x: b.x, y: b.y, d: 0, v: .34, line: OUT }); tell(); clock = 760; }
        else if (mode === "collect" && held.length + moving.length < 8) { moving.push({ x: 1130, y: 512, d: 0, v: .5, line: IN }); clock = 800; }
        else if (!moving.length) { mode = ""; mark(); }
      }
      busy = true;
    }
    moving = moving.filter((b) => {
      if (b.line === OUT) b.v = b.d > 330 ? Math.min(1.5, b.v + dt * .006) : .34;   // the flywheel takes over here
      b.d += b.v * dt; [b.x, b.y] = b.line.at(b.d);
      if (b.line === IN && b.d > IN.len - 150) { held.unshift({ x: b.x, y: b.y }); tell(); return false; }   // from here the others make room
      return b.d < b.line.len;
    });
    if (busy || moving.length || dirty) { dirty = false; draw(); }
    return busy || moving.length > 0;
  });
  const mark = () => keys.forEach((k) => k.setAttribute("aria-pressed", String(k.dataset.do === mode)));
  keys.forEach((k) => kit.on(k, "click", () => {
    if (kit.still) { held = k.dataset.do === "shoot" ? [] : SLOT.map((s) => ({ x: s[0], y: s[1] })); tell(); dirty = true; wake(); return; }
    if (moving.some((b) => b.line === (k.dataset.do === "shoot" ? IN : OUT))) { const m = k.dataset.do; mode = ""; const wait = setInterval(() => { if (!moving.length) { clearInterval(wait); mode = m; clock = 200; mark(); wake(); } }, 60); kit.later(() => clearInterval(wait)); return; }
    mode = k.dataset.do; clock = mode === "shoot" ? 500 : 0; mark(); wake();
  }));
  mark();
  near(c, kit, async () => { try { [side, front, ball] = await Promise.all(["img/ui/side.webp", D + "near.webp", D + "ball.webp"].map((u) => bitmap(u))); dirty = true; wake(); } catch {} });
  const ro = new ResizeObserver(() => { dirty = true; wake(); }); ro.observe(c); kit.later(() => ro.disconnect());
}

/* ---------- the gear train ---------- units are gear modules; radius is half the tooth count */
function gears(sec, kit) {
  const c = sec.querySelector("canvas"), ctx = c.getContext("2d"), out = ["m", "w", "c"].map((n) => sec.querySelector("." + n));
  const G = [[14, 7.8, 0], [50, 39.8, 0], [27, 39.8, 1], [17, 61.8, 1], [15, 61.8, 2], [45, 91.8, 2]].map(([n, x, z]) => ({ n, x, z, im: null }));
  const CY = 26.8, WIDE = 116.2, HIGH = 53.6, R1 = 14 / 50, R2 = 27 / 17, R3 = 15 / 45;
  let a = 0, v = 0, drag = null, dirty = true;             // a: motor angle in radians
  const angles = () => {                                   // each driven gear puts a gap where the driver has a tooth
    const mesh = (n) => Math.PI - Math.PI / n, a1 = mesh(50) - a * R1, a2 = mesh(17) - a1 * R2, a3 = mesh(45) - a2 * R3;
    return [a, a1, a1, a2, a2, a3];
  };
  const RATE = [1, -R1, -R1, R1 * R2, R1 * R2, -R1 * R2 * R3];
  const draw = () => {
    size(c); const s = c.width / WIDE; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); const an = angles();
    G.forEach((g, i) => {
      if (!g.im) return; const r = g.n / 2 + 2;
      if (g.z) { ctx.setTransform(s, 0, 0, s, g.x * s, CY * s); ctx.fillStyle = "rgba(0,0,0,.07)"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(.5, .7, g.n / 2 + 1.4 - k * .4, 0, 7); ctx.arc(0, 0, g.n / 2 - 2.5, 0, 7, true); ctx.fill(); } }
      ctx.setTransform(s, 0, 0, s, g.x * s, CY * s); ctx.rotate(an[i]); ctx.drawImage(g.im, -r, -r, 2 * r, 2 * r);
    });
    const m = Math.abs(a) / (2 * Math.PI), w = m * R1 * R2 * R3;
    out[0].textContent = m.toFixed(2); out[1].textContent = w.toFixed(2); out[2].textContent = Math.round(w * Math.PI * 101.6).toLocaleString("en-US");
    c.setAttribute("aria-valuetext", `Motor ${m.toFixed(2)} turns, wheel ${w.toFixed(2)} turns`); c.setAttribute("aria-valuenow", Math.min(1000, Math.round(m * 10)));
  };
  const wake = kit.loop(c, (now, dt) => {
    if (!drag && Math.abs(v) > .0004) { a += v * dt; v *= Math.exp(-dt / 1100); dirty = true; } else if (!drag) v = 0;
    if (dirty) { dirty = false; draw(); }
    return !!drag || v !== 0;
  });
  const at = (e) => { const b = c.getBoundingClientRect(), s = b.width / WIDE; return [(e.clientX - b.left) / s, (e.clientY - b.top) / s - CY]; };
  kit.on(c, "pointerdown", (e) => {
    if (e.button) return; const [x, y] = at(e);
    const i = [5, 4, 3, 2, 1, 0].find((i) => Math.hypot(x - G[i].x, y) < G[i].n / 2 + 1.5) ?? -1; if (i < 0) return;
    drag = { i, th: Math.atan2(y, x - G[i].x), t: performance.now() }; v = 0; c.setPointerCapture(e.pointerId); wake();
  });
  kit.on(c, "pointermove", (e) => {
    const [x, y] = at(e);
    if (!drag) { if (e.pointerType === "mouse") c.style.cursor = G.some((g) => Math.hypot(x - g.x, y) < g.n / 2 + 1.5) ? "grab" : ""; return; }
    const th = Math.atan2(y, x - G[drag.i].x), now = performance.now(); let d = th - drag.th; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
    d /= RATE[drag.i]; a += d; v = clamp(.7 * v + .3 * d / Math.max(8, now - drag.t), -.06, .06); drag.th = th; drag.t = now; dirty = true; wake();
  });
  const drop = () => { if (drag && (performance.now() - drag.t > 90 || kit.still)) v = 0; drag = null; wake(); };
  kit.on(c, "pointerup", drop); kit.on(c, "pointercancel", drop);
  kit.on(c, "keydown", (e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); a += d * Math.PI / 6; dirty = true; wake(); });
  near(c, kit, () => G.forEach((g) => bitmap(`${D}g${g.n}.webp`).then((b) => { g.im = b; dirty = true; wake(); }).catch(() => {})));
  const ro = new ResizeObserver(() => { dirty = true; wake(); }); ro.observe(c); kit.later(() => ro.disconnect());
}
}
