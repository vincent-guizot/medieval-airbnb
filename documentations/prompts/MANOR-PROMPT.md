# Prompt Medieval Airbnb — Manor

Bertindak sebagai analis bisnis, desainer produk, dan perancang sistem untuk **Manor**, marketplace penginapan bertema medieval fantasy RPG. Proyek ini adalah tugas bootcamp. Susun spesifikasi yang bisa dipakai tim untuk membangun dan menguji versi awal.

Tulis dalam bahasa Indonesia. Gunakan tabel, daftar langkah, dan diagram alur teks jika diperlukan. Hasilkan dokumen teks saja. Jangan membuat mockup, wireframe, gambar, halaman HTML, atau kode aplikasi. Jangan mengubah Lighthouse, konfigurasi, generator, dokumentasi, maupun prompt bawaannya. Tempatkan aturan khusus Manor dalam spesifikasi proyek terpisah.

## Tujuan dan batas proyek

Tamu bisa mencari hotel, vila, apartemen, kastel, dan kabin, lalu memesan tempat menginap. Pengelola mengatur harga, ketersediaan, serta reservasi. Admin menangani akun, moderasi, dan sengketa.

Gunakan 15 halaman yang tercantum di bawah sebagai batas versi awal. Gunakan data penginapan contoh dan simulasi pembayaran. Tunda alur pembuatan, persetujuan, dan penerbitan iklan. Jika ada aturan yang belum diputuskan, tandai sebagai usulan atau pertanyaan terbuka.

## 1. Hak akses

Gunakan satu peran per akun. Guest adalah pengunjung tanpa login. Empat peran akun adalah MEMBER, HOST, CO_HOST, dan ADMIN. Gunakan nama peran yang konsisten di seluruh dokumen.

| Kategori | Hak akses |
| --- | --- |
| Guest | Mencari, melihat detail, harga, dan ketersediaan. Login wajib sebelum memesan. |
| Member | Memesan penginapan, menyimpan favorit, mengelola reservasi pribadi, serta menerima atau menolak undangan Co-host. |
| Host | Memesan penginapan milik orang lain dengan akun yang sama. Mengelola properti sendiri, harga, informasi, kalender, dan reservasi. Mengundang Member menjadi Co-host untuk properti tertentu dan mencabut aksesnya. |
| Co-host | Memesan penginapan lain dengan akun yang sama. Mengelola ketersediaan dan reservasi hanya di properti yang ditugaskan. Harga, informasi properti, serta penugasan staf dikelola Host. |
| Admin | Mengelola akun, menangguhkan pengguna, menonaktifkan iklan, dan menangani sengketa. Bisa membatalkan reservasi bermasalah. Hanya Admin yang bisa mengubah Member menjadi Host. |

Jelaskan cara memeriksa izin di server berdasarkan peran, identitas pemesan, kepemilikan properti, dan penugasan aktif. Undangan Co-host baru memberi akses setelah diterima. Pencabutan akses berlaku pada permintaan berikutnya meskipun sesi masih aktif. Sertakan contoh staf Hotel A yang memesan Vila B dengan akun yang sama.

## 2. Business process

Buat tabel proses dengan kolom **Tahap, Pelaku, Pemicu, Tindakan, Aturan, Hasil**. Uraikan proses berikut.

1. Admin menetapkan Host. Host mengatur harga dan kalender properti yang sudah tersedia, kemudian dapat mengundang Co-host.
2. Guest mencari penginapan berdasarkan lokasi, tanggal, dan jumlah tamu. Sistem menampilkan pilihan yang sesuai.
3. Tamu memilih tipe kamar atau unit, jumlah unit, dan tanggal. Jika perlu login, simpan pilihan sampai tamu kembali ke checkout.
4. Sistem menghitung total biaya dan memeriksa kapasitas, harga, serta ketersediaan. Tamu menyetujui rincian sebelum memesan.
5. Sistem menahan stok selama pembayaran simulasi. Pembayaran berhasil mengonfirmasi reservasi secara otomatis. Jika batas waktu habis, stok dilepas.
6. Host atau Co-host menangani check-in dan check-out. Tamu melihat status di Pesanan Saya.
7. Tamu dapat mengajukan pembatalan dan melihat nilai pengembalian dana sebelum menyetujui. Admin menangani sengketa dan mencatat keputusan.

