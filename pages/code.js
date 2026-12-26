// Code. The kitbot that has to know where it is, then the driving sim.
// Kitbot: github.com/n0tbond-tpham27/odometry-kitbot-26. Sim: github.com/n0tbond-tpham27/scrimyard.
{
const D = "img/sub/code/";
PACKS[D + "v"] = D + "v.webp";                            // the volley travels as one file (kit.js unpacks it)
const REPO = "https://github.com/n0tbond-tpham27/odometry-kitbot-26", GAME = "https://github.com/n0tbond-tpham27/scrimyard", PLAY = "https://n0tbond-tpham27.github.io/scrimyard/";
const out = (href, words) => `<a href="${href}" target="_blank" rel="noopener">${words}</a>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, soft = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const put = (el, t) => { if (el._t !== t) el.textContent = el._t = t; }, move = (el, t) => { if (el._m !== t) el.style.transform = el._m = t; };

// Java in the colours an editor gives it. {a|text} marks a piece the page lights up or changes.
const paint = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/(\/\/.*)|\b(public|static|final|double|void|new)\b|\b(return|if)\b|\b(Math|ChassisSpeeds|MathUtil)\b|\b(k[A-Z]\w*|PI)\b|\b([a-z]\w*)(?=\()|\b(\d[\d.]*)\b|\b([a-z]\w*)\b(?!\|)/g,
    (m, c, k, r, t, n, f, d, v) => `<span class="${c ? "c" : k ? "k" : r ? "r" : t ? "t" : n ? "n" : f ? "f" : d ? "d" : "v"}">${m}</span>`);
const java = (s, label) => `<pre class="java" tabindex="0" role="group" aria-label="${label}"><code>${s.split(/(\{\w+\|[^}]*\})/).map((q) => { const m = q.match(/^\{(\w+)\|([^}]*)\}$/); return m ? `<b class="x" data-x="${m[1]}">${paint(m[2])}</b>` : paint(q); }).join("")}</code></pre>`;

/* ---------- numbers from the repository ---------- */

const TURN = Math.PI * .1554;                             // m of floor for one turn: pi x kWheelDiameterMeters
const TESTS = [
  { day: "23 September", far: 2.84, read: 3.5, was: 1.15, now: .9331, old: "1.15", nu: "0.9331" },
  { day: "19 October", far: 2, read: 1.93, was: .9331, now: .9669, old: "0.9331", nu: "0.9669" }
];
for (const t of TESTS) t.perM = t.read / (TURN * t.was) / t.far;   // turns of the wheel for each real metre, from that day's test
const TRACK = .55;                                        // kDriveTrackWidthMeters
// "hopper front test R.path": each row is one Bezier curve, start, two handles, end. Metres on the field.
const PATH = [[[3.4259,4.0346],[1.8936,3.9814],[2.5989,.7612],[3.5989,.7612]],[[3.5989,.7612],[4.5989,.7612],[4.9905,.7812],[6.327,.7612]],[[6.327,.7612],[7.6635,.7413],[7.6375,2.4414],[7.3784,5.0331]],[[7.3784,5.0331],[7.3517,5.2993],[6.0759,6.2621],[6.2472,4.1015]],[[6.2472,4.1015],[6.4202,1.919],[7.2,.6444],[6.8,.6444]],[[6.8,.6444],[6.55,.6444],[6.5,.6444],[6.25,.6444]],[[6.25,.6444],[5.15,.6444],[3.85,.6444],[3.2,.6444]],[[3.2,.6444],[2.95,.6444],[3,1.6],[3,2.7]],[[3,2.7],[3,3.4],[3,4.0346],[2.75,4.0346]],[[2.75,4.0346],[2.5,4.0346],[2.7,4.0346],[2.45,4.0346]]];
const BLOCKED = [[12,3,7,3],[2,9,3,7],[12,9,7,9],[5,10,1,5],[11,10,1,7],[19,10,1,7],[2,18,1,4],[12,21,7,3]];   // navgrid.json, squares of 0.3 m
// The robot along the path: place, heading, and how far each wheel has gone.
const ROUTE = (() => {
  const p = []; let far = 0, turn = 0, last = null, L = 0, R = 0;
  PATH.forEach(([a, b, c, d], n) => { const N = n === 5 || n === 9 ? 24 : 150; for (let i = n ? 1 : 0; i <= N; i++) {
    const t = i / N, u = 1 - t, q = (k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k], v = (k) => u * u * (b[k] - a[k]) + 2 * u * t * (c[k] - b[k]) + t * t * (d[k] - c[k]);
    const x = q(0), y = q(1); let h = Math.atan2(v(1), v(0));
    if (last) { h = last.h + Math.atan2(Math.sin(h - last.h), Math.cos(h - last.h)); const ds = Math.hypot(x - last.x, y - last.y), dh = h - last.h; far += ds; turn += dh; R += ds + dh * TRACK / 2; L += ds - dh * TRACK / 2; }
    p.push(last = { x, y, h, s: far, turn, L, R });
  } });
  return p;
})();
const LONG = ROUTE[ROUTE.length - 1].s;
const at = (s) => { let a = 0, b = ROUTE.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (ROUTE[m].s <= s) a = m; else b = m; } const p = ROUTE[a], q = ROUTE[b], t = clamp((s - p.s) / (q.s - p.s || 1), 0, 1), o = { i: a, bend: Math.abs(q.h - p.h) / (q.s - p.s || 1) }; for (const k in p) o[k] = mix(p[k], q[k], t); return o; };
// Flywheel of one robot in rpm, 240 times a second, from 0.1 s before a volley to 0.4 s after it began.
const RPM = [2066,2066,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2002,2003,2004,2004,2006,2007,2008,2010,2011,2013,2014,2016,2018,2019,2021,2023,2024,1963,1965,1968,1972,1975,1978,1981,1984,1988,1991,1994,1998,2001,2004,2008,2011,2014,1953,1957,1960,1964,1967,1971,1975,1979,1982,1986,1990,1993,1997,2000,2004,2007,2010,1947,1951,1955,1960,1964,1969,1973,1977,1982,1986,1990,1995,1999,1998,1996,1995,1993,1992,1990,1989,1988,1986,1985,1983,1982,1980,1979,1978,1976,1975,1973,1972,1970,1969,1968,1966,1965,1963,1962,1960,1959,1957,1956,1955,1953];
// AprilTags 26 and 25 of the 36h11 family, 8 x 8 squares, 1 = white.
const TAG = { 26: "0000000000000110001111100101111001001110001101000001101000000000", 25: "0000000001101010011100100101100000110100000111000110101000000000" };
const tag = (n) => `<svg viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="#f6f6f4" d="M0 0h10v10H0z"/><path fill="#0b0b0c" d="${[...TAG[n]].map((b, i) => b === "0" ? `M${1 + i % 8} ${1 + (i >> 3)}h1.02v1.02h-1.02z` : "").join("")}"/></svg>`;

const pic = (f, w, h, alt, cap, cls = "") => `<figure class="${cls}"><img src="${D}${f}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async"><figcaption>${cap}</figcaption></figure>`;

const html = () => `
<div class="top">
  <h2>Code</h2>
  <div class="say">
    <p>Two projects. One is the code that tells a school robot where it is. The other is Scrimyard, a driving sim my team made for this season's FTC game.</p>
  </div>
