// Live CAD on a white page. Loaded only when a viewer comes near the screen (Kit.cad in kit.js does that).
// Light: one studio, written down once in STUDIO. The same soft boxes light the parts (as an environment)
// and cast the shadows (eight small shadow maps). When nothing moves, the picture is refined for about a second:
// each pass moves the shadow lights a little and the camera by part of a pixel, so shadows go truly soft and edges clean. Then it stops.
import * as T from "../vendor/three/three-cad.min.js";

const L = 8, TILE = 1024, FINE = 80;                     // shadow lights, size of one shadow map, passes in the still picture
const V3 = (x, y, z) => new T.Vector3(x, y, z);
// Soft boxes: where, half width, half height, brightness, how many of the eight lights they get.
const STUDIO = {
  boxes: [ { at: V3(-.34, .70, -.72), w: .95, h: .40, glow: 6.2, n: 3 }, { at: V3(.98, .40, .12), w: .20, h: .60, glow: 5.0, n: 1 }, { at: V3(.18, .66, .80), w: .85, h: .32, glow: 2.8, n: 1 } ],
  sky: .40, wall: .34, floor: .95, dome: 3
};
const glsl = (n) => (Number.isInteger(n) ? n + ".0" : String(n));
const ENV = `
vec3 studio(vec3 d){
  float up = smoothstep(-.12,.10,d.y);
  vec3 c = vec3(mix(${glsl(STUDIO.floor)}*mix(1.,.55,smoothstep(.3,1.,-d.y)), mix(${glsl(STUDIO.wall)},${glsl(STUDIO.sky)},smoothstep(.0,.9,d.y)), up));
  ${STUDIO.boxes.map((b) => { const z = b.at.clone().normalize(), x = V3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x), v = (q) => `vec3(${q.x.toFixed(5)},${q.y.toFixed(5)},${q.z.toFixed(5)})`;
    return `{ float k=dot(d,${v(z)}); vec2 p=vec2(dot(d,${v(x)}),dot(d,${v(y)}))/max(k,1e-3); vec2 e=1.-smoothstep(vec2(${glsl(b.w)},${glsl(b.h)})*.72,vec2(${glsl(b.w)},${glsl(b.h)})*1.18,abs(p)); c=mix(c,vec3(${glsl(b.glow)})*(.62-.38*p.x/${glsl(b.w)}),step(0.,k)*e.x*e.y); }`; }).join("\n  ")}
  return c;
}`;

// ---------- shared shader pieces ----------
const SHADE = `
uniform highp sampler2DShadow cadDepth; uniform mat4 cadLight[${L}]; uniform vec4 cadDir[${L}]; uniform float cadSoft; uniform float cadSize; uniform vec2 cadTurn; uniform float cadUnder;
float cadLit(int i, vec3 p, vec3 n){
  vec4 q = cadLight[i]*vec4(p + n*cadSize*.0022, 1.); vec3 s = q.xyz;
  if(abs(s.x-.5)>.495||abs(s.y-.5)>.495) return 1.;
  vec2 cell = vec2(float(i-(i/4)*4), float(i/4)), k = vec2(.25,.5); float lit=0.;
  for(int j=0;j<5;j++){ float r=sqrt((float(j)+.5)/5.)*cadSoft, a=float(j)*2.39996; vec2 o=vec2(cos(a),sin(a))*r; o=vec2(o.x*cadTurn.x-o.y*cadTurn.y,o.x*cadTurn.y+o.y*cadTurn.x);
    lit += texture(cadDepth, vec3((cell+clamp(s.xy+o,vec2(.002),vec2(.998)))*k, s.z-.0012)); }
  return lit/5.;
}`;
const VISIBLE = `
vec2 cadSee(vec3 p, vec3 n, vec3 r, float rough){       // x: how much of the light reaches this point, y: how much of what it mirrors
  float tight = mix(26.,3.,smoothstep(.12,.7,rough)), a=0.,A=0.,b=0.,B=0.;
  for(int i=0;i<${L};i++){ vec3 l=cadDir[i].xyz; float w=cadDir[i].w, nl=max(dot(n,l),0.), g=pow(max(dot(r,l),0.),tight), s=nl>0.?cadLit(i,p,n):0.; a+=s*nl*w; A+=nl*w; b+=s*g*w; B+=g*w; }
  float h=max(smoothstep(-.02,.34,p.y/cadSize),cadUnder), under=.10+.90*h, f=1.6*(.5-.5*n.y), F=5.*pow(max(-r.y+.15,0.),1.2);
  float d=(a+f*under)/(A+f+1e-3), m=(b+F*under+.35*d)/(B+F+.35);
  return vec2(d,m);
}`;
const TONE = `
vec3 cadTone(vec3 c){                                    // ACES, Hill's fit
  c*=cadExposure; c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;
  c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);
  return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }`;
