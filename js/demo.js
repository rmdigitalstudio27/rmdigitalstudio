/* demo.js: enam contoh web kecil yang benar-benar bisa dipakai. Semua nama karangan, tidak ada yang dikirim atau disimpan.
   Menambah demo: buat satu isi di D dengan `awal`, `lihat`, dan `aksi`, lalu tambahkan kartunya di js/kertas.js. */
(function () {
'use strict';
/*ikon:arrow-left clipboard-check wallet calculator user-plus package users minus plus check trash-2 receipt*/
const $ = s => document.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), ik = window.IK, rb = n => Number(n).toLocaleString('id-ID'), P = window.RMK.P;
const IKON = { absen: 'clipboard-check', spp: 'wallet', nota: 'calculator', daftar: 'user-plus', stok: 'package', iuran: 'users' }, NAMA = { absen: 'Absensi', spp: 'SPP', nota: 'Kasir', daftar: 'Pendaftaran', stok: 'Stok barang', iuran: 'Iuran' };
const kotak = a => `<ul class="angka">${a.map(x => `<li class="${x[2] || ''}"><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ul>`;
const saring = (a, k) => `<div class="saring" role="group" aria-label="Saring">${a.map(x => `<button type="button" data-a="saring" data-v="${x}" aria-pressed="${x === k}">${x}</button>`).join('')}</div>`;
const bar = (n, t) => `<div class="batang" role="img" aria-label="${n} dari ${t}"><i style="transform:scaleX(${t ? n / t : 0})"></i></div>`;
const BLN = ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const D = {
  absen: {
    awal: () => ({ kelas: '7A', simpan: 0, d: { '7A': ['Aulia', 'Bagas', 'Citra', 'Dimas', 'Eka', 'Fajar', 'Gita', 'Hana'], '7B': ['Indra', 'Jihan', 'Kiki', 'Lutfi', 'Mira', 'Naufal', 'Oki', 'Putri'] }, h: {}, r: { Aulia: 100, Bagas: 92, Citra: 96, Dimas: 84, Eka: 100, Fajar: 76, Gita: 96, Hana: 88, Indra: 92, Jihan: 100, Kiki: 80, Lutfi: 96, Mira: 100, Naufal: 72, Oki: 88, Putri: 96 } }),
    lihat: s => { const n = s.d[s.kelas], j = k => n.filter(x => s.h[x] === k).length;
      return { judul: 'Absensi', sub: `Kelas ${s.kelas}, hari ini`, isi: `<div class="baris-atas">${saring(['7A', '7B'], s.kelas)}<button type="button" class="tombol gelap kecil" data-a="semua">Tandai semua hadir</button></div>${kotak([[j('H'), 'hadir', 'biru'], [j('I'), 'izin'], [j('S'), 'sakit'], [j('A'), 'alpa', j('A') ? 'kuning' : '']])}
        <ul class="daftar">${n.map((x, i) => `<li><span class="nama"><small>${i + 1}</small>${x}</span><div class="ruas4" role="group" aria-label="Kehadiran ${x}">${[['H', 'Hadir'], ['I', 'Izin'], ['S', 'Sakit'], ['A', 'Alpa']].map(k => `<button type="button" data-a="isi" data-v="${x}" data-n="${k[0]}" aria-pressed="${s.h[x] === k[0]}" aria-label="${k[1]}"><span class="pj">${k[1]}</span><span class="pd">${k[0]}</span></button>`).join('')}</div></li>`).join('')}</ul>
        <div class="kaki-app"><button type="button" class="tombol" data-a="simpan">Simpan absensi</button></div>
        ${s.simpan ? `<h3>Rekap bulan ini</h3><ul class="rekap">${n.map(x => `<li><span>${x}</span>${bar(s.r[x], 100)}<b>${s.r[x]}%</b></li>`).join('')}</ul>` : ''}` }; },
    aksi: { saring: (s, v) => { s.kelas = v; }, isi: (s, v, n) => { s.h[v] = s.h[v] === n ? '' : n; }, semua: s => { s.d[s.kelas].forEach(x => { s.h[x] = 'H'; }); }, simpan: s => { const b = s.d[s.kelas].filter(x => !s.h[x]).length; if (b) return `${b} siswa belum ditandai`; s.d[s.kelas].forEach(x => { s.r[x] = Math.round((s.r[x] * 24 + (s.h[x] === 'H' ? 100 : 0)) / 25); }); s.simpan++; return 'Absensi tersimpan, rekap diperbarui'; } }
  },
  spp: {
    awal: () => ({ f: 'Semua', n: ['Aulia', 'Bagas', 'Citra', 'Dimas', 'Eka', 'Fajar', 'Gita', 'Hana'], b: { Aulia: 6, Bagas: 3, Citra: 5, Dimas: 6, Eka: 4, Fajar: 2, Gita: 6, Hana: 5 }, x: null }),
    lihat: s => { if (!s.x) { s.x = {}; s.n.forEach(n => { s.x[n] = BLN.map((_, i) => i < s.b[n]); }); } const penuh = s.n.filter(n => s.x[n].every(Boolean)).length, bl = s.n.reduce((a, n) => a + s.x[n].filter(v => !v).length, 0), L = s.n.filter(n => s.f === 'Semua' || !s.x[n].every(Boolean));
      return { judul: 'Pembayaran SPP', sub: 'Semester ganjil', isi: `<div class="baris-atas">${saring(['Semua', 'Belum lunas'], s.f)}</div>${kotak([[penuh, 'siswa lunas', 'biru'], [s.n.length - penuh, 'belum lunas', s.n.length > penuh ? 'kuning' : ''], [bl, 'bulan tertunggak']])}
        <div class="geser"><table><thead><tr><th scope="col">Siswa</th>${BLN.map(b => `<th scope="col">${b}</th>`).join('')}</tr></thead><tbody>${L.map(n => `<tr><th scope="row">${n}</th>${s.x[n].map((v, i) => `<td><button type="button" class="petak ${v ? 'ya' : ''}" data-a="bayar" data-v="${n}" data-n="${i}" aria-pressed="${v}" aria-label="${n}, ${BLN[i]}, ${v ? 'lunas' : 'belum'}">${v ? ik('check') : ''}</button></td>`).join('')}</tr>`).join('')}</tbody></table>${L.length ? '' : '<p class="kosongan">Semua siswa sudah lunas.</p>'}</div><p class="petunjuk">Ketuk kotaknya untuk menandai lunas.</p>` }; },
    aksi: { saring: (s, v) => { s.f = v; }, bayar: (s, v, n) => { s.x[v][n] = !s.x[v][n]; return `${v}, ${BLN[n]}: ${s.x[v][n] ? 'lunas' : 'belum lunas'}`; } }
  },
  nota: {
    awal: () => ({ b: [['Buku tulis', 5000], ['Pulpen', 3000], ['Map', 7000], ['Penggaris', 4000], ['Spidol', 9000], ['Kertas A4', 52000], ['Lem', 6000], ['Penghapus', 2000]], k: {}, no: 148, r: [['0147', 6, 76000], ['0146', 2, 14000]] }),
    lihat: s => { const L = Object.keys(s.k), T = L.reduce((a, i) => a + s.k[i] * s.b[i][1], 0);
      return { judul: 'Kasir', sub: `Nota 0${s.no}`, isi: `<div class="dua-kolom"><div class="barang">${s.b.map((x, i) => `<button type="button" data-a="tambah" data-v="${i}"><b>${x[0]}</b><span>${rb(x[1])}</span>${s.k[i] ? `<i>${s.k[i]}</i>` : ''}</button>`).join('')}</div>
        <div class="nota"><h3>Nota</h3>${L.length ? `<ul>${L.map(i => `<li><span>${s.b[i][0]}<small>${rb(s.b[i][1])}</small></span><div class="hitung"><button type="button" data-a="kurang" data-v="${i}" aria-label="Kurangi ${s.b[i][0]}">${ik('minus')}</button><b>${s.k[i]}</b><button type="button" data-a="tambah" data-v="${i}" aria-label="Tambah ${s.b[i][0]}">${ik('plus')}</button></div></li>`).join('')}</ul>` : '<p class="kosongan">Ketuk barang untuk menambah.</p>'}<div class="total"><span>Total</span><b>${rb(T)}</b></div><button type="button" class="tombol" data-a="simpan">Simpan nota</button></div></div>
        <h3>Nota hari ini</h3><ul class="daftar">${s.r.map(x => `<li><span class="nama">${ik('receipt')}Nota ${x[0]}</span><span>${x[1]} barang</span><b>${rb(x[2])}</b></li>`).join('')}</ul>` }; },
    aksi: { tambah: (s, v) => { s.k[v] = (s.k[v] || 0) + 1; }, kurang: (s, v) => { if (--s.k[v] < 1) delete s.k[v]; }, simpan: s => { const L = Object.keys(s.k); if (!L.length) return 'Belum ada barang di nota'; s.r.unshift(['0' + s.no, L.reduce((a, i) => a + s.k[i], 0), L.reduce((a, i) => a + s.k[i] * s.b[i][1], 0)]); s.no++; s.k = {}; return 'Nota tersimpan'; } }
  },
  daftar: {
    awal: () => ({ f: 'Semua', p: [['Dimas Pratama', 'SD 2', [1, 1, 1]], ['Eka Lestari', 'SD 5', [1, 1, 1]], ['Fajar Hidayat', 'MI 1', [1, 0, 1]], ['Gita Ayu', 'SD 2', [1, 1, 0]]] }),
    lihat: s => { const B = ['KK', 'Akta', 'Ijazah'], l = x => x[2].every(Boolean), n = s.p.filter(l).length;
      return { judul: 'Pendaftaran siswa', sub: 'Dibuka untuk calon siswa', isi: `<div class="dua-kolom balik2"><form class="isian" data-a="kirim"><h3>Isi formulir</h3><label>Nama lengkap<input name="nama" maxlength="40" required autocomplete="off"></label><label>Asal sekolah<input name="asal" maxlength="30" required autocomplete="off"></label><fieldset><legend>Berkas yang sudah ada</legend>${B.map((b, i) => `<label class="cek"><input type="checkbox" name="b${i}">${b}</label>`).join('')}</fieldset><button class="tombol">Daftar</button></form>
        <div>${kotak([[s.p.length, 'pendaftar', 'biru'], [n, 'berkas lengkap'], [s.p.length - n, 'masih kurang', s.p.length > n ? 'kuning' : '']])}<ul class="daftar">${s.p.map((x, i) => `<li class="dua-baris"><span class="nama">${esc(x[0])}<small>${esc(x[1])}</small></span><div class="cip" role="group" aria-label="Berkas ${esc(x[0])}">${B.map((b, j) => `<button type="button" data-a="berkas" data-v="${i}" data-n="${j}" aria-pressed="${!!x[2][j]}">${x[2][j] ? ik('check') : ''}${b}</button>`).join('')}</div></li>`).join('')}</ul></div></div>` }; },
    aksi: { kirim: (s, v, n, f) => { const d = new FormData(f), nm = String(d.get('nama')).trim(), a = String(d.get('asal')).trim(); if (nm.length < 2 || a.length < 2) return 'Nama dan asal sekolah belum diisi'; s.p.unshift([nm, a, [0, 1, 2].map(i => d.get('b' + i) ? 1 : 0)]); return `${nm} terdaftar`; }, berkas: (s, v, n) => { s.p[v][2][n] = s.p[v][2][n] ? 0 : 1; } }
  },
  stok: {
    awal: () => ({ f: 'Semua', b: [['Beras 5 kg', 4, 10], ['Minyak 1 L', 5, 10], ['Gula 1 kg', 6, 8], ['Tepung', 12, 8], ['Teh', 18, 10], ['Kopi', 22, 10], ['Garam', 25, 10], ['Sabun', 31, 12]] }),
    lihat: s => { const m = s.b.filter(x => x[1] < x[2]), mx = Math.max(...s.b.map(x => x[1]), 1), L = s.b.map((x, i) => [x, i]).filter(x => s.f === 'Semua' || x[0][1] < x[0][2]).sort((a, b) => a[0][1] / a[0][2] - b[0][1] / b[0][2]);
      return { judul: 'Stok barang', sub: 'Yang hampir habis muncul paling atas', isi: `<div class="baris-atas">${saring(['Semua', 'Menipis'], s.f)}</div>${kotak([[s.b.length, 'jenis barang', 'biru'], [m.length, 'menipis', m.length ? 'kuning' : ''], [s.b.reduce((a, x) => a + x[1], 0), 'total di gudang']])}
        <ul class="daftar">${L.map(([x, i]) => `<li><span class="nama">${esc(x[0])}${x[1] < x[2] ? '<em>Menipis</em>' : ''}</span>${bar(x[1], mx)}<div class="hitung"><button type="button" data-a="ubah" data-v="${i}" data-n="-1" aria-label="Kurangi ${esc(x[0])}">${ik('minus')}</button><b>${x[1]}</b><button type="button" data-a="ubah" data-v="${i}" data-n="1" aria-label="Tambah ${esc(x[0])}">${ik('plus')}</button></div></li>`).join('')}${L.length ? '' : '<li class="kosongan">Tidak ada barang yang menipis.</li>'}</ul>
        <form class="sebaris" data-a="baru"><label>Barang baru<input name="nama" maxlength="30" required autocomplete="off"></label><label>Jumlah<input name="n" type="number" min="0" max="9999" value="10" required></label><button class="tombol gelap">Tambah</button></form>` }; },
    aksi: { saring: (s, v) => { s.f = v; }, ubah: (s, v, n) => { const x = s.b[v], a = x[1]; x[1] = Math.max(0, x[1] + n); if (a >= x[2] && x[1] < x[2]) return `${x[0]} mulai menipis`; }, baru: (s, v, n, f) => { const d = new FormData(f), t = String(d.get('nama')).trim(); if (t.length < 2) return 'Nama barang belum diisi'; s.b.push([t, Math.max(0, Math.min(9999, +d.get('n') || 0)), 8]); return `${t} ditambahkan`; } }
  },
  iuran: {
    awal: () => ({ f: 'Semua', w: [['Pak Asep', 'A', 1], ['Bu Dewi', 'A', 1], ['Pak Hadi', 'A', 0], ['Bu Lilis', 'B', 1], ['Pak Jajang', 'B', 1], ['Bu Nining', 'B', 0], ['Pak Rudi', 'C', 1], ['Bu Tati', 'C', 1], ['Pak Ujang', 'C', 0]] }),
    lihat: s => { const n = s.w.filter(x => x[2]).length, L = s.w.map((x, i) => [x, i]).filter(([x]) => s.f === 'Semua' || (s.f === 'Belum' ? !x[2] : s.f === 'Blok ' + x[1]));
      return { judul: 'Iuran warga', sub: 'RT 04, Desember', isi: `<div class="baris-atas">${saring(['Semua', 'Blok A', 'Blok B', 'Blok C', 'Belum'], s.f)}</div><div class="maju-besar"><b>${n} dari ${s.w.length} KK</b><span>sudah bayar</span>${bar(n, s.w.length)}</div>
        <ul class="daftar">${L.map(([x, i]) => `<li><span class="nama">${x[0]}<small>Blok ${x[1]}</small></span><button type="button" class="sakelar" role="switch" aria-checked="${!!x[2]}" data-a="bayar" data-v="${i}" aria-label="${x[0]} sudah bayar"><i></i><span>${x[2] ? 'Sudah' : 'Belum'}</span></button></li>`).join('')}${L.length ? '' : '<li class="kosongan">Semua sudah bayar.</li>'}</ul>` }; },
    aksi: { saring: (s, v) => { s.f = v; }, bayar: (s, v) => { const x = s.w[v]; x[2] = x[2] ? 0 : 1; return `${x[0]} ${x[2] ? 'sudah bayar' : 'ditandai belum'}`; } }
  }
};

let id = '', S = {}; const app = $('#app');
let tK; const kabar = t => { const k = $('#kabar'); k.textContent = t; k.hidden = false; clearTimeout(tK); tK = setTimeout(() => { k.hidden = true; }, 2600); };
function gambar() {
  const v = D[id].lihat(S[id]), f = document.activeElement, k = f && app.contains(f) && f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${f.dataset.v}"]${f.dataset.n != null ? `[data-n="${f.dataset.n}"]` : ''}` : '', gs = app.querySelector('.geser'), gx = gs ? gs.scrollLeft : 0;
  app.innerHTML = `<header><i>${ik(IKON[id])}</i><div><h2>${v.judul}</h2><p>${v.sub}</p></div><span>Contoh</span></header><div class="badan">${v.isi}</div>`;
  if (gx) app.querySelector('.geser').scrollLeft = gx; if (k) { const x = app.querySelector(k); if (x) x.focus({ preventScroll: true }); }
}
function buka(n, fokus) {
  $('#kabar').hidden = true;  id = D[n] ? n : 'absen'; S[id] = S[id] || D[id].awal(); const d = P.find(x => x.id === id);
  $('#tab').innerHTML = P.map(x => `<button type="button" role="tab" id="t-${x.id}" aria-controls="app" aria-selected="${x.id === id}" tabindex="${x.id === id ? 0 : -1}" data-t="${x.id}">${ik(IKON[x.id])}${NAMA[x.id]}</button>`).join('');
  const t = $('#t-' + id), w = $('#tab'); w.scrollLeft = t.offsetLeft - w.clientWidth / 2 + t.offsetWidth / 2; if (fokus) t.focus({ preventScroll: true });
  app.setAttribute('aria-labelledby', 't-' + id); document.title = `Demo ${NAMA[id]}, RM Digital Studio`; $('#ajakJ').textContent = `${d.dari} jadi ${d.jadi.replace('Web', 'web')}`; $('#ajakK').textContent = d.ket + ' Isi demo ini karangan dan tidak disimpan.'; $('#ajakG').src = `img/3d/kat-${d.kat.toLowerCase()}.webp`; $('#ajakT').href = 'index.html?mau=' + id; gambar();
}
const jalan = (m, f) => { const a = D[id].aksi[m.dataset.a]; if (!a) return; const n = m.dataset.n, r = a(S[id], m.dataset.v, n != null && n !== '' && !isNaN(n) ? +n : n, f); gambar(); if (r) kabar(r); };
app.addEventListener('click', e => { const m = e.target.closest('button[data-a]'); if (m) jalan(m); });
app.addEventListener('submit', e => { e.preventDefault(); jalan(e.target, e.target); });
const ganti = (n, f) => { history.replaceState(null, '', '#' + n); buka(n, f); };
$('#tab').addEventListener('click', e => { const t = e.target.closest('[data-t]'); if (t) ganti(t.dataset.t, true); });
$('#tab').addEventListener('keydown', e => { const g = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!g) return; e.preventDefault(); const i = P.findIndex(x => x.id === id); ganti(P[(i + g + P.length) % P.length].id, true); });
$('#ulang').addEventListener('click', () => { S[id] = D[id].awal(); gambar(); kabar('Demo diulang dari awal'); });
addEventListener('hashchange', () => buka(location.hash.slice(1))); buka(location.hash.slice(1));
})();
