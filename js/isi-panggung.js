/* isi-panggung.js: teks dan warna panggung Layanan. Judul, uraian, dan daftar fitur datang dari panel admin (Isi Halaman, Layanan).
   Warna latar diambil dari logo RM. `bagian` harus sama dengan nama bagian di ruang 3D (nyata/panggang.py). */
window.PANGGUNG = {
  awal: 'Pendidikan', merek: 'RM', font: "750 60px 'Lexend'", fontBerkas: 'fonts/lexend.woff2',
  daftar: {
    'Pendidikan': { tampil: 'Pendidikan', latar: '#005AE5', teks: '#FFFFFF', kalimat: 'Jadwal, absen, dan rapor sekelas jadi satu web.', bagian: ['Jadwal', 'Nilai dan rapor', 'Absensi', 'Pendaftaran siswa'] },
    'Bisnis': { tampil: 'Bisnis', latar: '#001A5C', teks: '#FFFFFF', kalimat: 'Barang, kasir, dan nota tercatat dari satu tempat.', bagian: ['Katalog', 'Stok barang', 'Kasir', 'Invoice'] },
    'Lainnya': { tampil: 'Komunitas', latar: '#47C8FF', teks: '#001344', kalimat: 'Acara, anggota, dan iuran tidak tercecer lagi.', bagian: ['Galeri', 'Jadwal', 'Iuran', 'Data anggota'] }
  }
};