const NOISE = `
float cadHash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float cadNoise(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(cadHash(i),cadHash(i+vec3(1,0,0)),f.x),mix(cadHash(i+vec3(0,1,0)),cadHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(cadHash(i+vec3(0,0,1)),cadHash(i+vec3(1,0,1)),f.x),mix(cadHash(i+vec3(0,1,1)),cadHash(i+vec3(1)),f.x),f.y),f.z); }`;
// What each material does to the surface before it is lit. vPart is in millimetres in the part's own frame.
const SURFACE = {
  // Printed plastic: layer lines on the sides, a 45 degree raster on the flats. Both fade out before they get finer than a pixel.
  print: `{ float h=dot(vPart,cadLayer), flatness=smoothstep(.93,.985,abs(dot(normalize(vPartN),cadLayer))); vec3 A=normalize(abs(cadLayer.z)<.9?cross(cadLayer,vec3(0,0,1)):vec3(1,0,0)), B=cross(cadLayer,A), Rr=normalize(A+B);
    float t=dot(vPart,Rr), px=max(fwidth(h),1e-5), py=max(fwidth(t),1e-5);
    vec3 up=normalize((viewMatrix*vec4(cadFrame*cadLayer,0.)).xyz), al=normalize((viewMatrix*vec4(cadFrame*Rr,0.)).xyz);
    normal=normalize(normal+up*(1.-flatness)*sin(h*31.416)*.16*(1.-smoothstep(.3,.9,px/.1))+al*flatness*sin(t*13.96)*.05*(1.-smoothstep(.3,.9,py/.225)));
    float band=mix(cadHash(vec3(floor(h/.6),3.,7.)),cadHash(vec3(floor(t/.9),5.,2.)),flatness), keep=1.-smoothstep(.5,1.3,mix(px/.6,py/.9,flatness));
    float fleck=cadNoise(vPart*3.1)*.6+cadNoise(vPart*7.7)*.4; roughnessFactor=clamp(roughnessFactor*(1.+(band-.5)*.15*keep+(fleck-.5)*.16),.05,1.); }`,
  brushed: `{ vec3 q=vPart; float g=cadNoise(q*vec3(.02,1.4,1.4))*.5+cadNoise(q*vec3(.05,4.,4.))*.5; roughnessFactor=clamp(roughnessFactor*(1.+(g-.5)*.5),.05,1.); diffuseColor.rgb*=.97+.06*g; }`,
  fabric: `{ float g=cadNoise(vPart*.9); diffuseColor.rgb*=.9+.2*g; }`
};
// Materials by the name they carry in the .glb. work/cad/README.md lists them. Anything else keeps the colour it came with.
const MATERIALS = {
  petgcf: { color: 0x1c1d1e, roughness: .47, ior: 1.7, surface: "print" },
  dab: { color: 0xe4e4e0, roughness: .62 },
  black_plastic: { color: 0x19191a, roughness: .46 }, rubber: { color: 0x141414, roughness: .82, specularIntensity: .6 },
  aluminium: { color: 0xb4b7ba, metalness: 1, roughness: .38, surface: "brushed" }, black_anodised: { color: 0x2c2d2f, metalness: .85, roughness: .42 },
  steel: { color: 0xc3c4c6, metalness: 1, roughness: .26 }, brass: { color: 0xd9b45c, metalness: 1, roughness: .3 },
  // Clear sheet: haze is what one surface swallows seen square on; the rest is what a real surface of index 1.5 mirrors. Its sawn edges are a material of their own, because that is where the light comes out.
  clear: { color: 0x74868c, roughness: .05, clear: .045 }, clear_edge: { color: 0xb9cdd0, roughness: .3, edge: .68 }, smoked: { color: 0x101113, roughness: .08, clear: .45 },
  red_acrylic: { color: 0xad0e15, roughness: .1 }, red_edge: { color: 0xe2262a, roughness: .35 },
  yellow_print: { color: 0xefb70c, roughness: .46, surface: "print" }, grey_print: { color: 0x37393b, roughness: .47, surface: "print" },
  bumper_blue: { color: 0x1d4583, roughness: .86, sheen: .5, sheenRoughness: .5, sheenColor: 0x6f9be0, surface: "fabric" }, bumper_red: { color: 0xb01c22, roughness: .86, sheen: .5, sheenRoughness: .5, sheenColor: 0xe08080, surface: "fabric" },
  green_wheel: { color: 0x3fa535, roughness: .55 }, orange_roller: { color: 0xea6a14, roughness: .5 }, orange_print: { color: 0xe8701c, roughness: .48 }, blue_wheel: { color: 0x1f4fc4, roughness: .55 },
  yellow: { color: 0xf0bf12, roughness: .5 }, white_plastic: { color: 0xeeeeec, roughness: .45 }, grey_plastic: { color: 0x8a8d90, roughness: .5 }, wood: { color: 0xc9a06a, roughness: .7 }, red: { color: 0xc01f1f, roughness: .5 }
};

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
// Direction and weight of shadow light i in pass k. Pass 0 is the one you see while things move.
const aim = (i, k, out, below) => {
  let j = i; for (const b of STUDIO.boxes) {
    if (j < b.n) { const u = (halton(k * b.n + j + 1, 2) + (k ? 0 : .25 / b.n)) % 1, v = halton(k * b.n + j + 1, 3), z = b.at.clone().normalize(), x = V3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x);
      out.copy(z).addScaledVector(x, (2 * u - 1) * b.w).addScaledVector(y, (2 * v - 1) * b.h).normalize(); return b.glow * 4 * b.w * b.h / b.n; }
    j -= b.n; }
  const n = STUDIO.dome, m = k * n + j, u = ((.5 + m * .7548776662) % 1) * .98 + .01, v = (.5 + m * .569840291) % 1, r = Math.sqrt(1 - u * u);
  out.set(Math.cos(v * 6.2832) * r, Math.max(.06, u), Math.sin(v * 6.2832) * r); if (below) out.y = -out.y; return STUDIO.sky * 6.2832 / n * (below ? 4 : 1.6);
};

