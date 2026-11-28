import * as THREE from 'three';

const canvas = document.getElementById('cakeCanvas'), stage = document.getElementById('cakeStage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(33, 1, .1, 50);
const camTarget = new THREE.Vector3(0, 1.2, 0);
camera.position.set(0, 3.5, 6.6); camera.lookAt(camTarget);

scene.add(new THREE.HemisphereLight(0xffffff, 0xcfe0f2, 1.7));
const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(2.5, 7, 4); key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 16 });
key.shadow.bias = -.0006; key.shadow.normalBias = .02;
scene.add(key);
const fill = new THREE.DirectionalLight(0xdce9ff, .5); fill.position.set(-4, 3, 2); scene.add(fill);

const cake = new THREE.Group(); scene.add(cake);
const mat = (c, r = .6) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const add = (parent, geo, m, pos = [0, 0, 0], cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(...pos); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };

// ground shadow + board
const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: .13 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -.15; ground.receiveShadow = true; scene.add(ground);
add(cake, new THREE.CylinderGeometry(1.95, 1.98, .14, 96), mat(0xfdfcf9, .85), [0, -.07, 0]);

function wavy(r, h, waves, amp, soft = .09, phase = 0) {
  const g = new THREE.CylinderGeometry(r, r, h, 180, 8); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x);
    let k = 1 + amp * Math.sin(waves * a + phase);
    const t = Math.abs(y) / (h / 2); if (t > .5) k *= 1 - soft * Math.pow((t - .5) / .5, 2);
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  g.computeVertexNormals(); return g;
}

// four pastel wavy layers (bottom -> top): mint, blue, pink, lavender
const LH = .36;
const layerDefs = [[0xcfe8c4, 1.48], [0xbcd9f2, 1.45], [0xf7cfd9, 1.42], [0xdcd0ee, 1.39]];
let y = 0;
layerDefs.forEach(([c, r], i) => { add(cake, wavy(r, LH, 8, .045, .14, i * .9), mat(c, .55), [0, y + LH / 2, 0]); y += LH * .93; });
const topY = y + .02;

// cream drip top
const cream = mat(0xfdf1c2, .45);
add(cake, wavy(1.47, .14, 7, .035, .5, .3), cream, [0, topY, 0]);
for (let i = 0; i < 13; i++) {
  const a = i / 13 * Math.PI * 2 + (i % 3) * .08; const len = .12 + ((i * 37) % 10) / 10 * .38; const rad = .15 + ((i * 13) % 5) * .015;
  const g = new THREE.Group(); g.rotation.y = -a;
  const d = add(g, new THREE.CapsuleGeometry(rad, len, 6, 16), cream, [1.4, topY - len / 2 - .02, 0]);
  d.scale.set(.55, 1, 1);
  cake.add(g);
}

// bunny with blue headphones (original design)
const bunny = new THREE.Group(); bunny.position.set(0, topY + .07, -.1); cake.add(bunny);
const white = mat(0xffffff, .5), pinkM = mat(0xf6b6c6, .6), ink = mat(0x2d3550, .3), blueM = mat(0x5b9bd5, .35), blueL = mat(0xa9cdef, .5);
const head = add(bunny, new THREE.SphereGeometry(.48, 48, 32), white, [0, .42, 0]); head.scale.set(1.12, .92, 1);
const body = add(bunny, new THREE.SphereGeometry(.36, 32, 24), white, [0, .06, 0]); body.scale.set(1.1, .7, 1);
[-1, 1].forEach(s => {
  const ear = add(bunny, new THREE.CapsuleGeometry(.12, .42, 8, 20), white, [s * .19, 1.0, -.05]); ear.rotation.z = -s * .2; ear.scale.z = .75;
  const inner = add(ear, new THREE.CapsuleGeometry(.06, .32, 6, 14), pinkM, [0, 0, .075], false); inner.scale.z = .35;
  add(bunny, new THREE.SphereGeometry(.042, 16, 12), ink, [s * .17, .44, .44], false);
  const bl = add(bunny, new THREE.SphereGeometry(.075, 16, 12), mat(0xf7a9bd, .7), [s * .29, .33, .39], false); bl.scale.set(1, .55, .35);
  const cup = add(bunny, new THREE.CylinderGeometry(.17, .17, .12, 28), blueM, [s * .55, .44, 0]); cup.rotation.z = Math.PI / 2;
  const pad = add(bunny, new THREE.CylinderGeometry(.13, .13, .05, 24), blueL, [s * .49, .44, 0], false); pad.rotation.z = Math.PI / 2;
});
const band = add(bunny, new THREE.TorusGeometry(.56, .05, 14, 48, Math.PI), blueM, [0, .44, .06]); band.rotation.x = -.18;
add(bunny, new THREE.SphereGeometry(.03, 12, 10), pinkM, [0, .37, .47], false);

