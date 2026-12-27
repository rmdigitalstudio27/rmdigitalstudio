/* karya.js: Portfolio sebagai dinding layar melengkung. Produk bertambah = dinding memanjang ke samping, halaman tidak ikut memanjang.
   Kartu hanya layar dan nama. Klik layarnya: layar terbang keluar dari dinding, lalu cerita sebelum dan sesudah serta fiturnya terbuka.
   Guliran memakai scroll bawaan browser (jari, trackpad, papan ketik tetap wajar); JS hanya membengkokkan posisinya. */
(() => {
'use strict';
const RM = window.RM, { $, esc } = RM, ik = window.IK, $$ = (s, r = document) => [...r.querySelectorAll(s)], tenang = matchMedia('(prefers-reduced-motion:reduce)'), H = document.documentElement;
const jepit = (x, a, b) => Math.min(b, Math.max(a, x)), jaring = navigator.connection || {}, hemat = jaring.saveData || /2g/.test(jaring.effectiveType || '');
/*ikon:external-link chevron-left chevron-right check plus x maximize-2 share-2*/

/* ---------- data ---------- */
const rusak = new Set, gbr = x => (x.galeri && x.galeri.length ? x.galeri : x.gambar ? [x.gambar] : []).slice(0, 10).filter(u => !rusak.has(u));
/* "CafeFlow – Sistem Kasir" ditulis dua baris: nama besar, keterangannya kecil */
const belah = x => { const m = x.nama.match(/^(.{2,40}?)\s+[–—-]\s+(.+)$/); return m ? [m[1], m[2]] : [x.nama, '']; };
/* sisa tanda daftar centang dari hasil tempel ("[x] ...") dan "dll" tidak ikut tampil */
const fitur = x => [...new Set((x.fitur || []).map(f => f.replace(/^\s*(?:[-*•]\s*)?\[[ xX]?\]\s*/, '').trim()).filter(f => f && !/^(dll|dst)\.?$/i.test(f)))];
/* teks yang terpotong batas huruf ditampilkan sampai kalimat utuh terakhir */
const utuh = t => { t = String(t || '').trim(); if (t.length < 225 || /[.!?…)"]$/.test(t)) return t; const a = Math.max(t.lastIndexOf('. '), t.lastIndexOf('! '), t.lastIndexOf('? ')); return a > 70 ? t.slice(0, a + 1) : t.slice(0, t.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…'; };
const ilus = x => `img/3d/kat-${x.kategori.toLowerCase()}.webp`, cari = id => D.pr.find(p => p.id === id);
const alamat = x => { const s = p => belah(p)[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return '#web-' + (D.pr.filter(p => s(p) === s(x)).length > 1 || !s(x) ? s(x) + '-' + x.id.toLowerCase() : s(x)); };
const demo = (x, k, t) => x.demo ? `<a class="${k}" href="${esc(x.demo)}" target="_blank" rel="noopener" data-prod="${x.id}" draggable="false"${t === 'Demo' ? ` aria-label="Coba demo ${esc(belah(x)[0])}"` : ''}>${t}${ik('external-link')}</a>` : `<button type="button" class="${k}" data-tanya="${esc(x.nama)}">Minta demo</button>`;

/* ---------- dinding ---------- */
const D = {
  pr: [], k: 'Semua', li: [], ul: $('#rak'), kv: $('#dindingK'), sek: $('#portfolio'), tampak: false, geserS: -1,
  isi(pr) {
    this.pr = pr; const kat = ['Pendidikan', 'Bisnis', 'Lainnya'].map(k => [k, pr.filter(x => x.kategori === k).length]).filter(x => x[1]); if (!kat.some(x => x[0] === this.k)) this.k = 'Semua';
    $('#ketPorto').textContent = `${pr.length > 1 ? pr.length + ' web' : 'Web'} yang sudah jadi. ${matchMedia('(pointer:coarse)').matches ? 'Ketuk' : 'Klik'} layarnya untuk melihat sebelum, sesudah, dan fiturnya.`;
    const s = $('#saring'); s.hidden = kat.length < 2; s.innerHTML = [['Semua', pr.length], ...kat].map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === this.k}">${k} <small>${n}</small></button>`).join('');
    this.sek.classList.add('berdinding'); this.ul.className = 'rak dinding';
    this.ul.innerHTML = pr.map(x => { const [a, b] = belah(x), g = gbr(x); return `<li class="prod" data-id="${x.id}" data-kat="${x.kategori}"><div class="lkg"><button type="button" class="lyr" data-buka-k="${x.id}" aria-label="Lihat detail ${esc(a)}"><span class="lyr-i"><img src="${esc(g[0] || ilus(x))}" alt="" loading="lazy" decoding="async" draggable="false" class="ada${g[0] ? '' : ' ilus'}"><img alt="" decoding="async" draggable="false">${g.length > 1 ? `<span class="ruas-s" aria-hidden="true">${g.map((_, i) => `<i${i ? '' : ' class="kini"'}></i>`).join('')}</span>` : ''}<span class="padam" aria-hidden="true"></span></span><span class="buka-i" aria-hidden="true">${ik('maximize-2')}</span></button><div class="nm"><div><h3>${esc(a)}</h3><p>${esc(b || 'Web ' + x.kategori.toLowerCase())}</p></div>${demo(x, 'demo-k', 'Demo')}</div></div></li>`; }).join('');
    this.li = $$('li', this.ul); this.li.forEach(l => { l.g = 0; l.x = cari(l.dataset.id); l.w = l.firstElementChild; }); if (!this.siap) this.pasang(); this.saring(this.k, true); this.tautan();
  },
  saring(k, diam) {
    this.k = k; $$('#saring button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); this.li.forEach(l => l.hidden = k !== 'Semua' && l.dataset.kat !== k); this.ada = this.li.filter(l => !l.hidden);
    this.ul.scrollLeft = 0; this.susun(); if (!diam) this.gelombang();
  },
  /* ukuran layar, jumlah baris, dan jari-jari lengkung mengikuti lebar jendela */
  susun() {
    if (!this.pr.length) return; const u = this.ul, W = this.W = u.clientWidth, hp = W < 760, n = this.ada.length, satu = n <= 3; if (!W) return;
    const kw = Math.round(hp ? satu ? Math.min(330, W * .78) : jepit(W * .7, 224, 310) : satu ? jepit(W * .3, 300, 500) : jepit(Math.min(W * .225, innerHeight * .46), 280, 420)); u.style.setProperty('--kw', kw + 'px'); u.style.setProperty('--br', satu ? 1 : 2);
    this.R = Math.max(400, W * .92); this.P = Math.max(860, W * .98);
    /* jarak tepi ditambah sampai layar paling ujung utuh terlihat walau membesar karena lengkungan */
    const luar = parseFloat(getComputedStyle($('.kepala', this.sek)).marginLeft) || $('.kepala', this.sek).getBoundingClientRect().left; let pd = Math.max(20, Math.min(luar, W * .11)); const ujung = q => { const [t, z] = this.z(q + kw / 2 - W / 2), X = this.R * Math.sin(t) - kw / 2 * Math.cos(t), Z = z - kw / 2 * Math.sin(t); return W / 2 + X * this.P / (this.P - Z); }; while (pd < W * .3 && ujung(pd) < (hp ? 12 : 22)) pd += 3; u.style.setProperty('--pd', pd + 'px');
    /* tinggi dinding dikunci pada susunan lengkap supaya menyaring tidak menggeser halaman */
    if (this.k === 'Semua') { u.style.minHeight = ''; this.tinggi = u.offsetHeight; } else u.style.minHeight = this.tinggi + 'px';
    u.classList.remove('muat'); this.lb = Math.max(...this.ada.map(l => l.offsetLeft + l.offsetWidth)) + pd; const muat = this.lb <= W + 2; u.classList.toggle('muat', muat); $('#rakNav').hidden = muat; if (muat) this.lb = W;
    this.cy = u.clientHeight / 2; this.ada.forEach(l => { l.px = l.offsetLeft + l.offsetWidth / 2; l.py = l.offsetTop + l.offsetHeight / 2; });
    const r = this.sek.getBoundingClientRect(), a = u.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); this.kv.width = Math.round(W * dpr); this.kv.height = Math.round(r.height * dpr); this.dpr = dpr; this.kh = r.height; this.ky = a.top - r.top + this.cy; this.geserS = -1; this.gerak();
  },
  z(d) { const t = d / this.R; return [t, this.R * (1 - Math.cos(t))]; },
  gerak() {
    const u = this.ul, s = u.scrollLeft; if (s === this.geserS || !this.W) return; this.geserS = s; const { W, P } = this, tepi = W * .5 + 460;
    this.ada.forEach(l => { const d = l.px - s - W / 2, dy = l.py - this.cy, luar = Math.abs(d) > tepi; if (luar && l.luar) return; l.luar = luar; const [t, z] = this.z(jepit(d, -tepi, tepi)); l.t = t; l.d = d; l.w.style.transform = `translate(${-d}px,${-dy}px) perspective(${P}px) translate3d(${this.R * Math.sin(t)}px,${dy}px,${z}px) rotateY(${-t}rad)`; });
    const lb = this.lb, m = lb - W; $('#rakG').style.cssText = `width:${W / lb * 100}%;transform:translateX(${m > 0 ? jepit(s / m, 0, 1) * (lb / W - 1) * 100 : 0}%)`; $('[data-rak="-1"]').disabled = s < 4; $('[data-rak="1"]').disabled = s > m - 6; this.kotak(s);
  },
  /* kertas milimeter ikut melengkung bersama dinding */
  kotak(s) {
    const c = this.kv.getContext('2d'), { W, P, kh, ky, dpr } = this, K = 28, N = 26; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, kh); const X = [], S = []; const f = a => { const [t, z] = this.z(a), q = P / (P - z); return [W / 2 + this.R * Math.sin(t) * q, q]; }; for (let i = 0; i <= N; i++) { const [x, q] = f(W * (i / N - .5)); X.push(x); S.push(q); }
    for (const tebal of [0, 1]) {
      c.beginPath(); c.strokeStyle = tebal ? '#C3DDFB' : '#E4F0FE'; c.lineWidth = tebal ? 1.5 : 1;
      for (let k = Math.ceil(s / K); k * K - s <= W; k++) if ((k % 4 === 0) == tebal) { const x = f(k * K - s - W / 2)[0]; c.moveTo(x, 0); c.lineTo(x, kh); }
      for (let k = -Math.ceil(ky / K); k * K + ky < kh; k++) if ((k % 4 === 0) == tebal) for (let i = 0; i <= N; i++) c[i ? 'lineTo' : 'moveTo'](X[i], ky + k * K * S[i]);
      c.stroke();
    }
  },
  /* layar menyala bergelombang dari kiri */
  gelombang() { if (tenang.matches) return this.ada.forEach(l => l.classList.add('nyala')); this.ada.forEach((l, i) => { l.classList.remove('nyala'); l.style.setProperty('--n', jepit(Math.round((l.d + this.W / 2) / 90), 0, 14) + i % 2); }); void this.ul.offsetWidth; this.ada.forEach(l => l.classList.add('nyala')); },
  /* ganti gambar di satu layar: gambar baru dipudarkan masuk setelah selesai dimuat */
  gambar(l, i, cepat) {
    const g = gbr(l.x); if (g.length < 2) return; i = (i + g.length) % g.length; if (i === l.g) return; l.g = i; const a = $('img.ada', l), b = $('img:not(.ada)', l), u = g[i]; b.classList.remove('ilus'); b.src = u;
    b.decode().catch(() => { }).then(() => { if (l.g !== i || !b.naturalWidth || b.getAttribute('src') !== u) return; this.sempit(b); l.classList.toggle('cepat', !!cepat); b.classList.add('ada'); a.classList.remove('ada'); $$('.ruas-s i', l).forEach((x, q) => x.classList.toggle('kini', q === i)); });
  },
  sempit(b) { b.classList.toggle('utuh', b.naturalWidth / b.naturalHeight < 1.4); },
  ke(l, halus) { this.ul.scrollTo({ left: l.px - this.W / 2, behavior: halus && !tenang.matches ? 'smooth' : 'instant' }); if (!halus) { this.geserS = -1; this.gerak(); } },
  pasang() {
    this.siap = true; const u = this.ul; let jd = 0; const nanti = () => { if (!jd) jd = requestAnimationFrame(() => { jd = 0; this.gerak(); }); };
    u.addEventListener('scroll', nanti, { passive: true }); new ResizeObserver(() => { if (this.pr.length && (u.clientWidth !== this.W || this.sek.offsetHeight !== Math.round(this.kh))) this.susun(); }).observe(this.sek); if (document.fonts) document.fonts.ready.then(() => this.susun());
    new IntersectionObserver(e => { const t = e[e.length - 1].isIntersecting; if (t && !this.pernah) { this.pernah = true; this.gelombang(); } this.tampak = t; }, { threshold: .12 }).observe(u);
    u.addEventListener('load', e => { if (e.target.matches('.lyr img')) this.sempit(e.target); }, true);
    u.addEventListener('error', e => { const m = e.target, l = m.closest && m.closest('.prod'); if (!l || !m.getAttribute('src')) return; const q = m.getAttribute('src'); if (m.classList.contains('ilus')) return; rusak.add(q); const g = gbr(l.x); l.g = 0; if (m.classList.contains('ada')) { m.classList.toggle('ilus', !g[0]); m.src = g[0] || ilus(l.x); } const r = $('.ruas-s', l); if (r) { if (g.length < 2) r.remove(); else r.innerHTML = g.map((_, i) => `<i${i ? '' : ' class="kini"'}></i>`).join(''); } }, true);
    /* kursor: layar miring mengikuti kursor, dan menyapu dari kiri ke kanan membolak-balik gambarnya */
    u.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || this.tarik) return; const b = e.target.closest('.lyr'); if (!b) return; const r = b.getBoundingClientRect(), x = jepit((e.clientX - r.left) / r.width, 0, .999), y = jepit((e.clientY - r.top) / r.height, 0, 1), l = b.closest('.prod'), g = gbr(l.x); b.style.setProperty('--ry', (x - .5) * 11 + 'deg'); b.style.setProperty('--rx', (.5 - y) * 9 + 'deg'); if (!l.dipegang) { l.dipegang = true; if (!hemat) g.forEach(v => { new Image().src = v; }); } this.gambar(l, Math.floor(x * g.length), true); });
    u.addEventListener('pointerout', e => { const b = e.target.closest && e.target.closest('.lyr'); if (!b || b.contains(e.relatedTarget)) return; b.style.removeProperty('--rx'); b.style.removeProperty('--ry'); b.closest('.prod').dipegang = false; this.gambar(b.closest('.prod'), 0); });
    /* menarik dinding dengan mouse, lengkap dengan sisa lajunya */
    let x0 = 0, s0 = 0, v = 0, xl = 0, tl = 0, id = null;
    u.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button || u.classList.contains('muat')) return; id = e.pointerId; x0 = xl = e.clientX; s0 = u.scrollLeft; tl = e.timeStamp; v = 0; this.laju = 0; });
    u.addEventListener('pointermove', e => { if (id === null) return; const dx = e.clientX - x0; if (!this.tarik) { if (Math.abs(dx) < 6) return; this.tarik = true; u.classList.add('ditarik'); u.setPointerCapture(id); } const dt = Math.max(1, e.timeStamp - tl); v = v * .6 + (xl - e.clientX) / dt * .4; xl = e.clientX; tl = e.timeStamp; u.scrollLeft = s0 - dx; });
    const lepas = e => { if (id === null) return; id = null; if (!this.tarik) return; this.baru = Date.now(); this.laju = e.timeStamp - tl > 80 || tenang.matches ? 0 : v * 16; const f = () => { if (Math.abs(this.laju) < .4) { this.tarik = false; u.classList.remove('ditarik'); return; } u.scrollLeft += this.laju; this.laju *= .94; requestAnimationFrame(f); }; f(); };
    u.addEventListener('pointerup', lepas); u.addEventListener('pointercancel', lepas); u.addEventListener('click', e => { if (Date.now() - (this.baru || 0) < 120) { e.preventDefault(); e.stopPropagation(); } }, true);
    $('#rakNav').addEventListener('click', e => { const b = e.target.closest('[data-rak]'); if (b) u.scrollBy({ left: b.dataset.rak * Math.max(260, this.W * .62), behavior: tenang.matches ? 'instant' : 'smooth' }); });
    /* dinding hidup: sesekali satu layar yang terlihat berganti gambar sendiri */
    if (!hemat) setInterval(() => { if (!this.tampak || document.hidden || tenang.matches || this.tarik || document.querySelector('dialog[open]')) return; const a = this.ada.filter(l => !l.dipegang && Math.abs(l.d) < this.W / 2 - 40 && l !== this.akhir && gbr(l.x).length > 1); if (!a.length) return; const l = this.akhir = a[Math.floor(Math.random() * a.length)]; this.gambar(l, (l.g + 1) % Math.min(4, gbr(l.x).length)); }, 2300);
  },
  /* tautan langsung ke satu produk, misalnya .../#web-cafeflow */
  tautan() { const x = this.pr.find(p => alamat(p) === location.hash); if (!x || L.d.open) return; history.replaceState(null, '', location.pathname + location.search); this.sek.scrollIntoView({ behavior: 'instant' }); L.buka(x.id, true); }
};

