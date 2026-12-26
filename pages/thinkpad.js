// ThinkPads. One licensed photograph of an X220 in pieces is cut into its parts, and scrolling puts the
// laptop together on a canvas. The last part is the seven-row keyboard, which then works, wrong keys included.
{
  const DIR = "img/sub/thinkpad/";

  // Units are 1/1000 of the photograph's width (about 0.98 mm). box: where the part lies in its cut-out;
  // from/to: how far it is moved, before and after. t: when it travels, in fractions of the scroll.
  const PARTS = [
    { id: "lid",   box: [350.0, 354.43, 305.73, 214.58], from: [-3, -290],  to: [-3, -290],  k: .985 },
    { id: "panel", box: [668.49, 42.97, 299.74, 173.18],  from: [8, 0],      to: [-317, 39],  t: [.05, .14] },
    { id: "bezel", box: [348.18, 37.24, 306.51, 212.76],   from: [0, 302],    to: [-1, 29],    t: [.15, .24] },
    { id: "base",  box: [17.97, 254.95, 313.54, 206.25],   from: [0, 0],      to: [325, 29],   t: [.25, .34] },
    { id: "board", box: [22.92, 34.9, 210.16, 191.15],    from: [40, 0],     to: [323, 244],  t: [.35, .43] },
    { id: "frame", box: [667.97, 241.93, 317.19, 143.23], from: [0, 0],      to: [-327, 37],  t: [.45, .53] },
    { id: "palm",  box: [28.91, 493.49, 306.25, 75.26],    from: [0, 0],      to: [318, -78],  t: [.55, .63] },
    { id: "kb",    box: [669.79, 398.96, 303.39, 161.2],  from: [0, 0],      to: [-322, -107], t: [.65, .77] }
  ];
  const HEADS = [0, .05, .15, .25, .35, .45, .55, .65, .86];   // when each caption takes over
  const STEPS = [
    ["An X220, in pieces", "The laptop the keyboard comes from. Not mine. Every part here is cut from one photograph. Scroll and it goes back together."],
    ["Screen", "12.5 inches, 1366 x 768. The X230 has the same size and the same number of pixels."],
    ["Screen bezel", "One thin frame. It holds the edges down and leaves a hole for the camera."],
    ["Bottom case", "Magnesium alloy. The battery slides into the long bay at the back."],
    ["Board and fan", "The square metal frame is where the processor sits, on the other side. The fan blows out through the left edge."],
    ["Keyboard bezel", "The frame the keyboard drops into. The round pattern on the right sits over the drive."],
    ["Palm rest", "An X220 palm rest also fits an X230. That is the easy way to make room for the old keyboard."],
    ["Keyboard", "It hooks in at the front edge and drops at the back. The three mouse buttons come with it."]
  ];

  const SWAP = [
    ["An X230", "The X230 came with six flat rows, 84 keys on the US layout. This one is somebody else's: German, with its Delete key broken off."],
    ["Out", "Two screws from underneath, push the keyboard toward the screen, lift, unplug. The inside shown here belongs to an X220. An X230 is laid out much the same."],
    ["In", "The X220 keyboard, from the year before. Seven rows, 89 keys, blue Enter. This is what I did to my X230. The picture is not mine, it is two photographs joined."]
  ];

  // The keys, measured on the photograph. [name, x0, y0, x1, y1] in the crop they were measured in.
  const KEYS = [];
  const row = (y0, y1, xs, names) => names.forEach((n, i) => KEYS.push([n, xs[i], y0, xs[i + 1], y1]));
  const one = (n, x0, y0, x1, y1) => KEYS.push([n, x0, y0, x1, y1]);
  one("Esc", 101, 71, 147, 147);
  [["F1", 160], ["F2", 207], ["F3", 255], ["F4", 302], ["F5", 362], ["F6", 410], ["F7", 458], ["F8", 505], ["F9", 564], ["F10", 612], ["F11", 660], ["F12", 708]].forEach(([n, x]) => one(n, x, 116, x + 47, 149));
  [["PrtSc", 564], ["ScrLk", 612], ["Pause", 660], ["Insert", 708]].forEach(([n, x]) => one(n, x, 87, x + 47, 117));
  one("Delete", 768, 89, 815, 152);
  one("Home", 816, 90, 862, 121); one("PgUp", 863, 91, 908, 121); one("End", 816, 121, 862, 153); one("PgDn", 863, 121, 908, 154);
  row(153, 207, [101, 153, 208, 262, 316, 370, 425, 479, 533, 586, 640, 694, 748, 802, 907], ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "Backspace"]);
  row(208, 262, [101, 180, 235, 289, 343, 397, 451, 505, 558, 612, 666, 720, 774, 828, 907], ["Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"]);
  row(263, 318, [101, 191, 247, 301, 355, 409, 463, 517, 571, 624, 678, 732, 787, 908], ["Caps Lock", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "Enter"]);
  row(319, 374, [101, 218, 273, 328, 382, 436, 490, 544, 598, 652, 706, 762, 909], ["Left Shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "Right Shift"]);
  row(375, 432, [101, 154, 220, 265, 320, 600, 652, 706, 762], ["Fn", "Left Ctrl", "Windows", "Left Alt", "Space", "Right Alt", "Menu", "Right Ctrl"]);
  one("Back", 766, 386, 814, 425); one("Up", 814, 386, 862, 425); one("Forward", 862, 386, 910, 425);
  one("Left", 766, 426, 814, 463); one("Down", 814, 426, 862, 463); one("Right", 862, 426, 911, 463);
  const MAP = {};                                               // to pixels of kb.webp
  for (const [n, x0, y0, x1, y1] of KEYS) {
    const X = (v) => v / .72 + 2457 - 2572, Y = (v) => v / .72 + 1450 - 1532;
    MAP[n] = [X(x0), Y(y0), X(x1) - X(x0), Y(y1) - Y(y0)];
  }

  // What an X230 with its original firmware reads from this keyboard (thinkwiki.org). null: nothing at all.
  const WRONG = { PrtSc: null, ScrLk: null, Pause: null, Insert: null, Home: null, F10: null,
    Delete: "Home", PgUp: "Delete", PgDn: "Insert", Menu: "PrtSc", Back: "PgUp", Forward: "PgDn" };

  const CODES = { Backquote: "`", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Backslash: "\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/",
    CapsLock: "Caps Lock", ShiftLeft: "Left Shift", ShiftRight: "Right Shift", ControlLeft: "Left Ctrl", ControlRight: "Right Ctrl", AltLeft: "Left Alt", AltRight: "Right Alt", MetaLeft: "Windows",
    ContextMenu: "Menu", PageUp: "PgUp", PageDown: "PgDn", PrintScreen: "PrtSc", ScrollLock: "ScrLk", ArrowUp: "Up", ArrowDown: "Down", ArrowLeft: "Left", ArrowRight: "Right" };
  const codeName = (c) => CODES[c] || (/^(Key|Digit)/.test(c) ? c.slice(-1) : MAP[c] ? c : null);

  const LIDS = [["t420", "T420", "2011", "340.5 x 233 x 30.5 mm", "about 2.24 kg"], ["t480", "T480", "2018", "336.6 x 232.5 x 19.95 mm", "from 1.58 kg"], ["x230", "X230", "2012", "305 x 206.5 x 26.6 mm", "from 1.34 kg"]];
  const JOBS = [
    ["Keyboard", ["Battery"]],
    ["Screen", ["Battery", "Base cover", "Screen bezel"]],
    ["Chassis", ["Battery", "SIM card", "Base cover", "Memory", "Drive", "WWAN card", "Wi-Fi card", "Keyboard", "Coin cell", "Speakers", "Built-in battery", "Smart card reader", "I/O and network brackets", "Fan", "System board", "Power button card", "Fingerprint reader card", "NFC module", "Screen, whole"]]
  ];
  const BOOT = [
    ["bootblock", "The first few instructions. Just enough to find the rest."],
    ["romstage", "Turns the memory on. Until now there was none to use."],
    ["ramstage", "Finds the hardware and sets it up."],
    ["payload", "Coreboot is finished. It hands over to a small program such as SeaBIOS, which starts Linux."]
  ];

  const crop = (n) => { const [x, y, w, h] = MAP[n]; return `<i style="aspect-ratio:${w.toFixed(1)}/${h.toFixed(1)};--w:${w.toFixed(1)};background-size:${(1165 / w * 100).toFixed(2)}% auto;background-position:${(x / (1165 - w) * 100).toFixed(2)}% ${(y / (619 - h) * 100).toFixed(2)}%"></i>`; };

  SUB.thinkpad = {
    html: () => `
<header class="top"><h2>ThinkPads</h2>
  <div class="prose"><p>Three old ones, bought used and rebuilt for fun: an X230, a T480 and a T420. I tried a lot of Linux distributions on all three, Archcraft and Garuda among them.</p></div>
</header>

<section class="change" aria-label="An X230 gets the X220 keyboard">
  <div class="stick">
    <div class="words"><ol>${SWAP.map(([h, t], i) => `<li data-at="${[0, .16, .56][i]}"><h3>${h}</h3><p>${t}</p></li>`).join("")}</ol></div>
    <div class="view"><div class="x230">
      <img class="body" src="img/ui/x230.webp" width="1920" height="1450" decoding="async" alt="An open ThinkPad X230 on white with its keyboard taken out.">
      <div class="unit old"><img class="sh" src="${DIR}x230-old-sh.webp" alt="" decoding="async"><img src="${DIR}x230-old.webp" width="1460" height="500" decoding="async" alt="The X230's own six-row keyboard, German layout."></div>
      <div class="unit new"><img class="sh" src="${DIR}x230-new-sh.webp" alt="" decoding="async"><img src="${DIR}x230-new.webp" width="1460" height="500" decoding="async" alt="The seven-row X220 keyboard with a blue Enter key."></div>
    </div></div>
  </div>
</section>

<section class="two swap">
  <div><h3>What the swap takes</h3>
  <figure class="back5"><div>${["ScrLk", "Pause", "Menu", "Back", "Forward"].map(crop).join("")}</div>
    <figcaption>89 minus 84 is these five: Scroll Lock, Pause, Menu, and page back and forward beside the up arrow.</figcaption></figure>
  </div>
  <div class="prose">
    <p>It is a well known swap and this is how it is usually done. The X220 keyboard has five thick tabs along its front edge where the X230's has four thin ones, so you file the tabs, or widen the slots, or use an X220 palm rest.</p>
    <p>Then you cover pins 25, 27 and 29 on the connector with tape. The X220 keyboard joins them inside. On the X230, 25 is a 5 volt supply and 27 is ground, so without the tape the supply shorts through the keyboard cable.</p>
    <p>Last, some keys come out wrong, because a small chip on the board reads the keyboard and it still expects the old one. Try it below.</p>
  </div>
</section>

<section class="build" aria-label="An X220 put together from its parts">
  <div class="stick">
    <div class="words"><ol>${STEPS.map(([h, t], i) => `<li data-at="${HEADS[i]}"><h3>${h}</h3><p>${t}</p></li>`).join("")}
      <li class="try" data-at="${HEADS[STEPS.length]}"><h3>Now press a key</h3>
        <p>This is what an X230 makes of it. It still expects its old keyboard, so twelve keys do the wrong thing or nothing.</p>
        <p class="keys">${Object.keys(WRONG).map((k) => `<button type="button" data-key="${k}">${k}</button>`).join(" ")}</p>
        <p class="fw"><button type="button" data-fw="0" aria-pressed="true">Original firmware</button> <button type="button" data-fw="1" aria-pressed="false">Patched firmware</button></p>
      </li></ol></div>
    <div class="table"><canvas role="img" aria-label="The parts of a ThinkPad X220 on a wooden table, seen from above. They assemble into an open laptop with a seven-row keyboard."></canvas>
      <div class="lcd" aria-live="polite"><p></p><p></p></div></div>
  </div>
</section>

<section class="two chips">
  <figure><img src="${DIR}ec.webp" width="1306" height="1306" loading="lazy" decoding="async" alt="A square black chip marked SMSC MEC1619L on a green circuit board."><figcaption>The chip that reads the keys on an X230, called the embedded controller. There is a free patch that teaches it the seven-row layout. After that everything works except Fn+F3 and Fn+F12. The Caps Lock light never comes on, because the X230 has no hardware for one.</figcaption></figure>
  <figure><img src="${DIR}cpu.webp" width="1306" height="979" loading="lazy" decoding="async" alt="A processor with a bare black die, soldered to a green circuit board."><figcaption>An X230 processor, a Core i5-3230M here. There is no socket. It is soldered down, so a faster processor means a whole new motherboard. I did that to mine. Neither of these chips is from my laptop.</figcaption></figure>
</section>

<section class="t480">
  <figure><img src="${DIR}t480.webp" width="1300" height="1362" loading="lazy" decoding="async" alt="An open ThinkPad T480 on a black table, lock screen showing 2:28, with part of a white printed robot arm in front of it."><figcaption>My T480, working, behind the robot arm, 27 June.</figcaption></figure>
  <div>
    <h3>T480</h3>
    <div class="prose"><p>It arrived broken. I replaced the screen, the keyboard, the chassis and more.</p>
    <p>These are not equal jobs. This is what Lenovo's service manual has you take out before you reach each one.</p></div>
    <div class="jobs">${JOBS.map(([n, l]) => `<div><h4>${n}</h4><ol>${l.map((x) => `<li>${x}</li>`).join("")}</ol></div>`).join("")}</div>
  </div>
</section>

<section class="two t420">
  <div><h3>T420</h3>
  <figure class="chip"><img src="${DIR}bios.webp" width="1103" height="718" loading="lazy" decoding="async" alt="Close view of an eight-legged black memory chip on a green circuit board, beside a strip of amber tape."><figcaption>The chip with eight legs, on the left, holds the firmware. This is on an X220 board, not mine. The T420 uses the same kind.</figcaption></figure>
  </div>
  <div class="prose">
    <p>This one got a new display and coreboot.</p>
    <p>Coreboot replaces the maker's firmware, the first code a computer runs. It sets up the memory and the hardware and then gets out of the way. It is free software, so you can read what your laptop does before it starts.</p>
    <p>On a T420 it lives in an 8 MB chip under the magnesium frame. The factory firmware won't let itself be overwritten, so the first time you take out the whole board and write to the chip with a separate programmer.</p>
    <p>Then, every time you press the power button, this happens in order:</p>
    <ol class="boot">${BOOT.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join("")}</ol>
  </div>
</section>

<section class="lids" aria-label="The three laptops at the same scale">
  <div class="stick">
    <h3>All three, same scale</h3>
    <div class="pile">${LIDS.map(([id, n]) => `<img class="lid-${id}" src="${DIR}${id}-top.webp" width="1040" height="754" decoding="async" alt="${n}, closed, from above. Plain render.">`).join("")}</div>
    <table><tbody>${[...LIDS].reverse().map(([id, n, y, s, w]) => `<tr><th scope="row">${n}</th><td>${y}</td><td>${s}</td><td>${w}</td><td class="edge"><img src="${DIR}${id}-front.webp" width="1040" height="130" decoding="async" alt="${n} from the front edge"></td></tr>`).join("")}</tbody></table>
  </div>
</section>

<section class="credits">
  <p>The laptop shapes above are plain renders at Lenovo's published sizes, not photographs. Thickness is at the thickest point.</p>
  <p>Pictures from Wikimedia Commons, all <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. X230: "<a href="https://commons.wikimedia.org/wiki/File:ThinkPad_X230-9670.jpg">ThinkPad X230-9670</a>", "<a href="https://commons.wikimedia.org/wiki/File:ThinkPad_X230_-_SMSC_MEC1619L-AJZP_on_motherboard-0991.jpg">SMSC MEC1619L-AJZP on motherboard</a>" and "<a href="https://commons.wikimedia.org/wiki/File:ThinkPad_X230_-_Intel_microprocessor_Core_i5-3230M_(SR0WX)-0988.jpg">Intel microprocessor Core i5-3230M</a>" by Raimond Spekking. X220: "<a href="https://commons.wikimedia.org/wiki/File:Disassembled_Lenovo_ThinkPad_X220_with_components_laid_out.jpg">Disassembled Lenovo ThinkPad X220 with components laid out</a>" by Siarhei V and "<a href="https://commons.wikimedia.org/wiki/File:BIOS_chip_MXIC_25L6406E_on_a_ThinkPad_X220_motherboard_(FRU_04W3286).jpg">BIOS chip MXIC 25L6406E on a ThinkPad X220 motherboard</a>" by Siarhei Besarab. I cut the X220 parts out, moved them, and set the keyboard into the X230 picture. Those versions are under the same licence. The X230 lying by the tape is "ThinkPad X230-9670" again, with that keyboard, turned to the angle of the floor. Wood: Poly Haven, CC0. The T480 photo is mine.</p>
  <p>Key table and swap: <a href="https://www.thinkwiki.org/wiki/Install_Classic_Keyboard_on_xx30_Series_ThinkPads">ThinkWiki</a> and <a href="https://github.com/hamishcoleman/thinkpad-ec">thinkpad-ec</a>. Firmware: <a href="https://doc.coreboot.org/mainboard/lenovo/t420.html">coreboot documentation</a>.</p>
</section>`,

    mount(root, kit) {
      const $ = (s) => root.querySelector(s);
      const build = $(".build"), table = $(".table"), canvas = $("canvas"), lcd = $(".lcd"), steps = [...root.querySelectorAll(".build li")];
      const ctx = canvas.getContext("2d");
      const pics = {}; let dead = false, ready = false, W = 0, H = 0, D = 1, p = kit.still ? 1 : 0, patched = false, step = -1, live = false;
      let last = "Delete";
      const down = new Map();                                    // key -> { to, v }
      const ease = (t) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      const part = (a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
      const KB = PARTS[7], kbAt = [KB.box[0] + KB.to[0], KB.box[1] + KB.to[1]];
      let cam = { x: 500, y: 295, s: 1 };

      const camera = () => {
        const wide = W > 620;
        const s0 = Math.min(W / 1000, H / 575), s1 = Math.min(W / 335, H / 470), s2 = wide ? Math.min(W / 345, H / 262) : W / 178;
        const a = ease(part(.03, .30)), b = ease(part(.79, .92));
        const mix = (u, v, w) => { const m = u * (v / u) ** a; return m * (w / m) ** b; };
        const s = mix(s0, s1, s2);
        const x2 = wide ? 499 : kbAt[0] + 303 - 86, y2 = wide ? kbAt[1] + 161 + 22 - H / s2 / 2 : kbAt[1] + 161 + 14 - H / s2 / 2;
        const y1 = 281;
        cam = { s, x: 500 + (x2 - 500) * b, y: 295 + (y1 - 295) * a + (y2 - y1) * b };
      };

      const draw = () => {
        if (!ready || dead || !W) return;
        camera();
        const { s, x, y } = cam, k = s * D;
        ctx.setTransform(k, 0, 0, k, (W / 2 - x * s) * D, (H / 2 - y * s) * D);
        const L = x - W / s / 2, T = y - H / s / 2, R = x + W / s / 2, B = y + H / s / 2, tile = 620;
        for (let i = Math.floor(L / tile); i * tile < R; i++) for (let j = Math.floor(T / tile); j * tile < B; j++) ctx.drawImage(pics.wood, i * tile, j * tile, tile + .4, tile + .4);
        for (const it of PARTS) {
          const q = it.t ? ease(part(...it.t)) : 1, up = it.t ? Math.sin(Math.PI * q) : 0;
          const [bx, by, bw, bh] = it.box, dx = it.from[0] + (it.to[0] - it.from[0]) * q, dy = it.from[1] + (it.to[1] - it.from[1]) * q;
          const z = (it.k || 1) * (1 + .07 * up), w = bw * z, h = bh * z, X = bx + dx - (w - bw) / 2, Y = by + dy - (h - bh) / 2;
          const pad = 24 * z, off = 2 + 20 * up;
          ctx.globalAlpha = .62 - .3 * up;
          ctx.drawImage(pics[it.id + "-sh"], X - pad + off * .5 - 6 * up, Y - pad + off - 6 * up, w + 2 * pad + 12 * up, h + 2 * pad + 12 * up);
          ctx.globalAlpha = 1;
          ctx.drawImage(pics[it.id], X, Y, w, h);
        }
        if (p > .77) for (const [n, d] of down) if (d.v > .01) {   // a pressed key: its own piece of the photo, lower and darker
          const [kx, ky, kw, kh] = MAP[n], u = 303.39 / 1165, X = kbAt[0] + kx * u, Y = kbAt[1] + ky * u, w = kw * u, h = kh * u, m = .035 * d.v;
          ctx.fillStyle = "#050506"; ctx.globalAlpha = Math.min(1, d.v * 2); ctx.fillRect(X + .3, Y + .3, w - .6, h - .6); ctx.globalAlpha = 1;
          ctx.drawImage(pics.kb, kx + 2, ky + 2, kw - 4, kh - 4, X + .4 + w * m, Y + .4 + h * m + .5 * d.v, (w - .8) - 2 * w * m, (h - .8) - 2 * h * m);
          ctx.fillStyle = "#000"; ctx.globalAlpha = .34 * d.v; ctx.fillRect(X + .3, Y + .3, w - .6, h - .6); ctx.globalAlpha = 1;
        }
      };

      const place = () => {                                      // the text on the laptop's own screen
        const s0 = p; p = 1; camera(); p = s0;
        const { s, x, y } = cam, L = Math.max(364, x - W / s / 2 + 6), R = Math.min(636, x + W / s / 2 - 6), T = Math.max(92, y - H / s / 2 + 8), B = 247;
        lcd.style.cssText = `left:${(L - x) * s + W / 2 + 10}px;width:${(R - L) * s - 20}px;top:${(T - y) * s + H / 2 + 6}px;height:${(B - T) * s - 12}px`;
        camera();
      };

      const show = () => {
        let i = 0; while (i < HEADS.length - 1 && p >= HEADS[i + 1]) i++;
        if (i !== step) { step = i; steps.forEach((el, j) => { el.classList.toggle("on", j === i); el.inert = !kit.still && j !== i; }); }
        const on = p > .93; if (on !== live) { live = on; table.classList.toggle("live", on); lcd.classList.toggle("on", on); }
      };

      const wake = kit.loop(table, (now, dt) => {
        let busy = false;
        for (const [n, d] of down) { d.v += (d.to - d.v) * (1 - Math.exp(-dt / 28)); if (Math.abs(d.to - d.v) > .01) busy = true; else { d.v = d.to; if (!d.to) down.delete(n); } }
        draw(); return busy;
      });

      const say = (n) => {
        const bad = !patched && n in WRONG, got = bad ? WRONG[n] : n;
        lcd.children[0].textContent = "You press " + n;
        lcd.children[1].textContent = got ? "The X230 reads " + got : "The X230 reads nothing";
      };
      const press = (n) => { down.set(n, { to: 1, v: down.get(n)?.v || 0 }); say(n); wake(); };
      const lift = (n) => { const d = down.get(n); if (d) { d.to = 0; wake(); } };
      const tap = (n) => { press(n); setTimeout(() => lift(n), 170); };
      const hit = (e) => {
        const r = canvas.getBoundingClientRect(), u = 1165 / 303.39;
        const x = ((e.clientX - r.left - W / 2) / cam.s + cam.x - kbAt[0]) * u, y = ((e.clientY - r.top - H / 2) / cam.s + cam.y - kbAt[1]) * u;
        for (const n in MAP) { const [a, b, w, h] = MAP[n]; if (x >= a && x < a + w && y >= b && y < b + h) return n; }
      };
      let held = null;
      const drop = () => { if (held) lift(held); held = null; };
      kit.on(canvas, "pointerdown", (e) => { if (!live) return; const n = hit(e); if (n) { held = n; press(n); } });
      kit.on(window, "pointerup", drop); kit.on(window, "pointercancel", drop);
      kit.on(window, "keydown", (e) => { const n = live && codeName(e.code); if (!n) return;
        // Home and End would throw the visitor off the page's keyboard; the other keys keep their usual jobs.
        if (!e.ctrlKey && !e.metaKey && !e.altKey && /^(Home|End|F10|Quote|Slash)$/.test(e.code)) e.preventDefault();
        if (!e.repeat) press(n); });
      kit.on(window, "keyup", (e) => { const n = codeName(e.code); if (n) lift(n); });
      kit.on(window, "blur", () => { for (const n of [...down.keys()]) lift(n); });
      kit.on($(".try"), "click", (e) => {
        const b = e.target.closest("button"); if (!b) return;
        if (b.dataset.key) tap(b.dataset.key);
        else { patched = b.dataset.fw === "1"; root.querySelectorAll("[data-fw]").forEach((x) => x.setAttribute("aria-pressed", x === b)); tap(last); }
      });
            kit.on($(".try"), "pointerdown", (e) => { const k = e.target.closest("[data-key]"); if (k) last = k.dataset.key; });

      const ro = new ResizeObserver(() => {
        W = table.clientWidth; H = table.clientHeight; D = Math.min(2, devicePixelRatio || 1);
        canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); place(); draw();
      });
      ro.observe(table); kit.later(() => ro.disconnect());

      const load = async (n, url) => { const b = await (await fetch(DIR + url + ".webp")).blob(); const im = await createImageBitmap(b); if (dead) im.close(); else pics[n] = im; };
      Promise.all(["wood", ...PARTS.flatMap((x) => [x.id, x.id + "-sh"])].map((n) => load(n, n))).then(() => { if (!dead) { ready = true; canvas.classList.add("in"); draw(); } }).catch(() => {});
      kit.later(() => { dead = true; for (const n in pics) pics[n].close(); });

      say("Delete"); show();
      if (!kit.still) kit.scrub(build, (v) => { p = v; show(); draw(); });

      // The swap on the X230: one keyboard rises and leaves to the right, the other comes in from the left and seats.
      const olds = $(".old"), news = $(".new"), said = [...root.querySelectorAll(".change li")]; let told = -1;
      const move = (el, x, up) => {
        el.style.transform = `translate3d(${x}%, ${-26 * up}%, 0) scale(${1 + .07 * up})`;
        el.firstElementChild.style.transform = `translate3d(${1.5 * up}%, ${16 * up}%, 0)`; el.firstElementChild.style.opacity = Math.min(1, up * 8) * (.75 - .45 * up);
      };
      const seg = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
      const swap = (v) => {
        const a = ease(seg(v, .1, .26)), b = seg(v, .22, .46) ** 2, c = 1 - (1 - seg(v, .5, .74)) ** 2, d = ease(seg(v, .72, .87));
        move(olds, b * 150, a); move(news, (c - 1) * 150, 1 - d);
        olds.style.visibility = b >= 1 ? "hidden" : "visible"; news.style.visibility = c <= 0 ? "hidden" : "visible";
        const i = v < .16 ? 0 : v < .56 ? 1 : 2; if (i !== told) { told = i; said.forEach((el, j) => el.classList.toggle("on", j === i)); }
      };
      if (kit.still) swap(1); else kit.scrub($(".change"), swap);

      // The three lids slide together until they share one corner.
      const pile = $(".pile"), lids = LIDS.map(([id]) => pile.querySelector(".lid-" + id));
      const slide = (v) => { const q = ease(Math.min(1, Math.max(0, (v - .12) / .62))); lids.forEach((im, i) => { im.style.transform = `translate3d(calc(var(--x${i}) * ${1 - q} + var(--e${i}) * ${q}), calc(var(--y${i}) * ${1 - q} + var(--f${i}) * ${q}), 0)`; }); };
      if (kit.still) slide(1); else kit.scrub($(".lids"), slide);

      // The four stages of a coreboot start, one after the other, the first time they are seen.
      const boot = $(".boot");
      if (!kit.still) {
        boot.classList.add("wait"); let timer = 0;
        const io = new IntersectionObserver(([e]) => {
          if (!e.isIntersecting) return; io.disconnect(); let i = 0;
          const next = () => { boot.children[i++].classList.add("on"); if (i < boot.children.length) timer = setTimeout(next, 650); };
          timer = setTimeout(next, 300);
        }, { root: kit.scroller, threshold: .9 });
        io.observe(boot); kit.later(() => { io.disconnect(); clearTimeout(timer); });
      }
    }
  };
}
