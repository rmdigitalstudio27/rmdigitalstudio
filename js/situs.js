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
const LATAR = { Pendidikan: '#CFE4FF', Bisnis: '#001A5C', Lainnya: '#A9E4FF' };
/*ikon:external-link arrow-right*/
const P = window.RMK.P, app = d => `<div class="jdl">${d.jadi}</div><div class="dlm"><b>${d.angka}</b><span class="sat">${d.sat}</span><span class="btg">${d.g.map(x => `<i style="--h:${x}%"></i>`).join('')}</span>${d.b.map(r => `<span class="brs"><span>${r[0]}</span><span>${r[1]}</span></span>`).join('')}</div>`;
let saringan = 'Semua';
function gambarPorto() {
  const pr = RM.konten.produk, rak = $('#rak'), sar = $('#saring');
  if (pr.length) {
    const kat = ['Semua', ...['Pendidikan', 'Bisnis', 'Lainnya'].filter(k => pr.some(x => x.kategori === k))]; if (!kat.includes(saringan)) saringan = 'Semua';
    $('#ketPorto').textContent = 'Web yang sudah jadi. Bisa dipakai langsung atau disesuaikan.'; rak.className = 'rak';
    sar.hidden = kat.length < 3; sar.innerHTML = kat.map(k => `<button type="button" aria-pressed="${k === saringan}">${k}</button>`).join('');
    rak.innerHTML = pr.map(x => `<li class="prod" data-kat="${x.kategori}" ${saringan !== 'Semua' && x.kategori !== saringan ? 'hidden' : ''}><div class="layar">${x.gambar ? `<img src="${esc(x.gambar)}" alt="Tampilan ${esc(x.nama)}" loading="lazy" decoding="async" width="640" height="400">` : `<span class="tanpa-gbr" style="background:${LATAR[x.kategori]}"><img src="img/3d/kat-${x.kategori.toLowerCase()}.webp" alt="" width="560" height="460" loading="lazy"></span>`}</div><div class="ket"><span class="tag ${x.kategori}">${x.kategori}</span><h3>${esc(x.nama)}</h3>${x.masalah || x.hasil ? `<dl>${x.masalah ? `<div><dt>Sebelumnya</dt><dd>${esc(x.masalah)}</dd></div>` : ''}${x.hasil ? `<div><dt>Sekarang</dt><dd>${esc(x.hasil)}</dd></div>` : ''}</dl>` : ''}${x.fitur.length ? `<p class="fit">${esc(x.fitur.slice(0, 5).join(', '))}</p>` : ''}<div class="aksi">${x.demo ? `<a class="tombol" href="${esc(x.demo)}" target="_blank" rel="noopener" data-prod="${x.id}">Coba Demo${ik('external-link')}</a>` : `<button type="button" class="tombol gelap" data-tanya="${esc(x.nama)}">Minta demo</button>`}<button type="button" class="tautan" data-mau="${x.id}">Mau yang seperti ini</button></div></div></li>`).join('');
  } else {
    $('#judulPorto').textContent = 'Ketuk kertasnya, lihat jadinya'; $('#ketPorto').textContent = 'Enam contoh yang bisa langsung kamu coba. Isinya bukan data pelanggan.'; rak.className = 'rak contoh';
    sar.innerHTML = ['Semua', 'Pendidikan', 'Bisnis', 'Lainnya'].map(k => `<button type="button" aria-pressed="${k === saringan}">${k}</button>`).join('');
    rak.innerHTML = P.map((d, i) => `<li data-kat="${d.kat}"><button type="button" class="balik" style="--r:${[-1.6, 1.2, -.7, 1.5, -1.1, .9][i]}deg" aria-pressed="${i === 1}" aria-label="${d.dari}, balik untuk melihat ${d.jadi}"><span class="muka app" style="--c:${d.c}">${app(d).replace(/<(\/?)div/g, '<$1span')}</span></button><h3>${d.dari} jadi ${d.jadi.replace('Web', 'web')}</h3><p>${d.ket}</p><div class="aksi"><a class="tombol" href="demo.html#${d.id}">Coba Demo${ik('arrow-right')}</a><button type="button" class="tautan" data-contoh="${i}">Mau yang seperti ini</button></div></li>`).join('');
    huruf.then(() => $$('.balik', rak).forEach((b, i) => { const c = RMK.kertas(P[i], 440); c.className = 'muka'; b.prepend(c); }));
  }
}
const huruf = Promise.race([Promise.all(['700 30px Lexend', '500 20px Lexend', '500 20px Figtree', '400 30px Kalam'].map(f => document.fonts.load(f))).catch(() => { }), new Promise(y => setTimeout(y, 2500))]);
function isi(k) {
  RM.konten = k; const a = k.atur;
  if (a.judul) $('#judul').textContent = a.judul; if (a.deskripsi) $('#deskripsi').textContent = a.deskripsi;
  const data = { item: k.layanan.map(l => ({ grup: l.kategori, judul: l.judul, uraian: l.uraian, fitur: l.fitur })) }; if (window.Panggung) Panggung.isi(data); else window.PANGGUNG_DATA = data;
  gambarPorto();
  const pk = $('#isiPaket'); pk.dataset.n = k.paket.length; $('#paket').hidden = !k.paket.length; $$('a[href="#paket"]').forEach(x => x.hidden = !k.paket.length);
  const ut = k.paket.filter(x => x.utama), urut = k.paket.length === 3 && ut.length === 1 && !k.paket[1].utama ? [k.paket.filter(x => !x.utama)[0], ut[0], k.paket.filter(x => !x.utama)[1]] : k.paket;
  const GP = ['siap', 'dasar', 'lengkap']; pk.innerHTML = urut.map((p, i) => `<article class="pak ${p.utama ? 'utama' : ''}"><div class="pak-g"><img src="img/3d/paket-${GP[urut.length === 3 ? i : i % 3]}.webp" alt="" width="640" height="480" loading="lazy" decoding="async"></div><h3>${esc(p.nama)}</h3><p>${esc(p.cocok)}</p><ul>${p.isi.map(x => `<li>${ik('check')}<span>${esc(x)}</span></li>`).join('')}</ul><button type="button" class="tombol ${p.utama ? '' : 'gelap'}" data-minta data-paket="${esc(p.nama)}">Konsultasi paket ini</button></article>`).join('');
  const t = k.testimoni; $('#testimoni').hidden = $('#navTesti').hidden = !t.length; $('#isiTesti').innerHTML = t.map(x => `<figure class="testi"><blockquote>${esc(x.isi)}</blockquote><figcaption><b>${esc(x.nama)}</b><span>${esc(x.instansi)}</span></figcaption></figure>`).join('');
  $('#faq').hidden = !k.faq.length; $$('a[href="#faq"]').forEach(x => x.hidden = !k.faq.length); $('#isiFaq').innerHTML = k.faq.map((x, i) => `<details ${i ? '' : 'open'}><summary>${esc(x.tanya)}${ik('chevron-down')}</summary><p>${esc(x.jawab)}</p></details>`).join('');
  const wa = a.wa ? '+' + a.wa.replace(/^(62)(\d{3})(\d{4})(\d+)$/, '$1 $2-$3-$4') : '', tt = (a.tiktok || '').match(/@[\w.]+/);
  $('#kanal').innerHTML = [wa && `<li><a href="https://wa.me/${a.wa}?text=${encodeURIComponent(RM.sapaan)}" target="_blank" rel="noopener">${ik('phone')}${wa}</a></li>`, a.email && `<li><a href="mailto:${esc(a.email)}">${ik('mail')}${esc(a.email)}</a></li>`, a.tiktok && `<li><a href="${esc(a.tiktok)}" target="_blank" rel="noopener">${ik('video')}TikTok ${tt ? esc(tt[0]) : ''}</a></li>`, a.jam && `<li>${ik('clock')}${esc(a.jam)}</li>`].filter(Boolean).join('');
  rute(); const mau = new URLSearchParams(location.search).get('mau'), x = P.find(d => d.id === mau); if (x) { history.replaceState(null, '', location.pathname + '#portfolio'); RM.minta({ kategori: x.kat, fitur: x.f }); }
  RM.titipan(); if (a.obrolan && RM.siap) muat('js/chat.js?v=a2a1a4e9');
}
const muat = u => new Promise((y, n) => { const s = document.createElement('script'); s.src = u; s.onload = y; s.onerror = n; document.body.append(s); });

