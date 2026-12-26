/* isi-panggung.js: teks dan warna panggung Layanan. Judul, uraian, dan daftar fitur datang dari panel admin (Isi Halaman, Layanan).
   Warna latar diambil dari logo RM. `bagian` harus sama dengan nama bagian di model 3D. */
window.PANGGUNG = {
  awal: 'Pendidikan', merek: 'RM', font: "750 60px 'Lexend'", fontBerkas: 'fonts/lexend.woff2',
  daftar: {
    'Pendidikan': { tampil: 'Pendidikan', latar: '#005AE5', teks: '#FFFFFF', kalimat: 'Satu gedung, semua datanya di satu web.', bagian: ['Laporan', 'Nilai dan rapor', 'Absensi', 'Pendaftaran siswa'] },
    'Bisnis': { tampil: 'Bisnis', latar: '#001A5C', teks: '#FFFFFF', kalimat: 'Barang, kasir, dan nota tercatat dari satu tempat.', bagian: ['Katalog', 'Stok barang', 'Kasir', 'Invoice'] },
    'Lainnya': { tampil: 'Komunitas', latar: '#47C8FF', teks: '#001344', kalimat: 'Acara, anggota, dan iuran tidak tercecer lagi.', bagian: ['Jadwal', 'Galeri', 'Data anggota', 'Iuran'] }
  }
};
