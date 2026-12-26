// RoboKids: you are the coach, and coaches may not touch the robot.
// The drivetrain is one photograph. Its gears, wheels and shafts are cut out of it and drawn back
// on cylinders at the camera position worked out from the gear teeth, so they can turn in place.
{
  const DIR = "img/sub/robokids/";
  const CAM = { F: 1782.408, W: 2600, H: 2200, cx: -33.4352, cy: 21.1032, d: 269.6891 };
  const CROP = [522, 300, 2572, 1716];
  const D = Math.PI / 180;

  // Y: position along the robot (mm), h: height of the shaft, R: outer radius, a/b: the edges across the face,
  // P: how many degrees the texture covers, ph: where it sat in the photograph.
  const WHEEL = [
    { Y: -88.9, h: -.4, R: 32.4, ph: -90, l: 0 },
    { Y: .2, h: -.4, R: 32.4, ph: -67, l: 1 },
    { Y: 89.1, h: -.4, R: 32.4, ph: -51.5, l: 2 }];
  const SMALL = [
    { Y: -87.194, h: -1.764, R: 13.525, ph: -88.5, l: 3, dx: .9, mk: 0 },
    { Y: .447, h: -1.497, R: 13.289, ph: -75.125, l: 5, mk: 0 },
    { Y: 89.151, h: -.743, R: 13.58, ph: -82, l: 7, dx: .7, mk: 0 }];
  const BIG = [
    { Y: -44.947, h: -.069, R: 32.793, ph: -88.4375, l: 4, dx: .15, mk: 0, turn: -3, out: -5 },
    { Y: 44.655, h: .064, R: 32.812, ph: -84, l: 6, mk: 0, turn: 45, out: -43 }];
  for (const w of WHEEL) w.P = 45;
  for (const g of SMALL) g.P = 30;
  for (const g of BIG) g.P = 24;
  const TWELVE = { Y: -88.9, h: -.4, R: 7.41, P: 60, ph: -80, l: 3, dx: .9 };   // same tooth size, half the teeth
  const px = (X, Y, h) => { const s = CAM.d - h; return [CAM.W / 2 - CAM.F * (Y - CAM.cy) / s, CAM.H / 2 + CAM.F * (X - CAM.cx) / s]; };

  const VS = `#version 300 es
  in vec2 q; uniform vec4 box; uniform vec4 view; uniform vec2 size; uniform float up; out vec2 p; out vec2 uv;
  void main(){ uv=q; p=mix(box.xy,box.zw,q); vec2 d=(p-view.xy)*view.z; vec2 c=up>.5?vec2(d.y,-d.x):d; c.y+=view.w; gl_Position=vec4(c/size*vec2(2.,-2.),0.,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 p; in vec2 uv; out vec4 o;
  uniform sampler2D tile, light, photo; uniform int mode; uniform vec4 crop; uniform vec4 cam; uniform float dist, scale;
  uniform vec4 body; uniform vec4 face; uniform float rot, row, mark, tone; uniform vec2 clip;
  vec3 pic(vec2 a){ return texture(photo,(a-crop.xy)/(crop.zw-crop.xy)).rgb; }
  // how far above the wheel's surface the ray is at depth z: rollers bulge, the hub between them sits lower
  float lump(float a, float b, float Y0, float H0, float z){
    float Y=Y0+a*z, h=H0-z, X=face.w+b*z, g=degrees(atan(Y,h))-rot;
    vec2 off=abs(mod(vec2(g-6.4,g-29.)+22.5,45.)-22.5), e=vec2(X-7.9,X-21.6);
    vec2 r=(body.z-6.3+sqrt(max(vec2(0.),39.7-e*e)))*smoothstep(vec2(7.5),vec2(9.5),off)*step(abs(e),vec2(6.3));
    return length(vec2(Y,h))-max(body.z-3.2,max(r.x,r.y)); }
  void main(){
    if(mode==0){ o=vec4(pic(p),1.); return; }
    if(mode==4){ vec4 t=texture(tile,uv); float k=t.a*clamp(p.y-clip.x+.5,0.,1.); o=vec4(t.rgb*tone*k,k); return; }
    float a=(cam.x-p.x)/cam.z, b=(p.y-cam.y)/cam.z;
    if(mode==3){ // a square steel shaft, seen from above
      float u0=body.x, e=-(p.x-u0)*body.z, s=body.y, n=mod(rot,1.5707963); n-=1.5707963;
      float w=s*(abs(cos(n))+abs(sin(n))), c=s*1.41421356*sin(n+.78539816), f=fwidth(p.x)*body.z;
      float m=e<c?n:n+1.5707963; vec3 col=pic(vec2(u0,p.y))*(.6+.52*max(0.,cos(m+.3)))+.05*pow(max(0.,cos(m-.45)),24.);
      col*=mix(.72,1.,smoothstep(0.,.35,w-abs(e)));
      float k=clamp((w-abs(e))/f+.5,0.,1.); o=vec4(col*k,k); return; }
    if(mode==2){ // the flat side of the 12-tooth gear, scaled down from the 24 in the photograph
      float s=(face.x-face.w)/b, Y=cam.w+a*s-body.x, h=dist-s-body.y, r=length(vec2(Y,h)), k=clamp((body.z-r)/(fwidth(r)+1e-4)+.5,0.,1.);
      Y=Y*face.y+body.x; h=dist-h*face.y-body.y; o=vec4(pic(vec2(cam.x-cam.z*(Y-cam.w)/h, cam.y+cam.z*(face.x-face.w)/h))*k,k); return; }
    // the ray: Y=cy+a*s, h=dist-s
    float Y0=cam.w-body.x, H0=dist-body.y, A=a*a+1., B=a*Y0-H0, C=Y0*Y0+H0*H0-body.z*body.z, disc=B*B-A*C;
    float off=abs(Y0+a*H0)/sqrt(A), f=fwidth(p.x+p.y)*.5*dist/cam.z*.92;
    float side=clamp((body.z-off)/f+.5,0.,1.); if(side<=0.) discard;
    float s=(-B-sqrt(max(disc,0.)))/A, Y, h, X, th;
    vec2 t0=vec2(degrees(atan(Y0+a*s,H0-s))/body.w,(face.w+b*s)/(face.y-face.x)), gx=dFdx(t0), gy=dFdy(t0);
    if(row<2.5){
      float s1=s, far=min(-B/A,s+10.), low=1e3; bool hit=false;
      for(int i=0;i<=20;i++){ float z=mix(s,far,float(i)/20.), gap=lump(a,b,Y0,H0,z); low=min(low,gap);
        if(gap<0.){ float z0=s1, z1=z; for(int n=0;n<6;n++){ float m=(z0+z1)*.5; if(lump(a,b,Y0,H0,m)<0.) z1=m; else z0=m; } s=z1; hit=true; break; }
        s1=z; }
      if(!hit) s=far;
      side=hit?1.:clamp(1.-low/f,0.,1.); if(side<=0.) discard;
    }
    Y=Y0+a*s; h=H0-s; X=face.w+b*s; th=degrees(atan(Y,h)); float cut=row<2.5?0.:1.2; side*=clamp((X-face.x-cut)/f,0.,1.)*clamp((face.y-cut-X)/f,0.,1.);
    float t=(th-rot)/body.w; vec4 c=textureGrad(tile,vec2(t,(X-face.x)/(face.y-face.x)),gx,gy);
    vec3 L=texture(light,vec2((th+90.)/180.,(row+.5)/8.)).rgb*255./128.;
    float k=side*c.a; vec3 col=c.rgb*L;
    if(mark>0.){ float m=abs(mod(th-rot-face.z+180.,360.)-180.); float on=smoothstep(mark*.5,mark*.5-1.2,m)*smoothstep(-4.75,-4.3,X)*smoothstep(-.1,-.5,X); col=mix(col,vec3(.9,.9,.87)*(.62+.5*dot(c.rgb,vec3(.3,.5,.4)))*dot(L,vec3(.3333)),on*.94); }
    o=vec4(col*k,k);
  }`;

  const load = async (n) => { const i = new Image(); i.src = DIR + n + ".webp"; await i.decode(); return i; };
  let pics; // decoded once, shared by both pictures on the page
  const NAMES = ["clean", "photo", "t_wheel", "t_rim24", "t_rim60", "light", "post"];

  async function Scene(canvas) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return null;
    pics ||= Promise.all(NAMES.map(load));
    const im = await pics.catch(() => { pics = null; return null; }); if (!im || gl.isContextLost()) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const U = {}; for (let i = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(pr, i).name; U[n] = gl.getUniformLocation(pr, n); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, "q"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const T = {}; im.forEach((m, i) => {
      const t = T[NAMES[i]] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, NAMES[i][0] === "t" ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (NAMES[i] === "light") gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      else { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
    });
    gl.uniform1i(U.tile, 0); gl.uniform1i(U.light, 1); gl.uniform1i(U.photo, 2);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.light);
    gl.uniform4f(U.crop, ...CROP); gl.uniform4f(U.cam, CAM.W / 2, CAM.H / 2, CAM.F, CAM.cy); gl.uniform1f(U.dist, CAM.d);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const quad = (x0, y0, x1, y1) => { gl.uniform4f(U.box, x0, y0, x1, y1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const from = (t) => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T[t]); };
    const tile = (t) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T[t]); };
    const patch = (...b) => { gl.uniform1i(U.mode, 0); quad(...b); };
    const drum = (o, rot, x0, x1, mark = 0) => {
      gl.uniform1i(U.mode, 1); gl.uniform4f(U.body, o.Y, o.h, o.R, o.P); gl.uniform4f(U.face, x0 + (o.dx || 0), x1 + (o.dx || 0), o.mk || 0, CAM.cx);
      gl.uniform1f(U.rot, o.ph + rot / D); gl.uniform1f(U.row, o.l); gl.uniform1f(U.mark, mark);
      const l = px(x0, o.Y + o.R, o.h), r = px(x0, o.Y - o.R, o.h), t = px(x0, o.Y, o.h), b = px(x1, o.Y, o.h + o.R);
      quad(l[0] - 14, t[1] - 4, r[0] + 14, b[1] + 6);
    };
    const shaft = (Y, rot, ...cuts) => {
      const u = px(0, Y, 0)[0]; gl.uniform1i(U.mode, 3); gl.uniform1f(U.rot, rot);
      for (const [v0, v1, w = 0] of cuts) { gl.uniform4f(U.body, u + w, 1.4, CAM.d / CAM.F, 0); quad(u + w - 18, v0, u + w + 18, v1); }
    };
    const posts = (o, rot, front) => {
      gl.uniform1i(U.mode, 4); tile("post"); gl.uniform2f(U.clip, 1271, 0);
      const all = []; for (let i = 0; i < 4; i++) all.push([12.7, i * 90, -4.2], [8.98, i * 90 + 45, -4.2], [26.6, i * 90 + 45 + o.out, -5.1]);
      for (const m of all.map(([r, a, X]) => { a = (a + o.turn) * D + rot; return [X, o.Y + r * Math.sin(a), o.h + r * Math.cos(a)]; }).filter((m) => (m[2] > 2) === front).sort((a, b) => a[2] - b[2])) {
        const [u, v] = px(...m), k = (CAM.d - 12) / (CAM.d - m[2]); gl.uniform1f(U.tone, .8 + .2 * m[2] / 27);
        quad(u - 24.5 * k, v - 7.5 * k, u + 24.5 * k, v + 11.5 * k);
      }
    };
    canvas.addEventListener("webglcontextlost", () => { canvas.style.visibility = "hidden"; });
    return {
      // q: angle of the motor's gear. first: angle of the last wheel. wrong: the 12-tooth gear is fitted.
      draw(view, q, last, wrong, marks) {
        const { w, h, u, v, s, up, dy = 0 } = view;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h); gl.uniform2f(U.size, w, h); gl.uniform4f(U.view, u, v, s, dy); gl.uniform1f(U.up, up ? 1 : 0);
        const big = q, small = -2.5 * q, end = wrong ? last : small;
        from("clean"); patch(...CROP); from("photo");
        const c = px(0, SMALL[0].Y, 0)[0];
        if (wrong) {
          const o = TWELVE; gl.uniform1i(U.mode, 2); gl.uniform4f(U.body, o.Y, o.h, o.R, 0); gl.uniform4f(U.face, -4.1, 1.83, 0, CAM.cx); quad(c - 60, 1262, c + 60, 1330);
          patch(c - 25, 1255, c + 25, 1287); } else patch(c - 112, 1269, c + 104, 1338);
        tile("t_wheel"); drum(WHEEL[0], end, 1.5, 29.5); drum(WHEEL[1], small, 1.5, 29.5); drum(WHEEL[2], small, 1.5, 29.5);
        for (const o of BIG) { posts(o, big, false); const m = px(0, o.Y, 0)[0]; patch(m - 26, 1268, m + 26, 1297); posts(o, big, true); }
        tile("t_rim24"); if (!wrong) drum(SMALL[0], small, -6.2, 1.2, marks && 15); else drum(TWELVE, end, -6.2, 1.2); drum(SMALL[1], small, -6.2, 1.2, marks && 15); drum(SMALL[2], small, -6.2, 1.2, marks && 15);
        tile("t_rim60"); for (const o of BIG) drum(o, big, -6.2, 1.2, marks && 6);
        shaft(BIG[1].Y, big, [1457, 1531], [1582, 1682]); shaft(BIG[0].Y, big, [1397, 1500], [1602, 1632]);
        shaft(SMALL[2].Y, small, [1582, 1632]); shaft(SMALL[1].Y, small, [1582, 1630]); shaft(SMALL[0].Y, end, [1580, 1631]);
        patch(1728, 1502, 1812, 1600);
      },
      end() { gl.getExtension("WEBGL_lose_context")?.loseContext(); }
    };
  }

  const ASK = [
    ["battery", "Is the battery charged?"],
    ["ways", "Which way does each gear turn?"],
    ["push", "What is pushing the last gear?"],
    ["me", "Do you want me to do it?"]];
  const TOUCH = ["Coaches may not touch the robot.", "At all.", "You can ask a question."];

  SUB.robokids = {
    html: () => `
<header class="rk-head"><h2>RoboKids</h2>
<p>FRC members run hands-on robotics sessions for younger students at my school. I coach VEX IQ. Coaches are not allowed to touch the robot at all. So here is a robot, and you are the coach.</p></header>

<section class="rk-coach" aria-label="You are the coach">
  <div class="rk-view"><img src="${DIR}photo.webp" width="2050" height="1416" alt="A VEX IQ drivetrain on a white table, seen from above: five blue gears in a row, three omni wheels, and a grey motor." decoding="async"><canvas aria-hidden="true"></canvas></div>
  <div class="rk-talk">
    <p class="rk-line" aria-live="polite"></p>
    <div class="rk-ask">${ASK.map(([k, t]) => `<button type="button" data-ask="${k}">${t}</button>`).join("")}<button type="button" data-ask="again" hidden>Put the small gear back</button></div>
  </div>
</section>
<p class="rk-note">The fault is staged for this page, and so are the answers. The build in the photo has the right gear. The gears, wheels and shafts are cut out of that one photo and turn at their real ratios. The 12-tooth gear is made from a tooth of the 24.</p>

<section class="rk-train" aria-label="How the gear train works">
  <div class="rk-pin">
    <div class="rk-view"><canvas role="img" aria-label="The same five gears, turned by scrolling. One tooth on each gear is marked white."></canvas></div>
    <p class="rk-count" aria-hidden="true"></p>
    <div class="rk-steps">
      <div><h3>Teeth pass one for one</h3><p>Scroll to turn the motor. The big gears have 60 teeth and the small ones 24. Where two gears meet, one tooth goes by on each side, so after 12 teeth a big gear has made a fifth of a turn and a small one half a turn. The white marks are added so you can follow a tooth.</p></div>
      <div><h3>Every meeting flips the direction</h3><p>Two gears that touch turn opposite ways. Each pair of wheels here has one big gear between them, so the direction flips twice and all three wheels agree. An odd number of gears between two wheels keeps them together. An even number makes them fight.</p></div>
      <div><h3>The idler's size cancels</h3><p>The big gear without the motor only passes motion on. From one small gear to the next the ratio is 60/24 &times; 24/60, which is 1. With 36 or 48 teeth it would still be 1. What its size does is fill the space, and three wheels this wide need the space.</p></div>
      <div><h3>The motor's gear does not cancel</h3><p>It has 60 teeth and drives 24, so the wheels turn 2.5 times for each turn of the motor, with 2.5 times less torque before friction. The shafts are 44.45 mm apart. That is three and a half holes on a VEX IQ beam.</p></div>
    </div>
  </div>
</section>

<section class="rk-rest">
  <figure><img src="${DIR}field.webp" width="1320" height="538" loading="lazy" decoding="async" alt="Part of a VEX IQ practice field: white tiles with black lines, yellow posts and beams, a blue and black step, and a small robot parked beside it."><figcaption>The practice field. Cropped so that no students are in the picture.</figcaption></figure>
  <div><h3>VEX IQ</h3><p>VEX IQ is a robotics kit for school students: plastic beams, pins, gears and wheels that push together without tools, plus motors, sensors and a small computer to program. There are also competitions, played on a field like this one.</p></div>
  <div><h3>The sessions</h3><p>There were three in September and October 2026. No competitions yet.</p></div>
</section>`,

    mount(root, kit) {
      const $ = (s) => root.querySelector(s), still = kit.still;
      let gone = false; const ends = []; kit.later(() => { gone = true; ends.forEach((f) => f()); });
      const narrow = () => kit.scroller.clientWidth <= 760;

      // ---------- the coach ----------
      const coach = $(".rk-coach"), box = coach.querySelector(".rk-view"), cv = box.querySelector("canvas"), line = $(".rk-line"), asks = $(".rk-ask");
      let sc, view, q = 0, wrong = true, speed = 0, want = still ? 0 : .42, touched = 0, timer = [];
      const last = () => narrow() ? "at the top" : "on the right";
      const start = () => still ? `You're the coach. The motor turns two of the wheels. The one ${last()} stays still.` : `You're the coach. The motor is running and two wheels turn. The one ${last()} doesn't.`;
      const say = (t) => { line.textContent = t; };
      const wait = (ms, f) => timer.push(setTimeout(() => !gone && f(), still ? Math.min(ms, 900) : ms));
      say(start());
      const paint = () => sc && view && sc.draw(view, q, 0, wrong, false);
      const fit = () => {
        const W = box.clientWidth, H = box.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (!W) return;
        const w = Math.round(W * r), h = Math.round(H * r);
        if (narrow()) { const s = Math.max(h / 1862, w / 1400); view = { w, h, s, up: true, u: 1454, v: 1716 - w / s / 2 }; }
        else { const s = Math.max(w / 2050, h / 1416); view = { w, h, s, up: false, u: 1547, v: 1716 - h / s / 2 }; }
        paint();
      };
      const wake = kit.loop(box, (now, dt) => {
        if (!sc) return false;
        speed += (want - speed) * (1 - Math.exp(-dt / 350)); q += speed * dt / 1000; paint(); return !still;
      });
      Scene(cv).then((s) => { if (gone) { s?.end(); return; } if (!s) { say("This picture needs WebGL to move. The build in it is the correct one."); asks.hidden = true; return; } sc = s; ends.push(s.end); fit(); cv.style.visibility = "visible"; wake(); }).catch((e) => { console.error(e); asks.hidden = true; say("The moving picture could not start. The build in it is the correct one."); });
      const ro = new ResizeObserver(() => { fit(); fit2(); }); ends.push(() => ro.disconnect());

      kit.on(cv, "click", () => { if (!sc) return; say(TOUCH[Math.min(touched++, TOUCH.length - 1)]); if (touched >= TOUCH.length) touched = 0; });
      const answers = {
        battery: "Yes. The motor turns two of the wheels.",
        ways: "Each one turns against the one next to it. The last one doesn't turn.",
        me: "No. Coaches may not touch the robot."
      };
      kit.on(asks, "click", (e) => {
        const b = e.target.closest("button"); if (!b) return; const k = b.dataset.ask; touched = 0;
        if (answers[k]) return say(answers[k]);
        timer.forEach(clearTimeout); timer = [];
        if (k === "again") { wrong = true; paint(); want = still ? 0 : .42; swap(false); say(start()); asks.querySelector("button").focus({ preventScroll: true }); return; }
        asks.inert = true; say("Nothing is. It has 12 teeth, so it's too small to reach.");
        wait(2200, () => { want = 0; });
        wait(3600, () => { wrong = false; paint(); wake(); say("Now it has 24."); });
        wait(4700, () => { want = still ? 0 : .42; wake(); });
        wait(6400, () => { asks.inert = false; swap(true); say("All three wheels turn the same way. You didn't touch anything."); });
      });
      const swap = (done) => asks.querySelectorAll("button").forEach((b) => { b.hidden = (b.dataset.ask === "again") !== done; });
      kit.later(() => timer.forEach(clearTimeout));

      // ---------- the train, turned by scrolling ----------
      const tr = $(".rk-train"), box2 = tr.querySelector(".rk-view"), cv2 = box2.querySelector("canvas"), count = $(".rk-count"), steps = [...root.querySelectorAll(".rk-steps > div")];
      let sc2, view2, p2 = 0, shown = -1, step = -1, starting = false;
      const paint2 = () => sc2 && view2 && sc2.draw(view2, -.35 + p2 * 2 * Math.PI, 0, false, true);
      const fit2 = () => {
        const W = box2.clientWidth, H = box2.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (!W) return;
        const w = Math.round(W * r), h = Math.round(H * r);
        if (narrow()) { const s = Math.max(h / 1846, w / 1000); view2 = { w, h, s, up: true, u: 1449, v: 1420 }; }
        else { const s = w / 1846; view2 = { w, h, s, up: false, u: 1449, v: 1412 }; }
        paint2();
      };
      const show = (p) => {
        p2 = p; paint2();
        const teeth = Math.floor(p * 60 + 1e-6);
        if (teeth !== shown) { shown = teeth; count.textContent = `${teeth} ${teeth === 1 ? "tooth" : "teeth"} past. Big gears ${(teeth / 60).toFixed(2)} of a turn, small gears and wheels ${(teeth / 24).toFixed(2)}.`; }
        const i = Math.min(3, Math.floor(p * 4)); if (i !== step) { step = i; steps.forEach((d, j) => d.classList.toggle("on", j === i)); }
      };
      ro.observe(box); ro.observe(box2);
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !starting) { starting = true; io.disconnect(); Scene(cv2).then((s) => { if (gone) { s?.end(); return; } sc2 = s; if (s) { ends.push(s.end); fit2(); cv2.style.visibility = "visible"; } }).catch(console.error); } }, { root: kit.scroller, rootMargin: "80%" });
      io.observe(tr); ends.push(() => io.disconnect());
      show(0); kit.scrub(tr, show);
    }
  };
}