/* pustaka 3D dimuat sekali, dipakai layar pertama dan panggung Layanan */
let tiga; window.RMTiga = u => tiga = tiga || muat(u || 'js/tiga.js?v=a2a1a4e9').then(() => { if (!window.Panggung3D) throw 0; });
document.addEventListener('panggung:pilih', e => { e.preventDefault(); RM.minta({ kategori: e.detail.grup, fiturs: e.detail.fitur }); });
document.addEventListener('panggung:contoh', e => { e.preventDefault(); const b = $$('#saring button').find(x => x.textContent === e.detail.grup); if (b) b.click(); $('#portfolio').scrollIntoView({ behavior: tenang.matches ? 'auto' : 'smooth' }); });

/* ---------- jalur enam langkah: garis menyambung gambar, terisi saat digulir ---------- */
function rute() {
  const w = $('.rute'), sv = $('#rute'), li = $$('.rute li'); if (!w.offsetWidth) return; const r0 = w.getBoundingClientRect(), t = li.map(l => { const r = $('img', l).getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top + r.height * .56, r.width]; });
  sv.setAttribute('viewBox', `0 0 ${w.offsetWidth} ${w.offsetHeight}`); let d = `M${t[0][0]} ${t[0][1]}`;
  for (let i = 1; i < t.length; i++) { const a = t[i - 1], b = t[i], g = (i % 2 ? -1 : 1) * 46; if (Math.abs(a[1] - b[1]) < 90) d += `C${a[0] + (b[0] - a[0]) * .35} ${a[1] + g} ${a[0] + (b[0] - a[0]) * .65} ${b[1] - g} ${b[0]} ${b[1]}`; else if (Math.abs(a[0] - b[0]) < 60) d += `C${a[0] + 70} ${a[1] + (b[1] - a[1]) * .35} ${b[0] - 70} ${a[1] + (b[1] - a[1]) * .65} ${b[0]} ${b[1]}`; else { const m = b[1] - b[2] * .52; d += `C${a[0] + a[2] * .72} ${a[1] + 40} ${a[0] + a[2] * .5} ${m} ${(a[0] + b[0]) / 2} ${m}S${b[0] - b[2] * .7} ${m + 30} ${b[0]} ${b[1]}`; } }
  $$('path', sv).forEach(p => p.setAttribute('d', d)); isiRute();
}
const isiRute = () => { const r = $('.rute').getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .72 - r.top) / (r.height * .82))); $('.maju-rute').style.strokeDashoffset = tenang.matches ? 0 : 1 - p; $$('.rute li').forEach((l, i) => l.classList.toggle('lewat', tenang.matches || p >= i / 6 + .02)); };
new ResizeObserver(rute).observe($('.rute')); addEventListener('scroll', isiRute, { passive: true });