</div>

<section class="push" aria-labelledby="cd-push">
  <div class="floor">
    <div class="ground"></div>
    <div class="world">
      <div class="tapes"></div>
      <i class="mark m0"></i>
      <img class="bot ghost" src="img/frc.webp" width="1500" height="1295" alt="" draggable="false">
      <img class="bot real" src="img/frc.webp" width="1500" height="1295" alt="" draggable="false">
    </div>
    <div class="hold" role="slider" tabindex="0" aria-label="Push the robot along the tape measure" aria-valuemin="0" aria-valuemax="2.84" aria-valuenow="0"></div>
    <p class="lab l1"><b></b> tape measure</p><p class="lab l2"><b></b> the code</p>
  </div>
  <div class="two ctl">
    <div><div class="days" role="group" aria-label="Which test">${TESTS.map((t, i) => `<button type="button" aria-pressed="${!i}">${t.day}</button>`).join("")}</div></div>
    <div><div class="which" role="group" aria-label="The number in the code"><span>The number in the code:</span><button type="button" aria-pressed="true"></button><button type="button" aria-pressed="false"></button></div>
      <p class="sum" aria-live="off"></p></div>
    <p class="cap">Push the robot. The solid one is where it is, the pale one is where the code thinks it is. The picture is our team's 2026 robot, standing in for the class one, which isn't photographed yet.</p>
  </div>
  <div class="two">
    <div><h3 id="cd-push">2.84 m,<br>or 3.50 m</h3></div>
    <div class="say">
      <p>The robot is a kitbot from my Advanced Robotics class. I worked on it with a partner, on top of the teacher's code, which could already drive, pick up balls and shoot them. We added the part that keeps track of where it is.</p>
      <p>On 23 September the robot was pushed along a tape measure. The tape said 2.84 m. The code said 3.50 m. On 19 October, after the fix, it was moved exactly 2.00 m and the code said 1.93 m. Those last 70 mm are the gap between the taped braces on the floor.</p>
      <p>An encoder counts turns of the wheel, and the code multiplies them by a distance. After a test, the new number is the old one x real / reported.</p>
      ${java(`double kEncoderDistanceCalibration = {k|1.15};
double kDistancePerRotationMeters =
    Math.PI * kWheelDiameterMeters
    * kEncoderDistanceCalibration;`, "Two lines of Constants.java")}
      <p>My commit from 19 October is called &ldquo;fix: Update drive gear ratio from 10.71 to 8.45 for improved accuracy&rdquo;. The gear ratio isn't in the sum. The encoder sits on the wheel's own shaft.</p>
    </div>
  </div>
