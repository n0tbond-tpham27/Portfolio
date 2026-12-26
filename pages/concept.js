// The one we didn't build: a concept robot of Team 10951 that only exists as a CAD file.
// models/dumper.json, made by: python3 work/cad/frc.py work/cad/raw/dumper.glb --name dumper --split --mb 4.4 --draws 95 --high "Electronics and battery:160"
{
  // The six sub-assemblies under their names in the file. at: column and row when it is apart, on a wide and on a tall screen.
  // go: when it moves (0 to 1). Sizes and counts are read from the file.
  const SETS = [
    { id: "Frame and hopper", at: [0, 1], tall: [-.5, 2], go: [0, .42], says: "Two truss plates, 658 mm long and 500 mm high, and the clear walls between them." },
    { id: "Shooter and floor", at: [1, 1], tall: [.5, 2], go: [.12, .54], says: "Seven Kraken X60 motors, the drum, ten 2.25 inch compliant wheels, and seven rollers for a floor." },
    { id: "Intake", at: [-1, 1], tall: [-.5, 1], go: [.24, .66], says: "Two rollers, 599 mm long. Two Kraken X60s and one smaller X44." },
    { id: "Electronics and battery", at: [1, 0], tall: [.5, 1], go: [.4, .8], says: "The battery, the boards and what holds them." },
    { id: "Bumpers", at: [-1, 0], tall: [-.5, 0], go: [.52, 1], says: "902 x 828 mm, and 132 mm high." },
    { id: "Drivetrain", at: [0, 0], tall: [.5, 0], go: [.5, .98], says: "Four SDS MK4i swerve modules, one in each corner, with 4 inch wheels." }
  ];
  // What you walk past, and when (0 to 1 of the walk).
  const SAYS = [
    [0, "The shooter is one drum, 638 mm long and 100 mm across, with a Kraken X60 at each side."],
    [.13, "The hopper has clear walls, so you can look straight through it. They are 658 mm long."],
    [.34, "The intake reaches 203 mm out past the bumpers."],
    [.6, "Every corner has a swerve module. Each wheel can steer by itself."],
    [.82, "This one never got built. The file is all there is."]
  ];
  // From underneath: what comes off first (and when), and what you read about it. Sizes and counts again from the file.
  const OFF = { "Frame and hopper": [.07, .27], "Electronics and battery high": [.07, .27], "Shooter and floor": [.1, .3], "Intake": [.1, .3], "Bumpers": [.17, .38] };
  const UNDER = [
    [0, "First the hopper, the shooter, the intake and the bumpers come off."],
    [.3, "This is left: a frame of 724 x 660 mm, with the battery and most of the electronics on it."],
    [.52, "The belly pan is three clear sheets, 1.6 mm thick, so the electronics show through. Their edges lock into each other like a jigsaw."],
    [.7, "Each corner is an SDS MK4i swerve module with two Falcon 500 motors. One drives the wheel, the other steers it."],
    [.86, "The red plate carries the battery. The plates on top of the frame are pocketed too: 216 holes in three of them."]
  ];
  const HOME = { az: -50, el: 20 };
  const clamp = (v) => Math.min(1, Math.max(0, v)), soft = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); }, mix = (a, b, t) => a + (b - a) * t;

  SUB.concept = {
    html: () => `
<header class="top">
  <h2>The one we didn't build</h2>
  <p class="size">Concept robot for FRC Team 10951. 902 x 1,031 mm, 551 mm tall.</p>
</header>
<div class="prose first">
  <p>This is the concept we didn't get to build. It never got past CAD. The file is called “Mass dumper robot”, and what you see here is that file.</p>
  <p>Scroll to walk round it. Drag to turn it yourself, all the way to its underside.</p>
</div>

<section class="walk" aria-label="The concept robot in CAD. Scrolling walks round it, then takes it apart.">
  <div class="hold">
    <canvas tabindex="0" role="img" aria-label="Live CAD model of the concept robot: red bumpers marked 10951, black truss side plates, a hopper with clear walls, a drum shooter at one end and an intake at the other. Drag or use the arrow keys to look around it."></canvas>
    <p class="say" aria-hidden="true"></p>
    <div class="names" aria-hidden="true">${SETS.map((s) => `<span>${s.id}</span>`).join("")}</div>
    <p class="keys"><button type="button" class="apart" hidden>Take it apart</button><button type="button" class="flip">From below</button></p>
  </div>
</section>

<section class="below" aria-label="The drivetrain and the belly pan. Scrolling takes the top off and goes underneath.">
  <div class="hold">
    <h3>From underneath</h3>
    <canvas tabindex="0" role="img" aria-label="Live CAD model of the drivetrain seen from below: a black tube frame, a clear belly pan of three sheets, a red battery plate and a swerve module with two motors in each corner. Drag or use the arrow keys to look around it."></canvas>
    <p class="say" aria-hidden="true"></p>
    <p class="keys"><button type="button" class="flip">From below</button></p>
  </div>
</section>

<section class="sets">
  <h3>Six parts of one file</h3>
  <dl>${SETS.map((s) => `<div><dt>${s.id}</dt><dd>${s.says}</dd></div>`).join("")}</dl>
</section>
<p class="links">The robot we did build is on the <a href="#frc">FRC Team 10951</a> page. The model is drawn live from our CAD with three.js (MIT). Motors, swerve modules, bearings and screws are the makers' own models. The colours are the ones in the file. The file doesn't record which sheets are clear, so those are set here.</p>
`,

    mount(root, kit) {
      const $ = (q) => root.querySelector(q), canvas = $(".walk canvas"), say = $(".walk .say"), names = [...root.querySelectorAll(".names span")], button = $(".walk .apart");
      const part = (v, id) => v.parts.get(id.replaceAll(" ", "_")) || v.parts.get(id);
      // The words for going under: they say where the button takes you.
      const label = (b, v) => { const t = v.view.el < 0 ? "From above" : "From below"; if (b.textContent !== t) b.textContent = t; };
      const flip = (b, get) => kit.on(b, "click", () => { const v = get(); v?.glide({ el: v.view.el < 0 ? 24 : -46 }); });
      let walk = 0, open = 0, viewer = null, set = () => {}, walked = 0, said = -1;

      kit.cad(canvas, { model: "dumper", still: "img/ui/i-concept.webp", home: { ...HOME }, floor: 0, reach: 2900, scale: 560, under: true, fit: { at: [0, 99, 165], w: 1720, h: 1180 },
        setup(v) {
          viewer = v; const parts = SETS.map((s) => part(v, s.id)), high = part(v, "Electronics and battery high"); SETS.forEach((s, i) => { const b = new v.T.Box3().setFromObject(parts[i]); s.mid = (b.min.z + b.max.z) / -2; s.box = b; });
          const was = { open: -1, wide: null }, a = HOME.az * Math.PI / 180, side = [-Math.sin(a), Math.cos(a)];
          set = () => {
            const wide = canvas.clientWidth > canvas.clientHeight * 1.05; if (open === was.open && wide === was.wide) return; was.open = open; was.wide = wide;
            const W = wide ? 1420 : 1240, H = wide ? 1000 : 1130;
            SETS.forEach((s, i) => {
              const u = clamp((open - s.go[0]) / (s.go[1] - s.go[0])), [col, row] = wide ? s.at : s.tall, out = soft((u - .3) / .7) * col * W, x = out * side[0], y = out * side[1] - soft((u - .3) / .7) * s.mid;
              const up = soft(u / .62) * row * H + (row ? 0 : 260 * Math.sin(Math.PI * soft(u)) * Math.abs(col));
              parts[i].position.set(x, up, -y); if (i === 3) high.position.copy(parts[i].position);
              s.now = [x, y, up];
            });
            const k = soft(open / .42), rows = wide ? 1 : 2; v.fit({ at: [0, mix(99, 0, k), mix(165, rows * H / 2 + 170, k)], w: mix(wide ? 1720 : 1330, wide ? 4200 : 2620, k), h: mix(1180, wide ? 2250 : 3650, k) }); v.change();
          };
          walked = walk; v.view.az = v.home.az = HOME.az + walk * 360; set();
        },
        drawn(v) {
          label($(".walk .flip"), v); const p = new v.T.Vector3();
          SETS.forEach((s, i) => { const on = clamp((open - s.go[1] + .03) / .03); names[i].style.opacity = on; if (!on) return; let l = 1e9, r = -1e9, y = 0;
            for (let c = 0; c < 8; c++) { const q = v.spot(p.set(s.now[0] + (c & 1 ? s.box.min : s.box.max).x, s.now[1] - (c & 2 ? s.box.min : s.box.max).z, s.now[2] + s.box.min.y)); l = Math.min(l, q[0]); r = Math.max(r, q[0]); y = Math.max(y, q[1]); }
            names[i].style.transform = `translate(${((l + r) / 2).toFixed(1)}px,${(y + 4).toFixed(1)}px) translate(-50%,0)`; });
        } });

      // Scrolling adds to the angle, so a turn by hand stays.
      const go = () => {
        if (viewer) { const d = (walk - walked) * 360; walked = walk; viewer.view.az += d; viewer.home.az = HOME.az + walk * 360; if (d) viewer.look({}); set(); }
        const i = open > .02 ? -1 : SAYS.findLastIndex((s) => walk >= s[0] - 1e-6);
        if (i !== said) { said = i; say.classList.toggle("off", i < 0); if (i >= 0) say.textContent = SAYS[i][1]; }
      };
      if (kit.still) {
        say.innerHTML = SAYS.map((s) => s[1]).join(" "); button.hidden = false;
        kit.on(button, "click", () => { open = open ? 0 : 1; button.textContent = open ? "Put it back together" : "Take it apart"; set(); });
      } else { kit.scrub($(".walk"), (p) => { walk = clamp((p - .02) / .5); open = clamp((p - .56) / .24) * (1 - clamp((p - .91) / .09)); go(); }); go(); }
      flip($(".walk .flip"), () => viewer);

      // The drivetrain on its own, from above and then from below.
      const sec = $(".below"), told = sec.querySelector(".say"); let low = null, at = kit.still ? .8 : 0, went = 0, word = -1, stage = () => {};
      const EL = (p) => mix(20, -52, soft((p - .36) / .28)), AZ = (p) => HOME.az + 75 * soft((p - .4) / .6);
      kit.cad(sec.querySelector("canvas"), { model: "dumper", still: "img/ui/i-concept.webp", under: true, home: { az: AZ(at), el: EL(at) }, floor: 0, reach: 1500, scale: 560, fit: { at: [0, 99, 165], w: 1720, h: 1180 },
        setup(v) {
          low = v; went = at; Object.assign(v.home, { az: AZ(at), el: EL(at) }); v.look({ ...v.home }); const parts = Object.entries(OFF).map(([id, go]) => ({ o: part(v, id), go })); let was = -1;
          stage = () => {
            const wide = sec.querySelector("canvas").clientWidth > sec.querySelector("canvas").clientHeight * 1.05, t = Math.min(at, .4), k = soft((at - .16) / .24);
            if (t !== was) { was = t; for (const { o, go } of parts) { const u = soft((at - go[0]) / (go[1] - go[0])); o.position.y = u * 1500; o.traverse((m) => { if (m.isMesh) m.visible = u < 1; }); } v.fit({ at: [0, mix(99, 0, k), mix(165, 70, k)], w: mix(wide ? 1720 : 1330, wide ? 1420 : 980, k), h: mix(1180, 1050, k) }); v.change(); }
          }; stage();
        },
        drawn: (v) => label(sec.querySelector(".flip"), v) });
      const dive = (p) => {
        at = p; if (low) { low.view.az += AZ(p) - AZ(went); low.view.el += EL(p) - EL(went); went = p; low.home.az = AZ(p); low.home.el = EL(p); low.look({}); stage(); }
        const i = UNDER.findLastIndex((s) => p >= s[0] - 1e-6); if (i !== word) { word = i; told.textContent = UNDER[i][1]; }
      };
      flip(sec.querySelector(".flip"), () => low);
      if (kit.still) told.textContent = UNDER.slice(1).map((s) => s[1]).join(" "); else { kit.scrub(sec, dive); dive(0); }
    }
  };
}
