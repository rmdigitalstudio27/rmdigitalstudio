# Panduan pasang RM Digital Studio

Kerjakan di laptop. Perkiraan 45 sampai 60 menit untuk pemasangan pertama.

Yang disiapkan: akun Google pemilik aplikasi, akun GitHub, akun Vercel, 12 berkas backend, dan ZIP situs ini.

## A. Backend di Google Apps Script

1. Buka https://script.google.com/home/projects/create, lalu beri nama proyek **RM Studio Backend**.
2. **Setelan proyek**, centang **Tampilkan file manifes "appsscript.json" di editor**.
3. Tempel isi `appsscript.json` ke berkas yang sudah ada. Ganti nama `Kode.gs` menjadi `Config`, lalu tempel isi `Config.gs`.
4. Buat berkas skrip untuk sisanya dan tempel isinya: `Inti`, `Auth`, `Request`, `Konten`, `Terbit`, `Obrolan`, `AI`, `Migrasi`, `Dokumen`, `Setup`. Simpan semuanya.
5. Buka `Setup.gs`, pilih fungsi **setupAppEnvironment**, tekan **Jalankan**, dan izinkan aksesnya.
6. Di Log eksekusi, catat **email dan kata sandi Owner**. Kata sandi hanya tampil sekali. Kalau hilang, jalankan `resetSandiOwner`.
7. **Deploy**, **Deployment baru**, jenis **Aplikasi web**. Jalankan sebagai **Saya**, akses **Siapa saja**. Salin URL yang berakhiran `/exec`.
8. Buka URL itu di tab baru. Berhasil kalau muncul tulisan yang diawali `{"ok":true`.

Yang dibuat otomatis: folder Drive, spreadsheet database, isi awal, kunci sesi, akun Owner, dan pemicu tiap 5 menit.

## B. Situs di GitHub dan Vercel

1. Ekstrak ZIP. Folder hasil ekstrak (yang langsung berisi `index.html`) adalah folder kerjanya.
2. Buka `js/config.js` dengan Notepad, ganti alamat contohnya dengan URL `/exec`, lalu simpan.
3. Buat repository kosong di https://github.com/new, misalnya `rm-studio`.
4. Buka PowerShell **di folder yang berisi `index.html`**, lalu jalankan satu per satu:

```
git init
git add .
git commit -m "RM Digital Studio v1.2.0"
git branch -M main
git remote add origin https://github.com/USERNAME/rm-studio.git
git push -u origin main
```

5. Buka https://vercel.com/new, impor repository itu, **Framework Preset: Other**, lalu **Deploy**.

Paket Hobby di Vercel hanya untuk pemakaian pribadi dan nonkomersial. Untuk situs jasa, periksa ketentuannya dan pertimbangkan paket Pro.

## C. Setelan pertama di panel admin

Buka `https://ALAMAT-SITUS/admin/`.

1. Masuk dengan akun Owner, tekan inisial nama di kanan atas, lalu ganti kata sandi.
2. **Pengaturan, Kontak dan form**: isi nomor WhatsApp dan email penerima kabar.
3. **Pengaturan, Terbitkan**: isi repo (`namaakun/rm-studio`) dan alamat situs. Buat fine-grained token di GitHub dengan akses **hanya repo ini** dan izin **Contents: Read and write**. Tempel, simpan, lalu **Uji sekarang**.
4. **Produk**: tambahkan produk asli beserta tangkapan layarnya, sampai 10 gambar per produk. Gambar pertama jadi sampul, sisanya bisa digeser pengunjung di Portfolio.
5. **Isi Halaman**: sesuaikan paket dan FAQ. Di tab **Klien**, unggah logo klien yang sudah setuju ditampilkan. Di tab **Testimoni**, isi ucapan mereka. Kedua bagian itu baru muncul di situs setelah ada isinya.
6. Tekan **Terbitkan**. Situs berubah sekitar 1 menit kemudian.
7. Coba kirim satu request dari HP. Pesannya harus terbuka di WhatsApp dan datanya muncul di menu **Request**.

Asisten AI opsional: **Pengaturan, Asisten AI**, isi satu kunci API, tekan **Uji**, nyalakan saklarnya, lalu terbitkan.

## D. Memasang pembaruan

Backend dulu, baru situsnya.

1. Tempel ulang berkas `.gs` yang disebut di catatan pembaruan, simpan semuanya.
2. **Deploy**, **Kelola deployment**, ikon pensil, **Versi baru**, **Deploy**. URL `/exec` tetap sama.
3. Buka panel admin sekali. Sheet dan kolom baru dibuat sendiri, data lama tidak diubah.
4. Di folder repo jalankan `git pull`, lalu salin isi ZIP pembaruan ke folder itu dan pilih **Ganti**. Jangan hapus folder `.git`, `konten.json`, dan `img/p`.
5. `git add .`, `git commit -m "Pembaruan"`, `git push`, lalu tekan Ctrl+Shift+R di situs.

## Kalau ada masalah

| Yang terlihat | Penyebab dan solusinya |
| --- | --- |
| "Alamat server belum diisi" | `js/config.js` masih alamat contoh. Isi, lalu `git add .`, `git commit -m "isi config"`, `git push`. |
| "Server membalas tidak valid" | URL bukan `/exec`, atau aksesnya bukan **Siapa saja**. |
| "Aplikasi belum disiapkan" | Jalankan `setupAppEnvironment`. |
| Push ditolak, "remote contains work" | Panel admin sudah menulis ke repo. Jalankan `git pull --rebase origin main`, lalu `git push`. |
| "Token GitHub tidak punya izin menulis" | Izin **Contents** belum **Read and write**, atau repo belum dipilih di token. |
| Perubahan di Sheets tidak muncul | **Pengaturan, Data, Baca ulang dari Sheets**. |
| Mengubah kode backend tetapi tidak ada efek | **Deploy**, **Kelola deployment**, pensil, **Versi baru**, **Deploy**. |
| Email request tidak masuk | Periksa email di Pengaturan dan folder spam. Email dikirim tiap 5 menit. |

## Memperbarui aplikasi

**Situs (ZIP baru).** Simpan dulu `js/config.js` dan `konten.json` milikmu bila sudah terisi. Hapus isi folder situs yang lama, kecuali folder `.git` dan `img/p`, lalu salin isi ZIP baru ke sana dan kembalikan dua berkas tadi. Setelah itu jalankan `git add .`, `git commit -m "perbarui tampilan"`, `git push`. Bila push ditolak, jalankan `git pull --rebase origin main` lalu `git push` lagi. Tekan **Ctrl+Shift+R** untuk melihat tampilan baru.

**Backend.** Tempel berkas `.gs` yang baru, buat versi deployment baru, lalu buka **Pengaturan, Data, Periksa struktur**. Sheet dan kolom yang kurang ditambahkan. Data lama tidak dihapus.

## Batas yang perlu diketahui

- Akun Google gratis: satu eksekusi paling lama 6 menit, sekitar 30 permintaan bersamaan, dan kuota email harian. Pengunjung situs tidak memakai kuota ini, kecuali saat mengirim request atau bertanya ke asisten.
- Panggilan pertama setelah lama menganggur bisa 2 sampai 5 detik karena server Google perlu bangun.
- Jangan bagikan spreadsheet database dan jangan menambah editor di proyek Apps Script, karena editor bisa melihat Script Properties.
