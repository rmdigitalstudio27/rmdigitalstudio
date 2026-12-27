/* teknologi.js: "Di balik webmu". Pengunjung mengubah status di HP contoh, menekan Simpan, lalu melihat datanya berjalan:
   diisi (HTML, CSS, JavaScript) > diproses (Apps Script) > disimpan (Google Sheets atau Supabase) > dibaca (rekap, WhatsApp).
   Nama dan angkanya contoh. Laptop: empat panel berjajar. HP: satu panel yang bergeser mengikuti data. */
(() => {
'use strict';
const S = document.querySelector('#teknologi'); if (!S) return;
const $ = (s, r = S) => r.querySelector(s), $$ = (s, r = S) => [...r.querySelectorAll(s)], ik = window.IK, tenang = matchMedia('(prefers-reduced-motion:reduce)'), tidur = t => new Promise(y => setTimeout(y, t));
/*ikon:smartphone file-code-2 sheet chart-column check-check circle-check message-circle database*/
const CONTOH = [
  { k: 'Sekolah', j: 'Absensi 7B', f: 'simpanAbsen', st: ['Hadir', 'Izin', 'Sakit'], d: [['Aulia', 0], ['Bagas', 0], ['Citra', 1], ['Dimas', 0]], u: 'siswa hadir' },
  { k: 'Usaha', j: 'Cek stok', f: 'simpanStok', st: ['Aman', 'Menipis', 'Habis'], d: [['Buku tulis', 0], ['Pulpen', 1], ['Map', 0], ['Spidol', 2]], u: 'barang aman' },
  { k: 'Komunitas', j: 'Iuran RT 04', f: 'simpanIuran', st: ['Lunas', 'Cicil', 'Belum'], d: [['Pak Joko', 0], ['Bu Rani', 0], ['Pak Asep', 2], ['Bu Tuti', 1]], u: 'warga lunas' }
];
const LANGKAH = ['Data diterima', 'Nama dicocokkan', 'Rekap dihitung', 'Dikirim ke penyimpanan'], SIMPUL = $$('.tk-simpul button'), P = $$('.tk-p'), rel = $('.tk-rel'), sv = $('.tk-kabel'), NS = 'http://www.w3.org/2000/svg';
let c = CONTOH[0], d = [], kini = 0, giliran = 0, sudah = false, seg = [], simpanan = 0;
const lebar = () => innerWidth >= 1000, hitung = () => c.st.map((_, i) => d.filter(x => x[1] === i).length);

/* ---------- isi panel ---------- */
function hp() { $('.tk-hp header b').textContent = c.j; $('.tk-hp ul').innerHTML = d.map((x, i) => `<li><button type="button" data-baris="${i}" aria-label="${x[0]}, ${c.st[x[1]]}. Ketuk untuk mengubah"><span>${x[0]}</span><i data-s="${x[1]}">${c.st[x[1]]}</i></button></li>`).join(''); }
function mesin(n) { $('.tk-kode code').innerHTML = `<b>function</b> ${c.f}(data) {\n  <b>const</b> rekap = hitung(data);\n  lembar.tambah(data);\n}`; $('.tk-log').innerHTML = LANGKAH.map((t, i) => `<li class="${i < n ? 'ada' : ''}">${ik('circle-check')}${i === 3 && simpanan ? 'Dikirim ke Supabase' : i === 3 ? 'Dikirim ke Sheets' : t}</li>`).join(''); }
function lembar(n, jam) { $('.tk-tabel caption').textContent = c.j; $('.tk-tabel tbody').innerHTML = [0, 1, 2, 3].map(i => i < n ? `<tr class="ada"><th>${i + 2}</th><td>${jam}</td><td>${d[i][0]}</td><td><i data-s="${d[i][1]}">${c.st[d[i][1]]}</i></td></tr>` : `<tr><th>${i + 2}</th><td></td><td></td><td></td></tr>`).join(''); }
function hasil(ada) {
  const n = hitung(), r = $('.tk-hasil'); r.classList.toggle('ada', ada); $('.tk-angka b', r).textContent = ada ? n[0] : '–'; $('.tk-angka span', r).textContent = `dari ${d.length} ${c.u}`;
  $('.tk-batang', r).innerHTML = c.st.map((s, i) => `<i data-s="${i}" style="flex-grow:${ada ? n[i] : 0}"></i>`).join(''); $('.tk-ket', r).innerHTML = c.st.map((s, i) => `<li><i data-s="${i}"></i>${s} <b>${ada ? n[i] : ''}</b></li>`).join('');
  const sb = c.st.slice(1).map((s, i) => { const o = d.filter(x => x[1] === i + 1).map(x => x[0]); return o.length ? `${s}: ${o.join(', ')}` : ''; }).filter(Boolean); $('.tk-wa p', r).innerHTML = `<b>${c.j}</b><br>${n[0]} dari ${d.length} ${c.u}.${sb.length ? '<br>' + sb.join('<br>') : ''}`;
}
const jam = () => new Date().toTimeString().slice(0, 5).replace(':', '.');
function siap(ke) { giliran++; c = CONTOH[ke]; d = c.d.map(x => [...x]); $$('#tkPilih button').forEach((b, i) => b.setAttribute('aria-pressed', i === ke)); hp(); mesin(0); lembar(0); hasil(false); tombol('Simpan'); bersih(); }
const tombol = (t, y) => { const b = $('[data-simpan]'); b.textContent = t; b.disabled = !!y; };

/* ---------- kabel ---------- */
function kabel() {
  const r0 = sv.getBoundingClientRect(); if (!r0.width) return; const T = SIMPUL.map(b => { const r = $('span', b).getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top + r.height / 2]; }); sv.setAttribute('viewBox', `0 0 ${r0.width} ${r0.height}`);
  const lk = lebar() ? 30 : 11; $$('path', sv).forEach(p => { const i = +p.dataset.i, a = T[i], b = T[i + 1], g = (i % 2 ? -1 : 1) * lk, m = (b[0] - a[0]) / 3; p.setAttribute('d', `M${a[0]} ${a[1]}C${a[0] + m} ${a[1] + g} ${b[0] - m} ${b[1] - g} ${b[0]} ${b[1]}`); }); seg = $$('.tk-isi', sv);
}
const bersih = () => { seg.forEach(p => p.style.strokeDashoffset = 1); $$('circle', sv).forEach(x => x.remove()); SIMPUL.forEach((b, i) => b.classList.toggle('lewat', false)); };
/* empat titik data (satu per baris) menyusuri kabel berurutan */
function terbang(i, id) {
  if (tenang.matches) { seg[i].style.strokeDashoffset = 0; return Promise.resolve(); }
  return new Promise(ok => {
    const p = seg[i], n = p.getTotalLength(), L = 640, J = 85, B = d.map(() => { const o = document.createElementNS(NS, 'circle'); o.setAttribute('r', lebar() ? 7 : 5.5); sv.append(o); return o; }), t0 = performance.now(); let mati = false; const usai = () => { if (mati) return; mati = true; B.forEach(o => o.remove()); ok(); };
    const f = t => { if (id !== giliran) return usai(); t -= t0; B.forEach((o, k) => { let u = Math.min(1, Math.max(0, (t - k * J) / L)); u = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; const q = p.getPointAtLength(u * n); o.setAttribute('cx', q.x); o.setAttribute('cy', q.y); o.style.opacity = u > 0 && u < 1 ? 1 : 0; if (!k) p.style.strokeDashoffset = 1 - u; }); if (t < L + J * (B.length - 1)) requestAnimationFrame(f); else usai(); };
    requestAnimationFrame(f); setTimeout(usai, L + J * 4 + 900);
  });
}

/* ---------- jalannya data ---------- */
function ke(i, geser = true) { kini = i; SIMPUL.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); P.forEach((p, k) => p.classList.toggle('kini', k === i)); if (geser && !lebar()) rel.scrollTo({ left: P[i].offsetLeft - (rel.clientWidth - P[i].offsetWidth) / 2, behavior: tenang.matches ? 'instant' : 'smooth' }); }
async function jalan() {
  const id = ++giliran, ok = () => id === giliran, w = tenang.matches ? 0 : 1; bersih(); mesin(0); lembar(0); hasil(false); tombol('Menyimpan…', true); ke(0); SIMPUL[0].classList.add('lewat'); await tidur(260 * w); if (!ok()) return;
  await terbang(0, id); if (!ok()) return; SIMPUL[1].classList.add('lewat'); ke(1); for (let i = 1; i < 5; i++) { await tidur(250 * w); if (!ok()) return; $$('.tk-log li')[i - 1].classList.add('ada'); } await tidur(320 * w); if (!ok()) return;
  await terbang(1, id); if (!ok()) return; SIMPUL[2].classList.add('lewat'); ke(2); const j = jam(); for (let i = 1; i < 5; i++) { await tidur(210 * w); if (!ok()) return; const n = $$('.tk-tabel tbody tr')[i - 1]; n.outerHTML = `<tr class="ada"><th>${i + 1}</th><td>${j}</td><td>${d[i - 1][0]}</td><td><i data-s="${d[i - 1][1]}">${c.st[d[i - 1][1]]}</i></td></tr>`; } await tidur(380 * w); if (!ok()) return;
  await terbang(2, id); if (!ok()) return; SIMPUL[3].classList.add('lewat'); ke(3); hasil(true); tombol('Simpan lagi'); $('#tkKabar').textContent = `${c.j} tersimpan. ${hitung()[0]} dari ${d.length} ${c.u}.`;
}
S.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; sudah = true; const x = b.dataset;
  if (x.jalur) { siap(+x.jalur); ke(0); return; }
  if (x.baris) { if ($('[data-simpan]').disabled) return; const r = d[x.baris]; r[1] = (r[1] + 1) % c.st.length; giliran++; hp(); tombol('Simpan'); $(`[data-baris="${x.baris}"]`).focus({ preventScroll: true }); return; }
  if ('simpan' in x) return jalan();
  if (x.tk) return ke(+x.tk);
  if (x.gudang) { simpanan = +x.gudang; $$('[data-gudang]').forEach(q => q.setAttribute('aria-pressed', q === b)); $('.tk-lembar').classList.toggle('supa', !!simpanan); $('[data-tek]').textContent = simpanan ? 'Supabase' : 'Google Sheets'; $('[data-guna]').textContent = simpanan ? 'Pilihan kalau datanya sudah banyak.' : 'Tersimpan di akunmu sendiri, bisa kamu buka kapan saja.'; $$('.tk-log li')[3].lastChild.textContent = simpanan ? 'Dikirim ke Supabase' : 'Dikirim ke Sheets'; }
});
/* HP: menggeser panel dengan jari ikut memindahkan simpul yang menyala */
let tg = 0; rel.addEventListener('scroll', () => { clearTimeout(tg); tg = setTimeout(() => { if (lebar()) return; const m = rel.scrollLeft + rel.clientWidth / 2, i = P.reduce((a, p, k) => Math.abs(p.offsetLeft + p.offsetWidth / 2 - m) < Math.abs(P[a].offsetLeft + P[a].offsetWidth / 2 - m) ? k : a, 0); if (i !== kini) ke(i, false); }, 90); }, { passive: true });
/* laptop: panel miring halus mengikuti kursor */
S.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || tenang.matches) return; S.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); });
siap(0); kabel(); ke(0, false); new ResizeObserver(kabel).observe($('.tk')); if (document.fonts) document.fonts.ready.then(kabel);
if (tenang.matches) { mesin(4); lembar(4, jam()); hasil(true); seg.forEach(p => p.style.strokeDashoffset = 0); }
else new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); setTimeout(() => { if (!sudah) jalan(); }, 700); } }, { threshold: .55 }).observe($('.tk'));
})();
