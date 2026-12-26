/* kertas.js: gambar kertas dan petak aplikasi. Dipakai panggung 3D dan kartu contoh. */
(function () {
'use strict';
const P = [
{id:'absen',g:[80,93,87,97,90,93],dari:'Buku absen',jadi:'Web absensi',kat:'Pendidikan',f:'Absensi',c:'#BFD6FF',kertas:'#FFFFFF',ket:'Rekap bulanan langsung jadi, tidak dihitung satu-satu.',angka:'28 / 30',sat:'siswa hadir',b:[['Aulia','Hadir'],['Bagas','Izin'],['Citra','Hadir']]},
{id:'spp',g:[45,58,50,72,64,70],dari:'Kartu SPP',jadi:'Web SPP',kat:'Pendidikan',f:'SPP',c:'#FFE88A',kertas:'#FFE88A',ket:'Ketahuan siapa yang sudah dan belum bayar.',angka:'21 lunas',sat:'dari 30 siswa',b:[['Juli','Lunas'],['Agustus','Lunas'],['September','Belum']]},
{id:'nota',g:[38,52,47,66,58,84],dari:'Nota toko',jadi:'Web kasir',kat:'Bisnis',f:'Kasir',c:'#FFCBD8',kertas:'#FFCBD8',ket:'Total dihitung sendiri, catatan harian rapi.',angka:'34 nota',sat:'hari ini',b:[['Buku tulis','30.000'],['Pulpen','18.000'],['Map','28.000']]},
{id:'daftar',g:[20,34,30,55,62,88],dari:'Formulir pendaftaran',jadi:'Web pendaftaran',kat:'Pendidikan',f:'Pendaftaran siswa',c:'#BFD6FF',kertas:'#FFFFFF',ket:'Calon siswa mengisi dari rumah, berkas terkumpul.',angka:'14 baru',sat:'minggu ini',b:[['Dimas','Lengkap'],['Eka','Lengkap'],['Fajar','Kurang']]},
{id:'stok',g:[90,78,70,52,40,30],dari:'Buku stok',jadi:'Web stok barang',kat:'Bisnis',f:'Stok barang',c:'#BDEBFA',kertas:'#F2FBFF',ket:'Barang yang hampir habis muncul paling atas.',angka:'3 menipis',sat:'dari 42 barang',b:[['Beras 5 kg','4'],['Gula','6'],['Minyak','5']]},
{id:'iuran',g:[60,72,66,81,77,90],dari:'Catatan iuran warga',jadi:'Web iuran',kat:'Lainnya',f:'Iuran',c:'#FFE88A',kertas:'#D9E7FF',ket:'Contoh kebutuhan di luar sekolah dan usaha.',angka:'36 KK',sat:'sudah bayar',b:[['Blok A','12'],['Blok B','15'],['Blok C','9']]}];
const TULIS='Kalam,cursive',CETAK='Lexend,sans-serif';
/* Sisi depan: kertas dengan tulisan tangan */
function kertas(d,w=500){const c=document.createElement('canvas'),h=c.height=w*1.4;c.width=w;const g=c.getContext('2d'),s=w/500,t=(x,y,z,f,k,a='left')=>{g.font=f;g.fillStyle=k;g.textAlign=a;g.fillText(x,y*s,z*s)},cet=(n,b=750)=>`${b} ${n*s}px ${CETAK}`,tul=n=>`400 ${n*s}px ${TULIS}`,
grs=(x1,y1,x2,y2,k,l=2)=>{g.strokeStyle=k;g.lineWidth=l*s;g.beginPath();g.moveTo(x1*s,y1*s);g.lineTo(x2*s,y2*s);g.stroke()},cek=(x,y)=>{g.strokeStyle='#1439A8';g.lineWidth=4*s;g.beginPath();g.moveTo((x-9)*s,y*s);g.lineTo((x-2)*s,(y+9)*s);g.lineTo((x+12)*s,(y-12)*s);g.stroke()};
g.fillStyle=d.kertas;g.fillRect(0,0,w,h);const N='#031444',L=d.id==='nota'?'#C4577A':d.id==='spp'?'#A68416':'#7F9BD6',I='#1439A8';
if(d.id==='absen'){t('Daftar hadir',34,66,cet(40),N);t('Kelas 7B',466,64,tul(32),I,'right');grs(34,92,466,92,N,4);const n=['Aulia','Bagas','Citra','Dimas','Eka','Fajar','Gita','Hana','Indra','Jihan'];n.forEach((x,i)=>{const y=142+i*54;t(i+1,44,y,cet(22,500),N);t(x,82,y,tul(32),I);grs(34,y+14,466,y+14,L);for(let k=0;k<5;k++)(i*3+k*7)%11===4?t(k%2?'S':'I',250+k*48,y,tul(32),'#C2183E','center'):cek(250+k*48,y-8)});for(let k=0;k<6;k++)grs(226+k*48,92,226+k*48,642,L)}
if(d.id==='spp'){t('Kartu SPP',34,70,cet(46),N);t('Nama: Bagas',34,118,tul(32),I);grs(34,138,466,138,N,4);['Juli','Agustus','September','Oktober','November','Desember','Januari','Februari'].forEach((x,i)=>{const y=190+i*58;t(x,44,y,cet(26,600),N);grs(34,y+18,466,y+18,L);if(i<5){t('150.000',250,y,tul(32),I);g.save();g.translate(418*s,(y-8)*s);g.rotate(-.12+i*.05);g.strokeStyle='#C2183E';g.lineWidth=3*s;g.strokeRect(-42*s,-17*s,84*s,32*s);g.font=cet(20,800);g.fillStyle='#C2183E';g.textAlign='center';g.fillText('LUNAS',0,7*s);g.restore()}});grs(230,138,230,614,L)}
if(d.id==='nota'){t('Nota',34,82,cet(62),N);t('No. 0147',466,60,cet(24,600),'#C2183E','right');t('Tgl 12 Des',466,96,tul(28),I,'right');grs(34,116,466,116,N,4);t('Banyak',40,150,cet(20,600),N);t('Nama barang',138,150,cet(20,600),N);t('Jumlah',460,150,cet(20,600),N,'right');grs(34,164,466,164,L);[['6','Buku tulis','30.000'],['6','Pulpen','18.000'],['4','Map','28.000']].forEach((r,i)=>{const y=210+i*54;t(r[0],72,y,tul(34),I,'center');t(r[1],138,y,tul(34),I);t(r[2],460,y,tul(34),I,'right')});for(let i=0;i<8;i++)grs(34,226+i*54,466,226+i*54,L);grs(118,116,118,604,L);grs(336,116,336,604,L);t('Total',216,654,cet(28),N);t('76.000',460,656,tul(42),I,'right')}
if(d.id==='daftar'){t('Formulir',34,66,cet(42),N);t('pendaftaran',34,108,cet(42),N);g.strokeStyle=N;g.lineWidth=3*s;g.strokeRect(364*s,34*s,102*s,136*s);t('3 x 4',415,108,cet(20,500),N,'center');[['Nama','Dimas Pratama'],['Lahir','4 Mei 2014'],['Asal sekolah','SD 2'],['Alamat','Jl. Melati'],['Wali','Ibu Rina'],['No. HP','ditulis di belakang']].forEach((r,i)=>{const y=212+i*72;t(r[0],34,y,cet(20,600),N);t(r[1],40,y+38,tul(34),I);grs(34,y+48,466,y+48,L)});t('ttd',400,672,tul(28),I)}
if(d.id==='stok'){for(let i=0;i<13;i++)grs(0,96+i*46,500,96+i*46,'#9CCBE6');grs(80,0,80,700,'#E58AA3',3);t('Stok gudang',96,72,tul(48),I);[['Beras 5 kg','4'],['Gula','6'],['Minyak','5'],['Kopi','22'],['Teh','18'],['Sabun','31'],['Mie','40?'],['Tepung','12'],['Garam','25']].forEach((r,i)=>{const y=134+i*46;t(r[0],96,y,tul(34),I);t(r[1],420,y,tul(34),i<3?'#C2183E':I,'center')});g.strokeStyle=I;g.lineWidth=4*s;g.beginPath();g.moveTo(92*s,398*s);g.lineTo(230*s,404*s);g.stroke()}
if(d.id==='iuran'){t('Iuran RT 04',34,72,cet(42),N);t('Desember',34,116,tul(32),I);grs(34,136,466,136,N,4);['Pak Asep','Bu Dewi','Pak Hadi','Bu Lilis','Pak Jajang','Bu Nining','Pak Rudi','Bu Tati'].forEach((x,i)=>{const y=186+i*58;t(x,44,y,tul(34),I);grs(34,y+16,466,y+16,L);i%3===2?t('nanti',420,y,tul(28),'#C2183E','center'):cek(420,y-8)})}
g.fillStyle='rgba(3,20,68,.07)';g.fillRect(0,h*.5,w,2*s);return c}
/* Sisi belakang: petak aplikasi */
function petak(d, w = 400) {
  const h = Math.round(w * .754), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), s = w / 400;
  g.fillStyle = d.c; g.fillRect(0, 0, w, h); g.fillStyle = '#031444'; g.font = `600 ${30 * s}px ${CETAK}`; g.fillText(d.jadi.replace('Web ', '').replace(/^./, x => x.toUpperCase()).replace(' barang', ''), 26 * s, 54 * s);
  let u = 62; do g.font = `700 ${u-- * s}px ${CETAK}`; while (g.measureText(d.angka).width > 200 * s); g.fillText(d.angka, 26 * s, 226 * s);
  g.font = `500 ${24 * s}px Figtree,sans-serif`; g.fillText(d.sat, 26 * s, 264 * s);
  d.g.forEach((v, i) => { g.fillStyle = i === 5 ? '#0050E6' : 'rgba(3,20,68,.22)'; const t = v * 1.5 * s; g.fillRect((246 + i * 22) * s, 264 * s - t, 14 * s, t); });
  return c;
}
window.RMK = { P, kertas, petak };
})();
