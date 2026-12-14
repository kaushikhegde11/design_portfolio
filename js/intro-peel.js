/*
 * Sticky-note peel for the blank under the home-page intro headline:
 * "[UI/UX | Product | Graphic] designer".
 *
 * Raw WebGL2, no library (~8 KB gzipped vs ~150 KB for three.js). Each note
 * is a subdivided plane bent in the vertex shader with a page-curl model:
 * everything past a moving "curl line" wraps around a cylinder of radius R
 * up to an angle θ, then carries on straight along the tangent. The line
 * sweeps diagonally from the bottom-right corner up past the glue strip, so
 * the whole note peels; once free, θ relaxes and the sheet flips back over.
 *
 * The motion is ONE continuous function of time, not a peel followed by a
 * physics hand-off: the curl line keeps travelling after the glue lets go
 * (that's what lifts the note off), and gravity, spin and flutter all start
 * from zero velocity. Nothing jumps between frames.
 *
 * Speed: the HTML note paints first, the canvas swaps in after its first
 * frame, and the GPU only renders while something moves.
 */

// ---------------------------------------------------------------- settings
const WORDS = ['UI/UX', 'Product', 'Graphic'];
const PAPER = '#FFF3A6';        // one light yellow for every note
const INK = '#2340D9';
const FIRST_PEEL_MS = 1000;     // first peel 1 s after the page starts loading
const CYCLE_MS = 1200;          // one peel every 1.2 s after that
const PEEL_MS = 820;            // bottom edge lifts → glue strip lets go
const TILT = 3 * Math.PI / 180; // matches CSS rotate(-3deg) (y-up world = CCW)
const CAM_D = 1400;             // camera distance in CSS px (perspective)
const GRAVITY = 3200;           // px/s²
const DRAG = 1.6;               // air resistance
const DROP_H = 9;               // resting note's virtual height → drop shadow

// ------------------------------------------------------------------ set-up
const root = document.documentElement;
const canvas = document.getElementById('intro-canvas');
const slot = document.getElementById('intro-slot');
const noteEl = document.getElementById('intro-note');
const params = new URLSearchParams(location.search);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// On the portfolio this module is imported by intro.js once the DOM is
// ready; the timer starts then rather than at window load, which the page's
// iframes and images would hold back by seconds.
const onLoad = (fn) => fn();

// The scroll intro (intro.js) holds the peel loop while the hero is hidden:
// dispatch `peel:hold` with detail true to pause, false to resume.
let held = false;
let onHold = () => {};
addEventListener('peel:hold', (e) => { held = !!e.detail; onHold(held); });
// Once the site is showing, intro.js parks the peel (`peel:park`, true):
// nothing is drawn at all, not even on scroll, until it's unparked.
let parked = false;
let onPark = () => {};
addEventListener('peel:park', (e) => { parked = !!e.detail; onPark(parked); });

const gl = reduceMotion ? null : canvas.getContext('webgl2', {
  antialias: true, alpha: true, premultipliedAlpha: true,
  powerPreference: 'low-power', depth: true,
});

// --------------------------------------------- fallback (no WebGL / reduced)
function htmlFallback() {
  canvas.remove();
  root.classList.remove('gl-ready');
  const span = noteEl.firstElementChild;
  let i = 0;
  const step = () => {
    const out = reduceMotion
      ? noteEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' })
      : noteEl.animate(
          [{ transform: 'rotate(-3deg)' },
           { transform: 'translate(0.6em, 110vh) rotate(32deg)' }],
          { duration: 900, easing: 'cubic-bezier(.5,0,.85,.4)', fill: 'forwards' });
    out.onfinish = () => {
      i = (i + 1) % WORDS.length;
      span.textContent = WORDS[i];
      out.cancel();
      noteEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
    };
  };
  onLoad(() => setTimeout(function tick() { if (!held && !parked) step(); setTimeout(tick, CYCLE_MS); },
    Math.max(0, FIRST_PEEL_MS - performance.now())));
}

// ----------------------------------------------------------------- shaders
const VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aUv;

uniform mat4 uViewProj;
uniform mat4 uModel;
uniform vec2 uSize;       // note size, px
uniform vec2 uCurlP;      // a point on the curl line (note-local, y up)
uniform vec2 uCurlN;      // unit normal of the line, pointing at the free edge
uniform float uCurlR;     // cylinder radius
uniform float uTheta;     // how far round the cylinder before going straight
uniform float uBend;      // soft cupping while falling
uniform float uBendPhase;
uniform float uZ;         // base height above the page
uniform float uExpand;    // shadow pass: grow the mesh for soft edges
uniform float uShadow;    // 1 = shadow pass
uniform float uShadowH;   // extra virtual height (resting drop shadow)
uniform vec2 uShadowDir;  // shadow shift per px of height

