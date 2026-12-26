/* mulai.js: F5 langsung menggambar dari data tersimpan, lalu memeriksa server di latar. */
'use strict';
if (Sesi.muat()) { Data.pulih(); Q('auth.boot').then(b => { if (b && b.me && (b.me.peran !== Sesi.me.peran || b.me.nama !== Sesi.me.nama)) { Sesi.me = b.me; Sesi.simpanToken(Sesi.token); Kerangka.gambar(); Rute.id = ''; Rute.tampil(); } else Kerangka.segar(); }).catch(() => { }); mulaiAdmin(); } else layarMasuk();
/* request baru dicek pelan-pelan hanya saat tab terlihat */
let gerakAkhir = Date.now(), cekAkhir = Date.now(); ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => gerakAkhir = Date.now(), { passive: true }));
setInterval(() => { if (document.hidden || !Sesi.token) return; const jarak = Date.now() - gerakAkhir < 12e4 ? 6e4 : 18e4; if (Date.now() - cekAkhir < jarak) return; cekAkhir = Date.now(); const k = Data.k('request.list'); if (Data.c[k]) Data.jaringan('request.list', {}, k, true); }, 1e4);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Sesi.token && Date.now() - cekAkhir > 6e4) { cekAkhir = Date.now(); const k = Data.k('request.list'); if (Data.c[k]) Data.jaringan('request.list', {}, k, true); } });