const files = new Map();                                  // one download per model while a page is open
const breathe = () => new Promise((ok) => (window.scheduler?.yield ? scheduler.yield().then(ok) : setTimeout(ok)));
const takeOut = async (file) => {                         // the file -> the .glb zipped inside it (chunk "CADZ")
  const v = new DataView(file.buffer);
  for (let at = 12; at + 8 <= file.length;) {
    const n = v.getUint32(at + 4, true);
    if (v.getUint32(at) === 0x4341445a) return new Response(new Blob([file.subarray(at + 8, at + 8 + n)]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    at += 8 + n + (n & 1);
  }
  throw new Error("no model in the file");
};
const fetchAll = async (url, tell) => {
  const r = await fetch(url); if (!r.ok) throw new Error(url + " " + r.status);
  const size = +r.headers.get("content-length"), reader = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); n += value.length; if (size) tell(Math.min(1, n / size)); }
  const all = new Uint8Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } return all;
};
const load = (url, got = () => {}) => {
  if (!files.has(url)) { const it = { ears: new Set(), q: 0 }; it.p = fetchAll(url, (q) => { it.q = q; it.ears.forEach((f) => f(q)); }).then(takeOut); files.set(url, it); it.p.catch(() => files.delete(url)); }
  const it = files.get(url); it.ears.add(got); got(it.q); return it.p;
};
export const forget = () => files.clear();
const decoder = async () => { try { if (T.MeshoptDecoder.supported) { await T.MeshoptDecoder.ready; return T.MeshoptDecoder; } } catch {} return T.MeshoptDecoderPlain; };   // the plain one needs no WebAssembly

/* open(canvas, kit, o) -> viewer
   o.url      the model, packed by work/cad/ship.py
   o.got(q)   how much of it has arrived, 0 to 1
   o.fit      { at: [x, y, z], w, h }  what has to fit in the picture, in mm, Z up as in CAD; left out: the whole model
   o.home     { az, el } degrees, CAD axes (az -90 looks along +y)
   o.bake     true for models whose parts need layer lines and exact part frames
   o.floor    height of the floor in mm, for models that don't stand on zero
   o.under    true: the view may go right under the model. The floor's shadow fades, and light comes from below
   o.setup(v) once, when the parts are there. v.parts: Map(name -> object), v.root (mm, Z up), v.change() after moving something
   o.drawn(v) after each picture in which something moved, for words that follow a part: v.spot(vector in mm, Z up) gives its place on the canvas in px
   o.grab(v, ray, event)  return { move(ray, event), end() } to take a drag for yourself, or nothing to let it turn the view */