out vec2 vUv;
out vec3 vN;
out vec3 vWorld;
out float vLift;

void main() {
  vec2 uv = (aUv - 0.5) * (uSize + 2.0 * uExpand) / uSize + 0.5;
  vec2 p = vec2((uv.x - 0.5) * uSize.x, (0.5 - uv.y) * uSize.y);

  float d = dot(p - uCurlP, uCurlN);
  vec3 pos = vec3(p, 0.0);
  vec3 n = vec3(0.0, 0.0, 1.0);

  if (d > 0.0) {
    vec2 base = p - uCurlN * d;
    float R = uCurlR;
    float arc = R * uTheta;
    if (d < arc) {
      float a = d / R;
      pos = vec3(base + uCurlN * R * sin(a), R * (1.0 - cos(a)));
      n = vec3(-uCurlN * sin(a), cos(a));
    } else {
      float s = sin(uTheta), c = cos(uTheta);
      pos = vec3(base + uCurlN * R * s, R * (1.0 - c)) + vec3(uCurlN * c, s) * (d - arc);
      n = vec3(-uCurlN * s, c);
    }
  }

  // paper cupping while it falls
  float bx = p.x / uSize.x, by = p.y / uSize.y;
  pos.z += uBend * (sin(3.14159 * bx + uBendPhase) * 0.5 + bx * bx * 1.4);

  pos.z += uZ;
  vec4 w = uModel * vec4(pos, 1.0);
  vN = mat3(uModel) * n;
  vWorld = w.xyz;
  vUv = uv;
  vLift = w.z;

  if (uShadow > 0.5) {
    w.xy += uShadowDir * (max(w.z, 0.0) + uShadowH);
    w.z = 0.0;
  }
  gl_Position = uViewProj * w;
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vN;
in vec3 vWorld;
in float vLift;

uniform sampler2D uText;
uniform float uRow;
uniform float uRows;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform float uAlpha;
uniform float uShadow;
uniform float uShadowH;
uniform float uShadowLiftOnly; // 1 = only lifted parts cast (note in flight)
uniform vec2 uSize;
uniform vec3 uCam;

out vec4 o;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  if (uShadow > 0.5) {
    vec2 px = (vUv - 0.5) * uSize;
    vec2 q = abs(px) - uSize * 0.5;
    float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    float lift = max(vLift, 0.0);
    float h = lift + uShadowH;
    float blur = 1.0 + h * 0.55;
    float a = 1.0 - smoothstep(-blur, blur, dist);
    float k = 0.3 / (1.0 + lift * 0.028);
    k *= mix(1.0, smoothstep(0.5, 10.0, lift), uShadowLiftOnly);
    a *= k * uAlpha;
    o = vec4(vec3(0.05, 0.06, 0.13) * a, a);
    return;
  }

  vec3 N = normalize(vN);
  vec3 V = normalize(uCam - vWorld);
  bool front = dot(N, V) >= 0.0;
  if (!front) N = -N;

  vec3 L = normalize(vec3(-0.35, 0.55, 1.0));
  float diff = max(dot(N, L), 0.0) / 0.8375;      // flat = 1.0
  // paper is translucent: the back never goes much darker than the front
  float shade = front ? clamp(0.66 + 0.34 * diff, 0.0, 1.08)
                      : clamp(0.86 + 0.16 * diff, 0.0, 1.04);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 30.0) * 0.06;

  vec2 tuv = vec2(vUv.x, (uRow + vUv.y) / uRows);
  float ink = texture(uText, tuv).a;

  vec3 col = front
    ? mix(uPaper, uInk, ink * 0.94)
    : mix(uPaper * 0.88 + 0.11, uInk, ink * 0.07) * mix(1.0, 0.97, step(vUv.y, 0.24));

  col *= 0.99 + 0.02 * hash(floor(vUv * uSize * 1.5));            // paper grain
  vec2 e2 = min(vUv, 1.0 - vUv) * uSize;
  col *= mix(0.95, 1.0, smoothstep(0.0, 2.0, min(e2.x, e2.y)));   // edge

  col = col * shade + spec;
  o = vec4(col * uAlpha, uAlpha);
}`;

// ------------------------------------------------------------ tiny mat4 kit
const m4 = {
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
        o[c * 4 + r] = s;
      }
    return o;
  },
  persp(fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
  },
  trans(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); },
  rotX(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); },
  rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, t) => a + (b - a) * t;
const rise = (t, tau) => 1 - Math.exp(-t / tau);   // 0 → 1, keeps the line's speed
const smooth01 = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };

// ------------------------------------------------- the peel, as f(time)
// Curl normal: from the bottom edge, slightly from the right-hand corner.
const CN = (() => { const x = 0.3, y = -1, l = Math.hypot(x, y); return [x / l, y / l]; })();

/*
 * Returns the note's full pose `ms` after its peel began.
 *   curl:  s (how far the line has travelled from the bottom-right corner),
 *          R, θ, bend
 *   body:  dx, dy, dz, spin, tumble, alpha
 * Every term is continuous in value and velocity across the release.
 */
function pose(ms, w, h, seed, viewH, y0) {
  const sFull = CN[0] * w - CN[1] * h;           // corner → far (top-left) corner
  const t = ms / 1000, tp = PEEL_MS / 1000;

  const R0 = h * 0.1, R1 = h * 0.22, TH0 = 2.25, TH1 = 2.4;
  if (t < tp) {
    const p = t / tp;
    const e = 1 - Math.cos(p * Math.PI / 2);     // ease-in: slow grab, then pull
    return {
      s: e * sFull,                              // sweeps the WHOLE note, glue strip last
      R: lerp(R0, R1, e),
      theta: lerp(TH0, TH1, e),                  // curls up and back toward you
      bend: 0, bendPhase: 0,
      dx: 0, dy: 0, dz: 0, spin: 0, tumble: 0, alpha: 1,
    };
  }

  // released: the line keeps going (lifts it clear), the sheet flips back
  // over in the air and gravity takes it. Every ramp starts at zero slope.
  const f = t - tp;
  const vEnd = sFull * (Math.PI / 2) / tp;      // line speed at release
  const tau = 0.16;
  const s = sFull + vEnd * tau * rise(f, tau);
  const settle = smooth01(f / 0.5);
  const flutter = smooth01(f / 0.35);
  const dir = seed < 0.5 ? -1 : 1;

  const k = DRAG;
  const dy = -(GRAVITY / k) * (f - (1 - Math.exp(-k * f)) / k);
  const dx = dir * 70 * f * f / (f + 0.25) + 18 * Math.sin(f * 5.5 + seed * 6) * flutter;
  const dz = 40 * settle;
  const spin = dir * (1.6 + seed) * f * f / (f + 0.3);
  const tumble = 0.32 * Math.sin(f * 7.5 + seed * 3) * flutter;

  const diag = Math.hypot(w, h);
  const bottom = -viewH / 2;
  const y = y0 + dy;
  // No fade: the note stays fully opaque and simply falls out of view.
  const alpha = 1;

  return {
    s,
    R: lerp(R1, h * 0.5, settle),
    theta: lerp(TH1, 0.7, smooth01(f / 0.6)) + 0.2 * Math.sin(f * 9 + seed * 5) * flutter,
    bend: 6 * Math.sin(f * 12 + seed * 4) * flutter,
    bendPhase: f * 8,
    dx, dy, dz, spin, tumble, alpha,
    // Retire only once the note and its shadow are fully below the viewport.
    done: y < bottom - diag - 160,
  };
}

// --------------------------------------------------------------------- GL
async function startGL() {
  const prog = program(VERT, FRAG);
  gl.useProgram(prog);
  const U = {};
  const nU = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < nU; i++) {
    const name = gl.getActiveUniform(prog, i).name;
    U[name] = gl.getUniformLocation(prog, name);
  }

  // subdivided unit plane (uv only; positions are built in the shader)
  const SX = 56, SY = 40;
  const uvs = new Float32Array((SX + 1) * (SY + 1) * 2);
  let k = 0;
  for (let y = 0; y <= SY; y++) for (let x = 0; x <= SX; x++) { uvs[k++] = x / SX; uvs[k++] = y / SY; }
  const idx = new Uint16Array(SX * SY * 6);
  k = 0;
  for (let y = 0; y < SY; y++)
    for (let x = 0; x < SX; x++) {
      const a = y * (SX + 1) + x, b = a + 1, c = a + SX + 1, d = c + 1;
      idx.set([a, c, b, b, c, d], k); k += 6;
    }
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  const COUNT = idx.length;

  // viewport / camera: 1 world unit = 1 CSS px on the page plane
  let W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = root.clientWidth; H = root.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const fovy = 2 * Math.atan(H / 2 / CAM_D);
    gl.uniformMatrix4fv(U.uViewProj, false,
      m4.mul(m4.persp(fovy, W / H, 20, CAM_D * 4), m4.trans(0, 0, -CAM_D)));
  }

  // text atlas: one row per word, white glyphs (only alpha is read)
  const tex = gl.createTexture();
  const atlas = document.createElement('canvas');
  let atlasKey = '';
  function ensureAtlas(w, h) {
    const S = Math.min(dpr * 1.75, 4);
    const key = `${Math.round(w)}x${Math.round(h)}@${S}`;
    if (key === atlasKey) return;
    atlasKey = key;
    const AW = Math.ceil(w * S), AH = Math.ceil(h * S);
    atlas.width = AW; atlas.height = AH * WORDS.length;
    const c = atlas.getContext('2d');
    c.clearRect(0, 0, atlas.width, atlas.height);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const face = (fs) => `700 ${fs}px "Droid Serif", Georgia, serif`;
    WORDS.forEach((word, i) => {
      // One line if it fits; a two-word label that doesn't ("Design
      // engineer") goes on two lines, sized to the wider one.
      let fs = AH * 0.42;
      c.font = face(fs);
      let lines = [word];
      if (c.measureText(word).width > AW * 0.8 && word.includes(' ')) lines = word.split(' ');
      const mw = Math.max(...lines.map((l) => c.measureText(l).width));
      if (mw > AW * 0.8) fs *= (AW * 0.8) / mw;
      const lh = fs * 1.05;
      if (lines.length * lh > AH * 0.8) fs *= (AH * 0.8) / (lines.length * lh);
      c.font = face(fs);
      c.save();
      c.translate(AW / 2, AH * i + AH * 0.56);
      c.rotate(-2.5 * Math.PI / 180);
      lines.forEach((l, k) => c.fillText(l, 0, (k - (lines.length - 1) / 2) * fs * 1.05));
      c.restore();
    });
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  // fixed GL state
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.CULL_FACE);
  gl.depthFunc(gl.LEQUAL);
  gl.uniform1f(U.uRows, WORDS.length);
  gl.uniform3fv(U.uInk, hex(INK));
  gl.uniform3fv(U.uPaper, hex(PAPER));
  gl.uniform2f(U.uShadowDir, 0.32, -0.5);
  gl.uniform3f(U.uCam, 0, 0, CAM_D);
  gl.uniform1i(U.uText, 0);

  function measure() {
    const r = slot.getBoundingClientRect();
    return {
      x: r.left + r.width / 2 - W / 2,
      y: H / 2 - (r.top + r.height / 2),
      w: noteEl.offsetWidth,
      h: noteEl.offsetHeight,
    };
  }

  const FLAT = { s: -1, R: 1, theta: 0, bend: 0, bendPhase: 0 };

  function drawNote(model, row, st, w, h, z, alpha, pass) {
    // pass: 'note' | 'drop' (resting shadow) | 'lift' (shadow of lifted parts)
    const corner = [w / 2, -h / 2];
    const P = st.s > 0
      ? [corner[0] - CN[0] * st.s, corner[1] - CN[1] * st.s]
      : [corner[0] + CN[0] * 1e5, corner[1] + CN[1] * 1e5];
    gl.uniformMatrix4fv(U.uModel, false, model);
    gl.uniform2f(U.uSize, w, h);
    gl.uniform2fv(U.uCurlP, P);
    gl.uniform2fv(U.uCurlN, CN);
    gl.uniform1f(U.uCurlR, st.R);
    gl.uniform1f(U.uTheta, st.theta);
    gl.uniform1f(U.uBend, st.bend);
    gl.uniform1f(U.uBendPhase, st.bendPhase);
    gl.uniform1f(U.uZ, z);
    gl.uniform1f(U.uAlpha, alpha);
    const shadow = pass !== 'note';
    gl.uniform1f(U.uShadow, shadow ? 1 : 0);
    if (shadow) {
      gl.uniform1f(U.uExpand, 40);
      gl.uniform1f(U.uShadowH, pass === 'drop' ? DROP_H : 0);
      gl.uniform1f(U.uShadowLiftOnly, pass === 'lift' ? 1 : 0);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
    } else {
      gl.uniform1f(U.uExpand, 0);
      gl.uniform1f(U.uRow, row);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
    }
    gl.drawElements(gl.TRIANGLES, COUNT, gl.UNSIGNED_SHORT, 0);
  }

  // ------------------------------------------------------------- state
  let top = 0;             // word on the pad (under anything in flight)
  const flights = [];      // notes being peeled / falling: { row, t0, seed }
  let nextPeelAt = Infinity;

  // a clock that stops while the tab is hidden, so peels never pile up
  // (?slow=4 plays everything 4× slower — tuning only)
  const SLOW = Math.max(1, Number(params.get('slow')) || 1);
  let paused = 0, hiddenAt = 0;
  const now = () => (performance.now() - paused) / SLOW;

  function startPeel(t) {
    flights.push({ row: top, t0: t, seed: Math.random() });
    top = (top + 1) % WORDS.length;
  }

  // ------------------------------------------------------------- render
  function draw(t) {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const m = measure();
    ensureAtlas(m.w, m.h);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);

    // the pad: the resting note, with its drop shadow
    const pad = m4.mul(m4.trans(m.x, m.y, 0), m4.rotZ(TILT));
    drawNote(pad, top, FLAT, m.w, m.h, 0, 1, 'drop');
    drawNote(pad, top, FLAT, m.w, m.h, 0, 1, 'note');

    // notes in flight, oldest (lowest) first
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i];
      const st = pose(t - f.t0, m.w, m.h, f.seed, H, m.y);
      if (st.done) { flights.splice(i, 1); continue; }
      f.st = st;
    }
    for (const f of flights) {
      const st = f.st;
      const model = m4.mul(
        m4.mul(m4.trans(m.x + st.dx, m.y + st.dy, st.dz), m4.rotZ(TILT + st.spin)),
        m4.rotX(st.tumble));
      drawNote(model, f.row, st, m.w, m.h, 0.6, st.alpha, 'lift');
      drawNote(model, f.row, st, m.w, m.h, 0.6, st.alpha, 'note');
    }
  }

  // ------------------------------------------------------------- loop
  let raf = 0, timer = 0;

  function frame() {
    raf = 0;
    const t = now();
    if (!held && t >= nextPeelAt) {
      startPeel(nextPeelAt);
      nextPeelAt += CYCLE_MS;
    }
    draw(t);
    if (flights.length) raf = requestAnimationFrame(frame);
    else sleep();
  }

  function kick() {
    if (raf || parked || document.hidden) return;
    raf = requestAnimationFrame(frame);
  }

  function sleep() {
    clearTimeout(timer);
    if (held || parked || !Number.isFinite(nextPeelAt)) return;
    timer = setTimeout(kick, Math.max(0, (nextPeelAt - now()) * SLOW - 20));
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hiddenAt = performance.now();
      clearTimeout(timer);
    } else {
      paused += performance.now() - hiddenAt;
      kick();
    }
  });

  // held: notes already falling finish, no new peel starts. On release the
  // next peel waits a beat so it doesn't fire the instant the hero is back.
  onHold = (h) => {
    if (h) { clearTimeout(timer); return; }
    if (Number.isFinite(nextPeelAt)) nextPeelAt = Math.max(nextPeelAt, now() + 1200);
    kick();
  };

  onPark = (p) => {
    if (p) {
      cancelAnimationFrame(raf); raf = 0; clearTimeout(timer);
      // Hidden from here on: drop the full-viewport drawing buffer (about
      // 20 MB of GPU memory on a 2x screen) until the intro comes back.
      canvas.width = canvas.height = 1;
      return;
    }
    resize();   // the window may have changed size while parked
    kick();
  };

  addEventListener('resize', () => { resize(); kick(); });
  addEventListener('scroll', kick, { passive: true });
  new ResizeObserver(kick).observe(slot);

  // ?scrub → window.peelScrub(ms) freezes the first peel at ms (tuning only)
  if (params.has('scrub')) {
    window.peelScrub = (ms) => {
      cancelAnimationFrame(raf); raf = 0; clearTimeout(timer);
      nextPeelAt = Infinity; top = 1;
      flights.length = 0;
      flights.push({ row: 0, t0: 0, seed: 0.3 });
      draw(ms);
      const f = flights[0];
      return f ? { dy: Math.round(f.st.dy), a: +f.st.alpha.toFixed(2) } : 'gone';
    };
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf); clearTimeout(timer);
    htmlFallback();
  });

  // ------------------------------------------------------------- go
  // wait for the handwriting font so the texture isn't drawn in a fallback face
  await Promise.race([
    document.fonts.load('700 40px "Droid Serif"', WORDS.join(' ')),
    new Promise((r) => setTimeout(r, 600)),
  ]);
  resize();
  draw(now());
  root.classList.add('gl-ready');

  onLoad(() => {
    const first = Number(params.get('first'));
    // measured from navigation start, so the first peel lands 1 s after the
    // page starts loading however long the font and GL set-up took
    nextPeelAt = first > 0 ? now() + first : Math.max(now() + 16, FIRST_PEEL_MS);
    sleep();
  });
}

function program(vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}

// ---------------------------------------------------------------------- go
if (!gl) htmlFallback();
else startGL().catch((err) => { console.error(err); htmlFallback(); });
