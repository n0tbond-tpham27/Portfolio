// Scrimyard, the driving sim. github.com/n0tbond-tpham27/scrimyard. Everything shown is the game's own picture or a number from its code.
{
const D = "img/sub/scrimyard/";
PACKS[D + "v"] = D + "v.webp";                            // the volley travels as one file (kit.js unpacks it)
const GAME = "https://github.com/n0tbond-tpham27/scrimyard", PLAY = "https://n0tbond-tpham27.github.io/scrimyard/", INSTA = "https://www.instagram.com/scrimyard/", TEAM = "https://lambdarobotics.org/scrimyard";
const out = (href, words) => `<a href="${href}" target="_blank" rel="noopener">${words}</a>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const put = (el, t) => { if (el._t !== t) el.textContent = el._t = t; }, move = (el, t) => { if (el._m !== t) el.style.transform = el._m = t; };
// Flywheel of one robot in rpm, 240 times a second, from 0.1 s before a volley to 0.4 s after it began.
const RPM = [2066,2066,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2067,2002,2003,2004,2004,2006,2007,2008,2010,2011,2013,2014,2016,2018,2019,2021,2023,2024,1963,1965,1968,1972,1975,1978,1981,1984,1988,1991,1994,1998,2001,2004,2008,2011,2014,1953,1957,1960,1964,1967,1971,1975,1979,1982,1986,1990,1993,1997,2000,2004,2007,2010,1947,1951,1955,1960,1964,1969,1973,1977,1982,1986,1990,1995,1999,1998,1996,1995,1993,1992,1990,1989,1988,1986,1985,1983,1982,1980,1979,1978,1976,1975,1973,1972,1970,1969,1968,1966,1965,1963,1962,1960,1959,1957,1956,1955,1953];
const pic = (f, w, h, alt, cap, cls = "") => `<figure class="${cls}"><img src="${D}${f}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async"><figcaption>${cap}</figcaption></figure>`;

const html = () => `
<section class="sim">
  <div class="film"><video muted loop playsinline preload="none" poster="${D}loop.webp" width="1600" height="900" aria-label="Four copies of Chilicola v2 play a match in Scrimyard: they collect yellow balls, shoot them into the raised cells of the hive, and a cell tips over."></video><button type="button" class="stop">Pause</button></div>
  <div class="two head"><h2>Scrimyard</h2>
    <div class="say"><p>A free driving sim for FTC teams, made by my team, Lambda Robotics. You drive this season's game, BIOBUZZ, in the browser, on a laptop or a phone, with and against robots that drive themselves.</p>
      <p class="links">${out(PLAY, "Play it")} ${out(GAME, "The code")}</p>
      <p class="cap">Open beta since 22 December 2026. Unofficial: not affiliated with or endorsed by FIRST. The film is the game's own replay of one match between four Chilicola v2, all driven by the game.</p></div></div>
</section>

<section class="reel two">
  <div><h3>The teaser</h3>
    <div class="say"><p>We made it for Instagram, with pictures from the game itself. It ends with &ldquo;Coming soon&rdquo;. It's out now.</p>
      <p class="links small">${out(INSTA, "@scrimyard on Instagram")} ${out(TEAM, "Its page on our team's site")}</p></div></div>
  <div class="tall"><video muted loop playsinline preload="none" poster="${D}teaser.webp" width="720" height="1280" aria-label="The Scrimyard teaser: robots collect and shoot yellow balls, between title cards that say Real robots, Real physics, In your browser, Free, and Coming soon."></video><button type="button" class="stop">Pause</button>
    <p class="cap">23 seconds, no sound here.</p></div>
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
<p class="cap credit">Numbers are from ${out(GAME + "/tree/main/docs", "the game's docs")} and from running it.</p>`;

// A film runs while it is on screen. Each one has its own button.
const films = (root, kit) => { for (const [box, src] of [[".film", "loop.mp4"], [".tall", "teaser.mp4"]]) {
  const v = root.querySelector(box + " video"), b = root.querySelector(box + " .stop"); let off = kit.still, seen = false;
  const go = () => { put(b, off ? "Play" : "Pause"); if (seen && !off) { if (!v.src) v.src = D + src; v.play().catch(() => {}); } else v.pause(); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { root: kit.scroller, rootMargin: "20%" }); io.observe(v); kit.later(() => { io.disconnect(); v.pause(); v.removeAttribute("src"); v.load(); });
  for (const x of [b, v]) kit.on(x, "click", () => { off = !off; go(); }); go();
} };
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

SUB.scrimyard = { html, mount(root, kit) { for (const f of [films, volley, steps]) f(root, kit); } };
}