/* ---------- slide gambar: geser jari, panah, titik, dan tampilan besar ---------- */
const Geser = {
  isi(x, besar) {
    const a = gbr(x), n = a.length; if (!n) return `<div class="geser tunggal"><div class="deret-s"><span class="sl ilus-b"><img src="${ilus(x)}" alt=""></span></div></div>`;
    return `<div class="geser${n > 1 ? '' : ' tunggal'}" data-geser="${x.id}"><div class="deret-s" ${n > 1 ? 'tabindex="0"' : ''} role="group" aria-label="Tampilan ${esc(x.nama)}, ${n} gambar">${a.map((u, i) => besar ? `<div class="sl"><img src="${esc(u)}" alt="Tampilan ${esc(x.nama)}, gambar ${i + 1}" decoding="async"></div>` : `<button type="button" class="sl" data-besar="${i}" ${i ? 'tabindex="-1"' : ''} aria-label="Perbesar gambar ${i + 1} dari ${n}"><img src="${esc(u)}" alt="" ${i > 1 ? 'loading="lazy"' : ''} decoding="async"></button>`).join('')}</div>${n > 1 ? `<button type="button" class="pnh kr" data-arah="-1" aria-label="Gambar sebelumnya" disabled>${ik('chevron-left')}</button><button type="button" class="pnh kn" data-arah="1" aria-label="Gambar berikutnya">${ik('chevron-right')}</button><span class="ke" aria-live="polite">1 / ${n}</span>` : ''}</div>${n > 1 && !besar ? `<div class="kecil-k" aria-hidden="true">${a.map((u, i) => `<button type="button" tabindex="-1" data-ke-g="${i}" class="${i ? '' : 'kini'}"><img src="${esc(u)}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>` : ''}`;
  },
  ke(w, i, halus = true) { const j = $('.deret-s', w), n = j.children.length; i = jepit(i, 0, n - 1); j.scrollTo({ left: i * j.clientWidth, behavior: halus && !tenang.matches ? 'smooth' : 'instant' }); },
  kini: w => { const j = $('.deret-s', w); return Math.round(j.scrollLeft / (j.clientWidth || 1)); },
  tandai(w) { const n = $('.deret-s', w).children.length; if (n < 2) return; const i = this.kini(w); if (w.dataset.i === String(i)) return; w.dataset.i = i; $('.ke', w).textContent = `${i + 1} / ${n}`; $('.kr', w).disabled = !i; $('.kn', w).disabled = i === n - 1; const k = w.nextElementSibling; if (k && k.matches('.kecil-k')) $$('button', k).forEach((b, q) => { b.classList.toggle('kini', q === i); if (q === i) k.scrollTo({ left: b.offsetLeft - k.clientWidth / 2 + b.offsetWidth / 2, behavior: tenang.matches ? 'instant' : 'smooth' }); }); },
  buka(id, i) {
    const x = cari(id); if (!x) return; let d = $('#besar'); if (!d) { d = document.createElement('dialog'); d.id = 'besar'; d.className = 'besar'; document.body.append(d); d.addEventListener('close', () => { d.innerHTML = ''; }); d.addEventListener('cancel', e => { e.preventDefault(); this.tutup(); }); d.addEventListener('click', e => { if (e.target.closest('[data-tutup-b]') || e.target.matches('.sl')) this.tutup(); }); d.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key], w = $('.geser', d); if (k && w) { e.preventDefault(); this.ke(w, this.kini(w) + k); } }); }
    d.setAttribute('aria-label', 'Tampilan ' + x.nama); d.innerHTML = `<div class="besar-a"><b>${esc(x.nama)}</b>${x.demo ? demo(x, 'tombol', 'Coba Demo') : ''}<button type="button" class="tutup-b" data-tutup-b aria-label="Tutup">${ik('x')}</button></div>${this.isi(x, true)}`;
    d.showModal(); history.pushState({ ky: 1, besar: 1 }, '', location.href); const w = $('.geser', d); this.ke(w, i, false); this.tandai(w); $('.deret-s', w).focus({ preventScroll: true });
  },
  tutup() { const d = $('#besar'); if (!d || !d.open) return; const w = $('.geser', d), a = $('.geser', L.d); if (a) this.ke(a, this.kini(w), false); d.close(); if (history.state && history.state.besar) history.back(); }
};
document.addEventListener('scroll', e => { const w = e.target.closest && e.target.closest('.geser'); if (w) Geser.tandai(w); }, true);

/* ---------- lembar detail ---------- */
const L = {
  d: $('#karya'), x: null,
  daftar: () => D.ada.map(l => l.x), li() { return D.li.find(l => l.x === this.x); },
  html(x) {
    const [a, b] = belah(x), f = fitur(x), g = D.pr.length > 1 && this.daftar(), i = g ? g.indexOf(x) : 0, m = utuh(x.masalah), s = utuh(x.hasil);
    return `<div class="ky-atas">${g && g.length > 1 ? `<button type="button" data-ky="-1" aria-label="Produk sebelumnya">${ik('chevron-left')}</button><span>${i + 1} dari ${g.length}</span><button type="button" data-ky="1" aria-label="Produk berikutnya">${ik('chevron-right')}</button>` : ''}<button type="button" class="bagi" data-bagi>${ik('share-2')}<span>Bagikan</span></button><button type="button" data-tutup-k aria-label="Tutup detail">${ik('x')}</button></div>
    <div class="ky-g">${Geser.isi(x)}</div>
    <div class="ky-i" tabindex="-1"><header><span class="tag ${x.kategori}">${x.kategori}</span><h2 id="kyJ">${esc(a)}</h2>${b ? `<p>${esc(b)}</p>` : ''}</header>
      ${m || s ? `<div class="ubah${m && s ? '' : ' satu'}">${m ? `<section class="seb"><h3>Sebelum</h3><p>${esc(m)}</p></section>` : ''}${s ? `<section class="ses"><h3>Sesudah</h3><p>${esc(s)}</p></section>` : ''}</div>` : ''}
      ${f.length ? `<section class="ky-f"><h3>Fitur</h3><p>Mau dibuatkan yang seperti ini? Ketuk fitur yang tidak kamu perlukan.</p><ul>${f.map(v => `<li><button type="button" aria-pressed="true" data-ft="${esc(v)}"><i>${ik('check')}${ik('plus')}</i><span>${esc(v)}</span></button></li>`).join('')}</ul></section>` : ''}</div>
    <div class="ky-a">${demo(x, x.demo ? 'tombol' : 'tombol gelap', 'Coba Demo')}<button type="button" class="tombol navy" data-mau="${x.id}">Mau yang seperti ini</button></div>`;
  },
  /* kotak gambar yang benar-benar terlihat di dalam slide (gambar tidak dipotong, jadi ada sisa di tepinya) */
  kotak(im) { const w = $('.geser', this.d).getBoundingClientRect(), r = im && im.naturalWidth ? im.naturalWidth / im.naturalHeight : 16 / 9, lb = Math.min(w.width, w.height * r), t = lb / r; return { left: w.left + (w.width - lb) / 2, top: w.top + (w.height - t) / 2, width: lb, height: t }; },
  terbang(src, dari, ke, t, lama, selesai) {
    const c = new Image; c.src = src; c.className = 'terbang'; c.alt = ''; Object.assign(c.style, { left: ke.left + 'px', top: ke.top + 'px', width: ke.width + 'px', height: ke.height + 'px' }); this.d.append(c); const jauh = `translate(${dari.left - ke.left}px,${dari.top - ke.top}px) scale(${dari.width / ke.width},${dari.height / ke.height})`;
    const a = c.animate([{ transform: jauh + ` perspective(900px) rotateY(${t[0]}rad)`, borderRadius: '22px' }, { transform: `translate(0,0) scale(1) perspective(900px) rotateY(${t[1]}rad)`, borderRadius: '12px' }], { duration: lama, easing: 'cubic-bezier(.22,.85,.25,1)', fill: 'forwards' }); let beres = false; const f = () => { if (beres) return; beres = true; selesai(); c.remove(); }; a.onfinish = f; setTimeout(f, lama + 250);
  },
  buka(id, cepat) {
    const x = cari(id); if (!x || this.d.open || this.sibuk) return; this.x = x; RM.hitung('p', x.id); const l = this.li(), b = $('.lyr', l), im = $('img.ada', l), dari = b.getBoundingClientRect(), ky = $('.ky', this.d), halus = !cepat && !tenang.matches && !im.classList.contains('ilus') && im.naturalWidth && dari.width;
    const mulai = l.g; ky.innerHTML = this.html(x); this.kunci(true); this.d.classList.remove('pulang'); this.d.showModal(); history.scrollRestoration = 'manual'; history.pushState({ ky: 1 }, '', alamat(x)); const w = $('.geser', this.d); if (mulai) { Geser.ke(w, mulai, false); Geser.tandai(w); }
    $('.ky-i', ky).focus({ preventScroll: true }); if (!halus) return; this.sibuk = true; l.classList.add('diambil'); w.style.visibility = 'hidden';
    this.terbang(im.getAttribute('src'), dari, this.kotak(im), [-(l.t || 0), 0], 520, () => { w.style.visibility = ''; this.sibuk = false; });
  },
  /* tombol tutup lewat riwayat browser, jadi tombol Kembali di HP juga menutup lembar ini */
  tutup() { if (history.state && history.state.ky) history.back(); else this.pulang(); },
  pulang() {
    if (!this.d.open || this.pergi) return; const l = this.li(), w = $('.geser', this.d), im = $$('.deret-s img', w)[Geser.kini(w)], tampil = l && !l.hidden, b = tampil && $('.lyr', l); if (tampil) { D.ke(l); D.li.forEach(q => q.classList.toggle('diambil', q === l && !tenang.matches)); }
    const usai = () => { this.pergi = false; D.li.forEach(q => q.classList.remove('diambil')); this.d.close(); this.kunci(false); history.scrollRestoration = 'auto'; if (b) b.focus({ preventScroll: true }); }, r = b && b.getBoundingClientRect(), lihat = r && r.bottom > 0 && r.top < innerHeight; if (tenang.matches) return usai(); this.pergi = true; this.d.classList.add('pulang');
    if (!lihat || !im || !im.naturalWidth) return setTimeout(usai, 200); const dari = this.kotak(im); w.style.visibility = 'hidden'; if (l.g !== Geser.kini(w)) { const q = $('img.ada', l); q.src = im.getAttribute('src'); q.classList.remove('ilus'); l.g = Geser.kini(w); $$('.ruas-s i', l).forEach((v, k) => v.classList.toggle('kini', k === l.g)); }
    this.terbang(im.getAttribute('src'), dari, r, [0, -(l.t || 0)], 380, usai);
  },
  pindah(arah) {
    const a = this.daftar(), i = a.indexOf(this.x); this.x = a[(i + arah + a.length) % a.length]; RM.hitung('p', this.x.id); D.li.forEach(l => l.classList.remove('diambil')); const ky = $('.ky', this.d); ky.innerHTML = this.html(this.x); history.replaceState({ ky: 1 }, '', alamat(this.x)); D.ke(this.li());
    if (!tenang.matches) $$('.ky-g,.ky-i>*', ky).forEach((e, k) => e.animate([{ transform: `translateX(${arah * 46}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: k * 35, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' })); $(`[data-ky="${arah}"]`, ky).focus({ preventScroll: true });
  },
  /* halaman di belakang diam, dan lebarnya tidak berubah saat batang gulir hilang */
  kunci(y) { const g = innerWidth - H.clientWidth; if (y) { H.classList.add('kunci'); if (g > 0) document.body.style.paddingRight = g + 'px'; } else { H.classList.remove('kunci'); document.body.style.paddingRight = ''; } },
  bagi() { const x = this.x, u = location.origin + location.pathname + alamat(x), n = belah(x)[0]; if (navigator.share && matchMedia('(pointer:coarse)').matches) return navigator.share({ title: n, text: `${n}, buatan RM Digital Studio`, url: u }).catch(() => { }); navigator.clipboard.writeText(u).then(() => { const b = $('[data-bagi]', this.d); b.innerHTML = ik('check') + '<span>Tautan disalin</span>'; setTimeout(() => { if (b.isConnected) b.innerHTML = ik('share-2') + '<span>Bagikan</span>'; }, 2000); }, () => prompt('Salin tautan ini', u)); }
};
L.d.addEventListener('cancel', e => { e.preventDefault(); L.tutup(); });
L.d.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k || e.target.closest('.deret-s')) return; e.preventDefault(); const w = $('.geser', L.d); if (!w.matches('.tunggal')) Geser.ke(w, Geser.kini(w) + k); });
/* gambar yang belum sampai di hosting: slidenya dibuang; kalau itu satu-satunya, diganti ilustrasi kategorinya */
L.d.addEventListener('error', e => { const t = e.target; if (!t.closest || t.closest('.ilus-b') || t.matches('.terbang')) return; const w = $('.geser', L.d); if (!w || rusak.has(t.getAttribute('src'))) return; rusak.add(t.getAttribute('src')); $('.ky-g', L.d).innerHTML = Geser.isi(L.x); }, true);
addEventListener('popstate', () => { const s = history.state || {}, b = $('#besar'); if (b && b.open && !s.besar) Geser.tutup(); if (L.d.open && !s.ky) L.pulang(); });
document.addEventListener('click', e => {
  const m = e.target.closest('[data-buka-k],[data-arah],[data-besar],[data-ke-g],[data-ky],[data-tutup-k],[data-bagi],[data-ft],[data-mau]'); if (!m) { if (e.target === L.d) L.tutup(); return; } const d = m.dataset, w = $('.geser', m.closest('dialog') || L.d);
  if (d.bukaK) return e.preventDefault(), L.buka(d.bukaK); if (d.arah) return Geser.ke(w, Geser.kini(w) + +d.arah); if (d.keG) return Geser.ke(w, +d.keG); if (d.besar) return Geser.buka(w.dataset.geser, +d.besar);
  if (d.ky) return L.pindah(+d.ky); if ('tutupK' in d) return L.tutup(); if ('bagi' in d) return L.bagi(); if ('ft' in d) return m.setAttribute('aria-pressed', m.getAttribute('aria-pressed') !== 'true');
  const x = cari(d.mau), semua = fitur(x); RM.hitung('p', x.id); RM.minta({ kategori: x.kategori, produk: x.nama, produk_id: x.id, fiturs: $$('[data-ft][aria-pressed=true]', L.d).map(b => b.dataset.ft), semua });
});
RM.utuh = utuh; RM.Karya = { gbr, belah, isi: p => D.isi(p), saring: k => D.saring(k), buka: (id, c) => L.buka(id, c), D, L, hidup: () => D.pr.length > 0 };
})();