</section>

<section class="way">
  <div class="pin">
    <div class="read">
      <div class="part a" data-at="0"><h3 data-at="0">One wheel has a sensor</h3>
        <p>Only the right side has an encoder. The left wheel is worked out. In a left turn the left wheel travels less, by the width between the wheels times the angle, and a gyro gives the angle.</p></div>
      <div class="part b"><h3 data-at=".56">Where it was told to go</h3>
        <p>This is the path of an auto called Center Right, drawn from the file the robot reads: ten B&eacute;zier curves, <span class="long"></span> m. It starts with its back to the hopper, goes out along the trench, loops through the middle and comes back the same way. Top speed 0.8 m/s, and 0.45 in the trench on the way back.</p></div>
      ${java(`public double getLeftDistanceMeters() {
    double {h|headingChangeRadians} =
        getHeadingRotation2d().getRadians()
        - m_headingAtResetRadians;
    return {r|getRightDistanceMeters()}
        - {w|kDriveTrackWidthMeters}
        * {h|headingChangeRadians};
}`, "getLeftDistanceMeters from DriveSubsystem.java")}
      <dl><div><dt>Right wheel</dt><dd class="r"></dd><dd>encoder</dd></div><div><dt>Heading</dt><dd class="h"></dd><dd>gyro</dd></div><div><dt>Left wheel</dt><dd class="l"></dd><dd>worked out</dd></div></dl>
    </div>
    <div class="plan" role="img" aria-label="Carpet from above. Two wheels, 0.55 m apart, roll along the path. The right wheel leaves a solid line and the left one a dashed line.">
      <div class="near"></div><div class="far"></div><canvas></canvas>
      <p class="cap">Two wheels and 0.55 m of tape measure stand in for the robot. <span>Solid line: measured. Dashed: worked out. Yellow: the plan. Dark squares: obstacles on PathPlanner's map of the field.</span></p>
    </div>
  </div>
</section>

<section class="view two">
  <div><h3>Back to the same view</h3>
    <div class="say"><p>Counting wheel turns builds up error over an auto, so there is also a camera, facing backwards. The hopper has two AprilTags on it, 14 inches apart.</p>
    <p>Before the auto starts, the code notes where both tags sit in the camera's picture. On the way back it steers until they sit there again.</p>
    <p class="said" aria-live="polite"></p>
    <p><button type="button" class="go">Let it drive back</button></p></div></div>
  <div><div class="cam" role="slider" tabindex="0" aria-label="Move the camera. Left and right arrows go sideways, up and down go closer and further." aria-valuemin="-0.6" aria-valuemax="0.6" aria-valuenow="0">
      <i class="was"></i><i class="was"></i><div class="tag">${tag(26)}</div><div class="tag">${tag(25)}</div></div>
    <p class="cap">Drag it. This is the upper part of the camera's picture, worked out from the numbers in the code: the lens (82&deg; x 56.2&deg;), the tag spacing and where the tags sat in our reference photo. Not camera footage. The real robot has to steer to get sideways.</p></div>
</section>

<section class="shake two">
  <div><h3>It shuffles</h3></div>
  <div class="say"><p>While it feeds balls into the shooter, the robot rocks: 20 mm forward, back to 8, a move every 0.35 s. Never behind the line it started on, because the hopper is there. The code calls this shooting agitation.</p></div>
  <div class="bench"><div class="ruler"><img src="img/blade-0.webp" width="3200" height="120" alt="" loading="lazy"><img src="img/tape-hook.webp" width="112" height="120" alt="" loading="lazy"></div><i class="edge"></i></div>
  <p class="cap">Real speed, and about real size on this screen. The strip of tape is the bumper. The movement comes from the same sums as ShootingWiggleController.java.</p>
  <div class="say last"><p>There are 102 tests that check the vision, the paths and the shuffle on a computer, with no robot.</p><p>${out(REPO, "The kitbot code on GitHub")}</p></div>
</section>