Gunakan satu contoh pemesanan kamar untuk 12–14 Juli. Hitung dua malam, yaitu 12 dan 13 Juli. Jelaskan dampak pemesanan pada stok hotel dengan beberapa kamar sejenis dan vila yang disewa utuh.

## 3. Business flow

Susun alur keputusan dari pencarian hingga reservasi selesai. Tunjukkan siapa yang memicu perubahan, kondisi yang harus terpenuhi, status sebelum dan sesudah, serta dampak pada stok.

Gunakan alur utama berikut sebagai acuan.

Pencarian → Pilih penginapan → Login jika diperlukan → Periksa harga dan stok → Setujui total → Menunggu pembayaran → Dikonfirmasi → Check-in → Check-out → Selesai.

Jelaskan cabang ketika harga berubah, kamar terakhir direbut pemesan lain, pembayaran gagal atau kedaluwarsa, tamu membatalkan, serta Admin menyelesaikan sengketa. Pisahkan status reservasi dan pembayaran agar pembatalan serta pengembalian dana bisa dilacak.

Gunakan asumsi berikut untuk versi bootcamp dan tandai sebagai usulan.

- Satu pesanan mencakup satu properti dan satu rentang tanggal. Tamu dapat memilih beberapa kamar, termasuk tipe yang berbeda.
- Stok ditahan 15 menit setelah pesanan dibuat. Pemeriksaan dan alokasi stok semua malam dilakukan dalam satu transaksi untuk mencegah pemesanan ganda.
- Pembayaran penuh disimulasikan. Konfirmasi otomatis terjadi sekali setelah pembayaran berhasil. Jika simulasi berhasil setelah masa tahan berakhir, periksa stok sebelum mengambil keputusan.
- Harga disimpan sebagai rupiah bulat dengan mata uang IDR. Simpan harga per malam saat pemesanan agar perubahan tarif berikutnya tidak mengubah pesanan lama.

Tandai aturan nominal pengembalian dana, komisi platform, dan penyaluran dana ke Host sebagai keputusan terbuka. Jangan tambahkan integrasi pembayaran nyata.

## 4. User flow

Tulis satu alur per kategori akses. Gunakan format **Tujuan → Halaman awal → Tindakan → Keputusan → Hasil**. Sertakan jalur utama, kondisi gagal, dan cara kembali ke langkah sebelumnya.

- **Guest** membuka Beranda, mencari, melihat detail, memilih kamar, lalu login atau daftar. Setelah berhasil masuk, pilihan sebelumnya tersedia di checkout.
- **Member** memeriksa total, menyelesaikan pembayaran simulasi, melihat konfirmasi, membuka Pesanan Saya, dan mengelola pembatalan atau sengketa.
- **Host** memilih properti, mengatur harga dan ketersediaan, mengundang Co-host, lalu memeriksa reservasi tamu. Sertakan alur mencabut akses staf.
- **Co-host** menerima undangan, membuka properti yang ditugaskan, memperbarui kalender, dan menangani reservasi. Sertakan kondisi saat akses sudah dicabut.
- **Admin** mengubah Member menjadi Host, menangguhkan akun, meninjau iklan atau sengketa, dan memeriksa monitoring serta aktivitas.

Gunakan 15 halaman berikut. Gabungkan tindakan terkait di halaman yang sama.

| Area | Halaman |
| --- | --- |
| Publik dan autentikasi | 1. Beranda · 2. Hasil Pencarian · 3. Detail Penginapan · 4. Login · 5. Daftar |
| Akun dan pemesanan | 6. Checkout dan Simulasi Pembayaran · 7. Pesanan Saya · 8. Detail Pesanan · 9. Profil dan Undangan Co-host |
| Host dan Co-host | 10. Dasbor dan Daftar Properti · 11. Detail Properti dan Kalender · 12. Reservasi Tamu |
| Admin | 13. Dasbor Monitoring dan Aktivitas · 14. Kelola Pengguna dan Peran · 15. Moderasi Penginapan dan Sengketa |

Tempatkan favorit di daftar penginapan, konfirmasi dan pembatalan di Detail Pesanan, serta undangan staf di Detail Properti. Jelaskan kondisi kosong, proses memuat, kesalahan, dan keberhasilan yang relevan untuk tiap alur.

## 5. Design system Manor

