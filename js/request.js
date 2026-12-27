/* request.js: halaman konsultasi 5 langkah. Isinya jadi pesan WhatsApp dan ikut tersimpan di panel admin. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), ik = window.IK;
const RM = window.RM = { konten: null, $, esc };
const URLNYA = (window.CONFIG || {}).GAS_URL || ''; RM.siap = (/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/.test(URLNYA) && !/GANTI|XXXX/.test(URLNYA)) || /^http:\/\/localhost/.test(URLNYA) || !!window.RM_TIRUAN;
RM.uid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
/* text/plain supaya tidak ada preflight; keepalive supaya kiriman selesai walau halaman pindah ke WhatsApp */
RM.kirim = async (action, payload, batas = 40000) => {
  if (window.RM_TIRUAN) return window.RM_TIRUAN({ action, payload });
  const c = new AbortController, t = setTimeout(() => c.abort(), batas);
  try { const r = await fetch(URLNYA, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, payload }), keepalive: true, signal: c.signal }); return await r.json(); } finally { clearTimeout(t); }
};
RM.hangatkan = () => { if (!RM.siap || window.RM_TIRUAN || RM._hangat > Date.now() - 24e4) return; RM._hangat = Date.now(); fetch(URLNYA + '?w=1', { mode: 'no-cors' }).catch(() => { }); };
let tk; RM.kabar = t => { const k = $('#kabar'); k.textContent = t; k.hidden = false; clearTimeout(tk); tk = setTimeout(() => k.hidden = true, 4200); };
RM.nomor = () => ((RM.konten || {}).atur || {}).wa || '';
RM.bukaWa = pesan => {
  const n = RM.nomor(); if (!n) { RM.kabar('Nomor WhatsApp belum diatur. Coba lagi sebentar.'); return false; }
  RM.hitung && RM.hitung('w'); const w = window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(pesan), '_blank'); if (w) try { w.opener = null; } catch (e) { } return !!w;
};
RM.sapaan = 'Halo RM Digital Studio, saya mau tanya soal pembuatan web.';

/* ---------------- keadaan form ---------------- */
/*ikon:clipboard-check user-plus wallet file-pen-line award calendar-days megaphone chart-column calculator package calendar-check receipt users id-card layout-grid file-text images puzzle arrow-left arrow-right copy sunrise sun sunset moon*/
const LANGKAH = ['Layanan', 'Fitur', 'Tampilan', 'Jadwal', 'Data kamu'], AKHIR = LANGKAH.length - 1, PETAK = ['#BFDDFF', '#7FD6FF', '#FFE08A', '#DCE9FF'];
const WARNA = [['Biru', '#005AE5'], ['Hijau', '#0F7A5A'], ['Merah', '#C2283A'], ['Oranye', '#D9651A'], ['Ungu', '#6D3BD9'], ['Hitam', '#1C2636'], ['Ikut logo saya', '']], GAYA = [['Simpel', 'Banyak ruang kosong, teks jelas'], ['Ceria', 'Sudut bulat, warna terasa'], ['Resmi', 'Tegas dan rapi seperti dokumen']], WAKTU = [['Pagi', 'sunrise'], ['Siang', 'sun'], ['Sore', 'sunset'], ['Malam', 'moon']];
const kosong = () => ({ ke: 0, kategori: '', fitur: [], menu: '', cara: '', desain: '', warna: '', gaya: '', target: '', hari: '', jam: '', nama: '', wa: '', paket: '', produk: '', produk_id: '', mulai: Date.now(), kunci: RM.uid(), selesai: false, dibuka: false });
let S = kosong(); const pop = $('#popup'); let simpanan = 'tunggu';
const lay = () => RM.konten.layanan, L = () => lay().find(x => x.kategori === S.kategori) || lay()[0], berkas = k => 'img/3d/' + k + '.webp';
const waRapi = v => { let s = String(v).replace(/\D/g, ''); if (s[0] === '0') s = '62' + s.slice(1); else if (s[0] === '8') s = '62' + s; return /^628\d{7,11}$/.test(s) ? s : ''; };
const kecil = s => s.charAt(0).toLowerCase() + s.slice(1);
const desainJadi = () => [S.warna && 'warna ' + kecil(S.warna), S.gaya && 'gaya ' + kecil(S.gaya), S.desain.trim()].filter(Boolean).join(', '), hubungi = () => [S.hari, S.jam && kecil(S.jam)].filter(Boolean).join(', ');
const pesan = () => [
  `Halo RM Digital Studio, saya ${S.nama.trim()}. Saya mau request web ${S.kategori === 'Lainnya' ? 'custom' : S.kategori.toLowerCase()}.`,
  S.produk && `Mirip produk: ${S.produk}`, S.paket && `Paket: ${S.paket}`, S.fitur.length && `Fitur: ${S.fitur.join(', ')}`, S.menu.trim() && `Menu: ${S.menu.trim()}`, S.cara.trim() && `Cara kerja: ${S.cara.trim()}`, desainJadi() && `Desain: ${desainJadi()}`, S.target && `Target: ${S.target}`, hubungi() && `Enaknya dihubungi: ${hubungi()}`].filter(Boolean).join('\n');

