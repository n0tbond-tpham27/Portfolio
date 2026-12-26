// Chilicola v2, the robot of Lambda Robotics.
// The whole robot appears in ROBOT and LIVE below and nowhere else: swap a file or its size here. work/cad/README.md says how the pictures and models are made.
// The turret is live 3D from the team's CAD: models/chilicola-turret.webp, made by work/cad/turret.py, shown by cad.js.
{
  const LIVE = "chilicola";
  const D = "img/sub/chilicola/";
  const ROBOT = {
    open: { file: "open", w: 1920, h: 1080, alt: "Render of the whole robot in a dark studio: white honeycomb side plates, a yellow honeycomb ramp and red number plates marked 36789, with the turret and its black hood on top." },
    front: { file: "front", w: 1600, h: 1000, alt: "Render of the whole robot from the front: two white rails and a row of yellow rollers below a yellow honeycomb ramp, the turret on top." },
    rear: { file: "rear", w: 1600, h: 1000, alt: "Render of the whole robot from behind: a black sponsor plate, the turret with its yellow collar above it, and yellow flywheels between the plates." },
    wheel: { file: "wheel", w: 1600, h: 1000, alt: "Close render of a yellow mecanum wheel behind a white honeycomb side plate." }
  };
  const INTAKE = { n: 56, dir: "i/" };

  // The turret. Everything in mm, z up, zero on the axis the turret turns about, all measured on the CAD.
  const SERVO = [-41.42, -88.88, 0], ENCODER = [60.42, -58.41, 0], FORK = [0, 58, 21.36], PINION = [0, -1, 21.36], HOOD = [0, 36, 46];   // where the turning parts have their axes
  const MIDDLE = 16, MIN = 8, MAX = 24;                      // how far the hood leans, in degrees
  // Hood angle -> the rest of its drive. The hood's bearings sit 36 mm from its pivot and the fork's 58 mm from its own; both ride in flat grooves of the collar.
  const drive = (tilt) => { const d = (MIDDLE - tilt) * Math.PI / 180, lift = 36 * Math.sin(d), fork = Math.asin(lift / 58); return { d, lift, fork, pinion: fork * 92 / 26 }; };
  // Taking it apart: where each piece goes, and when it moves (0 to 1).
  const APART = {
    hood: [0, 0, 205, 0, .3], carrier: [0, 0, 158, .06, .36], fork: [0, 112, 96, .16, .48], collar: [0, 0, 104, .26, .56],
    servo_mini: [112, 0, 36, .36, .62], bracket_right: [46, 0, 18, .38, .64], pinion: [12, 0, 36, .36, .62], bracket_left: [-46, 0, 18, .38, .64],
    ring_gear: [0, 0, 46, .46, .72], servo_gear: [-34, -26, 40, .54, .78], encoder_gear: [28, -34, 40, .58, .82], encoder_shaft: [28, -34, -22, .62, .86],
    bearing_inner: [0, 0, -58, .66, .92], bearing_outer: [0, 0, -58, .66, .92], clamp_outer: [0, 0, -84, .66, .94], clamp_inner: [0, 0, -106, .68, .96], servo_max: [-34, -26, -62, .72, 1], encoder_body: [28, -34, -72, .72, 1], base: [0, 0, 0, 0, 1]
  };
  const PARTS = [
    [0, "Hood", "Leans 8 to 24 degrees to set how high the ball goes."],
    [.1, "Hood carrier", "Holds the hood on two small bearings, 97 mm apart."],
    [.22, "Shift fork", "Two arms, and at the end a piece of a 92-tooth gear."],
    [.34, "Lift collar", "Slides 10 mm up and down the tube, and turns with it."],
    [.46, "Hood servo", "An Axon Mini, with a pinion of 26 teeth."],
    [.58, "Ring gear", "84 teeth, under a tube 92 mm across."],
    [.68, "Servo gear and encoder gear", "112 teeth and 84 teeth."],
    [.8, "Bearing", "Kaydon KA035XP0: 88.9 mm inside, 101.6 mm outside, 6.35 mm thick."],
    [.9, "Turret servo and encoder", "An Axon Max, and an AndyMark absolute encoder."]
  ];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); }, mix = (a, b, t) => a + (b - a) * t;

  const rig = (v) => {                                       // -> pose(yaw, tilt, open): every piece where it belongs
    const { Vector3, Quaternion } = v.T, X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1), one = new Quaternion(), q = new Quaternion(), c = new Vector3(), at = (a) => c.set(...a);
    const list = Object.keys(APART).map((n) => ({ o: v.parts.get(n), go: APART[n], group: v.parts.get(n).userData.group }));
    return (yaw, tilt, open = 0) => {
      const y = yaw * Math.PI / 180, k = drive(tilt), lift = 78 * soft(open);
      for (const { o, go, group } of list) {
        const p = o.position.set(0, 0, 0), r = o.quaternion.identity();
        const about = (axis, angle, centre) => { r.setFromAxisAngle(axis, angle); p.copy(at(centre)).sub(c.clone().applyQuaternion(r)); };
        if (group === "servo") about(Z, -y * 84 / 112, SERVO); else if (group === "encoder") about(Z, -y, ENCODER);
        else if (group === "fork") about(X, -k.fork, FORK); else if (group === "pinion") about(X, k.pinion, PINION);
        else if (group === "hood") { about(X, -k.d, HOOD); q.setFromAxisAngle(Z, y); r.premultiply(q); p.applyQuaternion(q); }
        else if (group === "ring" || group === "collar") { r.setFromAxisAngle(Z, y); if (group === "collar") p.z = k.lift; }
        if (open) { const u = clamp((open - go[3]) / (go[4] - go[3])), side = soft(u / .7), up = soft((u - (go[1] ? .3 : 0)) / (go[1] ? .7 : 1)); p.x += go[0] * side; p.y += go[1] * side; p.z += go[2] * up + lift; }
      }
      v.change();
    };
  };
  const pic = (k, sizes = "100vw", eager) => { const p = ROBOT[k]; return `<img src="${D + p.file}-s.webp" srcset="${D + p.file}-s.webp 900w, ${D + p.file}.webp ${p.w}w" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${p.alt}"${eager ? "" : ' loading="lazy"'} decoding="async">`; };
  const urls = (s) => Array.from({ length: s.n }, (_, i) => D + s.dir + String(i).padStart(2, "0") + ".webp");

  SUB.chilicola = {
    html: () => `
<article class="all">
  <figure class="open">${pic("open", "100vw", true)}<h2>Chilicola v2</h2></figure>

  <section class="first">
    <p class="big">The robot of Lambda Robotics, an independent first-year FTC team, #36789. I'm the technical lead.</p>
    <div>
      <p>We are building it now. Every picture on this page comes from the CAD, not from a camera. The models you can turn are the CAD itself.</p>
      <p>It has to start each match inside an 18 inch cube (457 mm). In the CAD it is 406 x 428 mm and 404 mm tall, with eight motors and four servos.</p>
      <p>The name comes from a real bee in Chile, <i>Chilicola charizard</i>, which is 4 to 7 mm long and nests in hollow plant stems. The biologist who described it in 2016 took the name from the Pokémon, partly because both have a long snout.</p>
    </div>
  </section>

  <section class="reel">
    <div class="film"><video muted loop playsinline preload="none" poster="${D}film.webp" width="1600" height="900" aria-label="Render film of Chilicola v1: the robot in a dark studio, close views of the intake, camera and gears, then it comes apart, turns to a wireframe and to dots, and ends on the Lambda Robotics name."></video><p class="which">Chilicola v1</p><button type="button" class="stop">Pause</button></div>
    <div class="under"><h3>The v1 film</h3>
      <div><p>We made this for Instagram, in Blender, from the CAD. The robot in it is Chilicola v1. The rest of this page is v2, unless it's marked.</p>
        <p>32 seconds, no sound here. <a href="https://www.instagram.com/lambdarobotics_vn/" target="_blank" rel="noopener">@lambdarobotics_vn on Instagram</a></p></div></div>
  </section>

  <section class="words dark">
    <h3>Pollen goes in at the front</h3>
    <p>The game is BIOBUZZ and the ball is called Pollen: hollow yellow plastic with holes, 71 mm (2.8 in) across.</p>
    <p>The row of rollers has five slanted wheels on each side and three plain ones in the middle. The slanted ones pull the ball in and push it sideways at the same time, so it arrives at the centre wherever it started.</p>
  </section>
  <section class="intake" aria-label="A Pollen ball rolls into the intake as you scroll">
    <div class="hold"><p class="which">Chilicola v1</p><canvas width="1280" height="720" role="img" aria-label="Render of v1: a yellow ball with holes rolls up to the front of the robot and is pulled in under the rollers."></canvas></div>
  </section>
  <section class="words dark last">
    <p>This clip shows Chilicola v1. The robot has changed since then, most of all the turret, but on v2 the intake wheels are still in this order.</p>
  </section>

  <section class="build" aria-label="The turret comes apart as you scroll">
    <div class="hold">
      <div class="side">
        <h3>The turret, in pieces</h3>
        <p>Scroll and it comes apart, then goes back together. Drag it to look around.</p>
        <p class="now"><b></b><span></span></p>
      </div>
      <canvas tabindex="0" role="img" aria-label="Live CAD model of the turret: a black honeycomb base plate with two gears, a yellow collar and a black hood. It comes apart into its pieces and goes back together. Drag or use the arrow keys to look around it."></canvas>
    </div>
  </section>
  <section class="words grey">
    <p>The black parts are printed in PETG-CF, a PETG with chopped carbon fibre in it. The yellow ones are printed too. The three that move the hood are yellow: pinion, fork and collar.</p>
    <p>The ball comes up through the hole in the middle, so nothing can sit on the axis. That is why the turret rides on a wide, thin bearing, 3.5 inches inside and 4 outside.</p>
  </section>

  <section class="aim" aria-label="The turret turns and the hood tilts as you scroll">
    <div class="hold">
      <div class="side">
        <h3>Turn and tilt</h3>
        <p>The servo that tilts the hood never turns with the turret. It lifts a fork, the fork lifts the yellow collar, and the collar tips the hood.</p>
        <p>Two small bearings on the fork run in a groove round the collar, and the collar just spins past them. No wire has to twist, so the turret can turn forever.</p>
        <label><span>Turret <b data-y></b></span><input type="range" min="-180" max="180" step="1" value="0" data-yaw></label>
        <label><span>Hood <b data-h></b></span><input type="range" min="8" max="24" step="0.1" value="16" data-tilt></label>
        <p class="read"><span>Turret servo <b data-s></b></span><span>Hood servo <b data-p></b></span><span>Collar <b data-c></b></span></p>
      </div>
      <canvas tabindex="0" role="img" aria-label="Live CAD model of the assembled turret. Scrolling turns it once round while the hood tilts. Drag the large gear to turn the turret, drag anywhere else or use the arrow keys to look around it."></canvas>
    </div>
  </section>
  <section class="words grey two">
    <p>The large gear is on the turret servo, an Axon Max. It has 112 teeth and the ring under the turret has 84, so the turret turns a third further than the servo. It gets three quarters of the servo's torque, before friction.</p>
    <p>The teeth are module 1, so the pitch circles are 112 mm and 84 mm across and the two centres sit half the sum apart, 98 mm. The gear on the right has 84 teeth as well. It turns the encoder, one for one with the turret.</p>
    <p>The hood servo turns 35 degrees to move the hood through its 16. Its pinion has 26 teeth and drives a piece of a 92-tooth gear on the fork. The collar travels 10 mm from one end to the other.</p>
  </section>

${LIVE ? `
  <figure class="whole live"><canvas tabindex="0" role="img" aria-label="Live model of the whole robot. Drag or use the arrow keys to look around it."></canvas><figcaption>The whole robot, from the CAD. Drag to turn it.</figcaption></figure>` : `
  <figure class="whole">${pic("front")}<figcaption>The whole robot, front.</figcaption></figure>`}
  <section class="drive">
    <figure>${pic("wheel", "(max-width: 760px) 100vw, 62vw")}</figure>
    <div>
      <h3>Four motors, four wheels</h3>
      <p>Each 104 mm mecanum wheel has its own motor. The rollers on its rim sit at 45 degrees, so a wheel pushes diagonally. Turn the four in different directions and the parts you don't want cancel. It can drive sideways without turning.</p>
      <table>
        <caption>From motor to wheel</caption>
        <tr><td>First belt</td><td>20 to 74 teeth</td><td>3.70</td></tr>
        <tr><td>Second belt</td><td>20 to 52 teeth</td><td>2.60</td></tr>
        <tr><td>Both</td><td>3.70 x 2.60</td><td>9.62</td></tr>
      </table>
      <p>So the motor turns 9.62 times for one turn of the wheel. Two small steps fit behind the wheel. One belt doing all of it would need a pulley of about 192 teeth.</p>
      <p>The honeycomb plates are 4 mm aluminium, 418 mm long. The holes take weight out.</p>
    </div>
  </section>

  <figure class="whole">${pic("rear")}<figcaption>And from behind. The two flywheels sit under the turret. Each one carries twenty M8 screws as weights, so it slows down less when a ball takes energy out of it.</figcaption></figure>

  <p class="credit">The intake clip is Lambda Robotics' own render. The other pictures are rendered from the team's CAD, and the models are drawn live from it with three.js (MIT). Servos, encoder, motors, bearings and screws are the makers' own models. The bee: S. K. Monckton, ZooKeys 591, 2016, and the news release that came with it.</p>
</article>`,

    mount(root, kit) {
      const $ = (q) => root.querySelector(q);
      $(".all").classList.toggle("still", kit.still);
      kit.film($(".film video"), $(".film .stop"), D + "film.mp4", D + "film-s.mp4");

      const intake = kit.frames($(".intake canvas"), urls(INTAKE).filter((_, i) => innerWidth > 760 || i % 2 === 0));   // half the pictures on a phone, to save its memory

      // The turret in pieces. `open` runs from 0 (together) to 1 (apart).
      let open = 0, show = () => {};
      const CLOSED = { at: [0, -14, 42], w: 318, h: 262 }, OPEN = { at: [6, 0, 170], w: 440, h: 540 };
      kit.cad($(".build canvas"), { model: "chilicola-turret", bake: true, still: D + "turret-live.webp", home: { az: -62, el: 27 }, fit: CLOSED, scale: 118, floor: -44, reach: 420,
        setup(v) {
          const pose = rig(v); let was = -1;
          show = () => { if (open === was) return; was = open; const k = soft(open / .4), m = (a, b) => mix(a, b, k); v.fit({ at: CLOSED.at.map((a, i) => m(a, OPEN.at[i])), w: m(CLOSED.w, OPEN.w), h: m(CLOSED.h, OPEN.h) }); pose(0, MIDDLE, open); }; show();
        } });
      const name = $(".now b"), size = $(".now span"); let said = -1;
      const say = (t) => { let i = 0; while (i < PARTS.length - 1 && t >= PARTS[i + 1][0]) i++; if (i !== said) { said = i; name.textContent = PARTS[i][1]; size.textContent = PARTS[i][2]; } };
      if (kit.still) { intake.show(.42); open = 1; show(); $(".now").hidden = true; $(".build .side p").textContent = "Drag it to look around."; }
      else {
        kit.scrub($(".intake"), (p) => intake.show(p));
        kit.scrub($(".build"), (p) => { open = clamp((p - .05) / .55) * (1 - clamp((p - .72) / .24)); say(p < .72 ? open : 0); $(".now").classList.toggle("off", p > .74 || p < .03); show(); });
        say(0);
      }

      if (innerWidth <= 760) {                              // a phone has no room for the explanation beside the sliders: it goes above
        const box = document.createElement("section"); box.className = "words grey"; box.append(...root.querySelectorAll(".aim .side > h3, .aim .side > p:not(.read)")); $(".aim").before(box);
      }

      // Aiming. Scrolling turns the turret once and moves the hood through its range; a hand on the gear or the sliders adds to that.
      const out = (k) => $(`[data-${k}]`), Y = out("y"), H = out("h"), S = out("s"), P = out("p"), C = out("c"), yawBar = out("yaw"), tiltBar = out("tilt");
      const wrap = (a) => a - Math.round(a / 360) * 360, sign = (x, n) => (Math.abs(x) < .5 / 10 ** n ? 0 : x).toFixed(n).replace("-", "\u2212");
      let path = 0, handYaw = 0, handTilt = 0, viewer = null, pose = null; const is = { yaw: 0, tilt: MIDDLE };
      const want = () => ({ yaw: soft(clamp((path - .04) / .92)) * 360 + handYaw, tilt: clamp(MIDDLE - 8 * Math.sin(soft(clamp((path - .04) / .92)) * 2 * Math.PI) + handTilt, MIN, MAX) });
      const draw = () => {
        const k = drive(is.tilt), y = wrap(is.yaw); Y.textContent = sign(y, 0) + "°"; H.textContent = is.tilt.toFixed(1) + "°"; S.textContent = sign(-is.yaw * 84 / 112, 0) + "°"; P.textContent = sign(k.pinion * 180 / Math.PI, 1) + "°"; C.textContent = sign(k.lift, 1) + " mm";
        yawBar.value = y; tiltBar.value = is.tilt; yawBar.setAttribute("aria-valuetext", Y.textContent); tiltBar.setAttribute("aria-valuetext", H.textContent); pose?.(is.yaw, is.tilt);
      };
      const go = () => { if (kit.still || !viewer) { Object.assign(is, want()); draw(); } viewer?.change(); };
      // Which gear is under the pointer: the gears are flat discs, their top 6.5 mm up. The turret in front of them wins.
      const plane = (ray) => { const { origin: o, direction: d } = ray.ray, k = (6.5 - o.y) / d.y; return { k, x: o.x + d.x * k, y: -(o.z + d.z * k) }; };
      const under = (ray) => {
        const { k, x, y } = plane(ray), g = [[SERVO, 57, -.75], [ENCODER, 43, -1]].find(([c, r]) => Math.hypot(x - c[0], y - c[1]) < r + 2); if (!g || k < 0) return null;
        const { origin: o, direction: d } = ray.ray, t = -o.x * d.x + (45 - o.y) * d.y - o.z * d.z; if (t < k && Math.hypot(o.x + d.x * t, o.y + d.y * t - 45, o.z + d.z * t) < 50) return null;
        return { c: g[0], ratio: g[2], a: Math.atan2(y - g[0][1], x - g[0][0]) };
      };
      kit.cad($(".aim canvas"), { model: "chilicola-turret", bake: true, still: D + "turret-live.webp", home: { az: -62, el: 31 }, fit: { at: [0, -14, 42], w: 312, h: 262 }, scale: 118, floor: -44, reach: 420,
        setup(v) { viewer = v; pose = rig(v); Object.assign(is, want()); draw(); },
        drive(v, now, dt) {
          const w = want(), a = w.yaw - is.yaw, b = w.tilt - is.tilt; if (!a && !b) return false; const k = 1 - Math.exp(-dt / 55);
          is.yaw = Math.abs(a) < .02 ? w.yaw : is.yaw + a * k; is.tilt = Math.abs(b) < .004 ? w.tilt : is.tilt + b * k; draw(); return true;
        },
        over: (v, ray) => (under(ray) ? "grab" : "move"),
        grab(v, ray) {
          const g = under(ray); if (!g) return null; let last = g.a;
          return { move(r) { const p = plane(r), a = Math.atan2(p.y - g.c[1], p.x - g.c[0]), d = wrap((a - last) * 180 / Math.PI); last = a; handYaw += clamp(d, -40, 40) / g.ratio; go(); }, end() {} };
        } });
      kit.on(yawBar, "input", () => { handYaw += wrap(+yawBar.value - want().yaw); go(); });
      kit.on(tiltBar, "input", () => { handTilt = 0; handTilt = +tiltBar.value - want().tilt; go(); });
      if (!kit.still) kit.scrub($(".aim"), (p) => { path = p; go(); });
      draw();
      if (LIVE) kit.cad($(".live canvas"), { model: LIVE, home: { az: -60, el: 22 }, still: D + "front.webp" });
    }
  };
}