<section class="sim">
  <div class="film"><video muted loop playsinline preload="none" poster="${D}loop.webp" width="1600" height="900" aria-label="Four copies of Chilicola v2 play a match in Scrimyard: they collect yellow balls, shoot them into the raised cells of the hive, and a cell tips over."></video><button type="button" class="stop">Pause</button></div>
  <div class="two head"><h3 class="big">Scrimyard</h3>
    <div class="say"><p>A free driving sim for FTC teams, made by my team, Lambda Robotics. You drive this season's game, BIOBUZZ, in the browser, on a laptop or a phone, with and against robots that drive themselves.</p>
      <p class="links">${out(PLAY, "Play it")} ${out(GAME, "The code")}</p>
      <p class="cap">Open beta since 22 December 2026. Unofficial: not affiliated with or endorsed by FIRST. The film is the game's own replay of one match between four Chilicola v2, all driven by the game.</p></div></div>
</section>

<section class="volley">
  <div class="pin">
    <div class="read"><h3>Four balls in a fifth of a second</h3>
      <p>Every ball takes speed out of the flywheel. The motors win some of it back in the 71 ms before the next one.</p>
      <div class="plot"><svg viewBox="0 0 500 170" preserveAspectRatio="none" aria-hidden="true"><path class="line"/><path class="done"/></svg><i class="now"></i><span class="hi">2,067 rpm</span><span class="lo">1,947</span></div>
      <p class="cap"><output class="t"></output> The flywheel of the robot at the front, from the game's physics, 240 readings a second.</p></div>
    <div class="shot"><canvas width="1280" height="720" role="img" aria-label="The robot at the right fires four yellow balls in a high arc into the raised red cell."></canvas></div>
  </div>
</section>

<section class="steps two">
  <div><h3>240 steps a second</h3>
    <div class="say"><p>The physics runs in steps of 1/240 s. This ball leaves the robot at 5.5 m/s, so in the first step it moves 23 mm, about a third of its own width.</p>
      <p>At 60 steps a second it would move 92 mm at a time, which is more than its width.</p>
      <div class="which" role="group" aria-label="Steps a second"><button type="button" aria-pressed="true">240 a second</button><button type="button" aria-pressed="false">60 a second</button></div></div></div>
  <div class="strobe"><img src="${D}s240.webp" width="1280" height="720" alt="One shot in the game, drawn once for every physics step: the balls overlap into a yellow tube." loading="lazy" decoding="async"><img class="b" src="${D}s60.webp" width="1280" height="720" alt="The same shot at 60 steps a second: separate balls with gaps between them." loading="lazy" decoding="async">
    <p class="cap">One ball, drawn once per step, in the game's own picture.</p></div>
</section>

<section class="known two">
  <h3>Measured, and guessed</h3>
  <div class="lists">
    <div><h4>From a source</h4><ul>
      <li>The field, measured from the official CAD.</li>
      <li>The hive balances like the field check says it must. Seven Pollen stay up. The eighth tips it.</li>
      <li>How long a tip takes, about 3.5 to 4.5 s, fitted to filmed ones.</li>
      <li>Motor speed and torque, from motor data.</li>
    </ul></div>
    <div><h4>An estimate, and marked as one</h4><ul>
      <li>Grip of the wheels: 0.95.</li>
      <li>Air drag: 0.47, the number for a smooth ball. This one has 26 holes.</li>
      <li>Bounce: 0.64, borrowed from pickleball.</li>
      <li>How much of the energy the flywheel loses ends up in the ball: 55%.</li>
    </ul></div>
    <p class="say">To match the film, the hive's pivot needed extra drag. Our notes on it say &ldquo;What causes the drag is unknown.&rdquo;</p>
  </div>
</section>

<section class="stills">
  ${pic("tip", 1600, 900, "Yellow balls pour out of the lowered red cell of the hive onto the field.", "A tip. Worth 20 points.", "wide")}
  ${pic("replay", 1440, 810, "Scrimyard's replay screen from the driver station, with the score 258 to 252, thirty seconds left, and a timeline of shots and tips.", "The replay screen, from the driver station. The line of text is the game's own analysis of the match.")}