export async function open(canvas, kit, o) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
  if (!gl) throw new Error("no WebGL 2");
  let dead = false; const bytes = load(o.url, o.got);
  const renderer = new T.WebGLRenderer({ canvas, context: gl }); renderer.autoClear = false; renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.info.autoReset = false;
  const trash = []; const keep = (x) => (trash.push(x), x);
  const end = () => { if (dead) return; dead = true; trash.forEach((x) => x.dispose()); renderer.dispose(); renderer.forceContextLoss(); };
  kit.later(end);
  try {
  const loader = new T.GLTFLoader().setMeshoptDecoder(await decoder()), gltf = await loader.parseAsync((await bytes).slice(0), "");
  if (dead) return null;

  // ---------- studio ----------
  const scene = new T.Scene(), envScene = new T.Scene();
  const ball = new T.Mesh(keep(new T.SphereGeometry(10, 64, 32)), keep(new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, vertexShader: "varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: ENV + "varying vec3 v; void main(){ gl_FragColor=vec4(studio(normalize(v)),1.); }" })));
  envScene.add(ball); const pm = new T.PMREMGenerator(renderer), env = keep(pm.fromScene(envScene, .012, .1, 100, { size: 512 })); pm.dispose();
  scene.environment = env.texture;

  const depth = keep(new T.WebGLRenderTarget(TILE * 4, TILE * 2, { depthTexture: new T.DepthTexture(TILE * 4, TILE * 2, T.UnsignedIntType) })); depth.depthTexture.compareFunction = T.LessEqualCompare; depth.depthTexture.minFilter = depth.depthTexture.magFilter = T.LinearFilter;
  const U = { cadDepth: { value: depth.depthTexture }, cadLight: { value: Array.from({ length: L }, () => new T.Matrix4()) }, cadDir: { value: Array.from({ length: L }, () => new T.Vector4()) },
    cadSoft: { value: .004 }, cadSize: { value: 1 }, cadTurn: { value: new T.Vector2(1, 0) }, cadUnder: { value: 0 }, cadExposure: { value: o.exposure || 1.25 } };

  const patch = (m, spec) => {
    const own = { cadLayer: { value: V3(0, 0, 1) }, cadFrame: { value: new T.Matrix4() } }; m.userData.own = own;
    const surf = SURFACE[spec.surface] || "", clear = spec.clear, edge = spec.edge;
    m.customProgramCacheKey = () => "cad" + (o.bake ? "b" : "") + (spec.surface || "") + (clear ? "c" : edge ? "e" : "");
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, own);
      s.vertexShader = s.vertexShader.replace("void main() {", "varying vec3 vCad; varying vec3 vPart; varying vec3 vPartN;\nvoid main() {").replace("#include <project_vertex>", `#include <project_vertex>
        vec4 cadP=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        cadP=instanceMatrix*cadP;
        #endif
        vCad=(modelMatrix*cadP).xyz; vPart=${o.bake ? "position" : "vCad"}; vPartN=normal;`);
      s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 vCad; varying vec3 vPart; varying vec3 vPartN; uniform vec3 cadLayer; uniform mat4 cadFrame4; uniform float cadExposure;\n#define cadFrame mat3(cadFrame4)\n${SHADE}${VISIBLE}${TONE}${NOISE}\nvoid main() {`)
        .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + surf)
        .replace("#include <lights_fragment_maps>", `#include <lights_fragment_maps>
          { vec3 wn=inverseTransformDirection(normal,viewMatrix), wv=inverseTransformDirection(geometryViewDir,viewMatrix); vec2 see=cadSee(vCad,wn,reflect(-wv,wn),material.roughness); if(cadUnder>0.){ vec3 lo=vec3(.36,-.86,.36), R=reflect(-wv,wn); irradiance+=cadUnder*vec3(1.9)*pow(max(dot(wn,lo)*.5+.5,0.),3.); radiance+=cadUnder*vec3(2.6)*smoothstep(.62,.95,dot(R,lo)); }
            irradiance*=see.x; radiance*=see.y; }`)
        .replace("#include <tonemapping_fragment>", clear
          ? `{ float c=max(abs(dot(normal,geometryViewDir)),.05), F=.04+.96*pow(1.-c,5.), swallowed=1.-exp(-opacity/max(c,.2));      // the slanted way through is longer
              gl_FragColor=vec4(cadTone(totalSpecular*.62)+diffuseColor.rgb*swallowed, 1.-(1.-F)*(1.-swallowed)); }`
          : edge ? "gl_FragColor=vec4(cadTone(gl_FragColor.rgb)*opacity, opacity);" : "gl_FragColor.rgb=cadTone(gl_FragColor.rgb);")
        .replace("#include <colorspace_fragment>", "").replace("#include <premultiplied_alpha_fragment>", "");
      s.uniforms.cadFrame4 = own.cadFrame;
    };
    return m;
  };
  const made = new Map();
  const material = (src, node) => {
    const spec = MATERIALS[src.name] || { color: src.color.getHex(), roughness: src.roughness ?? .5, metalness: src.metalness ?? 0, clear: src.opacity < .95 ? src.opacity * .15 : 0 };
    const id = src.name + (o.bake ? node.uuid : ""); if (made.has(id)) return made.get(id);
    const m = keep(new T.MeshPhysicalMaterial({ color: spec.color, roughness: spec.roughness, metalness: spec.metalness || 0, specularIntensity: spec.specularIntensity ?? 1, ior: spec.ior || 1.5, sheen: spec.sheen || 0, sheenRoughness: spec.sheenRoughness || 1, sheenColor: spec.sheenColor || 0 }));
    if (spec.clear || spec.edge) { m.transparent = true; m.opacity = spec.clear || spec.edge; m.depthWrite = false; m.side = spec.edge ? T.FrontSide : T.DoubleSide; m.blending = T.CustomBlending; m.blendEquation = T.AddEquation; m.blendSrc = T.OneFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.forceSinglePass = false; }
    if (src.vertexColors) m.vertexColors = true;
    patch(m, spec); m.userData.clear = spec.clear ? 3 : spec.edge ? 2 : 0; made.set(id, m); return m;
  };

  // ---------- the model, in millimetres, Z up ----------
  const root = new T.Group(); root.rotation.x = -Math.PI / 2; scene.add(root);
  const inner = new T.Group(); inner.scale.setScalar(1000); inner.rotation.x = Math.PI / 2; root.add(inner); inner.add(gltf.scene);
  scene.updateMatrixWorld(true);
  const parts = new Map(), solid = []; let tris = 0;
  gltf.scene.traverse((n) => { if (n.name) parts.set(n.name, n); });
  gltf.scene.traverse((n) => {
    if (!n.isMesh) return; const old = n.material; keep(old); if (o.bake) n.geometry = n.geometry.clone(); const g = keep(n.geometry);   // two parts may share one mesh
    if (o.bake) {                                         // plain floats in the part's own frame
      for (const k of ["position", "normal"]) { const a = g.attributes[k], f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { f[i * 3] = a.getX(i); f[i * 3 + 1] = a.getY(i); f[i * 3 + 2] = a.getZ(i); } g.setAttribute(k, new T.BufferAttribute(f, 3)); }
      n.updateMatrix(); g.applyMatrix4(n.matrix); n.position.set(0, 0, 0); n.quaternion.identity(); n.scale.set(1, 1, 1);
    }
    g.computeBoundingSphere(); n.material = material(old, n); const own = n.material.userData.own;
    const lay = n.parent?.userData.layer || n.userData.layer; if (lay) own.cadLayer.value.fromArray(lay);
    n.onBeforeRender = () => own.cadFrame.value.copy(n.matrixWorld);
    solid.push(n); if (n.material.userData.clear) { n.layers.set(1); n.renderOrder = n.material.userData.clear; }
    tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * (n.isInstancedMesh ? n.count : 1);
  });

  // ---------- floor: nothing but the page's white and the shadow ----------
  const paper = new T.Color(1, 1, 1); { const c = getComputedStyle(document.getElementById("sheet") || document.body).backgroundColor.match(/[\d.]+/g); if (c && (c.length < 4 || +c[3] > .9) && !o.white) paper.setRGB(c[0] / 255, c[1] / 255, c[2] / 255).convertSRGBToLinear(); }
  const floor = new T.Mesh(keep(new T.CircleGeometry(1, 96)), keep(new T.ShaderMaterial({ depthWrite: false, uniforms: { ...U, paper: { value: paper }, reach: { value: 1 }, zoom: { value: 1 }, view: { value: new T.Vector2(1, 1) } },
    vertexShader: "varying vec3 vCad; void main(){ vec4 w=modelMatrix*vec4(position,1.); vCad=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",
    fragmentShader: SHADE + `varying vec3 vCad; uniform vec3 paper; uniform float reach; uniform vec2 view;
      void main(){ float a=0.,A=1.; if(moving>.5) a=1.-.85*texture2D(soft,(vCad.xz-cadMid)/reach*.5+.5).r; else { A=0.; for(int i=0;i<${L};i++){ float w=cadDir[i].w*cadDir[i].y; a+=w*cadLit(i,vCad,vec3(0.,.4,0.)); A+=w; } }
        vec2 q=gl_FragCoord.xy/view, e=mix(1.-smoothstep(vec2(.55),vec2(.98),abs(q*2.-1.)),vec2(1.),smoothstep(1.05,1.7,zoom));
        float dark=(1.-a/A)*(1.-smoothstep(.5,1.,length(vCad.xz-cadMid)/reach)); dark=min(.86,pow(max(0.,dark-.07)/.93,1.12)*.98)*min(1.,e.x*e.y)*fade; gl_FragColor=vec4(paper*(1.-dark),1.); }`.replace("uniform float reach;", "uniform float reach; uniform float zoom; uniform vec2 cadMid; uniform sampler2D soft; uniform float moving; uniform float fade;") })));
  Object.assign(floor.material.uniforms, { cadMid: { value: new T.Vector2() }, soft: { value: null }, moving: { value: 1 }, fade: { value: 1 } }); floor.rotation.x = -Math.PI / 2; floor.renderOrder = -1; floor.layers.set(2); scene.add(floor);

  // ---------- shadow maps ----------
  const plain = keep(new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide })), lamp = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), ballBox = new T.Sphere(), box = new T.Box3(), tmp = V3(), one = new T.Matrix4(), corner = new T.Box3(), half = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  lamp.layers.set(0);
  let below = false;                                       // the camera is under the model: the three dome lights shine up instead of down
  const cast = (k, from = 0, count = L) => {
    if (k === 0) { box.makeEmpty(); for (const n of solid) if (n.visible && n.parent.visible) { n.updateWorldMatrix(true, false); if (!n.geometry.boundingBox) n.geometry.computeBoundingBox(); if (n.isInstancedMesh) { for (let i = 0; i < n.count; i++) { n.getMatrixAt(i, one); box.union(corner.copy(n.geometry.boundingBox).applyMatrix4(one.premultiply(n.matrixWorld))); } } else box.union(corner.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld)); }
      box.getBoundingSphere(ballBox); }
    const R = ballBox.radius * 1.02; renderer.setRenderTarget(depth); scene.overrideMaterial = plain;
    for (let q = 0; q < count; q++) { const i = (from + q) % L, w = aim(i, k, tmp, below), d = U.cadDir.value[i]; d.set(tmp.x, tmp.y, tmp.z, w);
      lamp.left = lamp.bottom = -R; lamp.right = lamp.top = R; lamp.near = 0; lamp.far = 4 * R; lamp.position.copy(ballBox.center).addScaledVector(tmp, 2 * R); lamp.up.set(0, 0, 1); lamp.lookAt(ballBox.center); lamp.updateProjectionMatrix(); lamp.updateMatrixWorld();
      U.cadLight.value[i].copy(half).multiply(lamp.projectionMatrix).multiply(lamp.matrixWorldInverse);
      const x = (i % 4) * TILE, y = (i >> 2) * TILE; depth.viewport.set(x, y, TILE, TILE); depth.scissor.set(x, y, TILE, TILE); depth.scissorTest = true; renderer.setRenderTarget(depth); renderer.clear(false, true, false); renderer.render(scene, lamp); }
    scene.overrideMaterial = null;
  };

  // ---------- camera ----------
  const FOV = o.fov || 17, cam = new T.PerspectiveCamera(FOV, 1, 10, 1e5); cam.layers.enable(1); cam.layers.enable(2);
  const home = { az: -101, el: 38, zoom: 1, ...o.home }, view = { ...home }, spin = { az: 0, el: 0 }; let back = null, fit = o.fit, W = 0, H = 0;
  const target = V3();
  const place = () => {
    const f = fit, tv = Math.tan(FOV * Math.PI / 360), D = Math.max(f.w / 2 / (tv * cam.aspect), f.h / 2 / tv) / view.zoom, a = view.az * Math.PI / 180, e = view.el * Math.PI / 180;
    target.set(f.at[0], f.at[2], -f.at[1]); cam.position.set(Math.cos(a) * Math.cos(e), Math.sin(e), -Math.sin(a) * Math.cos(e)).multiplyScalar(D).add(target); cam.near = D * .2; cam.far = D * 4; cam.lookAt(target); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  };

  // ---------- pictures: live, running mean, screen ----------
  const wide = renderer.extensions.has("EXT_color_buffer_float") ? T.FloatType : T.HalfFloatType;
  const live = keep(new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })), mean = [0, 1].map(() => keep(new T.WebGLRenderTarget(4, 4, { type: wide, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter })));
  const flatCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = keep(new T.BufferGeometry()); tri.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = (frag, uniforms) => { const m = new T.Mesh(tri, keep(new T.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: "void main(){ gl_Position=vec4(position,1.); }", fragmentShader: frag }))); m.frustumCulled = false; const s = new T.Scene(); s.add(m); s.u = uniforms; return s; };
  const mix = quad("uniform sampler2D a,b; uniform float k; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); gl_FragColor=mix(texelFetch(a,p,0),texelFetch(b,p,0),k); }", { a: { value: null }, b: { value: live.texture }, k: { value: 1 } });
  const show = quad(`uniform sampler2D a; uniform vec2 size; uniform float q; float r(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c=clamp(texture(a,gl_FragCoord.xy/size*q).rgb,0.,1.); c=mix(1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308)));
      float d=(r(gl_FragCoord.xy)+r(gl_FragCoord.xy+17.)-1.)/255.; gl_FragColor=vec4(all(greaterThan(c,vec3(.9985)))?vec3(c):c+d,1.); }`, { a: { value: null }, size: { value: new T.Vector2() }, q: { value: 1 } });
  // While parts or the view move, the floor's shadow comes from a small picture of it seen from above, blurred, so that eight lights look like one soft one.
  const SOFT = 320, puddle = [0, 1].map(() => keep(new T.WebGLRenderTarget(SOFT, SOFT, { type: T.HalfFloatType, depthBuffer: false })));
  const spill = quad(SHADE + `uniform float reach, level; uniform vec2 cadMid; void main(){ vec2 q=(gl_FragCoord.xy/${SOFT}.*2.-1.)*reach+cadMid; float a=0.,A=0.; for(int i=0;i<${L};i++){ float w=cadDir[i].w*cadDir[i].y; a+=w*cadLit(i,vec3(q.x,level,q.y),vec3(0.,.4,0.)); A+=w; } gl_FragColor=vec4(1.-a/A,0.,0.,1.); }`, { ...U, reach: floor.material.uniforms.reach, cadMid: floor.material.uniforms.cadMid, level: { value: 0 } });
  const blur = quad(`uniform sampler2D a; uniform vec2 way; void main(){ float t=0.,W=0.; for(int i=-10;i<=10;i++){ float w=exp(-float(i*i)/40.); t+=w*texture2D(a,gl_FragCoord.xy/${SOFT}.+way*float(i)*1.45/${SOFT}.).r; W+=w; } gl_FragColor=vec4(t/W,0.,0.,1.); }`, { a: { value: null }, way: { value: new T.Vector2() } });
  const pool = () => {
    spill.u.level.value = floor.position.y; const go = (sc, to) => { renderer.setRenderTarget(puddle[to]); renderer.render(sc, flatCam); }; go(spill, 0);
    for (const [x, y, from] of [[1, 0, 0], [0, 1, 1]]) { blur.u.a.value = puddle[from].texture; blur.u.way.value.set(x, y); go(blur, from ^ 1); }
    floor.material.uniforms.soft.value = puddle[0].texture;
  };
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false;
    let r = Math.min(2, devicePixelRatio || 1); r = Math.min(r, Math.sqrt(3.4e6 / (w * h))); const x = Math.round(w * r), y = Math.round(h * r); if (x === W && y === H) return true;
    W = x; H = y; renderer.setPixelRatio(1); renderer.setSize(W, H, false); live.setSize(W, H); mean.forEach((m) => m.setSize(W, H)); show.u.size.value.set(W, H); cam.aspect = W / H; return true;
  };
  let moved = true, posed = true, pass = 0, flip = 0, q = 1, slow = 0, good = 0, spent = 0, base = 16.7, shadeAt = 0, old = 0, turnOf = 0; const heavy = tris > 5e5, big = tris > 2.5e5;
  const draw = (scale) => {
    const w = Math.round(W * scale), h = Math.round(H * scale); live.viewport.set(0, 0, w, h); live.scissor.set(0, 0, w, h); live.scissorTest = scale < 1; floor.material.uniforms.view.value.set(w, h); floor.material.uniforms.zoom.value = view.zoom / home.zoom;
    renderer.setRenderTarget(live); renderer.setClearColor(paper, 1); renderer.clear(); renderer.render(scene, cam);
  };
  const present = (tex, scale) => { show.u.a.value = tex; show.u.q.value = scale; renderer.setRenderTarget(null); renderer.setViewport(0, 0, W, H); renderer.render(show, flatCam); };
  const v = { root, parts, scene, cam, canvas, T, get triangles() { return Math.round(tris); }, calls: 0, change() { posed = moved = true; wake(); }, view, home, get settled() { return pass >= FINE && !moved; },
    spot(p) { const q = tmp.set(p.x, p.z, -p.y).project(cam); return [(q.x + 1) / 2 * canvas.clientWidth, (1 - q.y) / 2 * canvas.clientHeight]; },
    fit(f) { fit = f; moved = true; wake(); }, look(p) { Object.assign(view, p); moved = true; wake(); }, glide(p) { spin.az = spin.el = 0; back = p; if (kit.still) { Object.assign(view, back); back = null; } moved = true; wake(); }, end };

  const frame = (now, dt) => {
    if (dead || !size()) return false;
    let turning = false; const drive = o.drive?.(v, now, dt); if (drive) turning = true;
    if (back) { const k = kit.still ? 1 : 1 - Math.exp(-dt / 130); let far = 0; for (const n of ["az", "el", "zoom"]) { if (back[n] === undefined) continue; const d = back[n] - view[n]; view[n] += d * k; far = Math.max(far, Math.abs(d) * (n === "zoom" ? 60 : 1)); } if (far < .05) { Object.assign(view, back); back = null; } moved = true; }
    else if (!held.size && (spin.az || spin.el)) { view.az += spin.az * dt; view.el += spin.el * dt; const k = Math.exp(-dt / 260); spin.az *= k; spin.el *= k; if (Math.hypot(spin.az, spin.el) < .0015) spin.az = spin.el = 0; moved = true; }
    view.el = Math.min(o.under ? 89 : 88, Math.max(o.under ? -89 : 4, view.el));
    if (o.under) { const low = view.el < -3; if (low !== below) { below = low; posed = true; } U.cadUnder.value = Math.min(1, Math.max(0, (4 - view.el) / 16)); floor.visible = view.el > 0; floor.material.uniforms.fade.value = Math.min(1, Math.max(0, view.el / 9)); }
    renderer.info.reset();
    if (moved) {
      if (pass === 0 && dt < 100) {                       // hold the screen's rate: fewer pixels while moving if it can't keep up, more again if it can
        base = Math.min(base, Math.max(6.5, base * .9 + dt * .1)); if (dt > base * 1.45) { slow++; good = 0; } else { good++; slow = Math.max(0, slow - .25); }
        if (slow > 5 && q > .5) { q = Math.max(.5, q * .84); slow = 0; } else if (good > 160 && q < 1) { q = Math.min(1, q * 1.1); good = 0; }
      }
      if (posed || old > 0 || shadeAt !== 0) {               // parts of a big model move: two of the eight lights look again in each frame, so all are at most four frames behind
        if (posed) old = L; const all = !big || shadeAt !== 0, n = all ? L : 2; U.cadTurn.value.set(1, 0); U.cadSoft.value = .02; cast(0, all ? 0 : turnOf, n); pool(); U.cadSoft.value = .0085; turnOf = (turnOf + n) % L; old = Math.max(0, old - n); posed = false; shadeAt = 0; }
      floor.material.uniforms.moving.value = 1; cam.clearViewOffset(); place(); draw(q); present(live.texture, q); o.drawn?.(v); v.calls = renderer.info.render.calls; moved = old > 0; pass = 0; spent = now; turning = true; ready();
    } else if (!turning && !held.size && pass < FINE) {
      const k = pass;                                      // pass 0 is the moving picture once more at full size, so nothing jumps when the refining starts
      floor.material.uniforms.moving.value = k ? 0 : 1;
      if (k) { if (heavy && k > 1) cast(k, (k * 2) % L, 2); else cast(k); shadeAt = k; const an = halton(k, 2) * 6.2832; U.cadTurn.value.set(Math.cos(an), Math.sin(an)); U.cadSoft.value = .0035; }
      cam.setViewOffset(W, H, halton(k + 1, 2) - .5, halton(k + 1, 3) - .5, W, H); draw(1);
      const to = mean[flip ^ 1]; mix.u.a.value = mean[flip].texture; mix.u.k.value = k === 0 ? 1 : 1.6 / (k + 5); renderer.setRenderTarget(to); renderer.render(mix, flatCam); flip ^= 1; pass++;
      present(to.texture, 1);
    }
    canvas.dataset.settled = pass >= FINE ? "1" : "";
    return turning || held.size > 0 || pass < FINE;
  };
  const held = new Map(); let task = null, gap = 0, lastTap = 0, wasTap = null;
  const wake = kit.loop(canvas, frame);

  // ---------- hands ----------
  const ray = new T.Raycaster(); ray.layers.enable(1);
  const point = (e) => { const b = canvas.getBoundingClientRect(); cam.clearViewOffset(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return ray; };
  const zoom = (k) => { view.zoom = Math.min(5, Math.max(.7, view.zoom * k)); back = null; moved = true; wake(); };
  const goHome = () => { spin.az = spin.el = 0; back = home; if (kit.still) { Object.assign(view, home); back = null; } moved = true; wake(); };
  kit.on(canvas, "pointerdown", (e) => {
    if (e.button) return; held.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp, sure: e.pointerType !== "touch" }); canvas.setPointerCapture(e.pointerId); spin.az = spin.el = 0; back = null; wasTap = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    if (held.size === 1) task = o.grab?.(v, point(e), e) || null; else { task?.end?.(); task = null; const [a, b] = [...held.values()]; gap = Math.hypot(a.x - b.x, a.y - b.y); }
    canvas.classList.add("held"); wake();
  });
  kit.on(canvas, "pointermove", (e) => {
    const p = held.get(e.pointerId); if (!p) { if (e.pointerType === "mouse" && o.over) canvas.style.cursor = o.over(v, point(e)) || ""; return; }
    if (!p.sure && held.size === 1) { const x = Math.abs(e.clientX - p.x), y = Math.abs(e.clientY - p.y); if (x < 6 || x < y) return; p.sure = true; p.x = e.clientX; p.y = e.clientY; }   // a finger going up or down is scrolling the page
    const dx = e.clientX - p.x, dy = e.clientY - p.y, dt = Math.max(4, e.timeStamp - p.t); p.x = e.clientX; p.y = e.clientY; p.t = e.timeStamp; if (wasTap && Math.hypot(p.x - wasTap.x, p.y - wasTap.y) > 6) wasTap = null;
    if (held.size === 2) { const [a, b] = [...held.values()], g = Math.hypot(a.x - b.x, a.y - b.y); if (gap) zoom(g / gap); gap = g; return; }
    if (task) { task.move(point(e), e); return; }
    const s = 210 / Math.min(900, canvas.clientWidth), ax = -dx * s, ay = dy * s; view.az += ax; view.el += ay; spin.az = spin.az * .6 + ax / dt * .4; spin.el = spin.el * .6 + ay / dt * .4; moved = true; wake();
  });
  const drop = (e) => {
    const p = held.get(e.pointerId); if (!p) return; held.delete(e.pointerId); if (e.timeStamp - p.t > 80 || kit.still || e.type === "pointercancel") spin.az = spin.el = 0;
    if (!held.size) { task?.end?.(); task = null; canvas.classList.remove("held"); if (wasTap && e.type === "pointerup" && e.timeStamp - wasTap.t < 300) { if (e.timeStamp - lastTap < 380) { goHome(); lastTap = 0; } else lastTap = e.timeStamp; } }
    wake();
  };
  kit.on(canvas, "pointerup", drop); kit.on(canvas, "pointercancel", drop);
  kit.on(canvas, "wheel", (e) => { if (e.ctrlKey && document.activeElement === canvas) { e.preventDefault(); zoom(Math.exp(-e.deltaY * .01)); } }, { passive: false });   // a trackpad pinch; plain scrolling is left to the page
  kit.on(canvas, "keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const t = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
    if (t) { back = null; if (kit.still) { view.az += t[0]; view.el += t[1]; } else { spin.az += t[0] / 260; spin.el += t[1] / 260; } moved = true; wake(); } else if (e.key === "+" || e.key === "=") zoom(1.15); else if (e.key === "-") zoom(1 / 1.15); else if (e.key === "Home" || e.key === "0") goHome(); else return;
    e.preventDefault();
  });
  const ro = new ResizeObserver(() => { moved = true; wake(); }); ro.observe(canvas); kit.later(() => ro.disconnect());

  o.setup?.(v);
  scene.updateMatrixWorld(true); cast(0);
  if (!fit) { const s = box.getSize(V3()), c = box.getCenter(V3()); fit = { at: [c.x, -c.z, c.y], w: Math.hypot(s.x, s.z) * 1.12, h: (s.y + Math.hypot(s.x, s.z) * .62) * 1.08 }; if (o.stand !== false) floor.position.y = box.min.y; }
  if (o.floor !== undefined) floor.position.y = o.floor;
  const across = o.reach || Math.hypot(box.max.x - box.min.x, box.max.z - box.min.z) * 1.1; floor.scale.setScalar(across); floor.material.uniforms.reach.value = across; floor.material.uniforms.cadMid.value.set(ballBox.center.x, ballBox.center.z); U.cadSize.value = o.scale || ballBox.radius;
  let ready; const first = new Promise((ok) => { ready = ok; });
  posed = moved = true; wake(); v.first = first; canvas.cad = v; return v;
  } catch (e) { end(); throw e; }
}
