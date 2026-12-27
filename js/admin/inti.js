/* inti.js: klien API, lapisan data (cache dulu, segarkan di latar, baca digabung), sesi, router, dan komponen dasar.
   Aturan: halaman hanya memakai Q (baca) dan T (tulis), tidak pernah fetch langsung. */
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], ik = window.IK;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), jeda = ms => new Promise(y => setTimeout(y, ms));
const URL_API = (window.CONFIG || {}).GAS_URL || '', SIAP = (/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/.test(URL_API) && !/GANTI|XXXX/.test(URL_API)) || /^http:\/\/localhost/.test(URL_API) || !!window.RM_TIRUAN;
class ApiError extends Error { constructor(c, m, f) { super(m || 'Terjadi kesalahan.'); this.code = c || 'SERVER'; this.fields = f || null; } }
const TULIS = /^(auth\.(login|sandi|keluarSemua)|.+\.(simpan|ubah|hapus|urut|unggah|jalankan|uji|reset|kunci|model|struktur|impor|segarkan))$/;
const nunda = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const sidik = d => { const s = JSON.stringify(d); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h + ':' + s.length; };

/* ================= API ================= */
const Muat = { n: 0, mulai() { if (++this.n === 1) $('#muat').classList.add('jalan'); }, selesai() { if (--this.n <= 0) { this.n = 0; $('#muat').classList.remove('jalan'); } } };
const API = {
  async kirim(req, o, coba = 0) {
    const baca = req.action === 'batch' || !TULIS.test(req.action); let res;
    if (!SIAP) throw new ApiError('KONFIG', 'Alamat server belum diisi. Isi GAS_URL di js/config.js.');
    try {
      if (window.RM_TIRUAN) res = await window.RM_TIRUAN(req);
      else { const c = new AbortController, t = setTimeout(() => c.abort(), o.batas || 60000); try { const r = await fetch(URL_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), signal: c.signal }); const s = await r.text(); try { res = JSON.parse(s); } catch (e) { throw new Error('bukan JSON'); } } finally { clearTimeout(t); } }
    } catch (e) {
      if (baca && coba < 2) { await jeda(600 * (coba + 1)); return this.kirim(req, o, coba + 1); }     // tulis tidak pernah diulang saat jaringan putus
      throw new ApiError('JARINGAN', e.message === 'bukan JSON' ? 'Server membalas tidak valid. Periksa URL /exec dan akses "Siapa saja".' : req.action === 'auth.login' ? 'Belum bisa terhubung ke server. Periksa internet, alamat /exec di js/config.js, dan akses deployment "Siapa saja".' : baca ? 'Tidak bisa terhubung ke server. Periksa koneksi internet.' : 'Koneksi terputus. Periksa dulu apakah datanya sudah tersimpan sebelum mengulang.');
    }
    if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 3) { await jeda(700 * (coba + 1)); return this.kirim(req, o, coba + 1); }
    return res;
  },
  async panggil(action, payload = {}, o = {}) {
    const p = o.sesudah ? Object.assign({ _sesudah: o.sesudah }, payload) : payload; if (!o.diam) Muat.mulai();
    try {
      const res = await this.kirim({ action, token: Sesi.token, payload: p }, o); if (res.tokenBaru) Sesi.simpanToken(res.tokenBaru);
      if (!res.ok) { const e = res.error || {}; if (e.code === 'AUTH_REQUIRED' && action !== 'auth.login') Sesi.berakhir(e.message); throw new ApiError(e.code, e.message, e.fields); }
      if (TULIS.test(action) && action !== 'auth.login') Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    } finally { if (!o.diam) Muat.selesai(); }
  }
};
/* ================= DATA ================= */
const Data = {
  c: {}, jalan: {}, masa: 0, dipakai: {}, antre: null, SEGAR: 30000, k: (a, p) => a + '|' + JSON.stringify(p || {}),
  ambil(a, p, o = {}) { const k = this.k(a, p), e = this.c[k]; this.dipakai[k] = 1; if (e && !o.paksa && !e.tulis) { if (e.basi || Date.now() - e.t > this.SEGAR) this.jaringan(a, p, k, true); return Promise.resolve(e.d); } return this.jaringan(a, p, k, false); },
  jaringan(a, p, k, latar) {
    if (this.jalan[k]) return this.jalan[k]; const m = this.masa;
    const pr = new Promise((ok, gagal) => { if (!this.antre) { this.antre = []; setTimeout(() => this.kirimAntre(), 0); } this.antre.push({ a, p: p || {}, ok, gagal, latar }); }).then(d => { delete this.jalan[k]; if (m !== this.masa && latar) return d; const l = this.c[k], h = sidik(d); this.c[k] = { d, t: Date.now(), h }; this.simpan(); if (latar && l && l.h !== h && this.dipakai[k]) Rute.diam(); return d; }, e => { delete this.jalan[k]; if (latar) return null; throw e; });
    return this.jalan[k] = pr;
  },
  async kirimAntre() {
    const q = this.antre; this.antre = null;
    while (q.length) { const b = q.splice(0, 10), diam = b.every(x => x.latar);
      if (b.length === 1) { API.panggil(b[0].a, b[0].p, { diam }).then(b[0].ok, b[0].gagal); continue; }
      API.panggil('batch', { calls: b.map(x => ({ action: x.a, payload: x.p })) }, { diam }).then(h => b.forEach((x, i) => { const r = h[i] || {}; if (r.tokenBaru) Sesi.simpanToken(r.tokenBaru); if (r.ok) return x.ok(r.data); const e = r.error || {}; if (e.code === 'AUTH_REQUIRED') Sesi.berakhir(e.message); x.gagal(new ApiError(e.code, e.message)); }), e => b.forEach(x => x.gagal(e))); }
  },
  isi(minta, hasil) { (hasil || []).forEach((r, i) => { const q = minta[i]; if (r && r.ok && q) this.c[this.k(q[0], q[1])] = { d: r.data, t: Date.now(), h: sidik(r.data) }; }); this.simpan(); },
  setelahTulis(minta, hasil) { this.masa++; Object.values(this.c).forEach(e => { e.basi = true; e.tulis = true; }); this.isi(minta || [], hasil); Kerangka.segar(); },
  /* perubahan langsung terlihat sebelum server menjawab; dikembalikan bila gagal */
  lokal(a, fn) { const e = this.c[this.k(a)]; if (!e) return () => { }; const lama = JSON.stringify(e.d); fn(e.d); e.h = sidik(e.d); return () => { e.d = JSON.parse(lama); e.h = sidik(e.d); }; },
  ada(a, p) { const e = this.c[this.k(a, p)]; return e && !e.tulis ? e.d : null; },
  siapkan(daftar, segera) { const f = () => daftar.forEach(([a, p]) => { const k = this.k(a, p); if (!this.c[k] && !this.jalan[k]) this.jaringan(a, p, k, true); }); segera ? f() : (window.requestIdleCallback || (g => setTimeout(g, 700)))(f, { timeout: 2500 }); },
  simpan: nunda(() => { try { const o = {}; Object.entries(Data.c).filter(([k]) => !k.startsWith('gambar.')).sort((a, b) => b[1].t - a[1].t).slice(0, 25).forEach(([k, v]) => o[k] = v); sessionStorage.setItem('rm_data', JSON.stringify({ u: Sesi.me && Sesi.me.id, o })); } catch (e) { } }, 900),
  pulih() { try { const x = JSON.parse(sessionStorage.getItem('rm_data') || 'null'); if (x && Sesi.me && x.u === Sesi.me.id) Object.entries(x.o).forEach(([k, v]) => { v.basi = true; v.tulis = false; this.c[k] = v; }); } catch (e) { } },
  bersih() { this.c = {}; this.jalan = {}; this.masa++; try { sessionStorage.removeItem('rm_data'); } catch (e) { } }
};
const Q = (a, p, o) => Data.ambil(a, p, o), T = (a, p, o) => API.panggil(a, p, o);