// cherries
const cherryM = mat(0xf59aab, .32), stemM = mat(0x4f5a3c, .7);
function cherry(x, z, yy = topY + .2) {
  const g = new THREE.Group(); g.position.set(x, yy, z);
  add(g, new THREE.SphereGeometry(.18, 28, 20), cherryM);
  const st = add(g, new THREE.CylinderGeometry(.015, .015, .32, 8), stemM, [.04, .25, 0]); st.rotation.z = -.35;
  cake.add(g); return g;
}
[[-1.05, -.5], [1.05, -.5]].forEach(([x, z]) => cherry(x, z));
function carnation3d(x, z, col, yy = topY + .16) {
  const g = new THREE.Group(); g.position.set(x, yy, z);
  [[.24, 0], [.19, .06], [.13, .11], [.07, .15]].forEach(([r, h], i) => {
    const m = add(g, wavy(r, .07, 11 + i, .16, .6, i), mat(col, .7), [0, h, 0]); m.rotation.y = i * .5; m.rotation.x = (i % 2 ? .12 : -.1);
  });
  add(g, new THREE.SphereGeometry(.08, 12, 10), mat(0x9cc78a, .7), [0, -.05, 0]).scale.set(1, .7, 1);
  cake.add(g); return g;
}
carnation3d(-.62, -1.0, 0xf6a5ba); carnation3d(.62, -1.0, 0xa9cdef); carnation3d(-1.35, 1.25, 0xf6a5ba, .12);
cherry(1.25, 1.15, .14);

// little stars on the board
const starShape = new THREE.Shape();
for (let i = 0; i < 10; i++) { const r = i % 2 ? .07 : .16, a = i / 10 * Math.PI * 2 - Math.PI / 2; i ? starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: .04, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 });
[[-1.35, 1.1, 0xffe38a], [-.75, 1.62, 0xffe38a], [1.72, .2, 0x8ec0ea], [-1.3, -1.2, 0xf6a5ba]].forEach(([x, z, c]) => { const s = add(cake, starGeo, mat(c, .4), [x, .02, z]); s.rotation.x = -Math.PI / 2; s.rotation.z = Math.random() * 3; });

// candles
function stripeTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 256); x.fillStyle = '#7fb6e6';
  for (let i = -4; i < 12; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(64, i * 32 - 40); x.lineTo(64, i * 32 - 24); x.lineTo(0, i * 32 + 16); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glowTex(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(.35, outer); g.addColorStop(1, 'rgba(255,200,120,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(200,205,215,.7)'); g.addColorStop(1, 'rgba(200,205,215,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const candleMat = new THREE.MeshStandardMaterial({ map: stripeTex(), roughness: .5 });
const glowMap = glowTex('rgba(255,250,220,1)', 'rgba(255,190,90,.55)');
const CH = .6;
const candles = [];
[[-.7, .62], [0, .95], [.7, .62]].forEach(([x, z], i) => {
  const g = new THREE.Group(); g.position.set(x, topY + .05, z); cake.add(g);
  add(g, new THREE.CylinderGeometry(.065, .065, CH, 20), candleMat, [0, CH / 2, 0]);
  add(g, new THREE.CylinderGeometry(.012, .012, .08, 6), ink, [0, CH + .04, 0], false);
  const flame = new THREE.Group(); flame.position.y = CH + .1; g.add(flame);
  const outer = new THREE.Mesh(new THREE.SphereGeometry(.075, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: .9 }));
  outer.scale.set(.8, 1.7, .8); outer.position.y = .06; flame.add(outer);
  const core = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfffbe6 }));
  core.scale.set(.8, 1.5, .8); core.position.y = .03; flame.add(core);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .6 }));
  glow.scale.set(.42, .42, 1); glow.position.y = .06; flame.add(glow);
  const light = new THREE.PointLight(0xffb45e, 1.2, 3.2, 1.6); light.position.y = .12; flame.add(light);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = -.1; flame.add(hit); hit.userData.idx = i;
  candles.push({ g, flame, outer, glow, light, hit, life: 1, lit: true, tough: [1, 1.45, 1.9][i], seed: Math.random() * 10 });
});

