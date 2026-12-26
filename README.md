# RM Digital Studio, situs dan panel admin

Situs statis (HTML, CSS, JavaScript biasa) dengan server Google Apps Script.

| Bagian | Berkas |
| --- | --- |
| Halaman depan | `index.html`, `css/situs.css`, `css/isi.css`, `js/situs.js`, `js/kertas.js`, `js/chat.js` |
| Panggung Layanan (3D) | `js/panggung.js`, `css/panggung.css`, teks dan warnanya di `js/isi-panggung.js` |
| Halaman konsultasi | `js/request.js`, gayanya di `css/isi.css` |
| Halaman coba demo | `demo.html`, `css/demo.css`, `js/demo.js` |
| Adegan 3D dan gambar | `js/tiga.js` (hasil rakitan, jangan diedit), `img/3d/`, `img/pola-*.svg` |
| Ruang 3D nyata (kelas, toko, balai warga, meja kerja) | `img/ruang/`: `.bin` bentuknya, `.webp` cahaya dan warnanya |
| Panel admin | `admin/index.html`, `css/admin.css`, `js/admin/` |
| Isi situs | `konten.json` dan `img/p/`, ditulis otomatis oleh tombol **Terbitkan** di panel admin |
| Setelan | `js/config.js`, hanya berisi URL `/exec` |
| Header keamanan | `vercel.json` |

Jangan mengubah `konten.json` dengan tangan, karena akan tertimpa saat menerbitkan.
Panel admin ada di alamat `/admin/`. Cara memasang ada di `PANDUAN-INSTALASI.md`.

Pustaka pihak ketiga: three.js r188 (MIT), ikon Lucide (ISC), huruf Lexend, Figtree, dan Kalam (OFL).
