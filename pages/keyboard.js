// Split keyboard. The board is a render of the open Corne files; pressed keys are patches cut from
// second renders with those keys really down. Sizes and positions come from the same models.
{
  const DIR = "img/sub/keyboard/";
  const D = /*data*/{"board":[{"w":1296,"h":896,"ppm":8,"keys":[[189.07,184.58,7.97,0.57,-0.69,6.53],[340.89,195.46,7.97,0.57,-0.69,6.53],[496.04,175.25,7.96,0.57,-0.7,6.53],[649.52,170.58,7.97,0.57,-0.7,6.53],[799.68,197.01,7.96,0.57,-0.7,6.53],[949.84,223.43,7.96,0.58,-0.7,6.53],[175.79,308.94,7.97,0.57,-0.7,6.53],[327.61,319.82,7.97,0.57,-0.7,6.53],[482.75,299.61,7.97,0.57,-0.69,6.53],[636.23,294.95,7.97,0.57,-0.69,6.52],[786.39,321.37,7.97,0.57,-0.69,6.53],[936.55,347.8,7.97,0.57,-0.69,6.53],[162.51,433.31,7.97,0.57,-0.7,6.52],[314.33,444.19,7.97,0.57,-0.7,6.52],[469.47,423.98,7.97,0.57,-0.7,6.52],[622.95,419.31,7.97,0.57,-0.7,6.53],[773.11,445.74,7.97,0.57,-0.7,6.52],[923.27,472.16,7.97,0.57,-0.7,6.53],[682.26,580.2,7.97,0.58,-0.7,6.53],[846.62,606.3,7.66,1.91,-2.33,6.27],[1019.24,632.36,3.86,-5.73,7.01,3.17]],"oled":[[1074.28,292.45],[1118.75,295.64],[1058.66,438.68]],"drop":[0,13.77]},{"w":1296,"h":896,"ppm":8,"keys":[[1058.93,184.58,7.97,-0.57,0.69,6.53],[907.11,195.46,7.97,-0.57,0.69,6.53],[751.96,175.25,7.97,-0.57,0.7,6.53],[598.48,170.58,7.97,-0.57,0.7,6.53],[448.32,197.01,7.97,-0.57,0.7,6.53],[298.16,223.43,7.97,-0.57,0.7,6.53],[1072.21,308.94,7.97,-0.57,0.7,6.53],[920.39,319.82,7.97,-0.57,0.7,6.53],[765.25,299.61,7.97,-0.57,0.69,6.53],[611.77,294.95,7.97,-0.57,0.69,6.52],[461.61,321.37,7.97,-0.57,0.69,6.53],[311.45,347.8,7.97,-0.57,0.69,6.53],[1085.49,433.31,7.97,-0.58,0.7,6.52],[933.67,444.19,7.97,-0.58,0.7,6.52],[778.53,423.98,7.97,-0.58,0.7,6.52],[625.05,419.31,7.97,-0.57,0.7,6.53],[474.89,445.74,7.97,-0.58,0.7,6.52],[324.73,472.16,7.97,-0.57,0.7,6.53],[565.74,580.2,7.97,-0.57,0.7,6.53],[401.38,606.3,7.65,-1.91,2.33,6.27],[228.76,632.36,3.86,5.74,-7.01,3.17]],"oled":[[173.72,292.45],[129.25,295.64],[189.34,438.68]],"drop":[0,13.77]}],"box":[[[97.3,113.3,183.6,171.8],[249.1,124.2,183.6,171.8],[404.2,104.0,183.6,171.8],[557.6,99.3,183.8,171.8],[707.9,125.7,183.6,171.8],[858.0,152.1,183.6,172.0],[83.9,237.7,183.8,171.8],[235.7,248.6,183.8,171.8],[391.0,228.4,183.6,171.8],[544.4,223.8,183.6,171.6],[694.6,250.1,183.6,171.8],[844.8,276.5,183.6,171.8],[70.6,362.2,183.8,171.6],[222.4,373.0,183.8,171.6],[377.6,352.8,183.8,171.6],[531.0,348.1,183.8,171.8],[681.2,374.6,183.8,171.6],[831.4,400.9,183.8,171.8],[590.4,508.8,183.8,172.0],[740.7,523.6,211.8,194.7],[877.4,530.0,283.7,234.0]],[[967.1,113.3,183.6,171.8],[815.3,124.2,183.6,171.8],[660.1,104.0,183.8,171.8],[506.6,99.3,183.8,171.8],[356.4,125.7,183.8,171.8],[206.3,152.2,183.8,171.8],[980.3,237.7,183.8,171.8],[828.5,248.6,183.8,171.8],[673.5,228.4,183.6,171.8],[520.0,223.8,183.6,171.6],[369.8,250.1,183.6,171.8],[219.7,276.5,183.6,171.8],[993.6,362.1,183.8,171.8],[841.8,372.9,183.8,171.8],[686.6,352.7,183.8,171.8],[533.1,348.1,183.8,171.8],[383.0,374.5,183.8,171.8],[232.8,400.9,183.8,171.8],[473.8,508.9,183.8,171.8],[295.6,523.6,211.6,194.7],[86.9,529.9,283.7,234.2]]],"font":{"look":" !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}","data":[0,0,0,0,0,0,0,95,0,0,0,7,0,7,0,20,127,20,127,20,36,42,127,42,18,35,19,8,100,98,54,73,85,34,80,0,5,3,0,0,0,28,34,65,0,0,65,34,28,0,8,42,28,42,8,8,8,62,8,8,0,80,48,0,0,8,8,8,8,8,0,96,96,0,0,32,16,8,4,2,62,81,73,69,62,0,66,127,64,0,66,97,81,73,70,33,65,69,75,49,24,20,18,127,16,39,69,69,69,57,60,74,73,73,48,1,113,9,5,3,54,73,73,73,54,6,73,73,41,30,0,54,54,0,0,0,86,54,0,0,0,8,20,34,65,20,20,20,20,20,65,34,20,8,0,2,1,81,9,6,50,73,121,65,62,126,17,17,17,126,127,73,73,73,54,62,65,65,65,34,127,65,65,34,28,127,73,73,73,65,127,9,9,1,1,62,65,65,81,50,127,8,8,8,127,0,65,127,65,0,32,64,65,63,1,127,8,20,34,65,127,64,64,64,64,127,2,4,2,127,127,4,8,16,127,62,65,65,65,62,127,9,9,9,6,62,65,81,33,94,127,9,25,41,70,70,73,73,73,49,1,1,127,1,1,63,64,64,64,63,31,32,64,32,31,127,32,24,32,127,99,20,8,20,99,3,4,120,4,3,97,81,73,69,67,0,0,127,65,65,2,4,8,16,32,65,65,127,0,0,4,2,1,2,4,64,64,64,64,64,0,1,2,4,0,32,84,84,84,120,127,72,68,68,56,56,68,68,68,32,56,68,68,72,127,56,84,84,84,24,8,126,9,1,2,8,20,84,84,60,127,8,4,4,120,0,68,125,64,0,32,64,68,61,0,0,127,16,40,68,0,65,127,64,0,124,4,24,4,120,124,8,4,4,120,56,68,68,68,56,124,20,20,20,8,8,20,20,24,124,124,8,4,4,8,72,84,84,84,32,4,63,68,64,32,60,64,64,32,124,28,32,64,32,28,60,64,48,64,60,68,40,16,40,68,12,80,80,80,60,68,100,84,76,68,0,8,54,65,0,0,0,127,0,0,0,65,54,8,0]},"cols":{"ppm":8,"off":[0.0,0.0,4.763,7.144,4.763,2.381],"w":1682,"h":592,"pitch":35.05},"ex":{"w":1245,"h":1035,"cw":1470,"ppm":7.5,"up":5.7453,"holes":[[[251.81,252.63],[347.73,280.08],[390.44,218.43],[294.52,190.97]],[[382.33,289.99],[478.25,317.44],[520.96,255.78],[425.04,228.33]],[[527.38,306.37],[623.3,333.82],[666.01,272.16],[570.09,244.71]],[[665.17,333.23],[761.09,360.68],[803.8,299.03],[707.88,271.57]],[[788.43,381.07],[884.35,408.53],[927.06,346.87],[831.13,319.42]],[[911.69,428.92],[1007.61,456.37],[1050.32,394.71],[954.39,367.26]],[[193.7,336.53],[289.62,363.98],[332.32,302.33],[236.4,274.87]],[[324.22,373.88],[420.14,401.34],[462.85,339.68],[366.93,312.23]],[[469.27,390.26],[565.19,417.72],[607.9,356.06],[511.98,328.61]],[[607.06,417.13],[702.98,444.58],[745.69,382.93],[649.76,355.47]],[[730.31,464.97],[826.24,492.42],[868.94,430.77],[773.02,403.31]],[[853.57,512.81],[949.5,540.27],[992.2,478.61],[896.28,451.16]],[[135.58,420.43],[231.5,447.88],[274.21,386.22],[178.29,358.77]],[[266.11,457.78],[362.03,485.24],[404.74,423.58],[308.81,396.13]],[[411.16,474.16],[507.08,501.61],[549.79,439.96],[453.86,412.51]],[[548.94,501.03],[644.87,528.48],[687.57,466.82],[591.65,439.37]],[[672.2,548.87],[768.12,576.32],[810.83,514.66],[714.91,487.21]],[[795.46,596.71],[891.38,624.16],[934.09,562.51],[838.17,535.05]],[[541.56,624.58],[637.49,652.03],[680.19,590.37],[584.27,562.92]],[[673.53,665.39],[758.54,705.01],[820.17,650.36],[735.16,610.75]],[[886.42,757.53],[964.31,712.27],[893.88,662.21],[816.0,707.47]]],"rim":[[864.1,792.66],[857.96,793.81],[852.98,792.12],[757.59,724.18],[510.31,632.57],[508.26,629.61],[494.3,540.12],[105.13,428.75],[103.0,427.08],[102.12,424.19],[280.2,168.29],[287.89,167.85],[541.74,240.5],[554.44,222.76],[562.05,221.25],[686.75,256.94],[692.13,249.77],[699.06,248.06],[835.06,286.98],[837.42,291.88],[833.03,298.8],[957.39,334.39],[960.89,338.82],[956.24,346.72],[1081.62,382.61],[1084.09,386.75],[1079.59,394.43],[1202.92,429.72],[1206.42,431.78],[1207.48,434.99],[1051.14,660.7],[1055.25,661.87],[1052.51,665.84],[1048.24,664.88],[1024.3,699.45]],"mid":{"case":519.5,"board":499.5,"display":534.0,"plate":485.5,"switches":472.5,"caps":449.0}},"sw":{"w":528,"h":552,"ppm":24,"zero":455.72,"choc":10.9,"mx":17.5}}/*end*/;   // written by work/keyboard/pack.py

  // The standard ZMK keymap for the Corne (MIT, The ZMK Contributors), left to right, top to bottom.
  const BASE = ["Tab", ..."qwert", ..."yuiop", "Bksp", "Ctrl", ..."asdfg", ..."hjkl;'", "Shift", ..."zxcvb", ..."nm,./", "Esc", "Gui", "Lower", " ", "Enter", "Raise", "Alt"];
  const ____ = "";
  const LOWER = ["Tab", ..."12345", ..."67890", "Bksp", "BT clr", "BT 1", "BT 2", "BT 3", "BT 4", "BT 5", "←", "↓", "↑", "→", ____, ____,
    "Shift", ____, ____, ____, ____, ____, ____, ____, ____, ____, ____, ____, "Gui", "Lower", " ", "Enter", ____, "Alt"];
  const RAISE = ["Tab", ..."!@#$%", ..."^&*()", "Bksp", "Ctrl", ____, ____, ____, ____, ____, ..."-=[]\\`", "Shift", ____, ____, ____, ____, ____, ..."_+{}|~", "Gui", ____, " ", "Enter", "Raise", "Alt"];
  const SHIFTED = { ";": ":", "'": '"', ",": "<", ".": ">", "/": "?" };
  const NAMED = { Tab: 0, Backspace: 11, Control: 12, Shift: 24, Escape: 35, Meta: 36, Enter: 39, Alt: 41, " ": 38 };
  const ARROWS = { ArrowLeft: 18, ArrowDown: 19, ArrowUp: 20, ArrowRight: 21 };
  const SH = 24, LO = 37, RA = 40;

  // which keys make a character: [key] or [thumb or shift, key]
  const chord = (c) => {
    let i = BASE.indexOf(c); if (c.length === 1 && i >= 0) return [i];
    if (/^[A-Z]$/.test(c)) return [SH, BASE.indexOf(c.toLowerCase())];
    i = LOWER.indexOf(c); if (c.length === 1 && i >= 0) return [LO, i];
    i = RAISE.indexOf(c); if (c.length === 1 && i >= 0) return [RA, i];
    for (const k in SHIFTED) if (SHIFTED[k] === c) return [SH, BASE.indexOf(k)];
    return null;
  };
  // key number (0 to 41) to half and to the order the renders use (outer to inner)
  const where = (p) => p < 36 ? (p % 12 < 6 ? [0, (p / 12 | 0) * 6 + p % 12] : [1, (p / 12 | 0) * 6 + 11 - p % 12]) : p < 39 ? [0, 18 + p - 36] : [1, 20 - (p - 39)];
  const groupOf = (i) => i < 18 ? ((i / 6 | 0) % 2) * 2 + (i % 6) % 2 : [1, 0, 3][i - 18];

  const ALL = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~";
  const LINE = "I had to learn to type again on 42 keys.";
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const TAGS = [
    ["caps", "Keycaps, 21", "18 x 18 mm and 5.6 mm tall, with the two-legged stem a Choc switch needs."],
    ["switches", "Kailh Choc switches, 21", "5 mm of housing stands above the board. The stem sticks up 3 mm more, and those 3 mm are the travel."],
    ["plate", "Plate, 1.2 mm", "Holds the switches square to the board. This one is the board's outline with 21 holes. I made mine on a 3D printer."],
    ["display", "OLED, 128 x 32 dots", "A 12 x 38 mm module on four pins. On this page it shows what you type and which layer is on."],
    ["board", "Circuit board, 134 x 93 mm", "The copper is drawn from the real Corne v4 board file. That board carries an RP2040 chip underneath and needs a cable. Mine is wireless, so its controller is a different one."],
    ["case", "Case, 138 x 98 x 11 mm", "The open Corne case, a plain tray. Mine is in the Corne HiPro style. I worked on it in Fusion 360."]
  ];
  const COLS = ["little finger, outer", "little finger", "ring finger", "middle finger", "index finger", "index finger, inner"];

  const load = async (src) => { const i = new Image(); i.src = DIR + src; await i.decode(); return i; };

  SUB.keyboard = {
    html: () => `
<h2>Split keyboard</h2>
<p class="size">Corne v4.0.0, 42 keys. Two halves, 134 x 93 mm each.</p>
<section class="kb-desk" aria-label="A Corne keyboard you can type on">
  <div class="kb-halves"><canvas class="l" role="img" aria-label="Left half of the keyboard, seen from above: three rows of six keys and three thumb keys"></canvas><canvas class="r" role="img" aria-label="Right half, a mirror image of the left"></canvas></div>
  <div class="kb-under">
    <div>
      <p class="kb-line" aria-label="${LINE}">${[...LINE].map((c) => `<i>${c}</i>`).join("")}</p>
      <p class="kb-result" role="status">Type it, or tap the keys.</p>
      <div class="kb-layers" role="group" aria-label="Show a layer"><button data-l="0" aria-pressed="true">Letters</button><button data-l="1" aria-pressed="false">Lower</button><button data-l="2" aria-pressed="false">Raise</button></div>
    </div>
    <p class="kb-all" aria-label="All 94 printing characters. Each one shows which keys make it.">${[...ALL].map((c) => `<span>${esc(c)}</span>`).join("")}</p>
  </div>
</section>

<section class="kb-two">
  <h3>Where the numbers went</h3>
  <div class="kb-p">
    <p>Under the letters. Two of the thumb keys, Lower and Raise, change what every other key means while they are held. Hold Lower and the top row is 1 to 0. Hold Raise and the same row is ! to ).</p>
    <p>Count the space and a keyboard has to make 95 characters. Here 32 of them take one key and the other 63 take two. Nothing takes three, and no finger leaves its home row by more than one key.</p>
    <p>I switched to this keyboard within the last year and had to learn to type again. It runs ZMK, set up in ZMK Studio.</p>
  </div>
  <p class="kb-small">The letters on the caps are put there by this page, in the standard ZMK layout for the Corne. It is not my own keymap. The pictures on this page are renders made from the open Corne files, until I photograph mine.</p>
</section>

<section class="kb-cols">
  <div class="kb-two" style="margin-top:0">
    <h3>Columns that follow the fingers</h3>
    <div class="kb-p">
      <p>An ordinary keyboard shifts its rows sideways. Typewriters did that so the lever under each key could pass between the others. There are no levers now. Fingers bend and stretch along their own length, so the Corne puts each finger's keys in a straight line and moves the whole line up or down instead.</p>
      <p>The middle finger is the longest and its column sits highest, 7.1 mm above the little finger's. <span class="kb-how">Drag a middle key to move a column.</span></p>
    </div>
  </div>
  <div class="kb-bank">${COLS.map((n, i) => `<div class="kb-col" data-c="${i}"><div></div><button class="kb-grab" aria-label="Column for the ${n}. Arrow keys move it."></button><output></output></div>`).join("")}</div>
</section>

<section class="kb-apart">
  <div class="kb-stick"><h3>One half, taken apart</h3><canvas role="img" aria-label="The left half opening into keycaps, switches, plate, display, circuit board and case, all to the same scale"></canvas>
  ${TAGS.map((t) => `<p class="kb-tag"><b>${t[1]}</b>${t[2]}</p>`).join("")}</div>
</section>

<section class="kb-pair">
  <div>
    <h3>Choc beside MX</h3>
    <div class="kb-p"><p>MX is the usual mechanical switch. Choc is the low one I use, on boards spaced for MX. From the board to the top of the cap it is ${D ? D.sw.choc : "11"} mm against ${D ? D.sw.mx : "17.5"} mm. A lower board lets the wrists stay straighter.</p><p>The Choc also stops sooner: 3 mm down, and it registers at about half of that. An MX goes 4 mm and registers at about 2.</p></div>
  </div>
  <figure>
    <button class="kb-bench" aria-label="Press both switches">${["ch", "mx"].map((s, i) => `<span class="kb-sw" style="${i ? "right" : "left"}:0" data-s="${s}"><img data-p="s" alt=""><img data-p="h" alt=""><img data-p="c" alt=""></span>`).join("")}</button>
    <div class="kb-under2"><p><b>Kailh Choc</b><br><output>0.0 mm</output></p><p><b>MX</b><br><output>0.0 mm</output></p></div>
    <p class="kb-small">Hold them down, or press any key. Both go down at the same slow speed. Same scale, with the same cap. The models are only the outsides, so there is no cutaway.</p>
  </figure>
</section>

<section class="kb-end">
  <h3>Before this one</h3>
  <div class="kb-p"><p>Before this one I built 15 keyboards and sold 12.</p></div>
  <p class="kb-small">Board, case, switch and OLED models: <a href="https://github.com/foostan/crkbd" target="_blank" rel="noopener">crkbd by foostan</a>, MIT and CC BY 4.0. Keycaps: <a href="https://github.com/braindefender/KLP-Lame-Keycaps" target="_blank" rel="noopener">KLP Lamé by braindefender</a>, CC BY-SA 4.0; the pictures that show them are shared under the same licence. Keymap: The ZMK Contributors, MIT. Dot font: oled-font-5x7, MIT. The keyboard lying by the tape is a render from the same files.</p>
</section>`,

    mount(root, kit) {
      const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
      const dpr = Math.min(2, devicePixelRatio || 1); let gone = false; kit.later(() => { gone = true; });
      const touch = matchMedia("(pointer: coarse)").matches;
      const scroller = kit.scroller;

      /* ---------- typing ---------- */
      const desk = $(".kb-desk"), cv = [$(".kb-halves .l"), $(".kb-halves .r")], ctx = cv.map((c) => c.getContext("2d"));
      const pic = [[], []];                                   // per half: [all up, group 0 down, 1, 2, 3]
      const depth = new Float32Array(42), held = new Map();   // held: who is pressing -> list of keys
      let latch = 0, once = false, layer = 0, shift = false, dirty = [true, true], text = "", wpm = 0, wake = () => {};
      const LAYERS = [BASE, LOWER, RAISE], NAMES = ["", "Lower", "Raise"];

      const state = () => {
        const down = new Set([].concat(...held.values()));
        const l = down.has(LO) ? 1 : down.has(RA) ? 2 : latch, s = down.has(SH) || once;
        if (l !== layer || s !== shift) {
          layer = l; shift = s; dirty = [true, true];
          $$(".kb-layers button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.l === layer)));
        }
        if (latch) down.add(latch === 1 ? LO : RA); if (once) down.add(SH);
        return down;
      };
      let goal = new Set();
      const change = () => { goal = state(); wake(); };
      const label = (p) => {
        const t = LAYERS[layer][p]; if (!t) return ""; if (t === " ") return "Space";
        if (t.length > 1) return t;
        if (layer === 0) return shift && SHIFTED[t] ? SHIFTED[t] : t.toUpperCase();
        return t;
      };

      // the little display: 32 x 128 dots, five characters to a line
      const dots = [0, 1].map(() => { const c = document.createElement("canvas"); c.width = 128; c.height = 512; return c; });
      const glyphs = (c2, s, x, y) => { for (const ch of s) { const o = D.font.look.indexOf(ch) * 5; if (o >= 0) for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) if (D.font.data[o + i] >> j & 1) c2.fillRect(x + i, y + j, 1, 1); x += 6; } };
      const oled = () => {
        dots.forEach((c, h) => {
          const g = c.getContext("2d"); g.setTransform(4, 0, 0, 4, 0, 0); g.clearRect(0, 0, 32, 128); g.fillStyle = "#e9f3fb";
          if (h === 0) {
            const rows = []; for (let i = 0; i < text.length; i += 5) rows.push(text.slice(i, i + 5));
            if (!rows.length || rows[rows.length - 1].length === 5) rows.push("");
            const last = rows.slice(-12); last.forEach((r, i) => glyphs(g, r, 1, 4 + i * 10));
            g.fillRect(1 + last[last.length - 1].length * 6, 4 + (last.length - 1) * 10, 1, 8);
          } else {
            glyphs(g, "Corne", 1, 4); g.fillRect(1, 16, 30, 1);
            glyphs(g, "Layer", 1, 28); glyphs(g, ["Base", "Lower", "Raise"][layer], 1, 40);
            glyphs(g, "WPM", 1, 60); glyphs(g, String(wpm || 0), 1, 72);
          }
        });
      };

      const small = () => cv[0].clientWidth < 700;
      const draw = (h) => {
        const g = ctx[h], c = cv[h], b = D.board[h], up = pic[h][0]; if (!up) return;
        const s = c.width / b.w; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high";
        g.setTransform(s, 0, 0, s, 0, 0); g.drawImage(up, 0, 0, b.w, b.h);
        const mine = []; for (let p = 0; p < 42; p++) { const [hh, i] = where(p); if (hh === h) mine.push([p, i]); }
        mine.sort((a, z) => b.keys[a[1]][1] - b.keys[z[1]][1]);
        for (const [p, i] of mine) {
          const d = depth[p], im = pic[h][1 + groupOf(i)]; if (d <= 0 || !im) continue;
          const r = D.box[h][i]; g.globalAlpha = Math.min(1, d * 1.15);
          const q = im.width / b.w; g.drawImage(im, r[0] * q, r[1] * q, r[2] * q, r[3] * q, r[0], r[1], r[2], r[3]);
        }
        g.globalAlpha = 1; g.textAlign = "center"; g.textBaseline = "alphabetic";
        const big = small() ? 5.4 : 4.1, word = small() ? 3.3 : 2.5;
        for (const [p, i] of mine) {
          const t = label(p); if (!t) continue;
          const k = b.keys[i], dy = b.drop[1] * depth[p], long = t.length > 1;
          const m = i < 20 ? [k[2], k[3], k[4], k[5]] : h ? [-k[4], -k[5], k[2], k[3]] : [k[4], k[5], -k[2], -k[3]];   // the long thumb key lies on its side
          g.setTransform(s * m[0], s * m[1], s * m[2], s * m[3], s * k[0], s * (k[1] + dy));
          g.fillStyle = "rgba(228,229,226,.86)"; g.font = `500 ${long ? word : big}px "National Park", Arial, sans-serif`;
          g.fillText(t, 0, (long ? word * .33 : big * .35) + (i === 10 ? 2.6 : 0));   // clear of the bumps on F and J
        }
        const o = b.oled, w = h ? [o[1], o[0], [o[2][0] + o[1][0] - o[0][0], o[2][1] + o[1][1] - o[0][1]]] : o;
        g.setTransform(s * (w[1][0] - w[0][0]) / 32, s * (w[1][1] - w[0][1]) / 32, s * (w[2][0] - w[0][0]) / 128, s * (w[2][1] - w[0][1]) / 128, s * w[0][0], s * w[0][1]);
        g.imageSmoothingEnabled = true; g.drawImage(dots[h], 0, 0, 32, 128); g.setTransform(1, 0, 0, 1, 0, 0);
      };
      const step = (now, dt) => {
        let moving = false;
        for (let p = 0; p < 42; p++) {
          const want = goal.has(p) ? 1 : 0; if (depth[p] === want) continue;
          depth[p] = kit.still ? want : want ? Math.min(1, depth[p] + dt / 42) : Math.max(0, depth[p] - dt / 75);
          dirty[where(p)[0]] = true; if (depth[p] !== want) moving = true;
        }
        if (dirty[0] || dirty[1]) oled();
        for (const h of [0, 1]) if (dirty[h]) { dirty[h] = false; draw(h); }
        return moving;
      };
      if (D) {
        const size = () => { cv.forEach((c, h) => { const w = Math.min(D.board[h].w, Math.round(c.clientWidth * dpr)); if (c.width !== w) { c.width = w; c.height = Math.round(w * D.board[h].h / D.board[h].w); } dirty[h] = true; }); wake(); };
        wake = kit.loop(desk, step);
        const ro = new ResizeObserver(size); ro.observe(cv[0]); kit.later(() => ro.disconnect());
        document.fonts?.ready.then(() => { if (!gone) { dirty = [true, true]; wake(); } });
        (async () => {
          await Promise.all([0, 1].map(async (h) => { pic[h][0] = await load(`${"LR"[h]}0.webp`); dirty[h] = true; wake(); }));
          for (const n of [0, 1, 2, 3]) await Promise.all([0, 1].map(async (h) => { if (gone) return; pic[h][n + 1] = await load(`${"LR"[h]}${n + 1}.webp`); dirty[h] = true; wake(); }));
        })().catch(() => {});
      }

      // the sentence and the 94 characters
      const marks = $$(".kb-line i"), result = $(".kb-result"), chars = new Map($$(".kb-all span").map((s) => [s.textContent, s]));
      let at = 0, start = 0, wrong = 0; marks[0].classList.add("at");
      const typed = (c) => {
        if (c === "\b") text = text.slice(0, -1); else if (c === "\n") text = text.padEnd(Math.ceil((text.length + 1) / 5) * 5, " "); else text += c;
        text = text.slice(-300 - text.length % 5); dirty = [true, true];
        chars.get(c)?.classList.add("done");
        if (c.length !== 1 || c < " ") return wake();
        if (at === LINE.length) { at = 0; wrong = 0; marks.forEach((m) => m.className = ""); marks[0].className = "at"; }
        if (c === LINE[at]) {
          if (!at) start = performance.now();
          marks[at].className = "done"; at++; marks[at]?.classList.add("at");
          const min = (performance.now() - start) / 60000; wpm = at > 4 ? Math.min(999, Math.round((at - 1) / 5 / min)) : 0;
          if (at === LINE.length) result.textContent = `${wpm} words per minute, ${wrong === 1 ? "one wrong key" : wrong ? wrong + " wrong keys" : "no wrong keys"}.`;
          else if (at === 1) result.textContent = "";
        } else if (at) wrong++;
        wake();
      };

      // their keyboard
      const inView = () => { const r = desk.getBoundingClientRect(); return r.bottom > innerHeight * .3 && r.top < innerHeight * .6; };
      kit.on(document, "keydown", (e) => {
        if (e.key === " " || e.key === "Enter") { if (e.target.closest?.("button, a")) return; }
        if (!inView() || e.isComposing) return;
        const c = e.key, keys = c in NAMED ? [NAMED[c]] : ARROWS[c] ? [LO, ARROWS[c]] : c.length === 1 ? chord(c) : null;
        if (!keys) return;
        if (!e.repeat) { held.set(e.code || c, keys); change(); }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (c === " " || c === "'" || c === "/") e.preventDefault();
        if (c.length === 1) typed(c); else if (c === "Backspace") typed("\b"); else if (c === "Enter") typed("\n");
      });
      kit.on(document, "keyup", (e) => { if (e.key === "Meta") held.clear(); else held.delete(e.code || e.key); change(); });
      kit.on(window, "blur", () => { held.clear(); change(); });

      // mouse and fingers on the render
      const hit = (h, e) => {
        const r = cv[h].getBoundingClientRect(), b = D.board[h], x = (e.clientX - r.left) * b.w / r.width, y = (e.clientY - r.top) * b.h / r.height;
        let best = -1, bd = 1e9;
        for (let p = 0; p < 42; p++) { const [hh, i] = where(p); if (hh !== h) continue; const k = b.keys[i], d = Math.hypot(x - k[0], (y - k[1]) / .82); if (d < bd) { bd = d; best = p; } }
        return bd < b.ppm * 13.5 ? best : -1;
      };
      if (D) cv.forEach((c, h) => {
        kit.on(c, "pointerdown", (e) => {
          const p = hit(h, e); if (p < 0) return;
          if (e.pointerType === "mouse") e.preventDefault();
          held.set("p" + e.pointerId, [p]); held["t" + e.pointerId] = e.timeStamp;
          const t = LAYERS[layer][p];
          if (p !== LO && p !== RA && p !== SH) {
            if (t && t.length === 1 && !"←↓↑→".includes(t)) { typed(layer === 0 && shift ? (SHIFTED[t] || t.toUpperCase()) : t); once = false; }
            else if (t === "Bksp") typed("\b"); else if (t === "Enter") typed("\n");
          }
          change();
        });
        const up = (e) => {
          const k = held.get("p" + e.pointerId); if (!k) return; held.delete("p" + e.pointerId);
          const p = k[0], tap = e.type === "pointerup" && e.timeStamp - held["t" + e.pointerId] < 300;
          if (tap && (p === LO || p === RA)) latch = latch === (p === LO ? 1 : 2) ? 0 : p === LO ? 1 : 2;
          if (tap && p === SH) once = !once;
          kit.still || !tap ? change() : setTimeout(() => gone || change(), 40);
        };
        kit.on(c, "pointerup", up); kit.on(c, "pointercancel", up); kit.on(c, "pointerleave", up);
        kit.on(c, "contextmenu", (e) => e.preventDefault());
      });
      $$(".kb-layers button").forEach((b) => kit.on(b, "click", () => { latch = +b.dataset.l; once = false; change(); }));
      let showing = 0;
      const show = (el) => { const c = chord(el.textContent); if (!c) return; latch = 0; held.set("show", c); el.classList.add("done"); change(); clearTimeout(showing); showing = setTimeout(() => { held.delete("show"); if (!gone) change(); }, 1100); };
      kit.on($(".kb-all"), "click", (e) => { const s = e.target.closest("span"); if (s) show(s); });
      kit.later(() => clearTimeout(showing));

      /* ---------- columns ---------- */
      const bank = $(".kb-bank"), cols = $$(".kb-col").map((el) => ({ el, out: el.querySelector("output"), grab: el.querySelector("button"), y: 0, goal: 0, own: false, said: "" }));
      let mm = 4, pull = 0;
      if (D) {
        const C = D.cols, laid = () => {
          const W = bank.clientWidth, H = bank.clientHeight; mm = Math.min(W / 124, H / 86);
          const w = C.w / C.ppm / 6 * mm, h = C.h / C.ppm * mm, x0 = W / 2 - 3 * 19.05 * mm;
          cols.forEach((c, i) => {
            c.x = x0 + (i + .5) * 19.05 * mm - w / 2; c.top = 12 * mm;
            Object.assign(c.el.style, { width: w + "px", height: h + "px" });
            const im = c.el.firstElementChild.style; im.backgroundSize = `${w * 6}px ${h}px`; im.backgroundPosition = `${-w * i}px 0`;
            Object.assign(c.grab.style, { left: w / 2 - 9.5 * mm + "px", width: 19 * mm + "px", top: 30.5 * mm + "px", height: 19 * mm + "px" });
            c.out.style.top = 71 * mm + "px"; c.drawn = null;
          });
          nudge();
        };
        const nudge = kit.loop(bank, (now, dt) => {
          let again = false;
          for (const c of cols) {
            const k = kit.still ? 1 : 1 - Math.exp(-dt / (c.held ? 25 : 110)); c.y += (c.goal - c.y) * k; if (Math.abs(c.goal - c.y) < .01) c.y = c.goal; else again = true;
            if (c.drawn !== c.y) { c.drawn = c.y; c.el.style.transform = `translate3d(${c.x}px,${c.top - c.y * mm}px,0)`; const t = c.y.toFixed(1) + " mm"; if (t !== c.said) c.out.textContent = c.said = t; }
          }
          return again;
        });
        const auto = () => { const r = bank.getBoundingClientRect(), v = innerHeight, q = kit.still ? 1 : Math.min(1, Math.max(0, (v * .82 - r.top) / (v * .5))); if (q === pull) return; pull = q; const e = q * q * (3 - 2 * q); cols.forEach((c, i) => { if (!c.own) c.goal = C.off[i] * e; }); nudge(); };
        kit.on(scroller, "scroll", auto, { passive: true });
        const ro = new ResizeObserver(laid); ro.observe(bank); kit.later(() => ro.disconnect()); auto();
        const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); cols.forEach((c) => c.el.firstElementChild.style.backgroundImage = `url(${DIR}cols.webp)`); }, { root: scroller, rootMargin: "100%" }); io.observe(bank); kit.later(() => io.disconnect());
        const lim = (v) => Math.min(17, Math.max(-4, v));
        cols.forEach((c, i) => {
          kit.on(c.grab, "pointerdown", (e) => { c.grab.setPointerCapture(e.pointerId); c.held = e.pointerId; c.own = true; c.from = e.clientY; c.base = c.goal; });
          kit.on(c.grab, "pointermove", (e) => { if (c.held !== e.pointerId) return; c.goal = lim(c.base - (e.clientY - c.from) / mm); nudge(); });
          const drop = () => { c.held = null; }; kit.on(c.grab, "pointerup", drop); kit.on(c.grab, "pointercancel", drop);
          kit.on(c.grab, "dblclick", () => { cols.forEach((k, j) => { k.own = false; k.goal = C.off[j]; }); nudge(); });
          kit.on(c.grab, "keydown", (e) => { const d = { ArrowUp: .5, ArrowDown: -.5 }[e.key]; if (d) { e.preventDefault(); c.own = true; c.goal = lim(c.goal + d); nudge(); } });
        });
        if (touch) $(".kb-how").textContent = "Put four fingertips on the middle row and move them until your hand is comfortable. The columns follow.";
        else $(".kb-how").textContent = "Drag a middle key to move its column. Double-click puts them all back.";
      }

      /* ---------- taken apart ---------- */
      const apart = $(".kb-apart"), stick = $(".kb-stick"), xc = stick.querySelector("canvas"), xg = xc.getContext("2d"), tags = $$(".kb-tag");
      if (D) {
        const E = D.ex, im = {}, order = ["case", "board", "display", "plate", "switches", "caps"];
        const chain = (() => { // the near edge of the tray, left to right: anything inside it can only be seen above this line
          const r = E.rim, a = r.reduce((m, p, i) => p[0] < r[m][0] ? i : m, 0), z = r.reduce((m, p, i) => p[0] > r[m][0] ? i : m, 0), go = (d) => { const o = []; for (let i = a; ; i = (i + d + r.length) % r.length) { o.push(r[i]); if (i === z) break; } return o; };
          const p = go(1), q = go(-1), mean = (l) => l.reduce((s, v) => s + v[1], 0) / l.length; return mean(p) > mean(q) ? p : q;
        })();
        const sm = (p, a, b) => { p = Math.min(1, Math.max(0, (p - a) / (b - a))); return p * p * (3 - 2 * p); };
        let P = 0, T = 0, S = 1, tall = 0, gap = 30, narrow = false, last = -1, ox = 0, oy = 0;
        const lifts = (p) => { const b = sm(p, .5, .76), pl = b + sm(p, .3, .56), di = b + .52 * sm(p, .36, .6), sw = pl + sm(p, .16, .42), ca = sw + sm(p, .03, .28); return { case: 0, board: b, display: di, plate: pl, switches: sw, caps: ca }; };
        const paint = () => {
          if (!im["case-open"]) return;
          const L = lifts(P), sum = L.caps; xg.setTransform(1, 0, 0, 1, 0, 0); xg.clearRect(0, 0, xc.width, xc.height); xg.imageSmoothingQuality = "high";
          // the pile stays centred while it grows
          const top = (tall - (E.h * S * .8 + sum * gap * E.up * S)) / 2 - E.h * S * .1, base = top + sum * gap * E.up * S; oy = base;
          for (const n of order) {
            const lift = L[n] * gap, y = base - lift * E.up * S, open = im[n + "-open"], shut = im[n + "-shut"]; if (!open) continue;
            const above = n === "case" ? L.board : n === "board" ? L.plate - L.board : n === "plate" ? L.switches - L.plate : n === "switches" ? L.caps - L.switches : 1;
            xg.save(); xg.setTransform(dpr, 0, 0, dpr, 0, 0);
            if ((n === "board" || n === "plate") && lift < 5) {
              xg.beginPath(); xg.moveTo(ox + chain[0][0] * S, -50); for (const q of chain) xg.lineTo(ox + q[0] * S, base + q[1] * S); xg.lineTo(ox + chain[chain.length - 1][0] * S, -50); xg.closePath(); xg.clip();
            }
            if (n === "switches" && (L.switches - L.plate) * gap < 5.4) {
              const py = base - L.plate * gap * E.up * S, up = ((L.switches - L.plate) * gap + 8.2) * E.up * S; xg.beginPath();
              for (const h of E.holes) { const l = h.reduce((a, b) => b[0] < a[0] ? b : a), r = h.reduce((a, b) => b[0] > a[0] ? b : a), f = h.reduce((a, b) => b[1] > a[1] ? b : a), b = h.reduce((a, c) => c[1] < a[1] ? c : a);
                const X = (q) => ox + q[0] * S, Y = (q) => py + q[1] * S; xg.moveTo(X(l), Y(l)); xg.lineTo(X(f), Y(f)); xg.lineTo(X(r), Y(r)); xg.lineTo(X(r), Y(r) - up); xg.lineTo(X(b), Y(b) - up); xg.lineTo(X(l), Y(l) - up); xg.closePath(); }
              xg.clip();
            }
            const wide = open.width * S * E.h / open.height;   // the case picture is wider: it carries the shadow
            xg.drawImage(open, ox, y, wide, E.h * S);
            const dark = 1 - Math.min(1, above * gap / 16); if (shut && dark > .002) { xg.globalAlpha = dark; xg.drawImage(shut, ox, y, wide, E.h * S); }
            xg.restore();
          }
          const floor = [-999, -999];   // labels on one side never run into each other
          if (!narrow) tags.forEach((t, i) => {
            const y = Math.max(floor[i % 2], Math.round(base - L[TAGS[i][0]] * gap * E.up * S + E.mid[TAGS[i][0]] * S - 20)); floor[i % 2] = y + t.high + 16;
            t.style.transform = `translate3d(${t.x}px,${y}px,0)`;
          });
          tags.forEach((t, i) => {
            const n = TAGS[i][0], on = narrow ? T >= [0, .2, .36, .52, .66, .82][i] && T < [.2, .36, .52, .66, .82, 2][i] : n === "case" ? P > .74 : P > { caps: .2, switches: .34, plate: .47, display: .55, board: .68 }[n];
            if (t.lit !== on) { t.lit = on; t.classList.toggle("on", on); }
          });
        };
        const lay = () => {
          const w = stick.clientWidth, h = stick.clientHeight; narrow = w < 761; if (kit.still && !narrow) apart.style.height = "100vh";
          const head = narrow ? 104 : 56, foot = narrow ? 176 : 46; tall = h - head - foot; gap = narrow ? 27 : 23;
          const need = E.h * .8 + 4.0 * gap * E.up; S = Math.min((narrow ? w * 1.02 : w * .56) / E.w, tall / need);
          ox = 0; const cw = Math.ceil(E.w * S), left = narrow ? Math.round((w - cw) / 2) : Math.round(w * .5 - cw * .5), room = Math.min(Math.ceil(cw * 1.182), w - left);
          Object.assign(xc.style, { left: left + "px", top: head + "px", width: room + "px", height: tall + "px" }); xc.width = room * dpr; xc.height = Math.ceil(tall * dpr);
          const side = Math.min(44, w * .021) + 20, tw = narrow ? 0 : Math.min(360, left + cw * .1 - 40);   // side: inside the edge of the sheet
          tags.forEach((t, i) => {
            if (narrow) { t.style.cssText = `top:auto;bottom:${50}px`; return; }
            const right = i % 2 === 0; t.x = right ? left + cw + 8 : Math.max(side, left - tw + cw * .04); t.style.cssText = `width:${Math.min(tw, w - (left + cw) - side - 8)}px;top:${head}px`; t.high = t.offsetHeight;
          });
          paint();
        };
        const ro = new ResizeObserver(lay); ro.observe(stick); kit.later(() => ro.disconnect());
        kit.scrub(apart, (p) => { T = p; P = kit.still ? 1 : p; paint(); }, 70);
        const io = new IntersectionObserver(async ([e]) => {
          if (!e.isIntersecting) return; io.disconnect();
          for (const n of ["caps-open", "case-open", "case-shut", "switches-open", "switches-shut", "plate-open", "plate-shut", "board-open", "board-shut", "display-open"]) { try { im[n] = await load(`x-${n}.webp`); } catch {} if (gone) return; }
          paint();
        }, { root: scroller, rootMargin: "120%" }); io.observe(apart); kit.later(() => io.disconnect());
      }

      /* ---------- choc and mx ---------- */
      const bench = $(".kb-bench"), sw = $$(".kb-sw").map((el, i) => ({ stem: el.querySelector('[data-p="s"]'), cap: el.querySelector('[data-p="c"]'), max: i ? 4 : 3, on: i ? 2 : 1.5, y: 0 })), reads = $$(".kb-under2 output");
      if (D) {
        $$(".kb-sw img").forEach((im) => { im.loading = "lazy"; im.src = `${DIR}${im.closest("span").dataset.s}${im.dataset.p}.webp`; });
        let press = false, px = 1; const m = () => { px = bench.querySelector(".kb-sw").clientHeight / (D.sw.h / D.sw.ppm); go(); };
        const go = kit.loop(bench, (now, dt) => {
          let again = false;
          sw.forEach((s, i) => {
            const want = press ? s.max : 0; if (s.y === want && s.px === px) return;
            const v = dt * (press ? .0062 : .016); s.y = kit.still ? want : press ? Math.min(want, s.y + v) : Math.max(0, s.y - v); s.px = px; if (s.y !== want) again = true;
            s.stem.style.transform = s.cap.style.transform = `translate3d(0,${s.y * px}px,0)`;
            const t = `${s.y.toFixed(1)} mm${s.y >= s.max ? ", bottomed out" : s.y >= s.on ? ", registered" : ""}`; if (t !== s.said) reads[i].textContent = s.said = t;
          });
          return again;
        });
        const ro = new ResizeObserver(m); ro.observe(bench); kit.later(() => ro.disconnect());
        const set = (v) => { press = v; go(); };
        kit.on(bench, "pointerdown", (e) => { try { bench.setPointerCapture(e.pointerId); } catch {} set(true); });
        for (const t of ["pointerup", "pointercancel", "blur"]) kit.on(bench, t, () => set(false));
        kit.on(bench, "contextmenu", (e) => e.preventDefault());
        kit.on(document, "keydown", (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(Arrow|Page|Home|End|Tab|Esc)/.test(e.key)) return; const r = bench.getBoundingClientRect(); if (r.top < innerHeight * .85 && r.bottom > 60) { if (e.key === " ") e.preventDefault(); set(true); } });
        kit.on(document, "keyup", () => press && set(false));
      }
    }
  };
}