</section>
<p class="cap credit">Numbers for the kitbot are from the constants, comments and path files in ${out(REPO, "its repository")}; those for Scrimyard are from ${out(GAME + "/tree/main/docs", "its docs")} and from running it.</p>`;

/* ---------- push it along the tape ---------- */
const push = (root, kit) => {
  const floor = root.querySelector(".floor"), world = floor.querySelector(".world"), ground = floor.querySelector(".ground"), tapes = floor.querySelector(".tapes"), real = floor.querySelector(".real"), ghost = floor.querySelector(".ghost"), hold = floor.querySelector(".hold"),
    l1 = floor.querySelector(".l1"), l2 = floor.querySelector(".l2"), b1 = l1.firstChild, b2 = l2.firstChild, days = [...root.querySelectorAll(".days button")], pick = [...root.querySelectorAll(".push .which button")], num = root.querySelector('[data-x="k"]'), sum = root.querySelector(".sum");
  for (const b of FLOOR.blade) { const i = new Image(b.w, b.h); i.src = b.src; i.alt = ""; i.draggable = false; tapes.append(i); }
  let n = 0, k = TESTS[0].was, d = 0, W = 0, px = .286, line = 0, pan = 0, job = null, drag = null, w1 = 0, w2 = 0, fixed = false;
  const code = () => d * TESTS[n].perM * TURN * k;
  function size() {
    W = floor.clientWidth; const H = floor.clientHeight, narrow = W <= 760, edge = narrow ? 18 : W * .028;
    px = narrow ? .15 : (W - 2 * edge) / 4760; line = H - (narrow ? 58 : 66);
    const i = px / 3.2, q = px / 1.035;
    [...tapes.children].forEach((im, j) => { const b = FLOOR.blade[j]; im.style.cssText = `left:${b.x * px - b.left * i}px;top:${-b.axis * i}px;width:${b.w * i}px;height:${b.h * i}px`; });
    for (const im of [real, ghost]) im.style.cssText = `width:${1500 * q}px;height:${1295 * q}px;left:${-1355 * q}px;top:${-28 * px - 1045 * q}px`;
    hold.style.cssText = `width:${1180 * px}px;height:${Math.max(44, 1010 * px)}px;top:${line - (28 + 1010) * px}px;left:${-1180 * px}px`;
    ground.style.backgroundSize = `${2048 * px * (narrow ? 1.6 : 1.2) / 3.2 * 1.6}px auto`;
    pan = narrow ? NaN : edge + 1180 * px; put(b1, "0.00 m"); put(b2, "0.00 m"); w1 = l1.offsetWidth; w2 = l2.offsetWidth; draw();
  }
  function draw() {
    const c = code(), x0 = pan === pan ? pan : W * .5 - d * 1000 * px;                       // on a phone the camera goes along
    move(world, `translate3d(${x0}px,${line}px,0)`); if (pan !== pan) move(ground, `translate3d(${(x0 % (W * 2)) - W}px,0,0)`);
    move(real, `translate3d(${d * 1000 * px}px,0,0)`); move(ghost, `translate3d(${c * 1000 * px}px,0,0)`); move(hold, `translate3d(${x0 + d * 1000 * px}px,0,0)`);
    put(b1, d.toFixed(2) + " m"); put(b2, c.toFixed(2) + " m");
    const a = x0 + d * 1000 * px, b = x0 + c * 1000 * px, low = b <= a + .5 && c < d - .004;
    let xa = clamp(a - w1, 12, W - w1 - 12), xb = clamp(b, 12, W - w2 - 12); if (low || xb < xa + w1 + 14) xb = xa + w1 + 14; if (xb > W - w2 - 12) { xb = W - w2 - 12; xa = Math.min(xa, xb - w1 - 14); }
    move(l1, `translate3d(${xa}px,${line + 12}px,0)`); move(l2, `translate3d(${xb}px,${line + 12}px,0)`);
    const t = TESTS[n]; put(sum, `${(d * t.perM).toFixed(2)} turns x \u03c0 x 0.1554 m x ${k === t.was ? t.old : t.nu} = ${c.toFixed(2)} m`);
    hold.setAttribute("aria-valuenow", d.toFixed(2)); hold.setAttribute("aria-valuetext", `Pushed ${d.toFixed(2)} metres. The code says ${c.toFixed(2)} metres.`);
  }
  const wake = kit.loop(floor, (now, dt) => { if (!job) return false; job.t = Math.min(1, job.t + dt / job.ms); job.set(job.t * job.t * (3 - 2 * job.t)); draw(); if (job.t === 1) job = null; return !!job; });
  const run = (ms, set) => { if (kit.still) { job = null; set(1); draw(); } else { job = { t: 0, ms, set }; wake(); } };
  const roll = () => { const from = d, to = TESTS[n].far; run(500 + 2100 * Math.abs(to - from) / 2.84, (q) => { d = mix(from, to, q); }); };
  const tell = () => { const t = TESTS[n]; days.forEach((b, i) => b.setAttribute("aria-pressed", i === n)); put(pick[0], t.old); put(pick[1], t.nu); pick[0].setAttribute("aria-pressed", !fixed); pick[1].setAttribute("aria-pressed", fixed); num.innerHTML = `<span class="d">${fixed ? t.nu : t.old}</span>`; hold.setAttribute("aria-valuemax", t.far); };
  days.forEach((b, i) => kit.on(b, "click", () => { n = i; fixed = false; k = TESTS[n].was; tell(); d = Math.min(d, .2); roll(); }));
  pick.forEach((b, i) => kit.on(b, "click", () => { fixed = !!i; const from = k, to = i ? TESTS[n].now : TESTS[n].was; tell(); if (d < .5) d = TESTS[n].far; run(700, (q) => { k = q === 1 ? to : mix(from, to, q); }); }));
  kit.on(hold, "pointerdown", (e) => { e.preventDefault(); hold.setPointerCapture(e.pointerId); if (job) { job.set(1); } job = null; drag = { x: e.clientX, d }; hold.classList.add("held"); });
  kit.on(hold, "pointermove", (e) => { if (!drag) return; d = clamp(drag.d + (e.clientX - drag.x) / px / 1000, 0, TESTS[n].far); draw(); });
  for (const t of ["pointerup", "pointercancel"]) kit.on(hold, t, () => { drag = null; hold.classList.remove("held"); });
  kit.on(hold, "keydown", (e) => { const s = { ArrowRight: .1, ArrowUp: .1, ArrowLeft: -.1, ArrowDown: -.1, Home: -9, End: 9 }[e.key]; if (!s) return; e.preventDefault(); e.stopPropagation(); job = null; d = clamp(d + s, 0, TESTS[n].far); draw(); });
  tell(); const ro = new ResizeObserver(size); ro.observe(floor); kit.later(() => ro.disconnect());
  const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); if (d === 0 && !drag) roll(); }, { root: kit.scroller, threshold: .5 }); io.observe(floor); kit.later(() => io.disconnect());
}

/* ---------- one encoder, one gyro, one path ---------- */
const way = (root, kit) => {
  const el = root.querySelector(".way"), plan = el.querySelector(".plan"), near = plan.querySelector(".near"), far = plan.querySelector(".far"), cv = plan.querySelector("canvas"), g = cv.getContext("2d"), A = el.querySelector(".part.a"), B = el.querySelector(".part.b"), [oR] = el.getElementsByClassName("r"), oH = el.querySelector("dd.h"), oL = el.querySelector("dd.l"), hot = { h: [...el.querySelectorAll('[data-x="h"]')], w: [...el.querySelectorAll('[data-x="w"]')], r: [...el.querySelectorAll('[data-x="r"]')] };
  put(el.querySelector(".long"), LONG.toFixed(1));
  const rO = el.querySelector("dd.r"); let W = 0, H = 0, dpr = 1, s0 = 600, s1 = 100, tile = 400, at1 = [4.66, 3.0], now = 0, ready = 0;
  const wheel = new Image(), blade = new Image(); for (const [im, src] of [[wheel, D + "wheel.webp"], [blade, "img/blade-0.webp"]]) { im.src = src; im.decode().then(() => { ready++; draw(now); }).catch(() => {}); }
  // Both wheels' lines, once, in metres.
  const side = (s) => { const p = new Path2D(); ROUTE.forEach((q, i) => p[i ? "lineTo" : "moveTo"](q.x - Math.sin(q.h) * s, q.y + Math.cos(q.h) * s)); return p; };
  const line = (from, to, s) => { g.beginPath(); for (let i = from; i <= to.i; i++) { const q = ROUTE[i]; g.lineTo(q.x - Math.sin(q.h) * s, q.y + Math.cos(q.h) * s); } g.lineTo(to.x - Math.sin(to.h) * s, to.y + Math.cos(to.h) * s); };
  const plan0 = side(0);
  function size() {
    W = plan.clientWidth; H = plan.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    s0 = Math.min(W * .62, H * .74) / 1.0; s1 = Math.min(W / 6.7, (H - 96) / 6.4); tile = .64 * s0;
    near.style.cssText = `width:${W + 2 * tile}px;height:${H + 2 * tile}px;background-size:${tile}px auto`; draw(now);
  }
  function draw(p) {
    now = p; if (!W) return;
    const q = at(p < .5 ? soft(.0, .5, p) * 5.6 * .5 + clamp(p / .5, 0, 1) * 5.6 * .5 : mix(5.6, LONG, clamp((p - .5) / .47, 0, 1))), z = soft(.5, .66, p), s = s0 * Math.pow(s1 / s0, z), e = z ? (1 / s - 1 / s0) / (1 / s1 - 1 / s0) : 0, mid = H / 2 - 48 * e;
    const cx = mix(q.x, at1[0], e), cy = mix(q.y, at1[1], e), k = s / s0, th = tile * 1400 / 2048;
    near.style.opacity = 1 - soft(.35, .7, z); near.style.visibility = z > .7 ? "hidden" : "";
    if (z <= .7) { const ox = -cx * s0, oy = cy * s0; move(near, `translate3d(${W / 2}px,${mid}px,0) scale(${k}) translate3d(${((ox + W / 2) % tile) - W / 2 - tile}px,${((oy + H / 2) % th) - H / 2 - th}px,0)`); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    const m = s * dpr; g.setTransform(m, 0, 0, -m, cv.width / 2 - cx * m, mid * dpr + cy * m);
    const u = 1 / s; g.lineCap = "butt"; g.lineJoin = "round";
    if (z > 0) { g.globalAlpha = z; g.fillStyle = "rgba(14,15,16,.36)"; for (const b of BLOCKED) g.fillRect(b[0] * .3, b[1] * .3, b[2] * .3, b[3] * .3); g.strokeStyle = "#f4bd1c"; g.lineWidth = 3 * u; g.stroke(plan0); g.globalAlpha = 1; }
    g.strokeStyle = "#fff"; g.lineWidth = mix(5, 2, z) * u; line(0, q, -TRACK / 2); g.stroke();
    g.setLineDash([mix(16, 5, z) * u, mix(11, 4, z) * u]); line(0, q, TRACK / 2); g.stroke(); g.setLineDash([]);
    if (ready === 2) {
      g.save(); g.translate(q.x, q.y); g.rotate(q.h); g.scale(1, -1);
      g.save(); g.translate(0, TRACK / 2); g.rotate(-Math.PI / 2); g.drawImage(blade, 0, 0, 1760, 120, 0, -59 / 3200, .55, .0375); g.restore();
      for (const y of [-1, 1]) g.drawImage(wheel, -.115, y * TRACK / 2 - .045, .23, .09);
      g.restore();
    }
    const deg = q.turn * 180 / Math.PI; put(rO, q.R.toFixed(2) + " m"); put(oH, Math.round(deg) + "\u00b0"); put(oL, q.L.toFixed(2) + " m");
    const bend = q.bend > .12 && p > .004; if (el._b !== bend) { el._b = bend; for (const x of [...hot.h, ...hot.w]) x.classList.toggle("on", bend); }
    const go = p > .004 && p < .97; if (el._g !== go) { el._g = go; hot.r[0].classList.toggle("on", go); }
    const b = p > .55; if (el._p !== b) { el._p = b; A.classList.toggle("on", !b); B.classList.toggle("on", b); }
  }
  const ro = new ResizeObserver(size); ro.observe(plan); kit.later(() => ro.disconnect()); kit.scrub(el, draw);
}

/* ---------- the camera puts the robot back ---------- */
const view = (root, kit) => {
  const el = root.querySelector(".view"), cam = el.querySelector(".cam"), tags = [...cam.querySelectorAll(".tag")], was = [...cam.querySelectorAll(".was")], said = el.querySelector(".said"), rad = Math.PI / 180, HX = Math.tan(41 * rad), HY = Math.tan(28.1 * rad);
  // HopperViewAlignment.photo(): where the two tags sat, as shares of the picture.
  const X = [361 / 1184, 132 / 1184], Y = [147 / 740, 152 / 740], tx = X.map((v) => (1 - 2 * v) * HX), ty = Y.map((v) => (1 - 2 * v) * HY), GAP = .3556, D0 = GAP / (tx[1] - tx[0]);
  let W = 0, H = 0, right = .34, back = .75, job = 0, drag = null, t0 = 0;
  const size = () => { W = cam.clientWidth; H = W / 1.6277; was.forEach((w, i) => place(w, tx[i], ty[i], D0)); draw(); };
  const place = (e, x, y, dist) => { const s = .1651 * 1.25 / dist / HX * W / 2; if (!e._w) { e.style.width = e.style.height = "200px"; e._w = 1; } move(e, `translate3d(${(1 - x / HX) * W / 2}px,${(1 - y / HY) * H / 2}px,0) scale(${s / 200}) translate(-50%,-50%)`); };
  function draw() {
    const d = D0 + back, off = []; tags.forEach((e, i) => { const x = (tx[i] * D0 + right) / d, y = ty[i] * D0 / d; place(e, x, y, d); off.push(Math.abs(Math.atan(x) - Math.atan(tx[i])) / rad, Math.abs(Math.atan(y) - Math.atan(ty[i])) / rad); });
    const worst = Math.max(...off), a = Math.abs(right), b = Math.abs(back);
    put(said, worst <= 1.5 ? "Every angle is within 1.5\u00b0. That's close enough for the code." : `The camera is ${Math.round(a * 100)} cm too far to ${right > 0 ? "its right" : "its left"} and ${Math.round(b * 100)} cm too ${back > 0 ? "far away" : "close"}. The worst angle is off by ${worst.toFixed(1)}\u00b0.`);
    cam.setAttribute("aria-valuenow", right.toFixed(2)); cam.setAttribute("aria-valuetext", said.textContent);
  }
  const wake = kit.loop(cam, (now, dt) => { if (!job) return false; const n = Math.hypot(right, back); if (n < .004) { right = back = 0; job = 0; draw(); return false; } const v = Math.min(.35, 1.5 * n), k = Math.max(0, 1 - v * dt / 1000 / n); right *= k; back *= k; draw(); return true; });
  const lim = () => { right = clamp(right, -.6, .6); back = clamp(back, -.35, 1.4); };
  kit.on(el.querySelector(".go"), "click", () => { if (Math.hypot(right, back) < .05) { right = right < 0 ? .34 : -.3; back = .75; } if (kit.still) { right = back = 0; draw(); return; } job = 1; draw(); wake(); });
  kit.on(cam, "pointerdown", (e) => { if (e.pointerType === "mouse") e.preventDefault(); cam.setPointerCapture(e.pointerId); job = 0; drag = { x: e.clientX, y: e.clientY, right, back }; });
  kit.on(cam, "pointermove", (e) => { if (!drag) return; right = drag.right - (e.clientX - drag.x) / W * 1.6; back = drag.back - (e.pointerType === "mouse" ? (e.clientY - drag.y) / H * 1.8 : 0); lim(); draw(); });
  for (const t of ["pointerup", "pointercancel"]) kit.on(cam, t, () => { drag = null; });
  kit.on(cam, "keydown", (e) => { const s = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, -.06], ArrowDown: [0, .06] }[e.key]; if (!s) return; e.preventDefault(); e.stopPropagation(); job = 0; right += s[0]; back += s[1]; lim(); draw(); });
  const ro = new ResizeObserver(size); ro.observe(cam); kit.later(() => ro.disconnect());
}

/* ---------- 20 mm forward, back to 8 ---------- */
const shake = (root, kit) => {
  const bench = root.querySelector(".bench"), edge = bench.querySelector(".edge"), mm = 96 / 25.4; let t = 0, x = 0;
  const show = () => move(edge, `translate3d(${(x * mm).toFixed(2)}px,0,0)`);
  if (kit.still) { x = 20; show(); return; }
  // ShootingWiggleController.calculate(), in mm: which way this pulse goes, how far, how fast.
  kit.loop(bench, (now, dt) => { for (let left = dt / 1000; left > 0; left -= .02) { const h = Math.min(.02, left); t += h; const n = Math.floor(t / .35); if (t - n * .35 >= .22) continue; const out = n % 2 === 0, v = 8 * ((out ? 20 : 8) - x); x += h * (out ? clamp(v, 0, 120) : clamp(v, -120, 0)); } show(); return true; });
}

/* ---------- the sim ---------- */
const film = (root, kit) => {
  const v = root.querySelector("video"), b = root.querySelector(".stop"); let off = kit.still, seen = false;
  const go = () => { put(b, off ? "Play" : "Pause"); if (seen && !off) { if (!v.src) v.src = D + "loop.mp4"; v.play().catch(() => {}); } else v.pause(); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { root: kit.scroller, rootMargin: "30%" }); io.observe(v); kit.later(() => { io.disconnect(); v.pause(); v.removeAttribute("src"); v.load(); });
  for (const x of [b, v]) kit.on(x, "click", () => { off = !off; go(); }); go();
}
const volley = (root, kit) => {
  const el = root.querySelector(".volley"), cv = el.querySelector("canvas"), seq = kit.frames(cv, Array.from({ length: 60 }, (_, i) => `${D}v${String(i).padStart(2, "0")}.webp`)), done = el.querySelector(".done"), now = el.querySelector(".now"), t = el.querySelector(".t"), plot = el.querySelector(".plot");
  const d = RPM.map((r, i) => `${i ? "L" : "M"}${(i / (RPM.length - 1) * 500).toFixed(1)} ${(12 + (2070 - r) / 130 * 146).toFixed(1)}`).join(""); el.querySelector(".line").setAttribute("d", d); done.setAttribute("d", d);
  let W = 0; const ro = new ResizeObserver(() => { W = plot.clientWidth; }); ro.observe(plot); kit.later(() => ro.disconnect());
  kit.scrub(el, (p) => {
    const s = p < .62 ? mix(-.1, .32, clamp((p - .03) / .59, 0, 1)) : mix(.32, .883, clamp((p - .62) / .33, 0, 1));   // seconds, slowest while it fires
    seq.show((s + .1) * 60 / 59); const u = clamp((s + .1) / .5, 0, 1); done.style.clipPath = `inset(0 ${((1 - u) * 100).toFixed(2)}% 0 0)`; move(now, `translate3d(${u * W}px,0,0)`);
    put(t, `${Math.max(0, Math.round(s * 1000))} ms.`);
  });
}
const steps = (root, kit) => { const b = [...root.querySelectorAll(".steps button")], im = root.querySelector(".strobe .b"); b.forEach((x, i) => kit.on(x, "click", () => { b.forEach((y, j) => y.setAttribute("aria-pressed", i === j)); im.classList.toggle("on", !!i); })); }

SUB.code = { html, mount(root, kit) { for (const f of [push, way, view, shake, film, volley, steps]) f(root, kit); } };
}
