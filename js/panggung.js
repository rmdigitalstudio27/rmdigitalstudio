/* panggung.js: panggung Layanan. Ruang berputar, isinya terurai saat digulir, lalu panel pilihan fitur.
   Berasal dari kit landing-panggung-3d. Tidak menampilkan harga. Data lewat Panggung.isi({ item: [{ grup, judul, uraian, fitur: [] }] }).
   Tombol di panel mengirim peristiwa `panggung:pilih` dengan detail { grup, fitur: [] }. */
(function (W, D) {
  'use strict';
  var A = D.querySelector('.panggung'), K = W.PANGGUNG; if (!A || !K) return;
  var CFG = K.daftar, TX = Object.assign({ mulai: 'Mulai', harga: 'Harga', panel: 'Pilihan {nama}', pilih: 'Pilih', semua: 'Lihat semua {n} pilihan', lain: 'Lihat pilihan lain' }, K.teks || {});
  var qs = function (s) { return A.querySelector(s); }, qsa = function (s, r) { return [].slice.call((r || A).querySelectorAll(s)); }, e = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }, rp = K.rupiah || function (n) { return 'Rp ' + Number(n).toLocaleString('id-ID'); };
  var layar = qs('.pg-layar'), kanvas = qs('canvas'), nama = qs('.pg-nama'), kepala = D.querySelector('[data-pg-kepala]'), foto = qs('.pg-foto'), daftar = [], kini = -1, data = null, M = null, statis = false, fase = -1, q = 0, lebar = 0, sisa = -1, panel = qs('.pg-panel'), aksi = qs('.pg-aksi'), lembar = false, sempit = false, atasL = 0;
  var jepit = function (x) { return Math.min(1, Math.max(0, x)); }, halus = function (x) { x = jepit(x); return x * x * (3 - 2 * x); };
  var diam = matchMedia('(prefers-reduced-motion: reduce)').matches, kon = navigator.connection || {}, hemat = kon.saveData || /2g/.test(kon.effectiveType || ''), MESIN = A.dataset.mesin || 'js/tiga.js', GAMBAR = A.dataset.gambar || 'img/3d/';
  function gl() { try { var g = D.createElement('canvas').getContext('webgl2'); if (!g) return false; var x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (x) { return false; } }
  function hp() { return innerWidth < 760 || matchMedia('(pointer: coarse)').matches; }
  function slug(k) { return k.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function foto3d(n) { var j = GAMBAR + n + '.webp'; return (W.__ASET && W.__ASET[j]) || j + '?v=b3115b60'; }   // __ASET = peta gambar tertanam milik skill appweb-demo-mandiri

  /* ---------- isi dari app ---------- */
  function isi(d) {
    data = d || {}; data.item = data.item || []; var ada = {}, L; data.item.forEach(function (m) { ada[m.grup] = 1; });
    /* hanya benda yang punya pilihan yang ditampilkan; bila tidak ada data sama sekali, tampilkan semua */
    L = Object.keys(CFG).filter(function (k) { return ada[k]; }); if (!L.length) L = Object.keys(CFG);
    if (L.join() !== daftar.join() || (M && data.merek && namaM !== data.merek)) {
      var lama = daftar[kini]; daftar = L; A.classList.toggle('pg-satu', L.length < 2); tab();
      if (M) { M.hancur(); M = null; A.classList.remove('pg-siap'); var c = kanvas.cloneNode(false); kanvas.replaceWith(c); kanvas = c; ikatTarik(); }
      pilih(Math.max(0, L.indexOf(lama || K.awal)), 0, true); muat();
    } else info(); pasNama();
  }
  D.addEventListener('panggung:data', function (x) { isi(x.detail); });
  var tampil = function (k) { return CFG[k].tampil || k; };
  function tab() { qs('.pg-pilihan').innerHTML = daftar.map(function (k, i) { return '<button type="button" role="tab" class="pg-chip" id="pg-t' + i + '" data-i="' + i + '" aria-controls="panggung-isi" aria-selected="false" tabindex="-1">' + e(tampil(k)) + '</button>'; }).join(''); }
  function info() {
    var k = daftar[kini], c = CFG[k], x = (data ? data.item : []).filter(function (m) { return m.grup === k; })[0] || { judul: tampil(k), uraian: '', fitur: c.bagian };
    A.dataset.grup = slug(k); qs('.pg-kalimat').textContent = c.kalimat;
    var tb = lembar && sempit && daftar.length > 1 ? '<div class="pg-jenis" role="group" aria-label="Jenis layanan">' + daftar.map(function (z, i) { return '<button type="button" data-jenis="' + i + '" aria-pressed="' + (i === kini) + '">' + e(tampil(z)) + '</button>'; }).join('') + '</div>' : '';
    if (lembar) panel.style.minHeight = panel.offsetHeight + 'px';   // berganti jenis tidak membuat halaman meloncat
    panel.innerHTML = tb + '<h2' + (tb && x.judul === tampil(k) ? ' class="pg-lompat"' : '') + '>' + e(x.judul) + '</h2><p>' + e(x.uraian) + '</p><h3>Ketuk fitur yang kamu butuhkan</h3><div class="pg-fitur">' + x.fitur.map(function (f) { return '<button type="button" aria-pressed="false" data-pg-fitur="' + e(f) + '">' + e(f) + '</button>'; }).join('') + '</div><div class="pg-kirim"><button type="button" class="pg-btn pg-utama" data-pg-kirim>Konsultasikan</button><button type="button" class="pg-btn" data-pg-contoh>' + (sempit ? 'Lihat contoh' : 'Lihat contohnya') + '</button></div>';
    ekor(); if (!M) { var u = foto3d(slug(k)); if (foto.getAttribute('src') !== u) foto.src = u; foto.alt = statis ? 'Ilustrasi ' + tampil(k) : ''; }
    if (statis) { var f = qs('.pg-foto-isi'); f.src = foto3d(slug(k) + '-isi'); f.alt = 'Bagian-bagian ' + tampil(k); garis.innerHTML = ''; label = []; kotak.innerHTML = (c.bagian || []).map(function (x) { return '<li>' + e(x) + '</li>'; }).join(''); }
  }

  /* ---------- nama besar di belakang benda ---------- */
  function huruf(t, arah) { nama.style.setProperty('--pg-arah', arah || 1); nama.innerHTML = t.split(' ').map(function (w) { return '<span>' + w.split('').map(function (c) { return '<i>' + e(c) + '</i>'; }).join('') + '</span>'; }).join(' '); qsa('i', nama).forEach(function (x, i) { x.style.animationDelay = i * 26 + 'ms'; }); pasNama(); }
  function pasNama() {
    nama.style.fontSize = '100px'; var sp = nama.children, ak = sp[sp.length - 1], w = ak ? ak.offsetLeft + ak.offsetWidth - sp[0].offsetLeft : 1, kp = qs('.pg-atas');
    nama.style.fontSize = Math.min(lebar * (hp() ? .93 : .8) / w * 100, innerHeight * (innerWidth < 760 ? .2 : .32)) + 'px'; nama.style.top = statis ? '' : kp.offsetTop + kp.offsetHeight + (innerWidth < 960 ? 2 : -4) + 'px'; if (fase === 0) tata();
  }

  /* ---------- memilih benda ---------- */
  function pilih(i, arah, awal) {
    if (i === kini && !awal) return; kini = i; var k = daftar[i], c = CFG[k], g = qs('.pg-sapuan'); A.style.setProperty('--pg-teks', c.teks);
    if (awal || diam) A.style.setProperty('--pg', c.latar); else { g.style.background = c.latar; g.classList.remove('pg-jalan'); void g.offsetWidth; g.classList.add('pg-jalan'); g.onanimationend = function () { A.style.setProperty('--pg', c.latar); g.classList.remove('pg-jalan'); }; }
    qsa('.pg-chip').forEach(function (b, n) { var y = n === i; b.setAttribute('aria-selected', y); b.tabIndex = y ? 0 : -1; b.classList.toggle('pg-aktif', y); if (y && !awal) { var p = b.parentNode; p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: diam ? 'auto' : 'smooth' }); } });
    if (awal && nama.dataset.t === k) pasNama(); else { nama.dataset.t = k; huruf(tampil(k), arah); } info(); if (label.length) kosongkan(); if (M) { M.ke(i); lanjutkan(); }
  }
  function geserKe(d) { pilih((kini + d + daftar.length) % daftar.length, d); }
  /* ruang lain dimuat berurutan di belakang setelah yang di depan tampil */
  var tl = 0; function lanjutkan() { clearTimeout(tl); tl = setTimeout(function () { var m = M; if (m) daftar.reduce(function (p, x, i) { return p.then(function () { return M === m && m.siapkan(kini + i); }); }, Promise.resolve()).catch(function () { }); }, 300); }

  /* ---------- label yang menunjuk bagian ---------- */
  var kotak = qs('.pg-label'), garis = qs('.pg-garis'), label = [], NS = 'http://www.w3.org/2000/svg';
  function kosongkan() { kotak.innerHTML = garis.innerHTML = ''; label = []; }
  function taruhLabel(u) {
    var on = fase === 1 && u > .8; kotak.classList.toggle('pg-ada', on); garis.classList.toggle('pg-ada', on); if (!on || !M) return; var P = M.label(); if (!P.length) return;
    if (label.length !== P.length || label[0].n !== P[0].n) {
      kosongkan(); label = P.map(function (p) { var l = D.createElement('li'), g = D.createElementNS(NS, 'path'), c = D.createElementNS(NS, 'circle'); l.textContent = p.n; c.setAttribute('r', 5); kotak.appendChild(l); garis.appendChild(g); garis.appendChild(c); return { n: p.n, l: l, g: g, c: c, s: p.s }; });
      label.forEach(function (o) { o.w = o.l.offsetWidth; o.h = o.l.offsetHeight; });
    }
    var L = layar.clientWidth, cx = P.reduce(function (a, p) { return a + p.x; }, 0) / P.length, sempit = L < 760, jr = sempit ? 0 : Math.min(300, L * .2), kiri = 12; if (L >= 960) { var c = qs('.pg-cerita'); kiri = c.offsetLeft + c.offsetWidth + 14; }
    [-1, 1].forEach(function (s) {
      var last = -1e4; label.map(function (o, i) { return { o: o, p: P[i] }; }).filter(function (z) { return z.o.s === s; }).sort(function (a, b) { return a.p.y - b.p.y; }).forEach(function (z) {
        var o = z.o, y = Math.max(z.p.y, last + o.h + 10), x = sempit ? (s < 0 ? 12 : L - 12 - o.w) : s < 0 ? cx - jr - o.w : cx + jr; last = y; x = Math.max(s < 0 ? kiri : 12, Math.min(L - 12 - o.w, x));
        o.l.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (y - o.h / 2).toFixed(1) + 'px)'; o.g.setAttribute('d', 'M' + (s < 0 ? x + o.w : x).toFixed(1) + ' ' + y.toFixed(1) + 'L' + z.p.x.toFixed(1) + ' ' + z.p.y.toFixed(1)); o.c.setAttribute('cx', z.p.x.toFixed(1)); o.c.setAttribute('cy', z.p.y.toFixed(1));
      });
    });
  }

  /* ---------- panel jadi lembar biasa di bawah panggung ----------
     Lembar ikut guliran halaman apa adanya: tidak muncul mendadak, tidak punya guliran sendiri, dan tidak menyisakan guliran kosong.
     HP dan tablet: lembar menutupi panggung dan ruang 3D menyusut di atasnya. Laptop: lembar naik di kanan dan ruang 3D bergeser ke kiri. */
  function tempat() {
    var mau = !statis, sm = innerWidth < 960; if (mau === lembar && sm === sempit) return; lembar = mau; sempit = sm; A.classList.toggle('pg-lembar', mau); panel.style.minHeight = ''; panel.inert = aksi.inert = false; qs('.pg-bawah').inert = false;
    if (mau) { A.appendChild(panel); panel.removeAttribute('data-f'); aksi.removeAttribute('data-f'); } else { layar.appendChild(panel); panel.setAttribute('data-f', 2); aksi.setAttribute('data-f', 0); tombolBuka(0); } fase = -1; if (kini >= 0) info();
  }
  /* sisa guliran setelah lembar: di laptop pas sampai lembar berada di tengah layar */
  function ekor() { if (lembar) A.style.setProperty('--ekor', (sempit ? 24 : Math.max(28, (layar.offsetHeight - panel.offsetHeight) / 2)) + 'px'); }
  function tombolBuka(f) { var b = qs('[data-buka]'), t = f > 0 ? 'Pilih fitur' : 'Lihat isinya'; if (b.textContent !== t) b.textContent = t; }

  /* ---------- gulir menentukan tahap: 0 panggung, 1 terurai, 2 panel ---------- */
  function gulir() {
    var b = A.getBoundingClientRect(), vh = layar.offsetHeight, ss = Math.max(0, Math.round(b.top - atasT)); if (ss !== sisa) { sisa = ss; layar.style.setProperty('--pg-sisa', ss + 'px'); if (fase === 0) tata(); }
    D.body.classList.toggle('pg-di-panggung', statis ? b.bottom > 90 : b.bottom >= vh - 6); if (statis) return;
    var t = b.height - vh, f, ur; q = t > 0 ? jepit((atasT - b.top) / t) : 0;
    if (lembar) { var g = atasT - b.top; atasL = panel.getBoundingClientRect().top - layar.getBoundingClientRect().top; f = g < vh * .12 ? 0 : atasL > vh * (sempit ? .86 : .985) ? 1 : 2; ur = halus((g / vh - .05) / .42) * (1 - halus((1 - atasL / vh) / .3)); }
    else { f = q < .11 ? 0 : q < .63 ? 1 : 2; ur = halus((q - .06) / .34) * (1 - halus((q - .6) / .17)); }
    if (M) { M.tampil(b.bottom > 0 && b.top < innerHeight && !D.hidden); M.urai(ur); if (lembar && f === 2 && fase === 2) tata(); }
    if (lembar && f !== fase) { tombolBuka(f); (sempit ? qs('.pg-bawah') : aksi).inert = f === 2; }
    if (f !== fase) { fase = f; A.dataset.fase = f; qsa('[data-f]').forEach(function (x) { x.inert = +x.dataset.f !== f; }); tata(); } else if (M) taruhLabel(M.kini || 0);
  }
  function ruang(s) { var g = parseFloat(nama.style.fontSize) || 100, a = nama.offsetTop + g * .56, b = qs('.pg-bawah').offsetTop + qs('.pg-putar').offsetTop - Math.max(0, sisa) - (s ? 12 : 18); return { atas: a + (b - a) * (s ? .3 : .22), bawah: s ? b - (b - a) * .15 : b }; }   // ruangnya dikecilkan sedikit supaya nama besar tetap terbaca
  /* selama 3D disiapkan: gambar benda yang sama, dipasang tepat di posisi meja nanti (angka mengikuti 3d/poster.js & bingkai() di panggung3d.js) */
  function tg(a) { return 2.6 * Math.cos(a) + 2.05 * Math.sin(a); }
  function tataFoto() { if (statis || fase > 0) return; var r = ruang(innerWidth < 960), w = layar.clientWidth, tegak = w / layar.clientHeight < .8, s = Math.min((r.bawah - r.atas) / tg(tegak ? .27 : .2), w / (tegak ? (w > 600 ? 6 : 4.7) : 9)) / Math.min(345 / tg(.2), 1400 / 9); foto.style.width = 1400 * s + 'px'; foto.style.top = r.bawah - 560 * s + 'px'; }
  function tata() {
    if (!M) return tataFoto(); var s = innerWidth < 960, vh = layar.offsetHeight; if (lembar && !s && fase === 2) { var p = halus((1 - atasL / vh) / .55); return M.tata({ x: .15 - .38 * p, y: .02 * p, jauh: 1 + .12 * p }); }
    if (lembar && s && fase === 2) return M.tata({ atas: 16, bawah: Math.max(Math.min(vh * .3, 150), atasL - 20) }); if (lembar && s && fase === 1) return M.tata({ x: 0, y: vh < 560 ? -.04 : -.005, jauh: 1.02 });
    M.tata(fase === 1 ? { x: s ? 0 : .15, y: s ? .06 : .0, jauh: 1 } : fase === 2 ? { x: s ? 0 : -.23, y: s ? -.2 : .02, jauh: s ? 1.05 : 1.12 } : ruang(s)); }
  var minta = 0; addEventListener('scroll', function () { if (!minta) minta = requestAnimationFrame(function () { minta = 0; gulir(); }); }, { passive: true });
  var atasT = 0; function ukurKepala() { var k = D.getElementById('atas'); atasT = k ? k.offsetHeight : 0; }
  addEventListener('resize', function () { if (innerWidth === lebar && hp()) return; lebar = innerWidth; ukurKepala(); if (!statis && innerHeight < 480) return jadiStatis(); tempat(); ekor(); pasNama(); if (M) M.ukur(); tata(); gulir(); }); D.addEventListener('visibilitychange', gulir);

  /* ---------- seret, ketuk, tombol, papan ketik ---------- */
  function ikatTarik() {
    var aktif = 0, x0 = 0, xl = 0, t0 = 0, v = 0;
    kanvas.addEventListener('pointerdown', function (x) { if (x.button) return; aktif = 1; x0 = xl = x.clientX; t0 = x.timeStamp; v = 0; });
    kanvas.addEventListener('pointermove', function (x) {
      if (!M) return; if (!aktif) { if (x.pointerType === 'mouse') M.miring((x.clientX / innerWidth - .5) * 1.6); return; }
      if (aktif === 1) { if (Math.abs(x.clientX - x0) < 7) return; aktif = 2; kanvas.setPointerCapture(x.pointerId); A.classList.add('pg-diputar'); }
      var d = x.clientX - xl; xl = x.clientX; if (fase === 0 && daftar.length > 1) { var k = (hp() ? 2.1 : 1.5) / innerWidth * M.langkah / 1.05; v = d * k / Math.max(.008, (x.timeStamp - t0) / 1000); t0 = x.timeStamp; M.tarik(d * k); } else M.putarBenda(d * .008);
    });
    var usai = function (x) {
      if (aktif === 2 && M) { A.classList.remove('pg-diputar'); if (fase === 0 && daftar.length > 1) { var arah = xl < x0 ? 1 : -1, i = M.lepas(Math.max(-7, Math.min(7, v))); if (i === kini && Math.abs(xl - x0) > 80) geserKe(arah); else pilih(i, arah); } }
      else if (aktif === 1 && x.type === 'pointerup' && fase === 0) { var p = x.clientX / innerWidth; if (daftar.length > 1 && p < .3) geserKe(-1); else if (daftar.length > 1 && p > .7) geserKe(1); else buka(); } aktif = 0;
    }; kanvas.addEventListener('pointerup', usai); kanvas.addEventListener('pointercancel', usai);
  }
  var mulus = diam ? 'auto' : 'smooth';
  function buka() { if (statis) return qs('.pg-kalimat').scrollIntoView({ behavior: mulus, block: 'center' }); var b = A.getBoundingClientRect(); if (lembar) return scrollTo({ top: fase > 0 ? utuhkan() : scrollY + b.top - atasT + layar.offsetHeight * .58, behavior: mulus }); scrollTo({ top: scrollY + b.top - atasT + (b.height - layar.offsetHeight) * .47, behavior: mulus }); }
  /* posisi halaman saat seluruh lembar terlihat; bila lembarnya lebih tinggi dari layar, tepi atasnya yang ditepatkan */
  function utuhkan() { var r = panel.getBoundingClientRect(); return scrollY + Math.min(sempit ? r.bottom - innerHeight + 16 : r.top - atasT - (layar.offsetHeight - r.height) / 2, r.top - atasT - 12); }
  function kirim(nm, detail, tuju) { if (D.dispatchEvent(new CustomEvent(nm, { detail: detail, cancelable: true })) && tuju) { var t = D.querySelector(tuju); if (t) t.scrollIntoView({ behavior: mulus }); } }
  A.addEventListener('click', function (x) {
    var c = function (s) { return x.target.closest(s); }, t = c('.pg-chip'), g = c('[data-putar]'), f = c('[data-pg-fitur]');
    if (t) pilih(+t.dataset.i, +t.dataset.i > kini ? 1 : -1); if (g) geserKe(+g.dataset.putar); var j = c('[data-jenis]'); if (j && +j.dataset.jenis !== kini) { var n0 = +j.dataset.jenis; pilih(n0, n0 > kini ? 1 : -1); qs('[data-jenis="' + n0 + '"]').focus({ preventScroll: true }); if (!diam) qsa('.pg-panel>*:not(.pg-jenis)').forEach(function (y, z) { y.animate([{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: z * 30, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); }); } if (c('[data-buka]')) buka();
    if (f) { f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') !== 'true'); var n = qsa('.pg-fitur [aria-pressed=true]').length; var kr = qs('[data-pg-kirim]'); if (sempit) { kr.innerHTML = 'Konsultasikan' + (n ? '<b class="pg-hit">' + n + '</b>' : ''); kr.setAttribute('aria-label', n ? 'Konsultasikan ' + n + ' fitur' : 'Konsultasikan'); } else kr.textContent = n ? 'Konsultasikan ' + n + ' fitur' : 'Konsultasikan'; }
    if (c('[data-pg-kirim]')) kirim('panggung:pilih', { grup: daftar[kini], fitur: qsa('.pg-fitur [aria-pressed=true]').map(function (b) { return b.dataset.pgFitur; }) });
    if (c('[data-pg-contoh]')) kirim('panggung:contoh', { grup: daftar[kini] });
  });
  qs('.pg-pilihan').addEventListener('keydown', function (x) { var d = { ArrowRight: 1, ArrowLeft: -1 }[x.key]; if (!d) return; x.preventDefault(); geserKe(d); D.getElementById('pg-t' + kini).focus(); });

  /* ---------- 3D menyusul setelah halaman tampil ---------- */
  function jadiStatis() { statis = true; tempat(); nama.style.top = ''; foto.style.cssText = ''; if (M) { M.hancur(); M = null; } A.classList.remove('pg-siap'); A.classList.add('pg-statis'); qsa('[data-f]').forEach(function (x) { x.inert = false; }); if (kini >= 0) info(); pasNama(); gulir(); }
  var diminta = false, tMulai = Date.now(), tunda = 0, namaM = '';
  function muat() {
    if (statis || M || !daftar.length) return; if (W.Panggung3D) return mulai(); if (diminta) return; diminta = true;
    var f = function () { W.RMTiga(MESIN).then(mulai, jadiStatis); };
    /* baru disiapkan saat pengunjung mendekati bagian ini, supaya layar pertama tidak berebut */
    var o = new IntersectionObserver(function (x) { if (x.some(function (y) { return y.isIntersecting; })) { o.disconnect(); f(); } }, { rootMargin: '120% 0px 120% 0px' }); o.observe(A);
  }
  function mulai() {
    if (M || statis || !W.Panggung3D) return; clearTimeout(tunda); var tunggu = data || K.tanpaData ? 0 : tMulai + 2500 - Date.now(); if (tunggu > 0) { tunda = setTimeout(mulai, tunggu); return; }   // data app ditunggu sebentar, lalu jalan tanpa itu
    (D.fonts && K.font ? D.fonts.load(K.font).catch(function () { }) : Promise.resolve()).then(function () {
      if (M || statis) return; try { namaM = (data && data.merek) || K.merek || ''; M = W.Panggung3D.buat(kanvas, daftar, { nama: namaM, ringan: hp(), saatGambar: function (u) { if (M) M.kini = u; taruhLabel(u); }, saatBerat: jadiStatis }); } catch (x) { return jadiStatis(); }
      M.ke(kini); fase = -1; gulir(); var m = M; m.siapkan(kini).then(function () { if (M !== m) return; if (foto.complete && foto.naturalWidth) m.loncat(); A.classList.add('pg-siap'); lanjutkan(); }, function () { if (M === m) jadiStatis(); });
      kanvas.addEventListener('webglcontextlost', function (x) { x.preventDefault(); jadiStatis(); });
    });
  }

  lebar = innerWidth; ukurKepala(); ikatTarik(); tempat(); if (diam || hemat || innerHeight < 480 || (navigator.deviceMemory && navigator.deviceMemory <= 1) || !gl()) jadiStatis();
  daftar = Object.keys(CFG); A.classList.toggle('pg-satu', daftar.length < 2); tab(); pilih(Math.max(0, daftar.indexOf(K.awal)), 0, true); gulir(); if (W.PANGGUNG_DATA) isi(W.PANGGUNG_DATA); muat(); if (D.fonts) D.fonts.ready.then(function () { ukurKepala(); pasNama(); });
  W.Panggung = { isi: isi, pilih: function (k) { var i = daftar.indexOf(k); if (i >= 0) pilih(i, i > kini ? 1 : -1); }, buka: buka, data: function () { return { daftar: daftar, kini: kini, statis: statis, lembar: lembar, q: q, fase: fase, M: M }; } };
})(window, document);
