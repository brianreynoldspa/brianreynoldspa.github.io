// Escena 3D: los mismos cubos se reordenan en cada figura.
// Uso: const b=Bloques(canvas,['tablero','riesgo']); b.pos(0.5) queda a medio camino entre las dos.
function Bloques(canvas, orden, quieto) {
  const C = { base: '#ffffff', medio: '#0a8a8c', fondo: '#065a61', alerta: '#ff5f3d' };
  const P = (x, y, z, c = 'base') => ({ x, y, z, c });
  const F = {
    riesgo() { // matriz probabilidad x impacto
      const a = [];
      for (let i = 1; i <= 5; i++) for (let j = 1; j <= 5; j++) {
        const n = i + j - 1, c = n >= 8 ? 'alerta' : n >= 5 ? 'base' : 'medio';
        for (let k = 0; k < n; k++) a.push(P((i - 3) * 1.5, k, (3 - j) * 1.5, c));
      }
      return a;
    },
    cartera() { // saldo por dias de atraso
      const a = [];
      [9, 6, 4, 3, 2].forEach((h, i) => {
        for (let k = 0; k < h; k++) for (const u of [0, 1]) for (const v of [0, 1])
          a.push(P((i - 2) * 2.9 + u - .5, k, v - .5, i > 2 ? 'alerta' : i ? 'base' : 'medio'));
      });
      return a;
    },
    patron() { // un movimiento fuera de lo normal
      const a = [];
      for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
        const x = i == 2 && j == 1;
        a.push(P(i * 1.08, x ? 4.6 : .55 + .5 * Math.sin(i * .7) * Math.cos(j * .6), j * 1.08, x ? 'alerta' : (i + j) % 2 ? 'medio' : 'base'));
      }
      return a;
    },
    tablero() { // pantalla con grafico
      const a = [], h = [2, 3, 3, 5, 4, 6];
      for (let x = 0; x < 15; x++) for (let y = 0; y < 10; y++) {
        const b = !x || x == 14 || !y || y == 9;
        a.push(P(x - 7, y + 1, 0, b ? 'base' : 'fondo'));
      }
      h.forEach((n, i) => { for (let k = 0; k < n; k++) a.push(P(i * 2 - 5, k + 2, 1, i == 5 ? 'alerta' : 'base')); });
      for (let x = -3; x <= 3; x++) for (const z of [-1, 0, 1]) a.push(P(x, 0, z, 'medio'));
      return a;
    },
    bot() {
      const a = [];
      for (let x = -5; x <= 5; x++) for (let y = 0; y < 8; y++) for (let z = -2; z <= 2; z++) {
        const cx = Math.abs(x) == 5, cy = !y || y == 7;
        if (cx && cy) continue;
        if (!(cx || cy || Math.abs(z) == 2)) continue;
        const cara = z == 2 && !cx && !cy;
        if (z == -2 && !cx && !cy) continue;
        a.push(P(x, y + 1, z, cara ? 'fondo' : 'base'));
      }
      for (const s of [-1, 1]) {
        for (const u of [2, 3]) for (const y of [5, 6]) a.push(P(s * u, y, 3, 'alerta'));
        for (const y of [4, 5]) a.push(P(s * 6, y, 0, 'medio'));
      }
      for (let x = -2; x <= 2; x++) a.push(P(x, 3, 3, 'base'));
      a.push(P(0, 9, 0, 'medio'), P(0, 10, 0, 'medio'), P(0, 11, 0, 'alerta'));
      return a;
    },
    telefono() { // chat en un celular
      const a = [];
      for (let x = 0; x < 9; x++) for (let y = 0; y < 16; y++) {
        const b = !x || x == 8 || !y || y == 15; a.push(P(x - 4, y, 0, b ? 'base' : 'fondo'));
      }
      const g = (x0, x1, y0, y1, c) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) a.push(P(x, y, 1, c)); };
      g(-3, 1, 12, 13, 'base'); g(0, 3, 9, 10, 'alerta'); g(-3, 2, 5, 7, 'base'); g(1, 3, 2, 3, 'alerta');
      return a;
    },
    calc() { // calculadora
      const a = [];
      for (let x = 0; x < 11; x++) for (let y = 0; y < 14; y++) a.push(P(x - 5, y, 0, !x || x == 10 || !y || y == 13 ? 'base' : 'fondo'));
      for (let x = -3; x <= 3; x++) for (const y of [10, 11]) a.push(P(x, y, 1, 'medio'));
      for (const x of [-3, -1, 1, 3]) for (const y of [2, 4, 6, 8]) a.push(P(x, y, 1, x == 3 ? 'alerta' : 'base'));
      return a;
    },
    lapiz() { // lapiz que dibuja una curva
      const a = [P(0, 0, 0, 'fondo')];
      for (let y = 1; y < 15; y++) for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1])
        if (y > 2 || !(x && z)) a.push(P(x, y, z, y < 3 ? 'base' : y < 12 ? 'alerta' : y < 13 ? 'medio' : 'base'));
      for (let i = 1; i < 15; i++) { const x = -i * .95, z = Math.sin(i * .62) * 2.4; a.push(P(x + 1, 0, z, 'medio')); }
      return a;
    },
    taza() { // modelo de producto
      const a = [];
      for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) {
        const d = Math.hypot(x, z); if (d > 4.3) continue;
        const pared = d > 3.2; if (pared) for (let y = 0; y < 8; y++) a.push(P(x, y, z, y == 5 || y == 2 ? 'medio' : 'base'));
        else a.push(P(x, 6, z, 'alerta'));
      }
      for (const [x, y] of [[5, 6], [6, 6], [7, 5], [7, 4], [7, 3], [6, 2], [5, 2]]) a.push(P(x, y, 0));
      return a;
    }
  };
  const G = {};
  for (const k in F) G[k] = F[k]();
  const N = Math.max(...Object.values(G).map(a => a.length));
  let sem = 7; const az = () => (sem = sem * 16807 % 2147483647) / 2147483647;
  const caos = Array.from({ length: N }, () => ({ x: (az() - .5) * 17, y: az() * 11, z: (az() - .5) * 12, c: ['base', 'medio', 'fondo'][az() * 3 | 0], s: .85, r: az() * 6, u: az() }));
  const lleno = { caos }; // cada figura con N cubos: los que sobran se encogen en el piso
  for (const k in G) lleno[k] = caos.map((o, i) => G[k][i] ? { ...G[k][i], s: 1, r: 0 } : { x: o.x * .5, y: 0, z: o.z * .5, s: 0, r: 0, c: 'medio' });

  const chico = Math.min(screen.width, screen.height) <= 760;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!quieto });
  gl.outputEncoding = THREE.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 1, 200), giro = new THREE.Group(); esc.add(giro);
  const hemi = new THREE.HemisphereLight('#ffffff', '#0f9d99', .3); esc.add(hemi);
  const sol = new THREE.DirectionalLight('#fff1e2', .78); sol.position.set(-9, 20, 13); sol.castShadow = true;
  const sm = chico ? 1024 : 2048; sol.shadow.mapSize.set(sm, sm); sol.shadow.radius = chico ? 4 : 6; sol.shadow.bias = -.0006; sol.shadow.normalBias = .04;
  Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 }); esc.add(sol);
  const luz = new THREE.DirectionalLight('#8ff3ee', .3); luz.position.set(14, 7, -9); esc.add(luz);
  const calor = new THREE.DirectionalLight('#ff9a7d', .16); calor.position.set(10, 3, 12); esc.add(calor);

  // entorno de estudio hecho aqui mismo: da brillo suave a los bordes sin cargar imagenes
  let env = null;
  try {
    const pm = new THREE.PMREMGenerator(gl), s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.BoxGeometry(60, 60, 60), new THREE.MeshBasicMaterial({ color: '#7fd9d4', side: THREE.BackSide })));
    const panel = (c, w, h, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); };
    panel('#ffffff', 30, 30, -4, 24, 6); panel('#ffffff', 12, 26, -24, 8, 10); panel('#ffd2c4', 10, 18, 24, 4, -4); panel('#06474d', 60, 60, 0, -24, 0);
    env = pm.fromScene(s, .03).texture; pm.dispose();
  } catch (e) { env = null; }

  const geo = new THREE.BoxGeometry(1, 1, 1, 6, 6, 6), v = new THREE.Vector3(), q = new THREE.Vector3(), R = .15, H = .47;
  for (let i = 0, p = geo.attributes.position; i < p.count; i++) { // cubo de bordes redondos
    v.fromBufferAttribute(p, i).multiplyScalar(2 * H);
    q.copy(v).clampScalar(-H + R, H - R); v.sub(q).normalize();
    geo.attributes.normal.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(R).add(q); p.setXYZ(i, v.x, v.y, v.z);
  }
  const mat = new THREE.MeshStandardMaterial({ roughness: .36, metalness: 0, envMap: env, envMapIntensity: .55 });
  const m = new THREE.InstancedMesh(geo, mat, N);
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; giro.add(m);
  const halo = document.createElement('canvas'); halo.width = halo.height = 128; // tarima que se desvanece hacia el borde
  { const x = halo.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.62, '#fff'); g.addColorStop(.8, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const disco = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshBasicMaterial({ color: '#ffffff', map: new THREE.CanvasTexture(halo), transparent: true, opacity: .2, depthWrite: false }));
  disco.rotation.x = -Math.PI / 2; disco.position.y = -.52; esc.add(disco);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ opacity: .24 }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = -.5; piso.receiveShadow = true; esc.add(piso);

  const col = {}; for (const k in C) col[k] = new THREE.Color(C[k]).convertSRGBToLinear();
  const medioDia = col.medio.clone(), medioNoche = new THREE.Color('#15b3ae').convertSRGBToLinear(), blanco = new THREE.Color('#ffffff'), tq = new THREE.Color('#1cc8c1').convertSRGBToLinear();
  let fz = 0, T = 0, vivo = 0, no = 0, noMeta = 0, mt = 0, mtMeta = 0;
  const pt = { x: 0, y: 0, on: false }, act = caos.map(() => ({ x: 0, y: 0, z: 0, s: 0, r: 0, c: new THREE.Color() }));
  const caja = a => { const b = new THREE.Box3(); a.forEach(o => b.expandByPoint(v.set(o.x, o.y, o.z))); const e = b.getSize(q); return { r: Math.hypot(e.x + 1, e.y + 1, e.z + 1) / 2, y: (b.min.y + b.max.y) / 2 }; };
  const vistas = {}; for (const k in G) vistas[k] = caja(G[k]);
  let vista = { r: 11, y: 4 };
  const o3 = new THREE.Object3D(), suave = k => k * k * (3 - 2 * k), lim = k => Math.min(1, Math.max(0, k));
  function ambiente() { // de dia a noche: menos relleno, mas contraluz turquesa
    hemi.intensity = .3 - .12 * no; sol.intensity = .78 + .1 * no; luz.intensity = .3 + .75 * no; mat.envMapIntensity = .55 - .2 * no;
    piso.material.opacity = .24 + .2 * no; col.medio.copy(medioDia).lerp(medioNoche, no);
    disco.material.color.copy(blanco).lerp(tq, no); disco.material.opacity = .2 - .07 * no;
  }
  function mezcla(n1, n2, t) { // t de 0 a 1
    const A = lleno[n1], B = lleno[n2], vuela = n1 != n2;
    for (let i = 0; i < N; i++) {
      const o = act[i], d = A[i], h = B[i], u = caos[i].u, k = suave(lim(t * 1.55 - i / N * .55)), a = vuela ? Math.sin(k * Math.PI) : 0;
      let x = d.x + (h.x - d.x) * k, y = d.y + (h.y - d.y) * k, z = d.z + (h.z - d.z) * k;
      o.s = (d.s + (h.s - d.s) * k) * (1 - .28 * a); o.r = d.r + (h.r - d.r) * k + a * (1 + u) * 1.5;
      if (a) { const g = a * (.35 + u) * .8, c = Math.cos(g), s = Math.sin(g), x0 = x; x = x0 * c - z * s; z = x0 * s + z * c; y += a * (1.2 + u * 2.8); } // remolino al volar
      y += Math.sin(T * .0012 + x * .34 + z * .29) * .07 * vivo * (1 - a); // respiro en reposo
      o.x = x; o.y = y; o.z = z; o.c.copy(col[d.c]).lerp(col[h.c], k);
      let sube = 0;
      if (fz > .01) { v.set(x, y, z).applyMatrix4(giro.matrixWorld).project(cam); const c = Math.max(0, 1 - Math.hypot((v.x - pt.x) * cam.aspect, v.y - pt.y) / .42); sube = c * c * fz; }
      o3.position.set(x, y + sube * .9, z + sube * .5); o3.rotation.set(o.r, o.r * .7, 0); o3.scale.setScalar(Math.max(o.s, .0001)); o3.updateMatrix();
      m.setMatrixAt(i, o3.matrix); m.setColorAt(i, o.c);
    }
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
    const a = vistas[n1] || vista, b = vistas[n2], k = suave(t); vista = { r: a.r + (b.r - a.r) * k, y: a.y + (b.y - a.y) * k };
  }
  let W = 0, HH = 0;
  function dibuja() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (w != W || h != HH) { W = w; HH = h; gl.setPixelRatio(quieto ? 1 : Math.min(devicePixelRatio, chico ? 1.75 : 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const f = cam.fov * Math.PI / 360, d = vista.r * .97 / Math.sin(Math.min(f, Math.atan(Math.tan(f) * cam.aspect))) / (1 - mt * .8);
    disco.scale.setScalar(vista.r * .98);
    const cy = vista.y + mt * d * Math.tan(f); // mt reserva espacio arriba (menu en el telefono)
    cam.position.set(0, cy + d * .4, d * .917); cam.lookAt(0, cy, 0); gl.render(esc, cam);
  }
  ambiente();
  if (quieto) return { foto(n, ang) { mezcla(n, n, 1); giro.rotation.y = ang; dibuja(); return canvas.toDataURL('image/png'); } };

  const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let ex = 0, vx = 0, pn = null, ver = true, id = 0, meta = 0, p = 0, ent = calma ? 1 : 0, t0 = 0, tx = 0, ty = 0, gx = 0, gy = 0;
  function ciclo(now) {
    id = 0; t0 = t0 || now; T = now; vivo = calma ? 0 : 1;
    no = calma ? noMeta : Math.abs(noMeta - no) < .003 ? noMeta : no + (noMeta - no) * .12; mt = calma ? mtMeta : mt + (mtMeta - mt) * .2; ambiente();
    gx += (tx - gx) * .06; gy += (ty - gy) * .06;
    if (pn == null) { ex += vx; vx *= .92; ex *= .985; }
    if (ent < 1) { ent = Math.min(1, (now - t0) / 1900); p = meta; }
    else p = calma ? Math.round(meta) : Math.abs(meta - p) < .001 ? meta : p + (meta - p) * .14;
    giro.rotation.y = -.55 + ex + gx * .2 + (calma ? 0 : Math.sin(now / 3800) * .14 + Math.sin(p * Math.PI) * .5 + (1 - suave(ent)) * 1.6);
    giro.rotation.x = gy * .06; giro.updateMatrixWorld();
    fz += ((pt.on ? 1 : 0) - fz) * .1; if (fz < .01) fz = 0;
    if (ent < 1) mezcla('caos', orden[Math.round(p)], ent);
    else { const i = Math.min(orden.length - 1, Math.floor(p)), j = Math.min(orden.length - 1, i + 1); mezcla(orden[i], orden[j], lim((p - i - .2) / .6)); }
    dibuja();
    if (ver && !document.hidden && !calma) id = requestAnimationFrame(ciclo);
  }
  const anda = () => { if (!id) id = requestAnimationFrame(ciclo); };
  const io = new IntersectionObserver(e => { ver = e[0].isIntersecting; if (ver) anda(); }); io.observe(canvas);
  document.addEventListener('visibilitychange', anda);
  const ro = new ResizeObserver(anda); ro.observe(canvas);
  if (!calma) {
    canvas.addEventListener('pointermove', e => { if (e.pointerType != 'mouse') return; const b = canvas.getBoundingClientRect(); pt.x = (e.clientX - b.left) / b.width * 2 - 1; pt.y = 1 - (e.clientY - b.top) / b.height * 2; pt.on = true; });
    canvas.addEventListener('pointerleave', () => pt.on = false);
    addEventListener('pointermove', e => { if (e.pointerType == 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  }
  canvas.addEventListener('pointerdown', e => { pn = e.clientX; vx = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (pn != null) { vx = (e.clientX - pn) * .008; ex += vx; pn = e.clientX; anda(); } });
  for (const x of ['pointerup', 'pointercancel']) canvas.addEventListener(x, () => pn = null);
  anda();
  return {
    pos(x) { meta = Math.min(orden.length - 1, Math.max(0, x)); anda(); },
    noche(x) { noMeta = lim(x); anda(); }, // 0 fondo turquesa, 1 fondo oscuro
    margen(x) { mtMeta = lim(x); anda(); } // parte alta del lienzo que queda libre
  };
}