/* gambar produk yang belum sampai di hosting diganti ilustrasi kategorinya */
document.addEventListener('error', e => { const t = e.target, l = t.closest && t.closest('.prod .layar'); if (!l || t.closest('.tanpa-gbr')) return; const k = t.closest('.prod').dataset.kat; l.innerHTML = `<span class="tanpa-gbr" style="background:${LATAR[k]}"><img src="img/3d/kat-${k.toLowerCase()}.webp" alt="" width="560" height="460"></span>`; }, true);

/* ---------- klik ---------- */
document.addEventListener('click', e => {
  const m = e.target.closest('[data-minta],[data-wa],[data-tanya],[data-mau],[data-contoh],[data-prod],.balik,#saring button,#nav a,#burger,[data-ke]'); if (!m) return; const d = m.dataset;
  if (m.matches('[data-prod]')) return RM.hitung('p', d.prod);
  if (m.matches('[data-minta]')) return tutupNav(), RM.minta({ kategori: d.kategori, fitur: d.fitur, paket: d.paket });
  if (m.matches('[data-wa]')) return RM.bukaWa(RM.sapaan);
  if (m.matches('[data-tanya]')) return RM.bukaWa(`Halo RM Digital Studio, saya mau lihat demo ${d.tanya}.`);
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
const bag = $$('main > section[id]'), seen = new Map; const pn = new IntersectionObserver(es => { es.forEach(e => seen.set(e.target.id, e.isIntersecting)); const id = (bag.find(s => seen.get(s.id)) || bag[0]).id; $$('#nav a').forEach(a => a.setAttribute('aria-current', a.hash === '#' + id)); $('#bawah').classList.toggle('ada', !['beranda', 'layanan', 'kontak'].includes(id)); }, { rootMargin: '-35% 0px -60% 0px' }); bag.forEach(s => pn.observe(s));

/* ---------- panggung ---------- */
const panggung = $('.depan'), kanvas = $('#meja'), langkah = $$('.langkah'), jalur = $$('.jalur button'), atasT = () => $('#atas').offsetHeight;
const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rent = (x, a, b) => jepit((x - a) / (b - a));
const gulir = () => jepit((atasT() - panggung.getBoundingClientRect().top) / (panggung.offsetHeight - innerHeight + atasT()));
function teks(p) { const o = [1 - rent(p, .12, .2), rent(p, .24, .32) * (1 - rent(p, .5, .58)), rent(p, .66, .76)]; langkah.forEach((l, i) => { l.style.opacity = o[i]; l.style.visibility = o[i] < .02 ? 'hidden' : 'visible'; }); [rent(p, 0, .22), rent(p, .22, .56), rent(p, .56, .92)].forEach((v, i) => jalur[i].style.setProperty('--p', i ? v : Math.max(v, .06))); }
const datar = () => { panggung.classList.add('tanpa3d'); langkah[0].style.cssText = ''; };
/* sisa tinggi di bawah teks pada HP: adegan 3D dan gambar diam menempati ruang ini */
const ruang = () => { const l = langkah[0]; return l.offsetTop + l.offsetHeight + 24; }, ukurRuang = () => panggung.style.setProperty('--t', ruang() + 'px'); ukurRuang(); addEventListener('resize', ukurRuang); if (document.fonts) document.fonts.ready.then(ukurRuang);
teks(gulir()); addEventListener('scroll', () => { if (!panggung.classList.contains('siap') && !panggung.classList.contains('tanpa3d')) teks(gulir()); }, { passive: true });
/* HP yang sangat lemah atau mode hemat data mendapat gambar diam, bukan 3D */
const lemah = (navigator.deviceMemory && navigator.deviceMemory <= 1) || (navigator.connection && navigator.connection.saveData) || !window.WebGL2RenderingContext;
function muat3d() { const lg = new Image; lg.src = 'img/tanda.png'; Promise.all([RMTiga(), huruf, lg.decode().catch(() => { })]).then(() => RMBeranda({ panggung, kanvas, teks, gulir, tenang, ruang, logo: lg.naturalWidth ? lg : null, gagal: datar })).catch(datar); }
if (lemah) datar(); else { const f = () => (window.requestIdleCallback || (g => setTimeout(g, 120)))(muat3d, { timeout: 1200 }); document.readyState === 'complete' ? f() : addEventListener('load', f); }

const awalKon = () => RM.siapkanGambar(['kon-1', 'kon-2', 'kat-pendidikan', 'kat-bisnis', 'kat-lainnya']); addEventListener('load', () => setTimeout(awalKon, lemah ? 9000 : 4500)); document.addEventListener('pointerover', e => { if (e.target.closest && e.target.closest('[data-minta]')) awalKon(); }, { passive: true });
$('#tahun').textContent = new Date().getFullYear();
fetch('konten.json', { cache: 'no-cache' }).then(r => r.json()).then(isi).catch(e => { console.error(e); RM.kabar('Isi halaman gagal dimuat. Muat ulang sebentar lagi.'); });
})();
