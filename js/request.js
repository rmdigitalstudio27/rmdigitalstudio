/* request.js: popup request custom 3 langkah. Isinya jadi pesan WhatsApp dan ikut tersimpan di panel admin. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), ik = window.IK;
const RM = window.RM = { konten: null, $, esc };
const URLNYA = (window.CONFIG || {}).GAS_URL || ''; RM.siap = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/.test(URLNYA) || /^http:\/\/localhost/.test(URLNYA) || !!window.RM_TIRUAN;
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
const WARNA = ['#BFD6FF', '#FFCBD8', '#FFE88A', '#BDEBFA'], IKKAT = { Pendidikan: 'graduation-cap', Bisnis: 'store', Lainnya: 'shapes' }, LANGKAH = ['Kategori', 'Kebutuhan', 'Kontak'];
const kosong = () => ({ ke: 0, kategori: '', fitur: [], menu: '', cara: '', desain: '', target: '', nama: '', wa: '', paket: '', produk: '', produk_id: '', rinci: false, mulai: Date.now(), kunci: RM.uid(), selesai: false, dibuka: false });
let S = kosong(); const pop = $('#popup'); let simpanan = 'tunggu';
const lay = () => RM.konten.layanan, L = () => lay().find(x => x.kategori === S.kategori) || lay()[0];
const waRapi = v => { let s = String(v).replace(/\D/g, ''); if (s[0] === '0') s = '62' + s.slice(1); else if (s[0] === '8') s = '62' + s; return /^628\d{7,11}$/.test(s) ? s : ''; };
const pesan = () => [
  `Halo RM Digital Studio, saya ${S.nama.trim()}. Saya mau request web ${S.kategori === 'Lainnya' ? 'custom' : S.kategori.toLowerCase()}.`,
  S.produk && `Mirip produk: ${S.produk}`, S.paket && `Paket: ${S.paket}`, S.fitur.length && `Fitur: ${S.fitur.join(', ')}`, S.menu.trim() && `Menu: ${S.menu.trim()}`, S.cara.trim() && `Cara kerja: ${S.cara.trim()}`, S.desain.trim() && `Desain: ${S.desain.trim()}`, S.target && `Target: ${S.target}`].filter(Boolean).join('\n');

/* ---------------- gambar ---------------- */
const mini = i => ['<path d="M0 12V7h9v5zM13 12V3h9v9zM26 12V5h9v7zM39 12V1h9v11z" fill="#0050E6"/>', '<path d="M0 3h44M0 9h30" stroke="#031444" stroke-width="3" opacity=".5"/>', '<path d="M1 6l5 5 8-10" stroke="#0050E6" stroke-width="3" fill="none"/><path d="M20 6h34" stroke="#031444" stroke-width="3" opacity=".5"/>', '<path d="M0 11L12 5l10 4L38 1" stroke="#0050E6" stroke-width="3" fill="none"/>'][i % 4];
function layar(baru) {
  const b = $('#blokmu', pop); if (!b) return; const daf = L().fitur;
  $('#judulmu', pop).textContent = S.kategori ? { Pendidikan: 'Web sekolahmu', Bisnis: 'Web usahamu' }[S.kategori] || 'Web kamu' : 'Web kamu';
  b.innerHTML = S.fitur.slice(0, 9).map(f => { const i = Math.max(0, daf.indexOf(f)); return `<li class="${f === baru ? 'baru' : ''}" style="--c:${WARNA[i % 4]}">${esc(f)}<svg viewBox="0 0 90 13" preserveAspectRatio="xMinYMid meet" aria-hidden="true">${mini(i)}</svg></li>`; }).join('') + '<li class="kosong"></li>'.repeat(Math.max(0, 9 - S.fitur.length));
}
const pil = (n, t, a, v) => a.map((x, i) => `<label><input type="${t}" name="${n}" value="${esc(x)}" ${[].concat(v).includes(x) ? 'checked' : ''}>${ik('check')}${esc(x)}</label>`).join('');
const ruas = (id, lb, isi, ket = '') => `<div class="ruas" data-ruas="${id}"><label class="lbl" for="f-${id}">${lb}${ket ? ` <small>${ket}</small>` : ''}</label>${isi}<p class="salahnya" id="s-${id}" role="alert" hidden></p></div>`;
const ISI = [
  () => `<fieldset><legend class="lompat">Kategori</legend><div class="opsi besar">${lay().map(l => `<label><input type="radio" name="kategori" value="${l.kategori}" ${S.kategori === l.kategori ? 'checked' : ''}>${ik(IKKAT[l.kategori] || 'shapes')}<b>${esc(l.judul)}</b><small>${esc(l.uraian)}</small></label>`).join('')}</div></fieldset><p class="salahnya" id="s-kategori" role="alert" hidden></p>`,
  () => `<fieldset><legend>Fitur, boleh lebih dari satu</legend><div class="opsi">${pil('fitur', 'checkbox', [...new Set([...L().fitur, ...S.fitur])], S.fitur)}</div></fieldset>
    <details ${S.rinci ? 'open' : ''}><summary><span>Mau cerita lebih detail?<small>Boleh dilewati</small></span>${ik('chevron-down')}</summary><div>
    ${ruas('menu', 'Menu yang diinginkan', `<textarea id="f-menu" rows="2" maxlength="500" placeholder="Contoh: ${esc(L().contoh_menu)}">${esc(S.menu)}</textarea>`)}
    ${ruas('cara', 'Cara kerja fiturnya', `<textarea id="f-cara" rows="2" maxlength="800" placeholder="Contoh: ${esc(L().contoh_cara)}">${esc(S.cara)}</textarea>`)}
    ${ruas('desain', 'Desain yang disukai', `<textarea id="f-desain" rows="2" maxlength="500" placeholder="Contoh: ${esc(L().contoh_desain)}">${esc(S.desain)}</textarea>`)}</div></details><p class="salahnya" id="s-fitur" role="alert" hidden></p>`,
  () => `<fieldset><legend>Target selesai</legend><div class="opsi">${pil('target', 'radio', RM.konten.atur.target, S.target)}</div><p class="salahnya" id="s-target" role="alert" hidden></p></fieldset>
    ${ruas('nama', 'Nama', `<input id="f-nama" autocomplete="name" maxlength="60" value="${esc(S.nama)}">`)}${ruas('wa', 'Nomor WhatsApp', `<input id="f-wa" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="08..." value="${esc(S.wa)}">`)}
    <div class="jebak" aria-hidden="true"><label>Situs web<input id="f-situs" tabindex="-1" autocomplete="off"></label></div>
    <p class="setuju">Dengan mengirim, kamu setuju datamu dipakai untuk membalas request ini. <a href="privasi.html" target="_blank" rel="noopener">Kebijakan Privasi</a></p>`
];
const JUDUL = ['Web ini untuk apa?', 'Seperti apa web yang kamu mau?', 'Ke mana kami membalas?'];
function struk() {
  const b = [['Nama', S.nama], ['Kategori', S.kategori], ['Mirip produk', S.produk], ['Paket', S.paket], ['Fitur', S.fitur.join(', ')], ['Menu', S.menu], ['Cara kerja', S.cara], ['Desain', S.desain], ['Target', S.target]].filter(x => String(x[1]).trim());
  return `<div class="struk"><dl>${b.map(x => `<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl></div>`;
}
function kerangka() {
  pop.innerHTML = `<div class="pop"><div class="gambarkan"><div class="webmu" aria-hidden="true"><header><img src="img/tanda.png" alt="" width="27" height="16"><span id="judulmu"></span></header><ul class="blok" id="blokmu"></ul></div><ol class="urutan" id="urutan"></ol></div>
    <form class="minta" novalidate><div class="maju"><i id="maju"></i></div><div class="gulung" id="gulung"></div><div class="kaki-form" id="kakiForm"></div></form></div>`;
}
function gambar(baru) {
  const n = S.ke, sel = S.selesai;
  $('#urutan', pop).innerHTML = LANGKAH.map((x, i) => `<li class="${sel || i < n ? 'sudah' : i === n ? 'kini' : ''}"><b>${sel || i < n ? ik('check') : i + 1}</b>${x}</li>`).join('');
  $('#maju', pop).style.transform = `scaleX(${sel ? 1 : (n + 1) / 3})`;
  $('#gulung', pop).innerHTML = `<div class="atasnya"><div><p class="ke">${sel ? 'Selesai' : `Langkah ${n + 1} dari 3`}</p><h2 id="popJudul" tabindex="-1">${sel ? (S.dibuka ? 'Tinggal tekan kirim di WhatsApp' : 'WhatsApp belum terbuka?') : JUDUL[n]}</h2></div><button type="button" class="tutup" data-tutup aria-label="Tutup">${ik('x')}</button></div>`
    + (sel ? `<p style="margin-bottom:18px">${S.dibuka ? 'Pesannya sudah terisi. Kirim dari WhatsApp supaya kami bisa langsung membalas.' : 'Tekan tombol di bawah untuk membuka WhatsApp dengan pesan yang sudah terisi.'}</p>${struk()}` : ISI[n]());
  $('#kakiForm', pop).innerHTML = sel ? `<button type="button" class="tautan langsung" data-ulang>Buat request lain</button><button type="button" class="tombol maju-btn" data-wa-lagi>${ik('message-circle')}Buka WhatsApp</button>`
    : `<button type="button" class="tautan langsung" data-wa>Langsung chat WhatsApp saja</button>${n ? '<button type="button" class="tombol gelap" data-mundur>Kembali</button>' : ''}<button class="tombol maju-btn">${n === 2 ? ik('message-circle') + 'Kirim ke WhatsApp' : 'Lanjut'}</button>${n === 2 ? '<small>Punya logo atau contoh gambar? Kirim di chat setelah ini.</small>' : ''}`;
  layar(baru);
}
const salah = (id, t) => { const p = $('#s-' + id, pop); if (p) { p.textContent = t; p.hidden = !t; } const r = $(`[data-ruas="${id}"]`, pop); if (r) { r.classList.toggle('salah', !!t); const i = $('input,textarea', r); if (i) { i.setAttribute('aria-invalid', !!t); i.setAttribute('aria-describedby', 's-' + id); } } };
function periksa() {
  let ok = true; const g = (id, t, el) => { salah(id, t); if (t && ok) { ok = false; const e = $(el || '#f-' + id, pop); if (e) e.focus(); } };
  if (S.ke === 0) g('kategori', S.kategori ? '' : 'Pilih salah satu dulu.', '[name=kategori]');
  if (S.ke === 1) g('fitur', S.fitur.length || S.menu.trim() || S.cara.trim() ? '' : 'Pilih minimal satu fitur, atau tulis kebutuhanmu.', '[name=fitur]');
  if (S.ke === 2) { g('target', S.target ? '' : 'Pilih target selesainya dulu.', '[name=target]'); g('nama', S.nama.trim().length > 1 ? '' : 'Nama belum diisi.'); g('wa', waRapi(S.wa) ? '' : 'Nomor WhatsApp belum benar. Contoh: 0812 3456 7890.'); }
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
  const d = { kunci: S.kunci, lama: Date.now() - S.mulai, kategori: S.kategori, fitur: S.fitur, menu: S.menu, cara_kerja: S.cara, desain: S.desain, target: S.target, nama: S.nama, wa: S.wa, paket: S.paket, produk_id: S.produk_id };
  kirimData(d, ($('#f-situs', pop) || {}).value); S.dibuka = RM.bukaWa(pesan()); S.selesai = true; gambar(); $('#popJudul', pop).focus({ preventScroll: true });
}

/* ---------------- buka dan tutup ---------------- */
RM.minta = (awal = {}) => {
  if (!RM.konten) return; if (S.selesai) S = Object.assign(kosong(), { nama: S.nama, wa: S.wa });
  if (awal.kategori) { if (S.kategori !== awal.kategori) S.fitur = []; S.kategori = awal.kategori; S.ke = 1; }
  if (awal.fitur && !S.fitur.includes(awal.fitur)) S.fitur.push(awal.fitur);
  if (awal.produk) { S.produk = awal.produk; S.produk_id = awal.produk_id || ''; (awal.fiturs || []).forEach(f => { if (!S.fitur.includes(f)) S.fitur.push(f); }); } if (awal.paket) S.paket = awal.paket;
  S.mulai = Math.min(S.mulai, Date.now()); if (!pop.firstChild) kerangka(); gambar(awal.fitur); if (!pop.open) { pop.showModal(); history.pushState({ rm: 1 }, ''); document.documentElement.style.overflow = 'hidden'; } $('#popJudul', pop).focus({ preventScroll: true });
  RM.hangatkan(); RM.hitung && RM.hitung('f');
};
const beres = () => { document.documentElement.style.overflow = ''; if (S.selesai) S = Object.assign(kosong(), { nama: S.nama, wa: S.wa }); };
const tutup = () => { if (pop.open) { pop.close(); if (history.state && history.state.rm) history.back(); } };
addEventListener('popstate', () => { if (pop.open) pop.close(); }); pop.addEventListener('close', beres); pop.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
pop.addEventListener('click', e => { if (e.target === pop) { const r = pop.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return tutup(); } const b = e.target.closest('button'); if (!b) return; if ('tutup' in b.dataset) tutup(); if ('mundur' in b.dataset) ke(S.ke - 1); if ('ulang' in b.dataset) { S = Object.assign(kosong(), { nama: S.nama, wa: S.wa }); ke(0); } if ('waLagi' in b.dataset) { S.dibuka = RM.bukaWa(pesan()); gambar(); } });
pop.addEventListener('submit', e => { e.preventDefault(); if (!periksa()) return; if (S.ke < 2) ke(S.ke + 1); else kirim(); });
pop.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('details')) S.rinci = e.target.open; }, true);
pop.addEventListener('input', e => {
  const t = e.target, n = t.name, id = t.id.slice(2);
  if (n === 'kategori') { if (S.kategori !== t.value) S.fitur = []; S.kategori = t.value; layar(); salah('kategori', ''); }
  else if (n === 'fitur') { S.fitur = t.checked ? [...S.fitur, t.value] : S.fitur.filter(f => f !== t.value); layar(t.checked && t.value); salah('fitur', ''); }
  else if (n === 'target') { S.target = t.value; salah('target', ''); }
  else if (['menu', 'cara', 'desain', 'nama', 'wa'].includes(id)) { S[id] = t.value; salah(id, ''); if (id === 'menu' || id === 'cara') salah('fitur', ''); }
});
pop.addEventListener('focusout', e => { if (e.target.id === 'f-wa' && S.wa && !waRapi(S.wa)) salah('wa', 'Nomor WhatsApp belum benar. Contoh: 0812 3456 7890.'); });
RM._S = () => S; RM._simpanan = () => simpanan;
})();