// smoke particles
const smoke = [];
function puffSmoke(c) {
  const wp = new THREE.Vector3(); c.flame.getWorldPosition(wp);
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: .6 }));
    s.position.copy(wp); s.scale.setScalar(.12); scene.add(s);
    smoke.push({ s, vx: (Math.random() - .5) * .12, vy: .35 + Math.random() * .3, life: 0, delay: i * .09 });
  }
}

// ---------------- sizing ----------------
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w / h < .9 ? 37 : 33; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage); resize();

// ---------------- drag to spin + tap flames ----------------
let rotV = .0035, dragging = false, lastX = 0, downX = 0, downY = 0, userSpun = false;
canvas.addEventListener('pointerdown', e => { dragging = true; lastX = downX = e.clientX; downY = e.clientY; canvas.style.cursor = 'grabbing'; });
addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; if (Math.abs(e.clientX - downX) > 6) { userSpun = true; cake.rotation.y += dx * .01; rotV = dx * .0006; } });
addEventListener('pointerup', e => {
  if (!dragging) return; dragging = false; canvas.style.cursor = 'grab';
  if (Math.hypot(e.clientX - downX, e.clientY - downY) < 8) tapAt(e);
});
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
function tapAt(e) {
  const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hits = ray.intersectObjects(candles.filter(c => c.lit).map(c => c.hit));
  if (hits.length) { window.ensureAC && ensureAC(); extinguish(candles[hits[0].object.userData.idx]); }
}

// ---------------- blowing ----------------
const statusEl = document.getElementById('status'), meter = document.getElementById('meterBar'), dots = [...document.querySelectorAll('#dots i')];
const micBtn = document.getElementById('micBtn'), tapBtn = document.getElementById('tapBtn');
let analyser = null, buf = null, stream = null, ambient = 0, calib = 0, micLevel = 0, gust = 0, done = false;

micBtn.onclick = async () => {
  const ac = ensureAC();
  if (done) { relight(); return; }
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const src = ac.createMediaStreamSource(stream); analyser = ac.createAnalyser(); analyser.fftSize = 1024; src.connect(analyser);
    buf = new Float32Array(analyser.fftSize); calib = 0; ambient = 0;
    micBtn.textContent = '🎤 listening… blow!'; micBtn.disabled = true;
    statusEl.textContent = 'okay… now blow! 🌬️';
  } catch (err) {
    statusEl.textContent = "mic didn't work 🥲 tap the flames instead!";
    micBtn.style.display = 'none';
  }
};
tapBtn.onclick = () => { ensureAC(); if (done) { relight(); return; } gust = Math.min(gust + .9, 1.6); statusEl.textContent = 'whoooosh 💨 keep going!'; };

function readMic() {
  if (!analyser) return 0;
  analyser.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  const rms = Math.sqrt(s / buf.length);
  if (calib < 45) { ambient += rms / 45; calib++; return 0; }
  const thr = Math.max(.045, ambient * 2.6 + .015);
  return Math.max(0, Math.min(1.6, (rms - thr) / .16));
}

