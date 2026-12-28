# Manor — Design system

Identitas Medieval Airbnb terinspirasi papan penginapan Inggris abad pertengahan. [Buka pratinjau interaktif](./index.html) di browser untuk melihat tema terang dan gelap, memilih tanggal, dan menghitung biaya menginap. Contoh Rosewood Inn menggunakan data simulasi.

## Logo

- [Logo lengkap](./manor-wood-logo.png) untuk header, halaman login, dan materi presentasi. Gunakan pada latar terang. Untuk tema gelap, gunakan lambang terpisah dan teks Manor dengan warna `--color-primary`.
- [Lambang papan kayu](./manor-wood.png) memakai gaya ilustrasi medieval fantasy seperti ikon benda dalam game RPG. Dua menara membentuk M, dengan kunci antik di pintu gerbang. Serat kayu cokelat, tepi kuningan, dan segel lilin merah memberi kesan papan penginapan tua.
- [Lambang sederhana](./manor.png) untuk ukuran kecil seperti favicon.
- Sisakan ruang kosong minimal seperempat tinggi lambang di sekeliling logo. Gunakan tinggi minimal 48 px untuk lambang bertekstur dan 24 px untuk lambang sederhana. Pertahankan rasio gambar.

## Warna dan tipografi

Gunakan [token CSS](../../applications/manor/src/styles/tokens.css) untuk warna, ukuran, jarak, dan bayangan. [Font lokal](./fonts.css) tersedia bersama lisensi masing-masing di folder `fonts`.

| Elemen | Token | Penggunaan |
| --- | --- | --- |
| Hijau hutan | `--color-primary` | Warna utama #173F35 pada tema terang. Tombol utama dan tautan. |
| Krem | `--color-background` | Latar halaman #F7F2E8 pada tema terang. |
| Emas | `--color-accent` | Aksen #C69A52. Gunakan teks gelap `--color-accent-foreground` di atas emas. |
| Kartu | `--color-surface` | Latar kartu penginapan, form, dan panel dasbor. |
| Nama Manor | `--font-wordmark` | UnifrakturMaguntia khusus logo. |
| Judul | `--font-display` | Lora 600. Judul halaman 32–48 px, judul bagian 26 px. |
| Isi | `--font-body` | Inter 16 px untuk teks, 14 px untuk label, 18–20 px untuk harga. |
| Kode | `--font-mono` | JetBrains Mono 13 px untuk ID reservasi dan data teknis. |

Untuk mode gelap, setel `data-theme="dark"` pada elemen `html`. Komponen memakai token semantik yang menyesuaikan tema.

## Komponen

- **Kartu penginapan** memakai foto, nama, lokasi, rating, dan harga per malam. Gunakan radius 18 px dan bayangan ringan.
- **Form** menempatkan label di atas input. Gunakan tinggi minimal 44 px, radius 12 px, dan garis fokus 3 px. Tampilkan pesan kesalahan di dekat input.
- **Tombol** memakai warna utama untuk pemesanan, warna sekunder untuk perubahan tanggal, dan warna destruktif untuk pembatalan.
- **Status** selalu menyertakan teks. Gunakan hijau untuk Dikonfirmasi, kuning untuk Menunggu pembayaran, dan merah untuk Dibatalkan.
- **Tata letak** memakai kelipatan 4 px. Jarak antarinput 16 px, padding kartu 24 px di desktop dan 16 px di ponsel. Susun kartu dan form dalam satu kolom pada layar sempit.
- **Dasbor** memakai palet dan tipografi yang sama. Gunakan Inter untuk tabel, JetBrains Mono untuk kode reservasi dan nilai teknis, serta Lora untuk judul halaman.

## Pemakaian

Impor `brand/fonts.css` dan `src/styles/tokens.css` dari stylesheet utama frontend Manor. Untuk contoh yang bisa langsung dibuka secara lokal, gunakan `documentations/brands/index.html`. Foto [inn.png](../../applications/manor/assets/inn.png) adalah ilustrasi penginapan untuk pratinjau.
