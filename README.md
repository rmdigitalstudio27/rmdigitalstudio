# RM Digital Studio, situs dan panel admin

Situs statis (HTML, CSS, JavaScript biasa) dengan server Google Apps Script.

| Bagian | Berkas |
| --- | --- |
| Halaman depan | `index.html`, `css/situs.css`, `js/situs.js`, `js/request.js`, `js/panggung.js` (3D), `js/kertas.js`, `js/chat.js` |
| Panel admin | `admin/index.html`, `css/admin.css`, `js/admin/` |
| Isi situs | `konten.json` dan `img/p/`, ditulis otomatis oleh tombol **Terbitkan** di panel admin |
| Setelan | `js/config.js`, hanya berisi URL `/exec` |
| Header keamanan | `vercel.json` |

Jangan mengubah `konten.json` dengan tangan, karena akan tertimpa saat menerbitkan.
Panel admin ada di alamat `/admin/`. Cara memasang ada di `PANDUAN-INSTALASI.md`.

Pustaka pihak ketiga: three.js r128 (MIT), ikon Lucide (ISC), huruf Lexend, Figtree, dan Kalam (OFL).
