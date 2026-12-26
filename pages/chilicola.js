// Chilicola v2, the robot of Lambda Robotics.
// The whole robot appears in ROBOT below and nowhere else: swap a file or its size here.
// The turret sequences come from work/chilicola/ (README.txt there says how to render them again).
{
  const D = "img/sub/chilicola/";
  const ROBOT = {
    sunset: { file: "sunset", w: 1920, h: 1080, alt: "Render of the whole robot from behind at sunset: black honeycomb side plates, yellow wheels and flywheels, and the turret's square hood on top." },
    front: { file: "front", w: 1600, h: 1000, alt: "Render of the whole robot from the front: a yellow ramp above a row of grey rollers, black honeycomb chassis, turret on top." },
    rear: { file: "rear", w: 1600, h: 1000, alt: "Render of the whole robot from behind: the hubs behind a flat black plate, a battery lead, the turret on top." },
    wheel: { file: "wheel", w: 1600, h: 1000, alt: "Close render of a yellow mecanum wheel behind a black honeycomb side plate." },
    turret0: { file: "turret0", w: 1600, h: 1000, alt: "Render straight down on the turret, hood pointing forward, with the large and the small gear beside it." },
    turret60: { file: "turret60", w: 1600, h: 1000, alt: "The same view with the hood turned 60 degrees." }
  };
  // Turret sequences: how many pictures, and what they show.
  const BUILD = { n: 40, dir: "b/" }, AIM = { n: 49, dir: "a/", step: 1.5 }, INTAKE = { n: 56, dir: "i/" };
  // When each part leaves the floor (0 to 1), and what it is. Sizes are measured on the print files.
  const PARTS = [
    [0, "Bearing outer clamp ring", "114 mm across, 4.3 mm thick"],
    [.02, "Bearing inner clamp ring", "92 mm across, 2.4 mm thick"],
    [.13, "Ring gear", "84 teeth, 92 mm across the collar, 28 mm tall"],
    [.27, "Left side plate", "104 x 107 mm, 10 mm thick at the flange"],
    [.36, "Right side plate", "The same plate, mirrored"],
    [.49, "Deflector", "100 x 102 mm"],
    [.63, "Servo gear", "112 teeth, 114 mm across, 5.7 mm thick"],
    [.76, "Encoder gear", "84 teeth, 86 mm across, 5.7 mm thick"],
    [.87, "Retaining cap", "18 mm across, 2 mm thick"]
  ];
  const pic = (k, sizes = "100vw", eager) => { const p = ROBOT[k]; return `<img src="${D + p.file}-s.webp" srcset="${D + p.file}-s.webp 900w, ${D + p.file}.webp ${p.w}w" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${p.alt}"${eager ? "" : ' loading="lazy"'} decoding="async">`; };
  const urls = (s) => Array.from({ length: s.n }, (_, i) => D + s.dir + String(i).padStart(2, "0") + ".webp");

  SUB.chilicola = {
    html: () => `
<article class="all">
  <figure class="open">${pic("sunset", "100vw", true)}<h2>Chilicola v2</h2></figure>

  <section class="first">
    <p class="big">The robot of Lambda Robotics, an independent first-year FTC team, #36789. I'm the technical lead.</p>
    <div>
      <p>We are building it now. Every picture on this page is a render of the CAD, not a photograph.</p>
      <p>It has to start each match inside an 18 inch cube (457 mm). The parts list from 9 December has 92 printed pieces, 70 cut or turned from aluminium, 17 belts, 8 motors and 3 servos.</p>
      <p>The name comes from a real bee in Chile, <i>Chilicola charizard</i>, which is 4 to 7 mm long and nests in hollow plant stems. The biologist who described it in 2016 took the name from the Pokémon, partly because both have a long snout.</p>
    </div>
  </section>

  <section class="words dark">
    <h3>Pollen goes in at the front</h3>
    <p>The game is BIOBUZZ and the ball is called Pollen: hollow yellow plastic with holes, 71 mm (2.8 in) across.</p>
    <p>The row of rollers has five slanted wheels on each side and three plain ones in the middle. The slanted ones pull the ball in and push it sideways at the same time, so it arrives at the centre wherever it started.</p>
  </section>
  <section class="intake" aria-label="A Pollen ball rolls into the intake as you scroll">
    <div class="hold"><canvas width="1280" height="720" role="img" aria-label="Render: a yellow ball with holes rolls up to the front of the robot and is pulled in under the rollers."></canvas></div>
  </section>
  <section class="words dark last">
    <p>The motor for this is rated 1,620 rpm. One belt goes from its 50-tooth pulley to a 28-tooth one on the roller behind. A second goes from there, 34 to 44 teeth, to the front roller, which ends up at about 2,235 rpm. On a 48 mm wheel that is 5.6 m/s at the rim, unloaded and on paper.</p>
  </section>

  <section class="build" aria-label="The turret goes together as you scroll">
    <div class="hold">
      <div class="side">
        <h3>The turret, off the print bed</h3>
        <p>Nine printed parts, each lying on the face it was printed on.</p>
        <p class="now"><b></b><span></span></p>
      </div>
      <canvas width="1200" height="1040" role="img" aria-label="Render from the print files: nine black printed parts lie on the floor, then rise one by one and close up into the turret."></canvas>
    </div>
  </section>
  <section class="words grey">
    <p>The base plate, the bearing between the clamp rings and the servo are left out so you can see the rest. The two round pegs are stand-ins for the shafts.</p>
    <p>The parts are black PETG-CF, a PETG with chopped carbon fibre in it. The parts list asks for plain PETG or nylon in the gears, printed solid at the teeth.</p>
  </section>

  <section class="aim">
    <div class="side">
      <h3>Aim it</h3>
      <p>Drag sideways. The large gear is on the servo and has 112 teeth. The ring under the hood has 84.</p>
      <p class="read"><span>Servo <b data-s></b></span><span>Hood <b data-h></b></span><span>Teeth passed <b data-t></b></span></p>
    </div>
    <canvas width="1200" height="1040" tabindex="0" role="slider" aria-label="Turret angle" aria-valuemin="-36" aria-valuemax="36" aria-valuenow="0" aria-valuetext="0 degrees"></canvas>
  </section>
  <section class="words grey two">
    <p>The same number of teeth has to pass the meeting point on both gears. 112 / 84 is 4/3, so the hood turns a third further than the servo, and faster by the same amount. It pays in torque: the hood gets three quarters of what the servo gives, before friction.</p>
    <p>The teeth are module 1, so the pitch circles are 112 mm and 84 mm across and the two centres sit half the sum apart, 98 mm. The gear on the right has 84 teeth as well. It carries the angle sensor, so the sensor turns one for one with the hood.</p>
    <p>The white dabs are only in the render. They start next to each other. Drag, and watch the one on the ring get ahead.</p>
  </section>

  <section class="pair">
    <figure>${pic("turret0", "(max-width: 760px) 100vw, 50vw")}</figure>
    <figure>${pic("turret60", "(max-width: 760px) 100vw, 50vw")}</figure>
    <p>The same turret in the whole robot, from straight above: hood forward, then turned 60 degrees. The ball comes up through the hole in the middle, so nothing can sit on the axis. That is why it rides on a wide, thin bearing, 3.5 inches inside and 4 outside.</p>
  </section>

  <figure class="whole">${pic("front")}<figcaption>The whole robot, front.</figcaption></figure>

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

  <figure class="whole">${pic("rear")}<figcaption>And from behind. The yellow wheels under the turret are the two flywheels. Each is belted 24 to 48 teeth, so it turns at half its motor's speed. Twenty steel rods in each one add weight, so it slows down less when a ball takes energy out of it.</figcaption></figure>

  <p class="credit">Whole-robot pictures and the intake clip are Lambda Robotics' own renders. The turret sequences were rendered for this page from the print files, lit with a Poly Haven studio (CC0). The bee: S. K. Monckton, ZooKeys 591, 2016, and the news release that came with it.</p>
</article>`,

    mount(root, kit) {
      const $ = (q) => root.querySelector(q);
      $(".all").classList.toggle("still", kit.still);

      const intake = kit.frames($(".intake canvas"), urls(INTAKE).filter((_, i) => innerWidth > 760 || i % 2 === 0));   // half the pictures on a phone, to save its memory
      const build = kit.frames($(".build canvas"), urls(BUILD));
      const aim = kit.frames($(".aim canvas"), urls(AIM));

      const name = $(".now b"), size = $(".now span"); let said = -1;
      const say = (t) => {
        let i = 0; while (i < PARTS.length - 1 && t >= PARTS[i + 1][0]) i++;
        if (i !== said) { said = i; name.textContent = PARTS[i][1]; size.textContent = PARTS[i][2]; }
      };
      if (kit.still) { intake.show(.42); build.show(1); say(1); $(".now").hidden = true; }
      else {
        kit.scrub($(".intake"), (p) => intake.show(p));
        kit.scrub($(".build"), (p) => { const t = Math.min(1, Math.max(0, (p - .06) / .84)); build.show(t); say(t); });
        say(0);
      }

      // Aiming. The hood follows the hand with a limited speed, so the teeth never jump.
      const cv = $(".aim canvas"), half = (AIM.n - 1) / 2, max = half * AIM.step;
      const S = $("[data-s]"), H = $("[data-h]"), T = $("[data-t]");
      const deg = (v) => (Math.abs(v) < .05 ? "0.0" : Math.abs(v).toFixed(1)) + "°";
      const way = (v) => Math.abs(v) < .05 ? "" : v > 0 ? " right" : " left";
      let want = 0, is = 0, held = null, from = 0, at = 1e9;
      const draw = () => {
        const i = Math.round(is / AIM.step); if (i === at) return; at = i;
        const h = i * AIM.step; aim.at(half + i);
        H.textContent = deg(h) + way(h); S.textContent = deg(h * 84 / 112) + way(-h); T.textContent = (Math.abs(h) / 360 * 84).toFixed(1);
        cv.setAttribute("aria-valuenow", h.toFixed(1)); cv.setAttribute("aria-valuetext", `Hood ${deg(h)}${way(h)}, servo ${deg(h * .75)}${way(-h)}`);
      };
      const wake = kit.loop(cv, (now, dt) => {
        const gap = want - is; if (Math.abs(gap) < .02) { is = want; draw(); return false; }
        const step = Math.min(Math.abs(gap) * (1 - Math.exp(-dt / 60)) + .01, dt * .2);
        is += Math.sign(gap) * Math.min(step, Math.abs(gap)); draw();
      });
      const to = (v) => { want = Math.min(max, Math.max(-max, v)); if (kit.still) is = want; draw(); wake(); };
      let perPx = .3;
      kit.on(cv, "pointerdown", (e) => { held = e.pointerId; from = e.clientX; cv.setPointerCapture(held); perPx = 2 * max / (cv.clientWidth * .7); cv._w = want; cv.classList.add("held"); });
      kit.on(cv, "pointermove", (e) => { if (e.pointerId === held) to(cv._w + (e.clientX - from) * perPx); });
      const drop = (e) => { if (e.pointerId === held) { held = null; cv.classList.remove("held"); } };
      kit.on(cv, "pointerup", drop); kit.on(cv, "pointercancel", drop);
      kit.on(cv, "keydown", (e) => {
        const k = { ArrowLeft: -AIM.step, ArrowDown: -AIM.step, ArrowRight: AIM.step, ArrowUp: AIM.step, PageDown: -15, PageUp: 15 }[e.key];
        if (k) to(want + k); else if (e.key === "Home") to(-max); else if (e.key === "End") to(max); else return;
        e.preventDefault();
      });
      draw();
    }
  };
}
