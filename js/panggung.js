/* panggung.js: adegan 3D "Dari Kertas Jadi Web". Kertas di meja -> tersusun -> masuk ke layar laptop.
   Hanya menggambar saat ada gerakan, berhenti saat tidak terlihat. */
(function () {
'use strict';
const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), halus = x => { x = jepit(x); return x * x * (3 - 2 * x); }, rent = (x, a, b) => jepit((x - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;

window.RMPanggung = function ({ panggung, kanvas, teks, gulir, tenang, logo, gagal, ruang }) {
  const T = window.THREE, { P, kertas, petak } = window.RMK; let R;
  try { R = new T.WebGLRenderer({ canvas: kanvas, alpha: true, antialias: true, powerPreference: 'low-power' }); } catch (e) { return gagal(); }
  R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const sc = new T.Scene, cam = new T.PerspectiveCamera(32, 1, 1, 60);
  sc.add(new T.AmbientLight('#DDE8FF', .62));
  const L = new T.DirectionalLight('#FFFFFF', .62); L.position.set(-5, -4, 10); L.castShadow = true; L.shadow.mapSize.set(1024, 1024);
  Object.assign(L.shadow.camera, { left: -6, right: 6, top: 7, bottom: -7, near: 1, far: 28 }); L.shadow.normalBias = .014; L.shadow.bias = -.0006; L.shadow.radius = 4; sc.add(L);
  const L2 = new T.DirectionalLight('#6FA8FF', .35); L2.position.set(7, 5, 5); sc.add(L2);
  const alas = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ color: '#010A26', opacity: .5 })); alas.receiveShadow = true; sc.add(alas);
  const tex = c => { const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); return t; };
  const bulat = (w, h, r, y0 = -h / 2) => { const s = new T.Shape, x = -w / 2, y = y0; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const pelat = (w, h, r, d, mat, y0) => { const m = new T.Mesh(new T.ExtrudeGeometry(bulat(w, h, r, y0), { depth: d, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 2, curveSegments: 8 }), mat); m.castShadow = m.receiveShadow = true; return m; };
  const bidang = (w, h, r, map, y0 = -h / 2) => { const g = new T.ShapeGeometry(bulat(w, h, r, y0), 8), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / w + .5, (p.getY(i) - y0) / h); return new T.Mesh(g, map); };
  const warna = (c, k) => { const m = new T.MeshPhongMaterial(Object.assign({ color: c, shininess: 40, specular: '#5577BB' }, k)); m.color.convertSRGBToLinear(); m.specular.convertSRGBToLinear(); return m; };
  const kan = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

  /* ---- laptop ---- */
  const LW = 4.7, LD = 3.05, LH = 3.02, lap = new T.Group, tutup = new T.Group, logam = warna('#B9CEF5'), gelap = warna('#06143F', { specular: '#28407F' });
  const alasL = pelat(LW, LD, .2, .13, logam); lap.add(alasL);
  { const [c, g] = kan(1024, 664); g.fillStyle = '#C6D8F8'; g.fillRect(0, 0, 1024, 664); g.fillStyle = '#0A1B52'; const x0 = 70, W = 884, baris = [14, 14, 13, 12]; g.beginPath(); g.fillStyle = '#9DB7E8'; g.fillRect(x0 - 8, 36, W + 16, 330);
    baris.forEach((n, r) => { const lb = (W - (n - 1) * 8) / n; for (let i = 0; i < n; i++) { g.fillStyle = r === 2 && i === n - 1 ? '#FFC83D' : '#0A1B52'; g.fillRect(x0 + i * (lb + 8), 44 + r * 64, lb, 56); g.fillStyle = 'rgba(255,255,255,.65)'; g.font = '600 20px Lexend'; g.textAlign = 'center'; if (r !== 2 || i !== n - 1) g.fillText('1234567890-=QWERTYUIOP[]ASDFGHJKL;ZXCVBNM,./'[r * 13 + i] || '', x0 + i * (lb + 8) + lb / 2, 80 + r * 64); } });
    [90, 90, 90, 380, 90, 90].reduce((x, w) => { g.fillStyle = '#0A1B52'; g.fillRect(x, 300, w, 56); return x + w + 10.8; }, x0); g.fillStyle = '#AFC5F0'; g.fillRect(342, 400, 340, 214); g.strokeStyle = '#93AEE2'; g.lineWidth = 3; g.strokeRect(342, 400, 340, 214);
    const k = bidang(LW - .06, LD - .06, .18, new T.MeshLambertMaterial({ map: tex(c) })); k.position.z = .158; k.receiveShadow = true; lap.add(k); }
  const bingkai = pelat(LW, LH, .18, .06, gelap, .02); tutup.add(bingkai);
  const LYW = LW - .3, LYH = LH - .34, [lc, lg] = kan(1100, 668);
  { const g = lg; g.fillStyle = '#EEF6FB'; g.fillRect(0, 0, 1100, 668); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 1100, 92); g.fillStyle = '#CFE0EC'; g.fillRect(0, 90, 1100, 2); if (logo) g.drawImage(logo, 34, 24, 74, 44); g.fillStyle = '#12304D'; g.font = '700 32px Lexend'; g.fillText('Web kamu', 126, 57); g.fillStyle = '#FFC83D'; g.fillRect(890, 24, 176, 46); g.fillStyle = '#12304D'; g.font = '600 22px Lexend'; g.textAlign = 'center'; g.fillText('Masuk', 978, 55); g.textAlign = 'left';
    g.setLineDash([12, 9]); g.strokeStyle = '#9DB7D4'; g.lineWidth = 3; for (let i = 0; i < 6; i++) g.strokeRect(40 + (i % 3) * 346, 124 + (i > 2) * 262, 328, 244); }
  const lyr = bidang(LYW, LYH, .1, new T.MeshBasicMaterial({ map: tex(lc) }), .2); lyr.position.z = .088; tutup.add(lyr);
  tutup.position.set(0, LD / 2 - .05, .16); lap.add(tutup); sc.add(lap);
  const TW = 332 / 1100 * LYW, TH = 248 / 668 * LYH;

  /* ---- ponsel ---- */
  const HW = 1.14, HH = 2.3, hp = new T.Group; hp.add(pelat(HW, HH, .17, .09, gelap));
  { const [c, g] = kan(330, 690); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 330, 690); g.fillStyle = '#0050E6'; g.fillRect(0, 0, 330, 150); g.fillStyle = '#FFFFFF'; g.font = '700 34px Lexend'; g.fillText('Hari ini', 28, 70); g.font = '500 22px Figtree'; g.fillText('28 dari 30 siswa hadir', 28, 110);
    [['Aulia', 'Hadir', '#BFD6FF'], ['Bagas', 'Izin', '#FFE88A'], ['Citra', 'Hadir', '#BFD6FF'], ['Dimas', 'Hadir', '#BFD6FF'], ['Eka', 'Sakit', '#FFCBD8']].forEach((r, i) => { const y = 182 + i * 86; g.fillStyle = '#EEF6FB'; g.fillRect(20, y, 290, 70); g.fillStyle = '#12304D'; g.font = '600 24px Figtree'; g.fillText(r[0], 40, y + 44); g.fillStyle = r[2]; g.fillRect(206, y + 16, 88, 38); g.fillStyle = '#12304D'; g.textAlign = 'center'; g.font = '600 20px Figtree'; g.fillText(r[1], 250, y + 42); g.textAlign = 'left'; });
    g.fillStyle = '#FFC83D'; g.fillRect(20, 622, 290, 48); g.fillStyle = '#12304D'; g.font = '600 22px Lexend'; g.textAlign = 'center'; g.fillText('Simpan', 165, 654);
    const l = bidang(HW - .1, HH - .1, .12, new T.MeshLambertMaterial({ map: tex(c), emissive: '#222B3C' })); l.position.z = .117; l.receiveShadow = true; hp.add(l); } sc.add(hp);

  /* ---- kertas ---- */
  const PW = 1.3, PH = 1.82, muka = P.map(d => new T.MeshLambertMaterial({ map: tex(kertas(d)), shadowSide: T.DoubleSide })), balik = P.map(d => new T.MeshBasicMaterial({ map: tex(petak(d)) }));
  const A = [[-2.05, -1.95, .24], [-.55, -2.3, -.14], [1.0, -2.05, .18], [-1.35, -.55, -.3], [.55, -.72, .12], [-2.55, -.7, -.2], [-2.75, .75, .4], [2.05, -.35, -.45], [-1.2, -3.05, .6], [2.9, .9, -.2], [.5, -3.3, -.5], [2.15, -2.6, .5]];
  const ks = A.map((a, i) => { const k = i % 6, geo = new T.PlaneGeometry(PW, PH, 8, 12), m = new T.Group, d = new T.Mesh(geo, muka[k]), b = new T.Mesh(new T.PlaneGeometry(PW, PH), balik[k]); d.castShadow = d.receiveShadow = true; b.rotation.y = Math.PI; b.position.z = -.012; b.visible = false; m.add(d, b); sc.add(m);
    const diAtas = Math.abs(a[0]) < 2.9 && a[1] > -1.8 ? .2 : 0; return { i, k, ut: i < 6, m, d, b, geo, asal: geo.attributes.position.array.slice(), a, z: .05 + diAtas + (12 - i) * .035, th: i * 2.4 + .6, lk: .06 + (i * 37 % 10) / 60, lkNow: -1, x: 0, y: 0, h: 0, r: 0, vx: 0, vy: 0, vh: 0, vr: 0, near: 0 }; });
  function lekuk(o, c) { if (Math.abs(c - o.lkNow) < .002) return; o.lkNow = c; const p = o.geo.attributes.position, q = o.asal, cs = Math.cos(o.th), sn = Math.sin(o.th); for (let j = 0; j < p.count; j++) { const x = q[j * 3], y = q[j * 3 + 1], t = (x * cs + y * sn) / 1.12, u = Math.max(0, t - .1), v = Math.max(0, -t - .35); p.setZ(j, c * (u * u * 2 + v * v * 1.5)); } p.needsUpdate = true; o.geo.computeVertexNormals(); }

  /* ---- kamera & ukuran ---- */
  let w = 0, h = 0, lebar = false, D = 12;
  function ukur() { const r = kanvas.parentNode; w = r.clientWidth; h = r.clientHeight; if (!w || !h) return; lebar = w >= 900; R.setPixelRatio(Math.min(devicePixelRatio || 1, lebar ? 2 : 1.75)); R.setSize(w, h, false); cam.aspect = w / h; const k = 2 * Math.tan(cam.fov * Math.PI / 360), at = lebar ? 0 : ruang ? ruang() : h * .43, bw = lebar || !ruang ? 0 : ruang.bawah === 0 ? 0 : 58, fw = lebar ? .58 : 1, fh = lebar ? .86 : (h - at - bw) / h; D = Math.max((lebar ? 8.1 : 6.1) / (k * cam.aspect * fw), (lebar ? 6.9 : 6.75) / (k * fh)); cam.setViewOffset(w, h, lebar ? -w * .205 : 0, lebar ? -h * .045 : -((at + h - bw) / 2 - h / 2) - h * .022, w, h); bangun(); }
  const ray = new T.Raycaster, tj = new T.Vector2, bid = new T.Plane(new T.Vector3(0, 0, 1), 0), ttk = new T.Vector3; let ada = false, tx = 0, ty = 0, txN = 0, tyN = 0;
  const arah = e => { const r = kanvas.getBoundingClientRect(); tj.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(tj, cam); ada = !!ray.ray.intersectPlane(bid, ttk); tx = tj.x; ty = tj.y; bangun(); };
  panggung.addEventListener('pointermove', arah, { passive: true }); panggung.addEventListener('pointerleave', () => { ada = false; bangun(); });
  panggung.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; arah(e); if (b1 > .4) return; for (const o of ks) { const dx = o.m.position.x - ttk.x, dy = o.m.position.y - ttk.y, j = Math.hypot(dx, dy), f = Math.max(0, 1 - j / 2.3); if (!f) continue; const n = j || 1; o.vx += dx / n * 6 * f; o.vy += dy / n * 6 * f; o.vh += 8 * f; o.vr += (o.i % 2 ? 1 : -1) * 6 * f; } if (e.pointerType !== 'mouse') ada = false; }, { passive: true });

  /* ---- putaran gambar ---- */
  let p = gulir(), lihat = true, jalan = false, akhir = 0, b1 = 0, umur = 9;
  const q1 = new T.Quaternion, q2 = new T.Quaternion, qf = new T.Quaternion, qh = new T.Quaternion, X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), vs = new T.Vector3, e1 = new T.Euler;
  function bangun() { if (!jalan && lihat) { jalan = true; akhir = performance.now(); requestAnimationFrame(putar); } }
  function putar(now) {
    const dt = Math.min(.05, (now - akhir) / 1000) || .016; akhir = now; let g = gulir(); if (tenang.matches) g = g < .22 ? 0 : g < .6 ? .43 : 1;
    const lama = p; p = tenang.matches ? g : lerp(p, g, 1 - Math.exp(-dt * 10)); if (Math.abs(p - g) < .0004) p = g; teks(p); umur += dt; let gerak = p !== g || p !== lama || umur < 1.9;
    txN = lerp(txN, tx, 1 - Math.exp(-dt * 6)); tyN = lerp(tyN, ty, 1 - Math.exp(-dt * 6)); if (Math.abs(txN - tx) + Math.abs(tyN - ty) > .004) gerak = true;
    b1 = halus(rent(p, .14, .4)); const c1 = rent(p, .54, .94), c2 = halus(c1), a = lerp(lerp(.86, 1.0, b1), 1.13, c2), DD = D * lerp(1, lebar ? .93 : .9, c2);
    cam.position.set(txN * .35, -Math.sin(a) * DD + .1, Math.cos(a) * DD + tyN * .2 + .35); cam.lookAt(0, lerp(-.2, .35, c2), lerp(.35, 1.25, c2));
    const buka = tenang.matches ? 1 : halus(rent(umur, .15, 1.15)); lap.position.set(lerp(.15, -.18, c2), lerp(.62, .5, c2), 0); lap.rotation.z = lerp(-.2, -.1, c2) + txN * .03; tutup.rotation.x = lerp(3.05, 1.28, buka); lap.updateMatrixWorld(true);
    const hu = halus(rent(c1, .35, .95)); hp.position.set(lerp(2.75, lebar ? 2.35 : 1.8, hu), lerp(-1.6, -1.75, hu), lerp(.03, 1.22, hu)); e1.set(lerp(0, a - .14, hu), lerp(0, -.16, hu), lerp(-.32, -.1, hu)); qh.setFromEuler(e1); hp.quaternion.copy(qh);
    const sA = Math.sin(a), cA = Math.cos(a), gs = lebar ? 1 : .98;
    for (const o of ks) {
      o.vx += (-o.x * 20 - o.vx * 5.5) * dt; o.vy += (-o.y * 20 - o.vy * 5.5) * dt; o.vh += (-o.h * 26 - o.vh * 6) * dt; o.vr += (-o.r * 20 - o.vr * 5) * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.h = Math.max(0, o.h + o.vh * dt); o.r += o.vr * dt;
      const jr = ada ? Math.hypot(o.m.position.x - ttk.x, o.m.position.y - ttk.y) : 9, nt = Math.max(0, 1 - jr / 1.5) * (1 - b1); o.near = lerp(o.near, nt, 1 - Math.exp(-dt * 9)); if (Math.abs(o.vx) + Math.abs(o.vy) + Math.abs(o.vh) + Math.abs(o.vr) > .02 || Math.abs(o.near - nt) > .004) gerak = true;
      const jt = 1 - halus((umur - .25 - o.i * .06) / .8), s1 = halus(rent(b1 * 1.35 - o.k * .05, 0, 1)), kol = o.k % 3, row = o.k > 2 ? 1 : 0, cp = Math.floor(o.i / 6);
      const gx = (kol - 1) * 1.5 * gs + cp * .06, gy = (.5 - row) * 2.02 * gs - cp * .06, gn = 2.55 - cp * .06;
      let x = lerp(o.a[0] + o.x, gx, s1), y = lerp(o.a[1] + o.y, gy * cA - sA * gn + .15, s1), z = lerp(o.z + o.h + o.near * (.12 + (12 - o.i) * .03) + jt * 6, gy * sA + cA * gn + .55, s1) + Math.sin(s1 * Math.PI) * .6;
      q1.setFromAxisAngle(Z, o.a[2] + o.r + jt * 1.1); q2.setFromAxisAngle(X, a); q1.slerp(q2, s1);
      const e = halus(rent(c1, .1 + o.k * .07 - cp * .03, .58 + o.k * .07 - cp * .03));
      if (e > 0) { const u = o.k; vs.set((-550 + 40 + (u % 3) * 346 + 164) / 1100 * LYW, .2 + (668 - 124 - (u > 2) * 262 - 122) / 668 * LYH, .092 + .003 * (o.ut ? 1 : 0)).applyMatrix4(tutup.matrixWorld); x = lerp(x, vs.x, e); y = lerp(y, vs.y, e) - Math.sin(e * Math.PI) * .5; z = lerp(z, vs.z, e) + Math.sin(e * Math.PI) * .5; tutup.getWorldQuaternion(q2); q1.slerp(q2, e); qf.setFromAxisAngle(Y, Math.PI * e); q1.multiply(qf); }
      o.m.position.set(x, y, z); o.m.quaternion.copy(q1); const kc = o.ut ? 1 : 1 - rent(e, .35, .85), gsk = lerp(1, .98, s1); o.m.scale.set(lerp(gsk, TW / PW, e) * Math.max(kc, .001), lerp(gsk, TH / PH, e) * Math.max(kc, .001), 1); o.m.visible = kc > .01; o.b.visible = e > .3; o.d.visible = e < .8;
      lekuk(o, (o.lk * (1 - s1) + o.near * .1 + jt * .5 * (1 - s1) + Math.sin(s1 * Math.PI) * .14 + Math.sin(e * Math.PI) * .2) * (1 - e));
    }
    R.render(sc, cam); if (!panggung.classList.contains('siap')) panggung.classList.add('siap'); if (gerak && lihat) requestAnimationFrame(putar); else jalan = false;
  }
  /* sapaan kecil: beberapa kertas terangkat lalu jatuh lagi, posisinya sama dengan gambar diam */
  if (!tenang.matches) setTimeout(() => { ks.forEach(o => { if (b1 < .1) { o.vh += 1.5 + (o.i * 7 % 5) * .7; o.vr += (o.i % 2 ? 1 : -1) * 1.3; } }); bangun(); }, 500);
  window.__rm = { set(x, u) { gulir = () => x; p = x; umur = u == null ? 9 : u; txN = tyN = tx = ty = 0; jalan = true; lihat = false; akhir = performance.now(); putar(akhir + 16); }, kanvas };
  new ResizeObserver(ukur).observe(kanvas.parentNode); addEventListener('scroll', bangun, { passive: true });
  new IntersectionObserver(e => { lihat = e.at(-1).isIntersecting; bangun(); }).observe(panggung);
  kanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); panggung.classList.remove('siap'); gagal(); });
};
})();
