/* situs.js: mengisi halaman dari konten.json, navigasi, statistik tanpa cookie, dan memuat panggung 3D belakangan. */
(function () {
'use strict';
const RM = window.RM, { $, esc } = RM, $$ = (s, r = document) => [...r.querySelectorAll(s)], ik = window.IK, tenang = matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- statistik: dihitung per kunjungan, dikirim sekali saat halaman ditinggalkan ---------- */
const H = { k: 0, f: 0, r: 0, w: 0, p: {} }; let adaH = false;
RM.hitung = (j, id) => { if (j === 'p') { if (H.p[id]) return; H.p[id] = 1; } else if (j === 'f' || j === 'k') { if (H[j]) return; H[j] = 1; } else H[j]++; adaH = true; };
try { if (!sessionStorage.getItem('rm_k')) { sessionStorage.setItem('rm_k', '1'); RM.hitung('k'); } } catch (e) { }
const setor = () => { if (!adaH || !RM.siap) return; const b = JSON.stringify({ action: 'statistik.catat', payload: H }); adaH = false; if (window.RM_TIRUAN) RM.kirim('statistik.catat', JSON.parse(b).payload); else navigator.sendBeacon(CONFIG.GAS_URL, new Blob([b], { type: 'text/plain;charset=utf-8' })); Object.assign(H, { k: 0, f: 0, r: 0, w: 0 }); H.p = {}; };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') setor(); });

/* ---------- menggambar isi ---------- */
const LATAR = { Pendidikan: '#D6E4FF', Bisnis: '#FFE1E8', Lainnya: '#FFF0B8' }, CONTOH = { Pendidikan: 0, Bisnis: 2, Lainnya: 5 };
const P = window.RMK.P, app = d => `<div class="jdl">${d.jadi}</div><div class="dlm"><b>${d.angka}</b><span class="sat">${d.sat}</span><span class="btg">${d.g.map(x => `<i style="--h:${x}%"></i>`).join('')}</span>${d.b.map(r => `<span class="brs"><span>${r[0]}</span><span>${r[1]}</span></span>`).join('')}</div>`;
let saringan = 'Semua';
function gambarPorto() {
  const pr = RM.konten.produk, rak = $('#rak'), sar = $('#saring');
  if (pr.length) {
    const kat = ['Semua', ...['Pendidikan', 'Bisnis', 'Lainnya'].filter(k => pr.some(x => x.kategori === k))]; if (!kat.includes(saringan)) saringan = 'Semua';
    $('#ketPorto').textContent = 'Web yang sudah jadi. Bisa dipakai langsung atau disesuaikan.'; rak.className = 'rak';
    sar.hidden = kat.length < 3; sar.innerHTML = kat.map(k => `<button type="button" aria-pressed="${k === saringan}">${k}</button>`).join('');
    rak.innerHTML = pr.map(x => `<li class="prod" data-kat="${x.kategori}" ${saringan !== 'Semua' && x.kategori !== saringan ? 'hidden' : ''}><div class="layar">${x.gambar ? `<img src="${esc(x.gambar)}" alt="Tampilan ${esc(x.nama)}" loading="lazy" decoding="async" width="640" height="400">` : `<span class="tanpa-gbr" style="background:${LATAR[x.kategori]}">${ik({ Pendidikan: 'graduation-cap', Bisnis: 'store' }[x.kategori] || 'shapes')}</span>`}</div><div class="ket"><span class="tag ${x.kategori}">${x.kategori}</span><h3>${esc(x.nama)}</h3>${x.masalah || x.hasil ? `<dl>${x.masalah ? `<div><dt>Sebelumnya</dt><dd>${esc(x.masalah)}</dd></div>` : ''}${x.hasil ? `<div><dt>Sekarang</dt><dd>${esc(x.hasil)}</dd></div>` : ''}</dl>` : ''}${x.fitur.length ? `<p class="fit">${esc(x.fitur.slice(0, 5).join(', '))}</p>` : ''}<div class="aksi">${x.demo ? `<a class="tombol gelap" href="${esc(x.demo)}" target="_blank" rel="noopener" data-prod="${x.id}">Coba demo</a>` : ''}<button type="button" class="tautan" data-mau="${x.id}">Mau yang seperti ini</button></div></div></li>`).join('');
  } else {
    $('#judulPorto').textContent = 'Ketuk kertasnya, lihat jadinya'; $('#ketPorto').textContent = 'Contoh tampilan. Isinya bukan data pelanggan.'; rak.className = 'rak contoh';
    sar.innerHTML = ['Semua', 'Pendidikan', 'Bisnis', 'Lainnya'].map(k => `<button type="button" aria-pressed="${k === saringan}">${k}</button>`).join('');
    rak.innerHTML = P.map((d, i) => `<li data-kat="${d.kat}"><button type="button" class="balik" style="--r:${[-1.6, 1.2, -.7, 1.5, -1.1, .9][i]}deg" aria-pressed="${i === 1}" aria-label="${d.dari}, balik untuk melihat ${d.jadi}"><span class="muka app" style="--c:${d.c}">${app(d).replace(/<(\/?)div/g, '<$1span')}</span></button><h3>${d.dari} jadi ${d.jadi.replace('Web', 'web')}</h3><p>${d.ket}</p><button type="button" class="tautan" data-contoh="${i}">Mau yang seperti ini</button></li>`).join('');
    huruf.then(() => $$('.balik', rak).forEach((b, i) => { const c = RMK.kertas(P[i], 440); c.className = 'muka'; b.prepend(c); }));
  }
}
const huruf = Promise.race([Promise.all(['700 30px Lexend', '500 20px Lexend', '500 20px Figtree', '400 30px Kalam'].map(f => document.fonts.load(f))).catch(() => { }), new Promise(y => setTimeout(y, 2500))]);
function isi(k) {
  RM.konten = k; const a = k.atur;
  if (a.judul) $('#judul').textContent = a.judul; if (a.deskripsi) $('#deskripsi').textContent = a.deskripsi;
  $('#isiLayanan').innerHTML = k.layanan.map((l, i) => `<article class="lay ${i === k.layanan.length - 1 && k.layanan.length % 2 ? 'lebar' : ''}" style="--bg:${LATAR[l.kategori]};--c:${P[CONTOH[l.kategori]].c}"><div class="gbr" aria-hidden="true" data-kertas="${CONTOH[l.kategori]}"><div class="app">${app(P[CONTOH[l.kategori]])}</div></div><div class="ket"><h3>${esc(l.judul)}</h3><p>${esc(l.uraian)}</p><div class="chip">${l.fitur.map(f => `<button type="button" data-minta data-kategori="${l.kategori}" data-fitur="${esc(f)}">${ik('plus')}${esc(f)}</button>`).join('')}</div></div></article>`).join('');
  huruf.then(() => $$('[data-kertas]').forEach(g => g.prepend(RMK.kertas(P[g.dataset.kertas], 420))));
  gambarPorto();
  const pk = $('#isiPaket'); pk.dataset.n = k.paket.length; $('#paket').hidden = !k.paket.length; $$('a[href="#paket"]').forEach(x => x.hidden = !k.paket.length);
  const ut = k.paket.filter(x => x.utama), urut = k.paket.length === 3 && ut.length === 1 && !k.paket[1].utama ? [k.paket.filter(x => !x.utama)[0], ut[0], k.paket.filter(x => !x.utama)[1]] : k.paket;
  pk.innerHTML = urut.map(p => `<article class="pak ${p.utama ? 'utama' : ''}"><h3>${esc(p.nama)}</h3><p>${esc(p.cocok)}</p><ul>${p.isi.map(x => `<li>${ik('check')}<span>${esc(x)}</span></li>`).join('')}</ul><button type="button" class="tombol ${p.utama ? '' : 'gelap'}" data-minta data-paket="${esc(p.nama)}">Konsultasi paket ini</button></article>`).join('');
  const t = k.testimoni; $('#testimoni').hidden = $('#navTesti').hidden = !t.length; $('#isiTesti').innerHTML = t.map(x => `<figure class="testi"><blockquote>${esc(x.isi)}</blockquote><figcaption><b>${esc(x.nama)}</b><span>${esc(x.instansi)}</span></figcaption></figure>`).join('');
  $('#faq').hidden = !k.faq.length; $$('a[href="#faq"]').forEach(x => x.hidden = !k.faq.length); $('#isiFaq').innerHTML = k.faq.map((x, i) => `<details ${i ? '' : 'open'}><summary>${esc(x.tanya)}${ik('chevron-down')}</summary><p>${esc(x.jawab)}</p></details>`).join('');
  const wa = a.wa ? '+' + a.wa.replace(/^(62)(\d{3})(\d{4})(\d+)$/, '$1 $2-$3-$4') : '', tt = (a.tiktok || '').match(/@[\w.]+/);
  $('#kanal').innerHTML = [wa && `<li><a href="https://wa.me/${a.wa}?text=${encodeURIComponent(RM.sapaan)}" target="_blank" rel="noopener">${ik('phone')}${wa}</a></li>`, a.email && `<li><a href="mailto:${esc(a.email)}">${ik('mail')}${esc(a.email)}</a></li>`, a.tiktok && `<li><a href="${esc(a.tiktok)}" target="_blank" rel="noopener">${ik('video')}TikTok ${tt ? esc(tt[0]) : ''}</a></li>`, a.jam && `<li>${ik('clock')}${esc(a.jam)}</li>`].filter(Boolean).join('');
  RM.titipan(); if (a.obrolan && RM.siap) muat('js/chat.js?v=9df06bb7');
}
const muat = u => new Promise((y, n) => { const s = document.createElement('script'); s.src = u; s.onload = y; s.onerror = n; document.body.append(s); });

/* ---------- klik ---------- */
document.addEventListener('click', e => {
  const m = e.target.closest('[data-minta],[data-wa],[data-mau],[data-contoh],[data-prod],.balik,#saring button,#nav a,#burger,[data-ke]'); if (!m) return; const d = m.dataset;
  if (m.matches('[data-prod]')) return RM.hitung('p', d.prod);
  if (m.matches('[data-minta]')) return tutupNav(), RM.minta({ kategori: d.kategori, fitur: d.fitur, paket: d.paket });
  if (m.matches('[data-wa]')) return RM.bukaWa(RM.sapaan);
  if (m.matches('[data-mau]')) { const x = RM.konten.produk.find(y => y.id === d.mau); RM.hitung('p', x.id); return RM.minta({ kategori: x.kategori, produk: x.nama, produk_id: x.id, fiturs: x.fitur }); }
  if (m.matches('[data-contoh]')) { const x = P[d.contoh]; return RM.minta({ kategori: x.kat, fitur: x.f }); }
  if (m.matches('.balik')) return m.setAttribute('aria-pressed', m.getAttribute('aria-pressed') !== 'true');
  if (m.matches('#saring button')) { saringan = m.textContent; $$('#saring button').forEach(b => b.setAttribute('aria-pressed', b === m)); return $$('#rak > li').forEach(l => l.hidden = saringan !== 'Semua' && l.dataset.kat !== saringan); }
  if (m.id === 'burger') { const b = !$('#nav').classList.contains('buka'); $('#nav').classList.toggle('buka', b); m.setAttribute('aria-expanded', b); m.setAttribute('aria-label', b ? 'Tutup menu' : 'Buka menu'); m.innerHTML = ik(b ? 'x' : 'menu'); return; }
  if (m.matches('#nav a')) return tutupNav();
  if (m.matches('[data-ke]')) scrollTo({ top: panggung.offsetTop + (panggung.offsetHeight - innerHeight + atasT()) * +d.ke, behavior: tenang.matches ? 'auto' : 'smooth' });
});
function tutupNav() { if ($('#nav').classList.contains('buka')) $('#burger').click(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') tutupNav(); });

/* ---------- menu aktif & tombol bawah ---------- */
const bag = $$('main > section[id]'), seen = new Map; const pn = new IntersectionObserver(es => { es.forEach(e => seen.set(e.target.id, e.isIntersecting)); const id = (bag.find(s => seen.get(s.id)) || bag[0]).id; $$('#nav a').forEach(a => a.setAttribute('aria-current', a.hash === '#' + id)); $('#bawah').classList.toggle('ada', id !== 'beranda' && id !== 'kontak'); }, { rootMargin: '-35% 0px -60% 0px' }); bag.forEach(s => pn.observe(s));

/* ---------- panggung ---------- */
const panggung = $('.panggung'), kanvas = $('#meja'), langkah = $$('.langkah'), jalur = $$('.jalur button'), atasT = () => $('#atas').offsetHeight;
const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rent = (x, a, b) => jepit((x - a) / (b - a));
const gulir = () => jepit((atasT() - panggung.getBoundingClientRect().top) / (panggung.offsetHeight - innerHeight + atasT()));
function teks(p) { const o = [1 - rent(p, .12, .2), rent(p, .24, .32) * (1 - rent(p, .5, .58)), rent(p, .66, .76)]; langkah.forEach((l, i) => { l.style.opacity = o[i]; l.style.visibility = o[i] < .02 ? 'hidden' : 'visible'; }); [rent(p, 0, .22), rent(p, .22, .56), rent(p, .56, .92)].forEach((v, i) => jalur[i].style.setProperty('--p', i ? v : Math.max(v, .06))); }
const datar = () => { panggung.classList.add('tanpa3d'); langkah[0].style.cssText = ''; };
/* sisa tinggi di bawah teks pada HP: adegan 3D dan gambar diam menempati ruang ini */
const ruang = () => { const l = langkah[0]; return l.offsetTop + l.offsetHeight + 24; }, ukurRuang = () => panggung.style.setProperty('--t', ruang() + 'px'); ukurRuang(); addEventListener('resize', ukurRuang); if (document.fonts) document.fonts.ready.then(ukurRuang);
teks(gulir()); addEventListener('scroll', () => { if (!panggung.classList.contains('siap') && !panggung.classList.contains('tanpa3d')) teks(gulir()); }, { passive: true });
/* HP yang sangat lemah atau mode hemat data mendapat gambar diam, bukan 3D */
const lemah = (navigator.deviceMemory && navigator.deviceMemory <= 1) || (navigator.connection && navigator.connection.saveData) || !window.WebGLRenderingContext;
function muat3d() { const lg = new Image; lg.src = 'img/tanda.png'; Promise.all([muat('js/vendor/three.min.js').then(() => muat('js/panggung.js?v=9df06bb7')), huruf, lg.decode().catch(() => { })]).then(() => RMPanggung({ panggung, kanvas, teks, gulir, tenang, ruang, logo: lg.naturalWidth ? lg : null, gagal: datar })).catch(datar); }
if (lemah) datar(); else { const f = () => (window.requestIdleCallback || (g => setTimeout(g, 120)))(muat3d, { timeout: 1200 }); document.readyState === 'complete' ? f() : addEventListener('load', f); }

$('#tahun').textContent = new Date().getFullYear();
fetch('konten.json', { cache: 'no-cache' }).then(r => r.json()).then(isi).catch(e => { console.error(e); RM.kabar('Isi halaman gagal dimuat. Muat ulang sebentar lagi.'); });
})();