/* ================= SESI ================= */
const Sesi = {
  token: '', me: null,
  gudang() { try { return localStorage.getItem('rm_sesi') ? localStorage : sessionStorage; } catch (e) { return null; } },
  muat() { try { const x = JSON.parse(this.gudang().getItem('rm_sesi') || 'null'); if (x) { this.token = x.t; this.me = x.me; } } catch (e) { } return !!this.token; },
  simpan(token, me, ingat) { this.token = token; this.me = me; try { localStorage.removeItem('rm_sesi'); sessionStorage.removeItem('rm_sesi'); (ingat ? localStorage : sessionStorage).setItem('rm_sesi', JSON.stringify({ t: token, me })); } catch (e) { } },
  simpanToken(t) { this.token = t; try { this.gudang().setItem('rm_sesi', JSON.stringify({ t, me: this.me })); } catch (e) { } },
  hapus() { this.token = ''; this.me = null; try { localStorage.removeItem('rm_sesi'); sessionStorage.removeItem('rm_sesi'); } catch (e) { } Data.bersih(); },
  berakhir(m) { if (!this.token) return; this.hapus(); layarMasuk(m || 'Sesi berakhir. Silakan masuk lagi.'); },
  owner() { return this.me && this.me.peran === 'Owner'; }
};

/* ================= KOMPONEN ================= */
let tKabar; function kabar(t, jenis = '', aksi) { const k = $('#kabar'); k.className = 'kabar ' + jenis; k.innerHTML = `<span>${esc(t)}</span>${aksi ? `<button type="button">${esc(aksi.t)}</button>` : ''}`; if (aksi) $('button', k).onclick = () => { k.hidden = true; aksi.fn(); }; k.hidden = false; clearTimeout(tKabar); tKabar = setTimeout(() => k.hidden = true, aksi ? 8000 : jenis === 'buruk' ? 6000 : 3500); }
const galat = e => { if (e && e.code !== 'AUTH_REQUIRED') kabar(e.message || 'Terjadi kesalahan.', 'buruk'); };
function dialog({ judul, isi, kaki = '', lebar = '' }) {
  const d = document.createElement('dialog'); d.className = 'dlg ' + lebar; d.innerHTML = `<div class="dlg-dalam"><header><h2>${esc(judul)}</h2><button type="button" class="polos" data-tutup aria-label="Tutup">${ik('x')}</button></header><div class="dlg-isi">${isi}</div>${kaki ? `<footer>${kaki}</footer>` : ''}</div>`;
  document.body.append(d); d.showModal(); const tutup = () => { d.close(); }; d.addEventListener('close', () => setTimeout(() => d.remove(), 0)); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-tutup]')) tutup(); }); return { el: d, tutup };
}
const tanya = (html, { judul = 'Yakin?', ok = 'Ya', bahaya = false } = {}) => new Promise(y => { const p = dialog({ judul, isi: `<div class="teks-tanya">${html}</div>`, kaki: `<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn ${bahaya ? 'merah' : 'utama'}" data-ya>${esc(ok)}</button>`, lebar: 'kecil' }); let h = false; $('[data-ya]', p.el).onclick = () => { h = true; p.tutup(); }; p.el.addEventListener('close', () => y(h)); });
async function sibuk(btn, fn) { if (btn.disabled) return; const h = btn.innerHTML, l = btn.offsetWidth; btn.disabled = true; btn.style.minWidth = l + 'px'; btn.innerHTML = '<i class="putar" aria-hidden="true"></i>' + esc(btn.dataset.tunggu || 'Menyimpan'); try { return await fn(); } catch (e) { galat(e); throw e; } finally { btn.disabled = false; btn.innerHTML = h; btn.style.minWidth = ''; } }
/* isian berlabel dengan tempat pesan salah */
/* hitungan huruf: teks tempelan yang kepanjangan dipotong peramban tanpa pesan, jadi diberi tahu di sini */
document.addEventListener('input', e => { const t = e.target, s = t.tagName === 'TEXTAREA' && t.maxLength > 0 && t.nextElementSibling; if (!s || !s.matches('.sisa-h')) return; const p = t.value.length >= t.maxLength; s.textContent = `${t.value.length} dari ${t.maxLength} huruf` + (p ? '. Lebihnya tidak ikut, ringkas dulu' : ''); s.classList.toggle('penuh', p); });
function ruas(n, label, o = {}) {
  const id = 'r-' + n, v = o.v == null ? '' : o.v, at = `id="${id}" name="${n}" ${o.maks ? `maxlength="${o.maks}"` : ''} aria-describedby="s-${n}"`; let i;
  if (o.t === 'area') i = `<textarea ${at} rows="${o.baris || 3}" placeholder="${esc(o.contoh || '')}">${esc(v)}</textarea>${o.maks ? `<small class="sisa-h">${v.length} dari ${o.maks} huruf</small>` : ''}`;
  else if (o.t === 'pilih') i = `<select ${at}>${o.opsi.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
  else if (o.t === 'saklar') return `<div class="ruas saklar-r" data-r="${n}"><div><label for="${id}">${esc(label)}</label>${o.ket ? `<small>${o.ket}</small>` : ''}</div><label class="saklar"><input type="checkbox" ${at} ${v === 'ya' || v === true ? 'checked' : ''}><span></span></label><p class="salah" id="s-${n}" hidden></p></div>`;
  else if (o.t === 'daftar') i = `<div class="keping" data-daftar="${n}"><div class="keping-isi"></div><div class="keping-baru"><input id="${id}" maxlength="${o.maks || 40}" placeholder="${esc(o.contoh || 'Ketik lalu Enter')}"><button type="button" class="btn">${ik('plus')}Tambah</button></div><input type="hidden" name="${n}" value="${esc(Array.isArray(v) ? v.join('|') : v)}"></div>`;
  else i = `<input ${at} type="${o.t || 'text'}" value="${esc(v)}" placeholder="${esc(o.contoh || '')}" ${o.auto ? `autocomplete="${o.auto}"` : 'autocomplete="off"'}>`;
  return `<div class="ruas" data-r="${n}"><label for="${id}">${esc(label)}</label>${o.ket ? `<small>${o.ket}</small>` : ''}${i}<p class="salah" id="s-${n}" role="alert" hidden></p></div>`;
}
function hidupkanDaftar(akar) {
  $$('[data-daftar]', akar).forEach(w => { const h = $('[type=hidden]', w), i = $('.keping-baru input', w), g = () => { const a = h.value.split('|').filter(Boolean); $('.keping-isi', w).innerHTML = a.map((x, n) => `<span class="keping-1">${esc(x)}<button type="button" data-buang="${n}" aria-label="Hapus ${esc(x)}">${ik('x')}</button></span>`).join('') || '<em>Belum ada isi</em>'; };
    const tambah = () => { const v = i.value.trim().replace(/^[-*•]?\s*\[[ xX]?\]\s*/, '').replace(/\|/g, ' '); if (!v) return; const a = h.value.split('|').filter(Boolean); if (!a.some(x => x.toLowerCase() === v.toLowerCase())) a.push(v); h.value = a.join('|'); i.value = ''; g(); h.dispatchEvent(new Event('input', { bubbles: true })); i.focus(); };
    i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); tambah(); } }); i.addEventListener('change', tambah); $('.keping-baru button', w).onclick = tambah;
    w.addEventListener('click', e => { const b = e.target.closest('[data-buang]'); if (!b) return; const a = h.value.split('|').filter(Boolean); a.splice(+b.dataset.buang, 1); h.value = a.join('|'); g(); h.dispatchEvent(new Event('input', { bubbles: true })); }); g(); });
}
const kumpul = f => { const o = {}; $$('[name]', f).forEach(e => o[e.name] = e.type === 'checkbox' ? (e.checked ? 'ya' : 'tidak') : e.value); return o; };
function tandai(f, fields) { $$('[data-r]', f).forEach(r => { const p = $('.salah', r), t = (fields || {})[r.dataset.r]; r.classList.toggle('keliru', !!t); if (p) { p.textContent = t || ''; p.hidden = !t; } }); const x = $('.keliru input,.keliru textarea,.keliru select', f); if (x) { x.focus(); x.scrollIntoView({ block: 'center' }); } }
/* urutkan dengan seret (mouse dan jari) atau panah keyboard pada gagangnya */
function bisaUrut(wadah, sel, selesai) {
  wadah.addEventListener('pointerdown', e => { const g = e.target.closest('.gagang'); if (!g) return; e.preventDefault(); const b = g.closest(sel); b.classList.add('diseret'); let pindah = false; g.setPointerCapture(e.pointerId);
    const gerak = ev => { const t = $$(sel, wadah).filter(x => x !== b && x.offsetParent).find(x => { const r = x.getBoundingClientRect(); return ev.clientY > r.top && ev.clientY < r.bottom; }); if (!t) return; const r = t.getBoundingClientRect(), s = $$(sel, wadah), kebawah = s.indexOf(t) > s.indexOf(b); if (kebawah ? ev.clientY > r.top + r.height * .5 : ev.clientY < r.top + r.height * .5) { const i = s.indexOf(b), j = s.indexOf(t); if (kebawah) s.slice(i + 1, j + 1).forEach(x => b.before(x)); else s.slice(j, i).reverse().forEach(x => b.after(x)); pindah = true; }     /* yang diseret tidak dipindah di DOM supaya sentuhan tidak terputus */ };
    const lepas = () => { b.classList.remove('diseret'); g.removeEventListener('pointermove', gerak); g.removeEventListener('pointerup', lepas); g.removeEventListener('pointercancel', lepas); if (pindah) selesai($$(sel, wadah).map(x => x.dataset.id)); };
    g.addEventListener('pointermove', gerak); g.addEventListener('pointerup', lepas); g.addEventListener('pointercancel', lepas); });
  wadah.addEventListener('keydown', e => { const g = e.target.closest('.gagang'); if (!g || !['ArrowUp', 'ArrowDown'].includes(e.key)) return; e.preventDefault(); const b = g.closest(sel), t = e.key === 'ArrowUp' ? b.previousElementSibling : b.nextElementSibling; if (!t) return; e.key === 'ArrowUp' ? t.before(b) : t.after(b); g.focus(); selesai($$(sel, wadah).map(x => x.dataset.id)); });
}
const GAGANG = `<button type="button" class="gagang" aria-label="Pindahkan urutan. Seret, atau tekan panah atas dan bawah">${ik('grip-vertical')}</button>`;

/* ================= FORMAT ================= */
const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], WIB = 7 * 36e5;
const wib = t => new Date((typeof t === 'number' ? t : Date.parse(t)) + WIB), angka = n => Number(n || 0).toLocaleString('id-ID');
const tgl = t => { if (!t) return ''; const d = wib(t); return isNaN(d) ? '' : `${d.getUTCDate()} ${BLN[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}`; }, jamnya = t => { const d = wib(t); return isNaN(d) ? '' : `${String(d.getUTCHours()).padStart(2, '0')}.${String(d.getUTCMinutes()).padStart(2, '0')}`; }, tglJam = t => t ? `${tgl(t)}, ${jamnya(t)}` : '';
const blnKunci = t => { const d = wib(t); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`; }, blnNama = k => `${BLN[+k.slice(5) - 1]} ${k.slice(0, 4)}`, blnGeser = (k, n) => { const d = new Date(Date.UTC(+k.slice(0, 4), +k.slice(5) - 1 + n, 1)); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`; };
const lalu = t => { const m = Math.max(0, (Date.now() - Date.parse(t)) / 6e4); return m < 1 ? 'baru saja' : m < 60 ? `${Math.floor(m)} menit lalu` : m < 1440 ? `${Math.floor(m / 60)} jam lalu` : m < 43200 ? `${Math.floor(m / 1440)} hari lalu` : tgl(t); };
const waRapi = v => { let s = String(v).replace(/\D/g, ''); if (s[0] === '0') s = '62' + s.slice(1); return s; }, waTampil = v => '+' + String(v).replace(/^(62)(\d{3})(\d{4})(\d+)$/, '$1 $2-$3-$4');
const pilStatus = s => `<span class="pil ${s}">${s}</span>`, pilKat = k => `<span class="pil k-${k}">${k}</span>`;

/* ================= ROUTER ================= */
const Halaman = {}, HST = {};
const Rute = {
  seq: 0, id: '', q: {}, urai() { const [p, s] = location.hash.replace(/^#\/?/, '').split('?'), [id, ...sub] = p.split('/'), q = Object.fromEntries(new URLSearchParams(s || '')); q.sub = decodeURIComponent(sub.join('/')); return { id: Halaman[id] && Kerangka.boleh(id) ? id : 'ringkasan', q }; },
  async tampil(o = {}) {
    const n = ++this.seq, { id, q } = this.urai(), H = Halaman[id], pindah = id !== this.id || q.sub !== this.q.sub, isi = $('#isi'); this.id = id; this.q = q; Data.dipakai = {}; Kerangka.aktif(id);
    const judul = typeof H.judul === 'function' ? H.judul(q) : H.judul; $('#judul').textContent = judul; document.title = judul + ', admin RM Digital Studio';
    const kr = pindah && !o.diam ? setTimeout(() => { if (n === this.seq) { isi.innerHTML = KERANGKA_MUAT[H.kerangka || 'kartu']; scrollTo(0, 0); } }, 90) : 0; if (!pindah && !o.diam) isi.classList.add('redup');
    const el = document.createElement('div'); el.className = 'hal'; const ctx = { el, q, basi: () => n !== this.seq, nanti: [] };
    try { const d = await Promise.all((H.muat ? H.muat(q) : []).map(x => Q(x[0], x[1], { paksa: o.paksa }))); if (ctx.basi()) return clearTimeout(kr); await H.gambar(ctx, d); if (ctx.basi()) return clearTimeout(kr); }
    catch (e) { clearTimeout(kr); if (ctx.basi() || e.code === 'AUTH_REQUIRED') return; console.error(e); el.innerHTML = kosong('triangle-alert', 'Data belum bisa dimuat', esc(e.message), `<button type="button" class="btn utama" data-ulang>Coba lagi</button>`); $('[data-ulang]', el).onclick = () => this.tampil({ paksa: true }); }
    clearTimeout(kr); isi.classList.remove('redup'); const y = scrollY; isi.replaceChildren(el); if (pindah && !o.diam) { el.classList.add('masuk'); scrollTo(0, 0); } else scrollTo(0, y); ctx.nanti.forEach(f => f()); const tb = $('.tabs [aria-selected=true]', el); if (tb) { const w = tb.parentNode; w.scrollLeft = tb.offsetLeft - (w.clientWidth - tb.offsetWidth) / 2; }
  },
  diam: nunda(() => { if (!Sesi.token) return; Kerangka.segar(); const a = document.activeElement; if ($('dialog[open]') || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#isi').contains(a)) || $('#isi form.kotor')) return; Rute.tampil({ diam: true }); }, 120),
  ke(h) { if (location.hash === h) this.tampil(); else location.hash = h; }
};
const kosong = (i, j, t, aksi = '') => `<div class="kosong">${ik(i)}<h3>${j}</h3><p>${t}</p>${aksi}</div>`, tulang = (n, h) => `<i class="tulang" style="height:${h}px"></i>`.repeat(n);
const KERANGKA_MUAT = { kartu: `<div class="hal"><div class="kartu5">${tulang(5, 118)}</div><div class="kisi3">${tulang(3, 290)}</div></div>`, tabel: `<div class="hal">${tulang(1, 46)}<div class="tulang-tabel">${tulang(8, 54)}</div></div>`, form: `<div class="hal kolom2">${tulang(2, 420)}</div>` };
addEventListener('hashchange', () => { if (Sesi.token) Rute.tampil(); });
/* ambil lebih dulu saat kursor atau jari mendekati menu */
const niat = {}; ['pointerover', 'touchstart', 'focusin'].forEach(ev => document.addEventListener(ev, e => { const a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.token) return; const [p] = a.getAttribute('href').slice(2).split('?'), [id, sub] = p.split('/'), H = Halaman[id]; if (!H || !H.muat || Date.now() - (niat[p] || 0) < 3e4) return; niat[p] = Date.now(); Data.siapkan(H.muat({ sub: sub || '' }), true); }, { passive: true }));

/* ================= KERANGKA ================= */
const MENU = [['ringkasan', 'Ringkasan', 'layout-dashboard'], ['request', 'Request', 'inbox'], ['produk', 'Produk', 'package'], ['isi', 'Isi Halaman', 'file-text'], ['laporan', 'Laporan', 'chart-column'], ['pengaturan', 'Pengaturan', 'settings', 1]]; /*ikon:layout-dashboard inbox package file-text chart-column settings*/
const Kerangka = {
  boleh: id => !['pengaturan', 'laporan'].includes(id) || Sesi.owner(), boot: () => (Data.c['auth.boot|{}'] || {}).d || {},
  gambar() {
    const m = MENU.filter(x => this.boleh(x[0])), t = x => `<a href="#/${x[0]}" data-m="${x[0]}">${ik(x[2])}<span>${x[1]}</span>${x[0] === 'request' ? '<b class="lencana" hidden></b>' : ''}</a>`;
    $('#app').innerHTML = `<a class="lompat" href="#isi">Langsung ke isi</a><aside class="sisi"><div class="merek"><img src="../img/tanda-putih.png" width="50" height="30" alt=""><div><b>RM Digital Studio</b><span>Panel admin</span></div></div><nav aria-label="Menu">${m.map(t).join('')}</nav><button type="button" class="keluar" data-keluar>${ik('log-out')}<span>Keluar</span></button></aside>
    <div class="utama-w"><header class="atas"><h1 id="judul"></h1><a class="btn" id="bukaSitus" target="_blank" rel="noopener" href="../">${ik('external-link')}<span>Buka situs</span></a>${Sesi.owner() ? `<button type="button" class="btn utama" id="terbit">${ik('upload')}<span>Terbitkan</span><b class="hitung" hidden></b></button>` : ''}<button type="button" class="orang" id="orang" aria-haspopup="menu" aria-label="Akun ${esc(Sesi.me.nama)}"><i>${esc(Sesi.me.nama.slice(0, 1).toUpperCase())}</i><span>${esc(Sesi.me.nama)}</span></button></header><main id="isi" tabindex="-1"></main></div>
    <nav class="bawah" aria-label="Menu bawah">${m.slice(0, 3).map(t).join('')}<button type="button" id="lain">${ik('ellipsis')}<span>Lainnya</span></button></nav>`;
    $('#orang').onclick = menuAkun; $('#lain').onclick = () => { const p = dialog({ judul: 'Menu lain', lebar: 'lembar', isi: `<div class="menu-lain">${m.slice(3).map(t).join('')}<button type="button" data-akun>${ik('circle-user')}<span>Akun saya</span></button><button type="button" data-keluar>${ik('log-out')}<span>Keluar</span></button></div>` }); p.el.addEventListener('click', e => { if (e.target.closest('a,button')) p.tutup(); if (e.target.closest('[data-akun]')) menuAkun(); }); };
    const tb = $('#terbit'); if (tb) tb.onclick = dialogTerbit; this.segar();
  },
  segar() { if (!$('#judul')) return; const b = this.boot(), r = Data.ada('request.list'), n = r ? r.filter(x => x.status === 'Baru').length : b.baru || 0; $$('.lencana').forEach(x => { x.textContent = n; x.hidden = !n; x.title = n + ' request baru'; }); const h = $('.hitung'), s = Data.ada('terbit.status'), j = s ? s.perubahan.length : (b.terbit || {}).jumlah || 0; if (h) { h.textContent = j; h.hidden = !j; $$('.jml-p').forEach(x => x.textContent = j); } if (b.situs) $('#bukaSitus').href = b.situs; },
  aktif(id) { $$('[data-m]').forEach(a => a.dataset.m === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); const l = $('#lain'); if (l) l.classList.toggle('kini', MENU.findIndex(x => x[0] === id) > 2); }
};
document.addEventListener('click', async e => { if (e.target.closest('[data-keluar]')) { if (await tanya('Kamu perlu masuk lagi untuk membuka panel ini.', { judul: 'Keluar dari panel?', ok: 'Keluar' })) { Sesi.hapus(); layarMasuk(); } } });
function menuAkun() {
  const p = dialog({ judul: 'Akun saya', lebar: 'kecil', isi: `<p class="akun-ket"><b>${esc(Sesi.me.nama)}</b><br>${esc(Sesi.me.email)}, ${esc(Sesi.me.peran)}</p><form id="fSandi" novalidate>${ruas('lama', 'Kata sandi sekarang', { t: 'password', auto: 'current-password' })}${ruas('baru', 'Kata sandi baru', { t: 'password', auto: 'new-password', ket: 'Minimal 10 karakter, ada huruf dan angka' })}<button class="btn utama penuh">Ganti kata sandi</button></form><button type="button" class="btn penuh" id="semuaKeluar">Keluarkan semua perangkat</button>` });
  $('#fSandi', p.el).onsubmit = e => { e.preventDefault(); const f = e.target, d = kumpul(f); tandai(f, {}); sibuk($('button', f), async () => { try { const r = await T('auth.sandi', Object.assign(d, { ingat: !!localStorage.getItem('rm_sesi') })); Sesi.simpanToken(r.token); p.tutup(); kabar(r.pesan, 'baik'); } catch (x) { tandai(f, x.fields); throw x; } }).catch(() => { }); };
  $('#semuaKeluar', p.el).onclick = async () => { if (!await tanya('Semua perangkat, termasuk yang ini, harus masuk lagi.', { judul: 'Keluarkan semua perangkat?', ok: 'Keluarkan' })) return; try { await T('auth.keluarSemua'); p.tutup(); Sesi.hapus(); layarMasuk('Semua perangkat sudah dikeluarkan.'); } catch (x) { galat(x); } };
}

/* ================= MASUK ================= */
function layarMasuk(pesan) {
  $$('dialog').forEach(d => d.remove()); document.title = 'Masuk, admin RM Digital Studio';
  $('#app').innerHTML = `<main class="masuk-w"><form class="masuk-k" id="fMasuk" novalidate><img src="../img/tanda.png" width="70" height="42" alt=""><h1>Masuk ke panel admin</h1>${SIAP ? '' : '<p class="pita buruk">Alamat server belum diisi. Isi GAS_URL di js/config.js.</p>'}<p class="pita" id="pMasuk" role="alert" ${pesan ? '' : 'hidden'}>${esc(pesan || '')}</p>${ruas('email', 'Email', { t: 'email', auto: 'username' })}<div class="ruas" data-r="sandi"><label for="r-sandi">Kata sandi</label><div class="intip"><input id="r-sandi" name="sandi" type="password" autocomplete="current-password"><button type="button" aria-label="Tampilkan kata sandi" aria-pressed="false">${ik('eye')}</button></div></div><label class="centang"><input type="checkbox" name="ingat"><span>Tetap masuk 14 hari di perangkat ini</span></label><button class="btn utama penuh" data-tunggu="Memeriksa">Masuk</button><p class="kecil-redup">Lupa kata sandi? Jalankan resetSandiOwner di Apps Script.</p></form></main>`;
  if (SIAP && !window.RM_TIRUAN) fetch(URL_API + '?w=1', { mode: 'no-cors' }).catch(() => { });     // membangunkan server selagi mengetik
  const f = $('#fMasuk'), i = $('#r-sandi'), m = $('.intip button'); m.onclick = () => { const b = i.type === 'password'; i.type = b ? 'text' : 'password'; m.setAttribute('aria-pressed', b); m.innerHTML = ik(b ? 'eye-off' : 'eye'); }; (window.RM_AWAL || (() => { }))(f); if (!('ontouchstart' in window)) $('#r-email').focus();
  f.onsubmit = e => { e.preventDefault(); const d = kumpul(f), p = $('#pMasuk'); p.hidden = true;
    sibuk($('.btn.utama', f), async () => { Data.bersih(); const { id, q } = Rute.urai(), s = [['auth.boot', {}]].concat(Halaman[id].muat ? Halaman[id].muat(q) : []).slice(0, 6);
      try { const r = await API.panggil('auth.login', { email: d.email, sandi: d.sandi, ingat: d.ingat === 'ya' }, { lengkap: true, sesudah: s }); Sesi.simpan(r.data.token, r.data.me, d.ingat === 'ya'); Data.isi(s, r.sesudah); mulaiAdmin(); }
      catch (x) { p.textContent = x.message; p.className = 'pita buruk'; p.hidden = false; $('#r-sandi') && $('#r-sandi').select(); } }); };
}
function mulaiAdmin() { Kerangka.gambar(); Rute.id = ''; Rute.tampil(); setTimeout(() => Data.siapkan([].concat(...['ringkasan', 'request', 'produk', 'isi'].concat(Sesi.owner() ? 'pengaturan' : []).map(x => Halaman[x].muat({ sub: '' })))), 600); }