function extinguish(c) {
  if (!c.lit) return; c.lit = false; c.life = 0; c.flame.visible = false; puffSmoke(c); window.puff && puff();
  const i = candles.indexOf(c); dots[i].classList.add('out');
  const left = candles.filter(k => k.lit).length;
  if (left === 2) statusEl.textContent = 'one down! 🕯️🕯️';
  if (left === 1) statusEl.textContent = 'last one!! 🕯️';
  if (!left) celebrate();
}
let hop = 0;
function celebrate() {
  done = true; window.cakeDone = true; window.hideWaiting && hideWaiting();
  statusEl.textContent = 'yaaay!! wish granted ✨ happy birthday, yusaa! 🐰💙';
  micBtn.disabled = false; micBtn.textContent = '🕯️ light them again'; micBtn.style.display = ''; tapBtn.style.display = 'none';
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; analyser = null; }
  setTimeout(() => { confetti(240); playBirthday(); }, 450);
  unlockLetter(); hop = 1;
  setTimeout(() => document.getElementById('atchiPage').scrollIntoView({ behavior: 'smooth', block: 'start' }), 9500);
}
function relight() {
  done = false; window.cakeDone = false; candles.forEach((c, i) => { c.lit = true; c.life = 1; c.flame.visible = true; c.flame.scale.setScalar(1); dots[i].classList.remove('out'); });
  micBtn.textContent = '🎤 blow with mic'; tapBtn.style.display = ''; statusEl.textContent = 'candles back on! make another wish 🌟'; meter.style.width = '0%';
}
document.getElementById('againBtn').onclick = () => { if (done) relight(); document.getElementById('cakePage').scrollIntoView({ behavior: 'smooth', block: 'center' }); };

// ---------------- loop ----------------
let visible = true;
new IntersectionObserver(es => es.forEach(e => visible = e.isIntersecting), { rootMargin: '100px' }).observe(stage);
const clock = new THREE.Clock();
function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  micLevel = readMic(); gust = Math.max(0, gust - dt * 1.4);
  const wind = Math.max(micLevel, gust);
  meter.style.width = Math.min(100, wind * 70) + '%';
  if (!visible) return;

  if (!dragging) { cake.rotation.y += rotV; rotV += ((userSpun ? 0 : .0035) - rotV) * .02; }

  candles.forEach(c => {
    if (!c.lit) return;
    if (wind > .05 && !done) { c.life -= dt * wind * 1.6 / c.tough; if (c.life <= 0) { extinguish(c); return; } }
    const f = .9 + Math.sin(t * 17 + c.seed) * .06 + Math.sin(t * 29 + c.seed * 2) * .04;
    const lifeS = .45 + .55 * Math.max(0, c.life);
    c.flame.scale.set(lifeS * (1 + wind * .25), f * lifeS * (1 - wind * .25), lifeS);
    c.flame.rotation.z = Math.sin(t * 3 + c.seed) * .06 - wind * .55 * Math.sin(t * 22 + c.seed) * .5 - wind * .35;
    c.light.intensity = (1.1 + Math.sin(t * 20 + c.seed) * .15) * lifeS;
    c.glow.material.opacity = .6 * lifeS;
  });

  for (let i = smoke.length - 1; i >= 0; i--) {
    const p = smoke[i]; if (p.delay > 0) { p.delay -= dt; p.s.visible = false; continue; } p.s.visible = true;
    p.life += dt; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.scale.setScalar(.12 + p.life * .5);
    p.s.material.opacity = Math.max(0, .55 - p.life * .32);
    if (p.life > 1.8) { scene.remove(p.s); p.s.material.dispose(); smoke.splice(i, 1); }
  }

  // bunny idle bob + celebration hop
  if (hop > 0) { hop += dt; const k = (hop - 1) % .5 / .5; bunny.position.y = topY + .07 + Math.sin(k * Math.PI) * .35; if (hop > 3) { hop = 0; bunny.position.y = topY + .07; } }
  bunny.rotation.y = Math.sin(t * 1.3) * .18 - cake.rotation.y * 0; head.rotation.z = Math.sin(t * 2) * .05;

  renderer.render(scene, camera);
}
tick();