Tulis panduan desain berbasis teks yang konsisten untuk semua halaman. Tema utama **medieval fantasy RPG** terinspirasi papan penginapan Inggris abad pertengahan dan ilustrasi benda dalam game. Gunakan bahan kayu, kuningan, dan cahaya hangat dengan detail yang tetap mudah dibaca.

### Identitas visual

- Logo berupa papan kayu cokelat dengan dua menara membentuk M, gerbang lengkung, kunci emas, dan segel lilin merah. Gunakan lambang bersama tulisan Manor bergaya Old English.
- Gunakan ukuran lambang minimal 48 px untuk versi bertekstur dan 24 px untuk versi sederhana. Sisakan ruang kosong minimal seperempat tinggi lambang.
- Gunakan ilustrasi bergaya lukisan fantasi untuk penginapan. Pilih pencahayaan hangat, garis tegas, dan kedalaman yang jelas. Pertahankan warna alami pada gambar agar penginapan mudah dibedakan.

### Palet warna

Gunakan tema kayu gelap sebagai identitas utama. Definisikan token semantik agar warna dipakai konsisten di seluruh komponen.

| Token | Warna | Penggunaan |
| --- | --- | --- |
| wood-dark | #140C06 | Bayangan, kontur gelap, teks pada tombol emas |
| wood | #251309 | Latar utama dan panel |
| wood-mid | #422512 | Permukaan kayu yang lebih terang |
| brass | #C68D47 | Bingkai, garis pemisah, dan detail logam |
| gold | #F4C374 | Tombol utama, ikon aktif, harga, dan rating |
| gold-light | #FFE5A9 | Sorotan, judul aksen, dan garis fokus |
| gold-deep | #A2682A | Tepi bawah tombol dan efek timbul |
| cream | #FFF3D9 | Teks utama |
| sand | #E9CFAC | Teks sekunder, lokasi, dan keterangan |

Terapkan tekstur papan horizontal dengan lapisan gelap di belakang teks. Gunakan kontras minimal 4,5:1 untuk teks biasa. Beri status label yang jelas, disertai warna hijau untuk Dikonfirmasi, kuning untuk Menunggu pembayaran, dan merah untuk Dibatalkan.

### Tipografi dan komponen

- **UnifrakturMaguntia** khusus nama Manor. Gunakan **Lora** untuk judul dan nama penginapan, **Inter** untuk navigasi, isi, dan formulir, serta **JetBrains Mono** untuk ID reservasi dan data teknis.
- Gunakan teks isi 16 px, label 14 px, judul bagian 26–34 px, dan judul utama responsif 30–72 px. Gunakan ketebalan 600 untuk judul dan 700 untuk harga.
- Gunakan jarak kelipatan 4 px, tinggi kontrol minimal 44 px, radius 8–14 px, bingkai kuningan tipis, bayangan lembut, dan garis fokus 3 px.
- Tombol utama memakai emas dengan teks cokelat gelap. Tombol sekunder memakai kayu gelap dan garis kuningan. Tombol pembatalan memakai warna destruktif dan konfirmasi sebelum tindakan.
- Kartu penginapan memuat ilustrasi, nama, lokasi, jenis, rating, harga per malam, dan tombol favorit. Form pencarian memuat destinasi, check-in, check-out, jumlah tamu, dan tombol Cari.
- Gunakan ikon garis yang konsisten. Terapkan susunan responsif tiga kolom di desktop, dua di tablet, dan satu di ponsel. Pastikan kontrol dapat digunakan dengan keyboard dan tidak saling menutupi.

## 6. Pemeriksaan akhir

Akhiri dengan kriteria penerimaan yang dapat diuji untuk tiap peran, pemesanan ganda, pembayaran simulasi, pembatalan, validasi tanggal, dan pencabutan akses Co-host.

Sertakan pemeriksaan observability sesuai kontrak proyek. GET /api/health, /api/version, /api/public, dan sumber katalog di /api/public/* dapat diakses tanpa login. Informasi publik tidak boleh memuat data pribadi. GET /api/monitoring dan /api/activities khusus Admin. Periksa 401 tanpa token dan 403 untuk akun tanpa izin. Untuk /api/health, baca status aplikasi dan database dalam respons karena HTTP 200 juga dapat menyertai status DOWN.

Tutup dengan daftar keputusan yang masih terbuka. Batasi hasil pada spesifikasi tertulis untuk tugas bootcamp.
