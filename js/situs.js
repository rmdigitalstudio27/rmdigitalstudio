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
/*ikon:external-link arrow-right chevron-left chevron-right*/
const P = window.RMK.P, app = d => `<div class="jdl">${d.jadi}</div><div class="dlm"><b>${d.angka}</b><span class="sat">${d.sat}</span><span class="btg">${d.g.map(x => `<i style="--h:${x}%"></i>`).join('')}</span>${d.b.map(r => `<span class="brs"><span>${r[0]}</span><span>${r[1]}</span></span>`).join('')}</div>`;
/* ---------- slide gambar produk: geser jari, panah, titik, dan tampilan besar ---------- */
const Geser = {
  gbr: x => (x.galeri && x.galeri.length ? x.galeri : [x.gambar]).slice(0, 10),
  isi(x, besar) {
    const a = this.gbr(x), n = a.length;
    return `<div class="geser${n > 1 ? '' : ' tunggal'}" data-geser="${x.id}"><div class="deret-s" ${n > 1 ? 'tabindex="0"' : ''} role="group" aria-label="Tampilan ${esc(x.nama)}, ${n} gambar">${a.map((u, i) => besar ? `<div class="sl"><img src="${esc(u)}" alt="Tampilan ${esc(x.nama)}, gambar ${i + 1}" decoding="async"></div>` : `<button type="button" class="sl" data-besar="${i}" ${i ? 'tabindex="-1"' : ''} aria-label="Perbesar gambar ${i + 1} dari ${n}"><img src="${esc(u)}" alt="" loading="lazy" decoding="async" width="1280" height="720"></button>`).join('')}</div>${n > 1 ? `<button type="button" class="pnh kr" data-arah="-1" aria-label="Gambar sebelumnya" disabled>${ik('chevron-left')}</button><button type="button" class="pnh kn" data-arah="1" aria-label="Gambar berikutnya">${ik('chevron-right')}</button><span class="ke" aria-live="polite">1 / ${n}</span>` : ''}</div>${n > 1 && !besar ? `<div class="kecil-k" aria-hidden="true">${a.map((u, i) => `<button type="button" tabindex="-1" data-ke-g="${i}" class="${i ? '' : 'kini'}"><img src="${esc(u)}" alt="" loading="lazy" decoding="async" width="160" height="90"></button>`).join('')}</div>` : ''}`;
  },
  ke(w, i, halus = true) { const j = $('.deret-s', w), n = j.children.length; i = Math.max(0, Math.min(n - 1, i)); j.scrollTo({ left: i * j.clientWidth, behavior: halus && !tenang.matches ? 'smooth' : 'auto' }); },
  kini: w => { const j = $('.deret-s', w); return Math.round(j.scrollLeft / (j.clientWidth || 1)); },
  tandai(w) { const n = $('.deret-s', w).children.length; if (n < 2) return; const i = this.kini(w); if (w.dataset.i === String(i)) return; w.dataset.i = i; $('.ke', w).textContent = `${i + 1} / ${n}`; $('.kr', w).disabled = !i; $('.kn', w).disabled = i === n - 1; const k = w.nextElementSibling; if (k && k.matches('.kecil-k')) $$('button', k).forEach((b, q) => { b.classList.toggle('kini', q === i); if (q === i) k.scrollTo({ left: b.offsetLeft - k.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); }); },
  buka(id, i) {
    const x = RM.konten.produk.find(p => p.id === id); if (!x) return; let d = $('#besar'); if (!d) { d = document.createElement('dialog'); d.id = 'besar'; d.className = 'besar'; document.body.append(d); d.addEventListener('close', () => { document.documentElement.classList.remove('kunci'); d.innerHTML = ''; }); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-tutup-b]')) d.close(); }); d.addEventListener('scroll', e => { const w = e.target.closest && e.target.closest('.geser'); if (w) Geser.tandai(w); }, true); d.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key], w = $('.geser', d); if (k && w) { e.preventDefault(); Geser.ke(w, Geser.kini(w) + k); } }); }
    d.setAttribute('aria-label', 'Tampilan ' + x.nama); d.innerHTML = `<div class="besar-a"><b>${esc(x.nama)}</b>${x.demo ? `<a class="tombol" href="${esc(x.demo)}" target="_blank" rel="noopener" data-prod="${x.id}">Coba Demo${ik('external-link')}</a>` : ''}<button type="button" class="tutup-b" data-tutup-b aria-label="Tutup">${ik('x')}</button></div>${this.isi(x, true)}`;
    document.documentElement.classList.add('kunci'); d.showModal(); const w = $('.geser', d); this.ke(w, i, false); this.tandai(w); $('.deret-s', w).focus({ preventScroll: true });
  }
};
document.addEventListener('scroll', e => { const w = e.target.closest && e.target.closest('.rak .geser'); if (w) Geser.tandai(w); }, true);
let saringan = 'Semua';
/* teks yang terpotong batas huruf ditampilkan sampai kalimat utuh terakhir */
const utuh = t => { t = String(t || '').trim(); if (t.length < 225 || /[.!?…)"]$/.test(t)) return t; const a = Math.max(t.lastIndexOf('. '), t.lastIndexOf('! '), t.lastIndexOf('? ')); return a > 70 ? t.slice(0, a + 1) : t.slice(0, t.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…'; };
function gambarPorto() {
  const pr = RM.konten.produk, rak = $('#rak'), sar = $('#saring');
  if (pr.length) {
    const kat = ['Semua', ...['Pendidikan', 'Bisnis', 'Lainnya'].filter(k => pr.some(x => x.kategori === k))]; if (!kat.includes(saringan)) saringan = 'Semua';
    $('#ketPorto').textContent = 'Web yang sudah jadi. Bisa dipakai langsung atau disesuaikan.'; rak.className = 'rak' + (pr.length === 1 ? ' satu' : pr.length === 2 ? ' dua' : ''); const ft = x => x.fitur.filter(f => !/^(dll|dst)\.?$/i.test(f)).slice(0, pr.length === 1 ? 8 : 5);
    sar.hidden = kat.length < 3; sar.innerHTML = kat.map(k => `<button type="button" aria-pressed="${k === saringan}">${k}</button>`).join('');
    rak.innerHTML = pr.map(x => `<li class="prod" data-kat="${x.kategori}" ${saringan !== 'Semua' && x.kategori !== saringan ? 'hidden' : ''}><div class="layar">${x.gambar ? Geser.isi(x) : `<span class="tanpa-gbr" style="background:${LATAR[x.kategori]}"><img src="img/3d/kat-${x.kategori.toLowerCase()}.webp" alt="" width="560" height="460" loading="lazy"></span>`}</div><div class="ket"><span class="tag ${x.kategori}">${x.kategori}</span><h3>${esc(x.nama)}</h3>${x.masalah || x.hasil ? `<dl>${x.masalah ? `<div><dt>Sebelumnya</dt><dd>${esc(utuh(x.masalah))}</dd></div>` : ''}${x.hasil ? `<div><dt>Sekarang</dt><dd>${esc(utuh(x.hasil))}</dd></div>` : ''}</dl>` : ''}${ft(x).length ? `<p class="fit">${ft(x).map(f => `<span>${esc(f)}</span>`).join('')}</p>` : ''}<div class="aksi">${x.demo ? `<a class="tombol" href="${esc(x.demo)}" target="_blank" rel="noopener" data-prod="${x.id}">Coba Demo${ik('external-link')}</a>` : `<button type="button" class="tombol gelap" data-tanya="${esc(x.nama)}">Minta demo</button>`}<button type="button" class="tautan" data-mau="${x.id}">Mau yang seperti ini</button></div></div></li>`).join('');
  } else {
    $('#judulPorto').textContent = 'Ketuk kertasnya, lihat jadinya'; $('#ketPorto').textContent = 'Enam contoh yang bisa langsung kamu coba. Isinya bukan data pelanggan.'; rak.className = 'rak contoh';
    sar.innerHTML = ['Semua', 'Pendidikan', 'Bisnis', 'Lainnya'].map(k => `<button type="button" aria-pressed="${k === saringan}">${k}</button>`).join('');
    rak.innerHTML = P.map((d, i) => `<li data-kat="${d.kat}"><button type="button" class="balik" style="--r:${[-1.6, 1.2, -.7, 1.5, -1.1, .9][i]}deg" aria-pressed="${i === 1}" aria-label="${d.dari}, balik untuk melihat ${d.jadi}"><span class="muka app" style="--c:${d.c}">${app(d).replace(/<(\/?)div/g, '<$1span')}</span></button><h3>${d.dari} jadi ${d.jadi.replace('Web', 'web')}</h3><p>${d.ket}</p><div class="aksi"><a class="tombol" href="demo.html#${d.id}">Coba Demo${ik('arrow-right')}</a><button type="button" class="tautan" data-contoh="${i}">Mau yang seperti ini</button></div></li>`).join('');
    huruf.then(() => $$('.balik', rak).forEach((b, i) => { const c = RMK.kertas(P[i], 440); c.className = 'muka'; b.prepend(c); }));
  }
}
const inisial = n => n.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(x => !/^(bu|ibu|pak|bapak|kak|mas|mbak)$/i.test(x)).slice(0, 2).map(x => x[0] || '').join('').toUpperCase() || 'RM';

/* ---------- testimoni: setumpuk kartu yang bisa dilempar ke samping ---------- */
const Testi = {
  isi(d) {
    this.d = d; this.u = d.map((_, i) => i); ['#testimoni', '#navTesti', '#kakiTesti'].forEach(x => $(x).hidden = !d.length); if (!d.length) return;
    const n = d.length, muka = x => x.foto ? `<img src="${esc(x.foto)}" alt="" loading="lazy" decoding="async" data-inisial="${esc(inisial(x.nama))}">` : `<i>${esc(inisial(x.nama))}</i>`;
    $('#ketTesti').hidden = $('#orang').hidden = $('#arahT').hidden = n < 2; const el = $('#isiTesti'); el.dataset.n = n;
    el.innerHTML = d.map((x, i) => { const p = x.produk && RM.konten.produk.find(y => y.id === x.produk); return `<figure class="testi" data-i="${i}"><span class="petik" aria-hidden="true">“</span>${x.bintang ? `<div class="bintang" role="img" aria-label="${x.bintang} dari 5 bintang">${[1, 2, 3, 4, 5].map(b => `<span class="${b <= x.bintang ? 'isi-b' : ''}">${ik('star')}</span>`).join('')}</div>` : ''}<blockquote class="${x.isi.length > 260 ? 'panjang' : x.isi.length < 90 ? 'pendek' : ''}">${esc(x.isi)}</blockquote><figcaption><span class="wajah">${muka(x)}</span><span><b>${esc(x.nama)}</b>${x.instansi ? `<small>${esc(x.instansi)}</small>` : ''}</span></figcaption>${p ? `<div class="pakai">${p.gambar ? `<img src="${esc(p.gambar)}" alt="" loading="lazy" decoding="async">` : ''}<span><small>Web yang dipakai</small><b>${esc(p.nama)}</b></span>${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener" data-prod="${p.id}">Lihat demo${ik('external-link')}</a>` : `<a href="#portfolio">Lihat webnya${ik('arrow-right')}</a>`}</div>` : ''}</figure>`; }).join('');
    $('#orang').innerHTML = d.map((x, i) => `<button type="button" data-orang="${i}"><span class="wajah">${muka(x)}</span><span><b>${esc(x.nama)}</b>${x.instansi ? `<small>${esc(x.instansi)}</small>` : ''}</span></button>`).join('');
    this.susun(); if (this.siap) return; this.siap = true; this.seret(el);
    new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); if (this.d.length > 1 && !tenang.matches) { el.classList.add('ajak'); setTimeout(() => el.classList.remove('ajak'), 1500); } } }, { threshold: .6 }).observe(el);
  },
  susun() { const el = $('#isiTesti'); this.u.forEach((i, k) => { const c = $(`.testi[data-i="${i}"]`, el); c.style.setProperty('--k', k); c.classList.toggle('jauh', k > 2); c.inert = k > 0; c.setAttribute('aria-hidden', k > 0); c.style.zIndex = 20 - k; }); $$('#orang button').forEach((b, i) => { const p = i === this.u[0]; b.setAttribute('aria-pressed', p); if (p && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollTo({ left: b.offsetLeft - b.parentNode.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); }); $('#hitT').textContent = `${this.u[0] + 1} dari ${this.d.length}`; },
  atas() { return $(`#isiTesti .testi[data-i="${this.u[0]}"]`); },
  /* arah 1: kartu atas dilempar ke belakang; -1: kartu paling belakang kembali ke depan */
  maju(arah = 1, sisi = -1) {
    if (this.d.length < 2 || this.sibuk) return; const c = arah > 0 ? this.atas() : $(`#isiTesti .testi[data-i="${this.u.at(-1)}"]`), pindah = () => arah > 0 ? this.u.push(this.u.shift()) : this.u.unshift(this.u.pop());
    if (tenang.matches) { pindah(); return this.susun(); } this.sibuk = true; const luar = `translate3d(${sisi * 118}%,-4%,0) rotate(${sisi * 14}deg)`;
    if (arah > 0) { const dari = getComputedStyle(c).transform; c.animate([{ transform: dari }, { transform: luar }], { duration: 260, easing: 'cubic-bezier(.4,0,.7,.4)' }).onfinish = () => { c.style.removeProperty('--dx'); pindah(); this.susun(); c.animate([{ transform: luar, opacity: 0 }, { transform: getComputedStyle(c).transform, opacity: getComputedStyle(c).opacity }], { duration: 260, easing: 'ease-out' }); this.sibuk = false; }; }
    else { pindah(); this.susun(); c.animate([{ transform: luar, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => this.sibuk = false; }
  },
  pilih(i) { if (i === this.u[0] || this.sibuk) return; const j = this.u.indexOf(i); this.u = [this.u[0], ...this.u.slice(j), ...this.u.slice(1, j)]; this.susun(); this.maju(1, -1); },
  seret(el) {
    let x0 = 0, y0 = 0, dx = 0, t0 = 0, c = null, kunci = false;
    el.addEventListener('pointerdown', e => { if (this.sibuk || this.d.length < 2 || e.button || e.target.closest('a')) return; c = e.target.closest('.testi'); if (c !== this.atas()) { c = null; return; } x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = e.timeStamp; kunci = false; });
    el.addEventListener('pointermove', e => { if (!c) return; dx = e.clientX - x0; if (!kunci) { if (Math.abs(dx) < 8) return; if (Math.abs(e.clientY - y0) > Math.abs(dx)) { c = null; return; } kunci = true; c.setPointerCapture(e.pointerId); c.classList.add('ditarik'); } c.style.setProperty('--dx', dx + 'px'); });
    const lepas = e => { if (!c) return; const k = c; c = null; if (!kunci) return; k.classList.remove('ditarik'); const cepat = Math.abs(dx) / Math.max(1, e.timeStamp - t0); if (e.type === 'pointerup' && (Math.abs(dx) > 90 || (cepat > .5 && Math.abs(dx) > 30))) this.maju(1, Math.sign(dx)); else k.style.removeProperty('--dx'); };
    el.addEventListener('pointerup', lepas); el.addEventListener('pointercancel', lepas);
  }
};
document.addEventListener('error', e => { const t = e.target; if (!t.closest) return; if (t.dataset.inisial) t.outerHTML = `<i>${esc(t.dataset.inisial)}</i>`; else if (t.closest('.pakai')) t.remove(); }, true);

/* ---------- kontak: kartu, status buka dihitung dari jam yang ditulis di panel (WIB) ---------- */
const Kanal = {
  HARI: ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'],
  jam(t) {
    const s = t.toLowerCase().replace(/jum'at/g, 'jumat').replace(/ahad/g, 'minggu'), h = this.HARI, j = [...s.matchAll(/(\d{1,2})[.:](\d{2})/g)].map(x => +x[1] * 60 + +x[2]); if (j.length !== 2 || j[1] <= j[0]) return null;
    const a = h.map((n, i) => [s.indexOf(n), i]).filter(x => x[0] >= 0).sort((p, q) => p[0] - q[0]).map(x => x[1]); let b = [];
    if (/setiap hari|tiap hari/.test(s) || !a.length) b = [0, 1, 2, 3, 4, 5, 6]; else if (a.length === 2 && /(-|–|sampai|s\/d|hingga)/.test(s.slice(s.indexOf(h[a[0]]), s.indexOf(h[a[1]])))) for (let i = a[0]; ; i = (i + 1) % 7) { b.push(i); if (i === a[1]) break; } else b = a;
    const k = new Date(Date.now() + 7 * 36e5), hr = k.getUTCDay(), m = k.getUTCHours() * 60 + k.getUTCMinutes(), pk = x => String(Math.floor(x / 60)).padStart(2, '0') + '.' + String(x % 60).padStart(2, '0'), buka = b.includes(hr) && m >= j[0] && m < j[1];
    let lagi = ''; if (!buka) { if (b.includes(hr) && m < j[0]) lagi = `Buka hari ini jam ${pk(j[0])}`; else for (let i = 1; i < 8; i++) if (b.includes((hr + i) % 7)) { const n = h[(hr + i) % 7]; lagi = `Buka ${i === 1 ? 'besok' : n[0].toUpperCase() + n.slice(1)} jam ${pk(j[0])}`; break; } }
    return { b, hr, buka, teks: `${pk(j[0])} sampai ${pk(j[1])} WIB`, ket: buka ? `Sedang buka sampai ${pk(j[1])}` : lagi };
  },
  /* satu tombol terbuka dan memperlihatkan nama akunnya, sisanya ikon. Bergantian sendiri sampai disentuh */
  dok() {
    const u = $('#kanal'), L = [...u.children]; if (!L.length) return; let kini = -1; const buka = i => { if (i !== kini) { kini = i; L.forEach((x, k) => x.classList.toggle('buka', k === i)); } }; buka(0); if (this.hidup) { this.hidup.buka = buka; this.hidup.L = L; return; }
    const H = this.hidup = { buka, L, tahan: 0, tampak: false }, pilih = e => { const x = e.target.closest('#kanal>li'); if (x) { H.tahan = Date.now() + 6000; H.buka(H.L.indexOf(x)); } };
    u.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') pilih(e); }); u.addEventListener('pointerdown', pilih); u.addEventListener('focusin', pilih);
    new IntersectionObserver(e => { H.tampak = e[e.length - 1].isIntersecting; }, { threshold: .8 }).observe(u);
    setInterval(() => { if (H.tampak && !document.hidden && !tenang.matches && Date.now() > H.tahan && !u.matches(':hover')) H.buka((H.L.findIndex(x => x.classList.contains('buka')) + 1) % H.L.length); }, 3200);
  },
  isi(a) {
    const wa = a.wa ? '0' + a.wa.slice(2).replace(/^(\d{3})(\d{4})(\d+)$/, '$1-$2-$3') : '', nama = u => { const m = (u || '').match(/@[\w.-]+/) || (u || '').match(/\.com\/([\w.-]+)/); return m ? (m[1] ? '@' + m[1] : m[0]) : ''; }, luar = 'target="_blank" rel="noopener"';
    const S = [['tiktok', 'TikTok', 'video'], ['instagram', 'Instagram', 'camera'], ['facebook', 'Facebook', 'users'], ['youtube', 'YouTube', 'circle-play']].filter(x => a[x[0]]).map(x => ({ u: a[x[0]], n: x[1], i: x[2], v: nama(a[x[0]]) || 'Buka akun' })); /*ikon:video camera users circle-play arrow-up-right copy check star*/
    const j = a.jam && this.jam(a.jam), K = [wa && { u: `https://wa.me/${a.wa}?text=${encodeURIComponent(RM.sapaan)}`, i: 'message-circle', n: 'WhatsApp', v: wa }, a.email && { u: 'mailto:' + a.email, i: 'mail', n: 'Email', v: a.email, salin: 1 }, ...S].filter(Boolean);
    $('#kanal').innerHTML = K.map(x => `<li><a href="${esc(x.u)}" ${/^mailto/.test(x.u) ? '' : luar} aria-label="${x.n} ${esc(x.v)}"><span class="dk-i">${ik(x.i)}</span><span class="dk-t"><span><small>${x.n}</small><b>${esc(x.v)}</b></span>${x.salin ? '' : ik('arrow-up-right')}</span></a>${x.salin ? `<button type="button" class="salin" data-salin="${esc(x.v)}" aria-label="Salin alamat email">${ik('copy')}</button>` : ''}</li>`).join('');
    $('#jamBalas').hidden = !a.jam; if (a.jam) $('#jamBalas').innerHTML = j ? `<b class="${j.buka ? 'buka' : ''}"><i></i>${j.ket}</b><span>${esc(a.jam)}</span>` : `<span>${esc(a.jam)}</span>`; this.dok();
    $('#sosmed').innerHTML = [wa && { u: `https://wa.me/${a.wa}`, n: 'WhatsApp', i: 'message-circle' }, a.email && { u: 'mailto:' + a.email, n: 'Email', i: 'mail' }, ...S].filter(Boolean).map(x => `<li><a href="${esc(x.u)}" ${/^mailto/.test(x.u) ? '' : luar} aria-label="${x.n}" title="${x.n}">${ik(x.i)}</a></li>`).join('');
  }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-salin],[data-testi],[data-orang]'); if (!b) return; if (b.dataset.testi) return Testi.maju(+b.dataset.testi); if (b.dataset.orang) return Testi.pilih(+b.dataset.orang); navigator.clipboard.writeText(b.dataset.salin).then(() => { b.innerHTML = ik('check'); RM.kabar('Alamat email disalin.'); setTimeout(() => b.innerHTML = ik('copy'), 1800); }, () => RM.kabar(b.dataset.salin)); });

const huruf = Promise.race([Promise.all(['700 30px Lexend', '500 20px Lexend', '500 20px Figtree', '400 30px Kalam'].map(f => document.fonts.load(f))).catch(() => { }), new Promise(y => setTimeout(y, 2500))]);
function isi(k) {
  RM.konten = k; const a = k.atur;
  if (a.judul) $('#judul').textContent = a.judul; if (a.deskripsi) $('#deskripsi').textContent = a.deskripsi;
  const data = { item: k.layanan.map(l => ({ grup: l.kategori, judul: l.judul, uraian: l.uraian, fitur: l.fitur })) }; if (window.Panggung) Panggung.isi(data); else window.PANGGUNG_DATA = data;
  gambarPorto();
  const pk = $('#isiPaket'); pk.dataset.n = k.paket.length; $('#paket').hidden = !k.paket.length; $$('a[href="#paket"]').forEach(x => x.hidden = !k.paket.length);
  const ut = k.paket.filter(x => x.utama), urut = k.paket.length === 3 && ut.length === 1 && !k.paket[1].utama ? [k.paket.filter(x => !x.utama)[0], ut[0], k.paket.filter(x => !x.utama)[1]] : k.paket;
  const GP = ['siap', 'dasar', 'lengkap']; pk.innerHTML = urut.map((p, i) => `<article class="pak ${p.utama ? 'utama' : ''}"><div class="pak-g"><img src="img/3d/paket-${GP[urut.length === 3 ? i : i % 3]}.webp" alt="" width="640" height="480" loading="lazy" decoding="async"></div><h3>${esc(p.nama)}</h3><p>${esc(p.cocok)}</p><ul>${p.isi.map(x => `<li>${ik('check')}<span>${esc(x)}</span></li>`).join('')}</ul><button type="button" class="tombol ${p.utama ? '' : 'gelap'}" data-minta data-paket="${esc(p.nama)}">Konsultasi paket ini</button></article>`).join('');
  RM.Klien.isi(k.klien || [], a.klien_judul); Testi.isi(k.testimoni || []);
  $('#faq').hidden = !k.faq.length; $$('a[href="#faq"]').forEach(x => x.hidden = !k.faq.length); $('#isiFaq').innerHTML = k.faq.map((x, i) => `<details ${i ? '' : 'open'}><summary>${esc(x.tanya)}${ik('chevron-down')}</summary><p>${esc(x.jawab)}</p></details>`).join('');
  Kanal.isi(a);
  rute(); const mau = new URLSearchParams(location.search).get('mau'), x = P.find(d => d.id === mau); if (x) { history.replaceState(null, '', location.pathname + '#portfolio'); RM.minta({ kategori: x.kat, fitur: x.f }); }
  RM.titipan(); if (a.obrolan && RM.siap) muat('js/chat.js?v=80ca5c82');
}
const muat = u => new Promise((y, n) => { const s = document.createElement('script'); s.src = u; s.onload = y; s.onerror = n; document.body.append(s); });

/* pustaka 3D dimuat sekali, dipakai layar pertama dan panggung Layanan */
let tiga; window.RMTiga = u => tiga = tiga || muat(u || 'js/tiga.js?v=80ca5c82').then(() => { if (!window.Panggung3D) throw 0; });
document.addEventListener('panggung:pilih', e => { e.preventDefault(); RM.minta({ kategori: e.detail.grup, fiturs: e.detail.fitur }); });
document.addEventListener('panggung:contoh', e => { e.preventDefault(); const b = $$('#saring button').find(x => x.textContent === e.detail.grup); if (b) b.click(); $('#portfolio').scrollIntoView({ behavior: tenang.matches ? 'auto' : 'smooth' }); });

/* ---------- jalur enam langkah: garis menyambung gambar, terisi saat digulir ---------- */
function rute() {
  const w = $('.rute'), sv = $('#rute'), li = $$('.rute li'); if (!w.offsetWidth || $('#alur').classList.contains('tiga')) return; const r0 = w.getBoundingClientRect(), t = li.map(l => { const r = $('img', l).getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top + r.height * .56, r.width]; });
  sv.setAttribute('viewBox', `0 0 ${w.offsetWidth} ${w.offsetHeight}`); let d = `M${t[0][0]} ${t[0][1]}`;
  for (let i = 1; i < t.length; i++) { const a = t[i - 1], b = t[i], g = (i % 2 ? -1 : 1) * 46; if (Math.abs(a[1] - b[1]) < 90) d += `C${a[0] + (b[0] - a[0]) * .35} ${a[1] + g} ${a[0] + (b[0] - a[0]) * .65} ${b[1] - g} ${b[0]} ${b[1]}`; else if (Math.abs(a[0] - b[0]) < 60) d += `C${a[0] + 70} ${a[1] + (b[1] - a[1]) * .35} ${b[0] - 70} ${a[1] + (b[1] - a[1]) * .65} ${b[0]} ${b[1]}`; else { const m = b[1] - b[2] * .52; d += `C${a[0] + a[2] * .72} ${a[1] + 40} ${a[0] + a[2] * .5} ${m} ${(a[0] + b[0]) / 2} ${m}S${b[0] - b[2] * .7} ${m + 30} ${b[0]} ${b[1]}`; } }
  $$('path', sv).forEach(p => p.setAttribute('d', d)); isiRute();
}
const isiRute = () => { const r = $('.rute').getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .72 - r.top) / (r.height * .82))); $('.maju-rute').style.strokeDashoffset = tenang.matches ? 0 : 1 - p; $$('.rute li').forEach((l, i) => l.classList.toggle('lewat', tenang.matches || p >= i / 6 + .02)); };
new ResizeObserver(rute).observe($('.rute')); addEventListener('scroll', isiRute, { passive: true });

/* ---------- studio 3D di bagian Alur: kamera terbang dari ruang ke ruang mengikuti guliran. Tanpa 3D, susunan gambar di atas yang tampil ---------- */
const atasT = () => $('#atas').offsetHeight;
const Alur = {
  a: $('#alur'), M: null, tahap: null, P: -1,
  bisa() { const k = navigator.connection || {}; if (tenang.matches || k.saveData || /2g/.test(k.effectiveType || '') || innerHeight < 480 || (navigator.deviceMemory && navigator.deviceMemory <= 1)) return false; try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (x) { return false; } },
  mulai() {
    if (!this.bisa()) return; const a = this.a, li = $$('.rute li', a); this.teks = [$('.kepala', a), ...li]; a.classList.add('tiga');
    $('#alJalur').innerHTML = li.map((l, i) => `<button type="button" data-ke-ruang="${i}" aria-label="Langkah ${i + 1}, ${$('h3', l).textContent}"><i></i><span>${$('h3', l).textContent}</span></button>`).join(''); this.jl = $$('#alJalur button');
    $('#alJalur').addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.ke(+b.dataset.keRuang); }); this.ganti(-1); this.gulir(); addEventListener('scroll', () => this.gulir(), { passive: true }); addEventListener('resize', () => { if (!a.classList.contains('tiga')) return; if (innerHeight < 420) return this.datar(); this.gulir(); if (this.M) this.M.ukur(); });
    document.addEventListener('visibilitychange', () => this.gulir()); $('.al-layar', a).addEventListener('pointermove', e => { if (this.M && e.pointerType === 'mouse') this.M.miring((e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2); });
    new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); this.muat(); } }, { rootMargin: '220% 0px 160% 0px' }).observe(a);
  },
  muat() {
    const k = $('#studio'), hp = innerWidth < 760 || matchMedia('(pointer: coarse)').matches;
    RMTiga().then(() => { if (!this.a.classList.contains('tiga')) return; this.M = RMAlur({ kanvas: k, ringan: hp, saatTahap: i => this.ganti(i), saatSiap: () => this.a.classList.add('siap'), gagal: () => this.datar() }); k.addEventListener('webglcontextlost', e => { e.preventDefault(); this.datar(); }); this.gulir(); this.M.loncat(); }).catch(() => this.datar());
  },
  gulir() {
    if (!this.a.classList.contains('tiga')) return; const b = this.a.getBoundingClientRect(), P = -1 + 6 * Math.min(1, Math.max(0, (atasT() - b.top) / this.panjang(b))); this.P = P; this.jl.forEach((x, i) => x.style.setProperty('--p', Math.min(1, Math.max(0, P - i + .55))));
    if (this.M) { this.M.tampil(b.bottom > 0 && b.top < innerHeight && !document.hidden); this.M.ke(P); } else this.ganti(Math.round(P));
  },
  ganti(i) { if (i === this.tahap) return; this.tahap = i; this.a.classList.toggle('awal', i < 0); this.teks.forEach((x, k) => x.classList.toggle('kini', k === i + 1)); this.jl.forEach((x, k) => k === i ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current')); },
  ke(i) { const b = this.a.getBoundingClientRect(), t = this.panjang(b); scrollTo({ top: scrollY + b.top - atasT() + t * (i + 1.02) / 6, behavior: 'smooth' }); },
  /* jarak gulir dari ruang pertama sampai terakhir; sisa 90px supaya bagian berikutnya tidak menutupi langkah 6 */
  panjang(b) { return b.height - $('.al-layar').offsetHeight - 90; },
  /* 3D gagal: kembali ke susunan gambar tanpa membuat halaman meloncat */
  datar() {
    const a = this.a, H = document.documentElement; if (!a.classList.contains('tiga')) return; const y = a.getBoundingClientRect().bottom, lewat = y < innerHeight; if (this.M) { this.M.hancur(); this.M = null; }
    H.style.overflowAnchor = 'none'; a.classList.remove('tiga', 'siap', 'awal'); if (lewat) scrollBy({ top: a.getBoundingClientRect().bottom - y, behavior: 'instant' }); rute(); requestAnimationFrame(() => requestAnimationFrame(() => { H.style.overflowAnchor = ''; }));
  }
};
Alur.mulai(); RM.alur = Alur;

/* gambar produk yang belum sampai di hosting: slidenya dibuang; kalau itu satu-satunya, diganti ilustrasi kategorinya */
document.addEventListener('error', e => { const t = e.target, l = t.closest && t.closest('.prod .layar'); if (!l || t.closest('.tanpa-gbr')) return; const sl = t.closest('.sl'), kk = t.closest('.kecil-k button'), w = l.querySelector('.geser');
  if (w && $('.deret-s', w).children.length > 1) { const i = sl ? [...sl.parentNode.children].indexOf(sl) : [...kk.parentNode.children].indexOf(kk), d = $('.deret-s', w).children[i], q = $$('.kecil-k button', l)[i]; if (d) d.remove(); if (q) q.remove(); $$('.kecil-k button', l).forEach((b, j) => { b.dataset.keG = j; }); $$('.sl', w).forEach((b, j) => { b.dataset.besar = j; }); delete w.dataset.i; if ($('.deret-s', w).children.length < 2) { w.classList.add('tunggal'); $$('.pnh,.ke', w).forEach(x => x.remove()); } else Geser.tandai(w); return; }
  const k = t.closest('.prod').dataset.kat; l.innerHTML = `<span class="tanpa-gbr" style="background:${LATAR[k]}"><img src="img/3d/kat-${k.toLowerCase()}.webp" alt="" width="560" height="460"></span>`; }, true);

/* ---------- klik ---------- */
document.addEventListener('click', e => {
  const gs = e.target.closest('[data-arah],[data-besar],[data-ke-g]'); if (gs) { const w = gs.closest('.geser') || gs.closest('.layar').querySelector('.geser'); if ('arah' in gs.dataset) Geser.ke(w, Geser.kini(w) + +gs.dataset.arah); else if ('keG' in gs.dataset) Geser.ke(w, +gs.dataset.keG); else Geser.buka(w.dataset.geser, +gs.dataset.besar); return; }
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
const bag = $$('main > section[id]'), seen = new Map; const pn = new IntersectionObserver(es => { es.forEach(e => seen.set(e.target.id, e.isIntersecting)); const id = (bag.find(s => seen.get(s.id)) || bag[0]).id; $$('#nav a').forEach(a => a.setAttribute('aria-current', a.hash === '#' + id)); $('#bawah').classList.toggle('ada', !['beranda', 'layanan', 'kontak'].includes(id) && !(id === 'alur' && $('#alur').classList.contains('tiga'))); }, { rootMargin: '-35% 0px -60% 0px' }); bag.forEach(s => pn.observe(s));

/* ---------- panggung ---------- */
const panggung = $('.depan'), kanvas = $('#meja'), langkah = $$('.langkah'), jalur = $$('.jalur button');
const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rent = (x, a, b) => jepit((x - a) / (b - a));
const gulir = () => jepit((atasT() - panggung.getBoundingClientRect().top) / (panggung.offsetHeight - innerHeight + atasT()));
function teks(p) { const o = [1 - rent(p, .12, .2), rent(p, .24, .32) * (1 - rent(p, .5, .58)), rent(p, .66, .76)]; langkah.forEach((l, i) => { l.style.opacity = o[i]; l.style.visibility = o[i] < .02 ? 'hidden' : 'visible'; }); [rent(p, 0, .22), rent(p, .22, .56), rent(p, .56, .92)].forEach((v, i) => jalur[i].style.setProperty('--p', i ? v : Math.max(v, .06))); }
const datar = () => { panggung.classList.add('tanpa3d'); langkah[0].style.cssText = ''; };
/* sisa tinggi di bawah teks pada HP: adegan 3D dan gambar diam menempati ruang ini */
const ruang = () => { const l = langkah[0]; return l.offsetTop + l.offsetHeight + 24; }, ukurRuang = () => panggung.style.setProperty('--t', ruang() + 'px'); ukurRuang(); addEventListener('resize', ukurRuang); if (document.fonts) document.fonts.ready.then(ukurRuang);
teks(gulir()); addEventListener('scroll', () => { if (!panggung.classList.contains('siap') && !panggung.classList.contains('tanpa3d')) teks(gulir()); }, { passive: true });
/* HP yang sangat lemah atau mode hemat data mendapat gambar diam, bukan 3D */
const lemah = (navigator.deviceMemory && navigator.deviceMemory <= 1) || (navigator.connection && navigator.connection.saveData) || !window.WebGL2RenderingContext;
function muat3d() { ['meja.bin', 'meja.webp', 'meja-alas.webp'].forEach(f => fetch('img/ruang/' + f + '?v=80ca5c82').catch(() => { })); const lg = new Image; lg.src = 'img/tanda.png'; Promise.all([RMTiga(), huruf, lg.decode().catch(() => { })]).then(() => RMBeranda({ panggung, kanvas, teks, gulir, tenang, ruang, logo: lg.naturalWidth ? lg : null, gagal: datar })).catch(datar); }
if (lemah) datar(); else { const f = () => (window.requestIdleCallback || (g => setTimeout(g, 120)))(muat3d, { timeout: 1200 }); document.readyState === 'complete' ? f() : addEventListener('load', f); }

const awalKon = () => RM.siapkanGambar(['kon-1', 'kon-2', 'kat-pendidikan', 'kat-bisnis', 'kat-lainnya']); addEventListener('load', () => setTimeout(awalKon, lemah ? 9000 : 4500)); document.addEventListener('pointerover', e => { if (e.target.closest && e.target.closest('[data-minta]')) awalKon(); }, { passive: true });
$('#tahun').textContent = new Date().getFullYear();
fetch('konten.json', { cache: 'no-cache' }).then(r => r.json()).then(isi).catch(e => { console.error(e); RM.kabar('Isi halaman gagal dimuat. Muat ulang sebentar lagi.'); });
})();