/* ---------------- gambar ---------------- */
const COCOK = [[/daftar|formulir pend/i, 'user-plus'], [/absen/i, 'clipboard-check'], [/spp|iuran|bayar|kas\b/i, 'wallet'], [/ujian|soal/i, 'file-pen-line'], [/nilai|rapor/i, 'award'], [/jadwal|acara/i, 'calendar-days'], [/umum|kabar/i, 'megaphone'], [/lapor|rekap/i, 'chart-column'], [/kasir/i, 'calculator'], [/stok|barang/i, 'package'], [/book|janji/i, 'calendar-check'], [/invoice|nota/i, 'receipt'], [/pelanggan|anggota/i, 'users'], [/karyawan|pegawai/i, 'id-card'], [/katalog/i, 'layout-grid'], [/form/i, 'file-text'], [/galeri|foto/i, 'images']];
RM.ikonFitur = f => (COCOK.find(x => x[0].test(f)) || [0, 'puzzle'])[1];
/* layar laptop di panel kiri: bertambah setiap kali fitur dipilih, warnanya mengikuti pilihan tampilan */
function layar(baru) {
  const b = $('#blokmu', pop); if (!b) return; const w = (WARNA.find(x => x[0] === S.warna) || [])[1], n = Math.max(6, Math.min(9, S.fitur.length)), wb = $('.webmu', pop);
  wb.style.setProperty('--w', w || '#005AE5'); wb.dataset.gaya = S.gaya; $('#judulmu', pop).textContent = { Pendidikan: 'Web sekolahmu', Bisnis: 'Web usahamu' }[S.kategori] || 'Web kamu';
  b.innerHTML = S.fitur.slice(0, 9).map((f, i) => `<li class="${f === baru ? 'baru' : ''}" style="--c:${PETAK[i % 4]}">${ik(RM.ikonFitur(f))}<span>${esc(f)}</span></li>`).join('') + '<li class="kosong"></li>'.repeat(Math.max(0, n - S.fitur.length));
}
const pil = (n, t, a, v, ikon) => a.map((x, i) => `<label><input type="${t}" name="${n}" value="${esc(x)}" ${[].concat(v).includes(x) ? 'checked' : ''}>${ikon ? ik(ikon[i]) : ''}<span>${esc(x)}</span></label>`).join('');
const ruas = (id, lb, isi, ket = '') => `<div class="ruas" data-ruas="${id}"><label class="lbl" for="f-${id}">${lb}${ket ? ` <small>${ket}</small>` : ''}</label>${isi}<p class="salahnya" id="s-${id}" role="alert" hidden></p></div>`;
const hariIni = () => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); const h = d.toLocaleDateString('id-ID', { weekday: 'short' }), b = d.toLocaleDateString('id-ID', { month: 'short' }); return { h, t: d.getDate(), b, v: `${h} ${d.getDate()} ${b}` }; });
const ISI = [
  () => `<fieldset><legend class="lompat">Layanan</legend><div class="kat">${lay().map(l => `<label><input type="radio" name="kategori" value="${l.kategori}" ${S.kategori === l.kategori ? 'checked' : ''}><span class="kat-g"><img src="${berkas('kat-' + l.kategori.toLowerCase())}" alt="" width="560" height="460"></span><b>${esc(l.judul)}</b><small>${esc(l.uraian)}</small></label>`).join('')}</div></fieldset><p class="salahnya" id="s-kategori" role="alert" hidden></p>`,
  () => `<fieldset><legend class="lompat">Fitur</legend><div class="fiturs">${[...new Set([...L().fitur, ...S.fitur])].map(f => `<label><input type="checkbox" name="fitur" value="${esc(f)}" ${S.fitur.includes(f) ? 'checked' : ''}><i>${ik(RM.ikonFitur(f))}</i><span>${esc(f)}</span><em>${ik('check')}</em></label>`).join('')}</div></fieldset><p class="salahnya" id="s-fitur" role="alert" hidden></p>
    ${ruas('cara', 'Cara kerja yang kamu mau', `<textarea id="f-cara" rows="2" maxlength="800" placeholder="Contoh: ${esc(L().contoh_cara)}">${esc(S.cara)}</textarea>`, 'boleh dilewati')}`,
  () => `<fieldset><legend>Warna</legend><div class="warna">${WARNA.map(w => `<label title="${w[0]}"><input type="radio" name="warna" value="${w[0]}" ${S.warna === w[0] ? 'checked' : ''}><i style="${w[1] ? 'background:' + w[1] : ''}">${ik('check')}</i><span>${w[0]}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>Gaya</legend><div class="gaya">${GAYA.map(g => `<label data-g="${g[0]}"><input type="radio" name="gaya" value="${g[0]}" ${S.gaya === g[0] ? 'checked' : ''}><span class="contoh-g" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b>${g[0]}</b><small>${g[1]}</small></label>`).join('')}</div></fieldset>
    ${ruas('menu', 'Menu yang diinginkan', `<textarea id="f-menu" rows="2" maxlength="500" placeholder="Contoh: ${esc(L().contoh_menu)}">${esc(S.menu)}</textarea>`)}
    ${ruas('desain', 'Catatan tampilan', `<textarea id="f-desain" rows="2" maxlength="400" placeholder="Contoh: ${esc(L().contoh_desain)}">${esc(S.desain)}</textarea>`)}`,
  () => `<fieldset><legend>Target selesai</legend><div class="opsi lebar">${pil('target', 'radio', RM.konten.atur.target, S.target)}</div><p class="salahnya" id="s-target" role="alert" hidden></p></fieldset>
    <fieldset><legend>Enaknya dihubungi hari apa? <small>boleh dilewati</small></legend><div class="tanggal">${hariIni().map(d => `<label><input type="radio" name="hari" value="${d.v}" ${S.hari === d.v ? 'checked' : ''}><small>${d.h}</small><b>${d.t}</b><small>${d.b}</small></label>`).join('')}</div></fieldset>
    <fieldset><legend>Jam berapa? <small>boleh dilewati</small></legend><div class="opsi lebar">${pil('jam', 'radio', WAKTU.map(w => w[0]), S.jam, WAKTU.map(w => w[1]))}</div></fieldset>`,
  () => `${ruas('nama', 'Nama', `<input id="f-nama" autocomplete="name" maxlength="60" value="${esc(S.nama)}">`)}${ruas('wa', 'Nomor WhatsApp', `<input id="f-wa" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="08..." value="${esc(S.wa)}">`)}
    <div class="jebak" aria-hidden="true"><label>Situs web<input id="f-situs" tabindex="-1" autocomplete="off"></label></div>
    <div class="bekal">${ik('message-circle')}<p>Setelah ini WhatsApp terbuka dengan pesan yang sudah terisi. Punya logo atau contoh gambar? Kirim di chat itu.</p></div>
    <p class="setuju">Dengan mengirim, kamu setuju datamu dipakai untuk membalas request ini. <a href="privasi.html" target="_blank" rel="noopener">Kebijakan Privasi</a></p>`
];
const JUDUL = [['Webnya untuk siapa?', 'Pilih yang paling mendekati.'], ['Fitur apa yang kamu butuhkan?', 'Boleh lebih dari satu. Lihat layarnya terisi.'], ['Mau tampil seperti apa?', 'Boleh dilewati kalau belum kepikiran.'], ['Kapan webnya dibutuhkan?', 'Supaya kami tahu mana yang didahulukan.'], ['Ke mana kami membalas?', 'Hanya nama dan nomor WhatsApp.']];
const catatan = () => [['Layanan', (lay().find(x => x.kategori === S.kategori) || {}).judul], ['Mirip produk', S.produk], ['Paket', S.paket], ['Fitur', S.fitur.join(', ')], ['Tampilan', desainJadi()], ['Target', S.target], ['Dihubungi', hubungi()]].filter(x => x[1]);
function kartuHasil() {
  const b = [...catatan().filter(x => x[0] !== 'Layanan'), ['Menu', S.menu.trim()], ['Cara kerja', S.cara.trim()]].filter(x => x[1]);
  return `<div class="tiket"><header><img src="img/tanda-putih.png" alt="" width="50" height="30"><span>Request web</span></header><div class="tiket-u"><img src="${berkas('kat-' + S.kategori.toLowerCase())}" alt="" width="560" height="460"><div><small>Atas nama</small><b>${esc(S.nama)}</b><span>${esc((lay().find(x => x.kategori === S.kategori) || {}).judul || '')}</span></div></div><dl>${b.map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl></div>`;
}
function kerangka() {
  pop.innerHTML = `<div class="pop"><aside class="sisi"><div class="bingkai" id="bingkai"><div class="kaca"><img id="gA" alt="" width="640" height="480"><img id="gB" alt="" width="640" height="480"><div class="webmu" aria-hidden="true"><header><i></i><span id="judulmu"></span></header><ul id="blokmu"></ul></div></div></div>
    <div class="sisi-isi"><p>RM Digital Studio</p><h3>Rancang webmu</h3><ol class="urutan" id="urutan"></ol><dl class="catat" id="catat"></dl></div>
    <button type="button" class="langsung" data-wa>${ik('message-circle')}Langsung chat WhatsApp saja</button></aside>
    <form class="minta" novalidate><div class="maju"><i id="maju"></i></div><button type="button" class="tutup" data-tutup aria-label="Tutup">${ik('x')}</button><div class="gulung" id="gulung"></div><div class="kaki-form" id="kakiForm"></div></form></div>`;
}
let sisiG = 0, gKini = '';
function gantiGambar(n) { if (n === gKini) return; gKini = n; const a = $(sisiG ? '#gA' : '#gB', pop), b = $(sisiG ? '#gB' : '#gA', pop), bk = $('#bingkai', pop); sisiG = 1 - sisiG; bk.dataset.g = ''; a.onload = () => { a.classList.add('tampil'); b.classList.remove('tampil'); bk.dataset.g = n; }; a.src = berkas(n); }
/* gambar halaman konsultasi disiapkan lebih dulu: dua yang pertama saat halaman senggang, sisanya saat popup dibuka */
const siap = {}; RM.siapkanGambar = a => a.forEach(n => { if (!siap[n]) { siap[n] = new Image; siap[n].src = berkas(n); } });
function sisi() {
  const n = S.ke, sel = S.selesai;
  $('#urutan', pop).innerHTML = LANGKAH.map((x, i) => `<li class="${sel || i < n ? 'sudah' : i === n ? 'kini' : ''}" ${i === n && !sel ? 'aria-current="step"' : ''}><b>${sel || i < n ? ik('check') : ''}</b>${x}</li>`).join('');
  $('#catat', pop).innerHTML = catatan().map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join(''); $('#catat', pop).scrollTop = 9e3;
}
function gambar(baru) {
  const n = S.ke, sel = S.selesai; sisi(); gantiGambar(sel ? 'kon-6' : ['kon-1', 'kon-2', 'kon-2', 'kon-4', 'kon-5'][n]);
  $('#maju', pop).style.transform = `scaleX(${sel ? 1 : (n + 1) / LANGKAH.length})`;
  $('#gulung', pop).innerHTML = sel ? `<div class="beres"><i>${ik('check')}</i><h2 id="popJudul" tabindex="-1">${S.dibuka ? 'Tinggal tekan kirim di WhatsApp' : 'WhatsApp belum terbuka?'}</h2><p>${S.dibuka ? 'Pesannya sudah terisi. Kirim dari WhatsApp supaya kami bisa langsung membalas.' : 'Tekan tombol di bawah untuk membuka WhatsApp dengan pesan yang sudah terisi.'}</p></div>${kartuHasil()}`
    : `<div class="atasnya"><p class="ke">Langkah ${n + 1} dari ${LANGKAH.length}</p><h2 id="popJudul" tabindex="-1">${JUDUL[n][0]}</h2><p>${JUDUL[n][1]}</p></div><div class="masuk">${ISI[n]()}</div>`;
  $('#kakiForm', pop).innerHTML = sel ? `<button type="button" class="tombol gelap" data-ulang>Buat request lain</button><button type="button" class="tombol maju-btn" data-wa-lagi>${ik('message-circle')}Buka WhatsApp</button>`
    : `${n ? `<button type="button" class="tombol gelap" data-mundur>${ik('arrow-left')}Kembali</button>` : '<span></span>'}<button class="tombol maju-btn">${n === AKHIR ? ik('message-circle') + 'Kirim ke WhatsApp' : (n === 2 && !desainJadi() && !S.menu ? 'Lewati' : 'Lanjut') + ik('arrow-right')}</button>`;
  layar(baru);
}
const salah = (id, t) => { const p = $('#s-' + id, pop); if (p) { p.textContent = t; p.hidden = !t; } const r = $(`[data-ruas="${id}"]`, pop); if (r) { r.classList.toggle('salah', !!t); const i = $('input,textarea', r); if (i) { i.setAttribute('aria-invalid', !!t); i.setAttribute('aria-describedby', 's-' + id); } } };
function periksa() {
  let ok = true; const g = (id, t, el) => { salah(id, t); if (t && ok) { ok = false; const e = $(el || '#f-' + id, pop); if (e) e.focus(); } };
  if (S.ke === 0) g('kategori', S.kategori ? '' : 'Pilih salah satu dulu.', '[name=kategori]');
  if (S.ke === 1) g('fitur', S.fitur.length || S.cara.trim() ? '' : 'Pilih minimal satu fitur, atau tulis kebutuhanmu.', '[name=fitur]');
  if (S.ke === 3) g('target', S.target ? '' : 'Pilih target selesainya dulu.', '[name=target]');
  if (S.ke === AKHIR) { g('nama', S.nama.trim().length > 1 ? '' : 'Nama belum diisi.'); g('wa', waRapi(S.wa) ? '' : 'Nomor WhatsApp belum benar. Contoh: 0812 3456 7890.'); }
  return ok;
}
const ke = (n, baru) => { S.ke = n; gambar(baru); $('#gulung', pop).scrollTop = 0; $('#popJudul', pop).focus({ preventScroll: true }); };

/* ---------------- simpan ke admin ---------------- */
const TITIP = 'rm_titip';
function kirimData(d, jebak) {
  if (!RM.siap) return; try { localStorage.setItem(TITIP, JSON.stringify({ t: Date.now(), d })); } catch (e) { }
  RM.kirim('request.kirim', Object.assign({ situs_web: jebak || '' }, d)).then(r => { simpanan = r.ok ? 'ya' : 'gagal'; if (r.ok || (r.error && ['VALIDATION', 'RATE'].includes(r.error.code))) try { localStorage.removeItem(TITIP); } catch (e) { } if (r.ok && RM.hitung) RM.hitung('r'); }).catch(() => { simpanan = 'gagal'; });
}
/* kiriman yang gagal karena sinyal dicoba lagi saat halaman dibuka kembali (kunci sama, tidak dobel) */
RM.titipan = () => { try { const x = JSON.parse(localStorage.getItem(TITIP) || 'null'); if (!x) return; if (Date.now() - x.t > 864e5) return localStorage.removeItem(TITIP); kirimData(x.d); } catch (e) { } };
function kirim() {
  /* kolom target di admin memuat 40 huruf; waktu menghubungi ikut di situ bila muat, bila tidak dititipkan di cara kerja */
  const gab0 = hubungi() ? `${S.target}. Chat ${hubungi()}` : S.target, titip = gab0.length > 40, gab = titip ? S.target : gab0;
  const d = { kunci: S.kunci, lama: Date.now() - S.mulai, kategori: S.kategori, fitur: S.fitur, menu: S.menu, cara_kerja: [S.cara.trim(), titip && 'Enaknya dihubungi: ' + hubungi()].filter(Boolean).join('\n'), desain: desainJadi(), target: gab, nama: S.nama, wa: S.wa, paket: S.paket, produk_id: S.produk_id };
  kirimData(d, ($('#f-situs', pop) || {}).value); S.dibuka = RM.bukaWa(pesan()); S.selesai = true; gambar(); $('#popJudul', pop).focus({ preventScroll: true });
}

/* ---------------- buka dan tutup ---------------- */
RM.minta = (awal = {}) => {
  if (!RM.konten) return; if (S.selesai) S = Object.assign(kosong(), { nama: S.nama, wa: S.wa });
  if (awal.kategori) { if (S.kategori !== awal.kategori) S.fitur = []; S.kategori = awal.kategori; S.ke = 1; } /* fitur bawaan produk yang dilihat sebelumnya, atau yang baru saja dilepas, tidak ikut terbawa */ if (awal.semua) { const buang = [...(S.asal || []), ...awal.semua]; S.fitur = S.fitur.filter(f => !buang.includes(f)); S.asal = awal.semua; } (awal.fiturs || []).forEach(f => { if (!S.fitur.includes(f)) S.fitur.push(f); });
  if (awal.fitur && !S.fitur.includes(awal.fitur)) S.fitur.push(awal.fitur);
  if (awal.produk) { S.produk = awal.produk; S.produk_id = awal.produk_id || ''; } if (awal.paket) S.paket = awal.paket;
  S.mulai = Math.min(S.mulai, Date.now()); if (!pop.firstChild) kerangka(); gambar(awal.fitur); if (!pop.open) { pop.showModal(); history.scrollRestoration = 'manual'; history.pushState({ rm: 1 }, ''); document.documentElement.style.overflow = 'hidden'; } $('#popJudul', pop).focus({ preventScroll: true });
  RM.siapkanGambar(['kon-1', 'kon-2', 'kon-4', 'kon-5', 'kon-6']); RM.hangatkan(); RM.hitung && RM.hitung('f');
};
const beres = () => { document.documentElement.style.overflow = ''; if (S.selesai) S = Object.assign(kosong(), { nama: S.nama, wa: S.wa }); };
const tutup = () => { if (pop.open) { pop.close(); if (history.state && history.state.rm) history.back(); } };
addEventListener('popstate', () => { if (pop.open) pop.close(); if (!history.state) setTimeout(() => { history.scrollRestoration = 'auto'; }, 60); }); pop.addEventListener('close', beres); pop.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
pop.addEventListener('click', e => { if (e.target === pop) { const r = pop.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return tutup(); } const b = e.target.closest('button'); if (!b) return; if ('tutup' in b.dataset) tutup(); if ('mundur' in b.dataset) ke(S.ke - 1); if ('ulang' in b.dataset) { S = Object.assign(kosong(), { nama: S.nama, wa: S.wa }); ke(0); } if ('waLagi' in b.dataset) { S.dibuka = RM.bukaWa(pesan()); gambar(); } });
pop.addEventListener('submit', e => { e.preventDefault(); if (!periksa()) return; if (S.ke < AKHIR) ke(S.ke + 1); else kirim(); });
/* menekan kartu layanan langsung melanjutkan; dengan papan ketik tetap lewat tombol Lanjut */
let tKat; pop.addEventListener('click', e => { if (S.ke === 0 && e.target.name === 'kategori' && e.detail > 0) { clearTimeout(tKat); tKat = setTimeout(() => { if (S.ke === 0 && !S.selesai && pop.open) ke(1); }, 320); } });
pop.addEventListener('input', e => {
  const t = e.target, n = t.name, id = t.id.slice(2);
  if (n === 'kategori') { if (S.kategori !== t.value) S.fitur = []; S.kategori = t.value; layar(); salah('kategori', ''); }
  else if (n === 'fitur') { S.fitur = t.checked ? [...S.fitur, t.value] : S.fitur.filter(f => f !== t.value); layar(t.checked && t.value); salah('fitur', ''); }
  else if (['warna', 'gaya', 'target', 'hari', 'jam'].includes(n)) { S[n] = t.value; layar(); if (n === 'target') salah('target', ''); }
  else if (['menu', 'cara', 'desain', 'nama', 'wa'].includes(id)) { S[id] = t.value; salah(id, ''); if (id === 'cara') salah('fitur', ''); }
  sisi(); if (S.ke === 2) { const m = $('.maju-btn', pop); if (m) m.firstChild.textContent = desainJadi() || S.menu ? 'Lanjut' : 'Lewati'; }
});
pop.addEventListener('focusout', e => { if (e.target.id === 'f-wa' && S.wa && !waRapi(S.wa)) salah('wa', 'Nomor WhatsApp belum benar. Contoh: 0812 3456 7890.'); });
RM._S = () => S; RM._simpanan = () => simpanan;
})();
