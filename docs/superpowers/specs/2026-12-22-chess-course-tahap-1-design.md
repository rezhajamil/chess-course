# Chess Course — Tahap 1: Main dan Ulasan

Tanggal: 2026-12-22 · Status: disetujui lewat diskusi, siap dibuatkan rencana kerja

## 1. Apa yang dibangun

Aplikasi catur untuk satu orang (pemilik), dibuka di browser HP dan komputer, bisa dipasang di HP
seperti aplikasi. Di Tahap 1 pemilik bisa:

1. Bermain melawan komputer dengan 8 tingkat kesulitan.
2. Mengulas permainan yang sudah selesai, langkah demi langkah: nilai tiap langkah, panah langkah
   yang lebih baik, grafik siapa yang unggul, dan penjelasan yang ditulis AI.

Gambaran besar (tiga tahap, masing-masing punya dokumen sendiri):

| Tahap | Isi |
|---|---|
| 1 (dokumen ini) | Main lawan komputer + ulasan per langkah |
| 2 | Teka-teki taktik + latihan akhir permainan |
| 3 | Pelajaran berurutan + latihan pembukaan |

### Sengaja tidak dibuat di Tahap 1

- Jam catur atau batas waktu.
- Main lawan orang lain (online maupun bergantian di satu perangkat).
- Akun, kata sandi, papan peringkat.
- Kemajuan yang tersambung antar perangkat. Tiap perangkat menyimpan sendiri.
- Tombol "Petunjuk" saat bermain.
- Cadangan/ekspor data.
- Menu pelatihan (muncul di Tahap 2 dan 3; di Tahap 1 tidak ditampilkan sama sekali).

## 2. Keputusan yang sudah diambil

| Hal | Keputusan |
|---|---|
| Pemain | Sudah bisa main catur |
| Lawan | Komputer saja |
| Perangkat | HP dan komputer, bisa dipasang (PWA) |
| Bahasa layar | Indonesia |
| Tampilan papan | Hijau dan krem, bidak bergambar klasik (set "cburnett", bebas dipakai) |
| Penulisan langkah | Bidak ditulis dengan gambar (♘g5), bukan huruf |
| Penjelasan ulasan | Ditulis AI (Claude), kunci milik pemilik disimpan di perangkat |
| Server | Tidak ada. Semua berjalan di browser |
| Tampilan | Jenis fiturnya mirip situs catur populer, tetapi tampilan, nama, dan isi buatan sendiri |

## 3. Teknologi

Susunan sama dengan `../poker-course`: Vite + React + TypeScript, vitest untuk uji unit,
Playwright untuk uji menyeluruh, `vite-plugin-pwa` supaya bisa dipasang dan jalan tanpa internet.

| Keperluan | Komponen | Catatan |
|---|---|---|
| Aturan catur | `chess.js` 1.x (BSD) | Langkah sah, skak, mat, remis, notasi |
| Papan | `chessground` 9.x (GPL-3) | Seret dan ketuk, panah, sorotan petak, nyaman di layar sentuh |
| Mesin catur | `stockfish` 19.x (GPL-3), berkas `stockfish-19-lite-single.js/.wasm` | Jalan di Web Worker. Versi "lite-single" dipilih karena tidak butuh pengaturan server khusus dan lebih ringan untuk HP |
| AI | Claude API, model `claude-opus-5-6` | Dipanggil langsung dari browser dengan header `anthropic-dangerous-direct-browser-access: true` |
| Penyimpanan | `localStorage` | Permainan, ulasan, pengaturan |

Lisensi GPL: bebas untuk pemakaian pribadi. Kalau aplikasi dibagikan ke umum atau dijual, kode
aplikasinya wajib ikut dibuka.

## 4. Layar

Acuan tata letak: `../.superpowers/brainstorm/90778-1797926342/content/layout-ulasan-v3.html`.

1. **Beranda** — tombol "Main baru", daftar permainan terakhir (Riwayat), tombol "Pengaturan".
   Kalau ada permainan yang belum selesai, tampil "Lanjutkan permainan".
2. **Main baru** — pilih tingkat lawan (1–8) dan warna (Putih, Hitam, Acak).
3. **Main** — papan (terbalik kalau pemain memegang Hitam), nama lawan dan tingkatnya, tanda
   "sedang berpikir…", deretan langkah, tombol "Batalkan langkah" dan "Menyerah". Promosi pion
   memunculkan pilihan bidak. Saat permainan selesai: hasil dan tombol "Ulas permainan ini".
4. **Ulasan** — di komputer: papan di kiri, panel di kanan. Di HP: menurun.
   - Papan: langkah yang dimainkan disorot merah bila Kurang tepat/Keliru/Blunder, panah biru
     untuk langkah yang lebih baik, batang keunggulan di sisi papan.
   - Ringkasan: hasil, persentase ketepatan pemain, jumlah langkah per nilai.
   - Grafik keunggulan sepanjang permainan; diketuk untuk loncat ke langkah itu.
   - Kartu pelatih: nilai langkah, penjelasan, langkah yang lebih baik.
   - Daftar langkah dengan titik warna; tombol Sebelumnya/Berikutnya; tombol panah keyboard.
   - Tiga pelajaran utama dari permainan (dari AI).
5. **Pengaturan** — kolom kunci AI (tersembunyi seperti kata sandi), tombol "Uji kunci",
   tombol "Hapus kunci". Kalimat di bawahnya: kunci hanya disimpan di perangkat ini dan hanya
   dikirim ke Anthropic; tanpa kunci, ulasan tetap jalan tanpa penjelasan AI.

Nilai langkah dan warnanya: Terbaik (hijau tua), Bagus (hijau muda), Kurang tepat (kuning),
Keliru (jingga), Blunder (merah). Nilai selalu ditampilkan dengan tulisan, tidak hanya warna.

## 5. Bagian-bagian aplikasi

Setiap bagian punya satu tugas dan bisa diuji sendiri.

| Bagian | Tugas | Bergantung pada |
|---|---|---|
| `src/engine/` | Membungkus Stockfish di Web Worker. `bestMove(fen, level)` untuk lawan; `analyse(fen, depth)` mengembalikan `{ cp \| mate, bestMove, pv }` | berkas Stockfish di `public/` |
| `src/game/` | Keadaan satu permainan: langkah, batalkan, menyerah, hasil. Murni, tanpa UI | `chess.js` |
| `src/review/classify.ts` | Fungsi murni: peluang menang, nilai langkah, ketepatan, kalimat otomatis | — |
| `src/review/runReview.ts` | Menjalankan mesin atas seluruh permainan, melaporkan kemajuan, menghasilkan `Review` | `engine`, `classify` |
| `src/coach/` | Menyusun permintaan ke Claude dari `Review`, memanggilnya, memeriksa jawabannya, mengembalikan penjelasan atau galat bertipe | `fetch` |
| `src/storage/` | Simpan/muat permainan, ulasan, pengaturan | `localStorage` |
| `src/ui/` | Layar-layar di bagian 4 dan komponen `Board` pembungkus chessground | semua di atas |

### Tingkat lawan

| Tingkat | Skill Level Stockfish | Waktu pikir |
|---|---|---|
| 1 | 0 | 50 ms |
| 2 | 3 | 100 ms |
| 3 | 6 | 150 ms |
| 4 | 9 | 250 ms |
| 5 | 12 | 400 ms |
| 6 | 15 | 600 ms |
| 7 | 18 | 800 ms |
| 8 | 20 | 1000 ms |

Jalan pintas yang disadari: tingkat 1 mungkin masih terlalu kuat untuk sebagian orang. Kalau
terbukti begitu, tambahkan langkah acak pada tingkat 1–2.

### Aturan nilai langkah

Semua angka dilihat dari sisi yang melangkah.

- Peluang menang dari nilai mesin (centipawn): `W = 50 + 50 * (2 / (1 + exp(-0.00368208 * cp)) - 1)`.
  Mat untuk sisi itu = 100, mat melawan sisi itu = 0.
- Kehilangan `L = W(sebelum, langkah terbaik) - W(sesudah langkah yang dimainkan)`, minimal 0.
- Nilai: langkah sama dengan langkah terbaik mesin atau `L < 2` → **Terbaik**; `L < 10` → **Bagus**;
  `L < 20` → **Kurang tepat**; `L < 30` → **Keliru**; selebihnya → **Blunder**.
- Ketepatan satu langkah: `103.1668 * exp(-0.04354 * L) - 3.1669`, dibatasi 0–100. Ketepatan
  pemain = rata-rata ketepatan semua langkahnya.
- Mesin memeriksa tiap posisi sekali dengan kedalaman 14. Nilai "sesudah langkah ke-i" adalah
  nilai posisi ke-(i+1), jadi satu permainan N langkah butuh N+1 pemeriksaan.

### Kalimat otomatis (tanpa AI)

Satu kalimat dari pola tetap, berdasarkan nilai: misalnya untuk Blunder "Langkah ini merugikan
besar. Lebih baik ♗e3." dan untuk Terbaik "Ini langkah terbaik di posisi ini." Dipakai untuk
langkah yang tidak dijelaskan AI dan saat AI tidak tersedia.

### Penjelasan AI

- Satu permintaan per permainan. Isinya: daftar langkah, dan untuk tiap langkah pemain: nilai,
  kehilangan, langkah terbaik mesin, serta lanjutan mesin (pv) untuk langkah terbaik dan untuk
  langkah yang dimainkan.
- AI diminta menjelaskan hanya berdasarkan data mesin itu, dalam bahasa Indonesia sehari-hari,
  2–3 kalimat per langkah, memakai gambar bidak.
- AI menjelaskan: semua langkah pemain bernilai Kurang tepat, Keliru, Blunder; paling banyak 3
  langkah Terbaik yang paling menentukan; dan 3 pelajaran utama.
- Jawaban diminta dalam bentuk terstruktur (JSON) dan diperiksa sebelum dipakai. Jawaban yang
  bentuknya salah diperlakukan sebagai galat, bukan ditampilkan.
- Tombol "Jelaskan langkah ini" pada langkah lain mengirim permintaan kecil untuk satu langkah.
- Hasil disimpan bersama permainan; membuka ulang tidak memanggil AI lagi.
- Perkiraan biaya sekitar Rp1.500 per permainan (belum diukur).

## 6. Penyimpanan

`localStorage`, tiga kunci: `chess.settings` (kunci AI, tingkat dan warna terakhir),
`chess.current` (permainan yang sedang berjalan, disimpan tiap langkah), `chess.games`
(daftar permainan selesai beserta ulasannya, paling banyak 100 yang terbaru).

Jalan pintas yang disadari: `localStorage` terbatas sekitar 5 MB. Batas 100 permainan menjaganya
tetap aman; kalau nanti butuh lebih, pindah ke IndexedDB.

## 7. Kalau ada masalah

| Kejadian | Yang dilihat pemain |
|---|---|
| Tidak ada internet / kunci salah / saldo habis / AI menolak atau jawaban rusak | Nilai, panah, grafik tetap muncul. Kartu pelatih menampilkan kalimat otomatis, alasan singkat kenapa AI tidak tersedia, dan tombol "Coba lagi" |
| Belum ada kunci AI | Ulasan jalan tanpa AI; kartu pelatih menawarkan "Masukkan kunci AI di Pengaturan" |
| Halaman tertutup di tengah permainan | Beranda menawarkan "Lanjutkan permainan" |
| Halaman tertutup di tengah pemeriksaan ulasan | Ulasan diulang dari awal saat dibuka lagi |
| Mesin catur gagal dimuat | Pesan jelas dan tombol "Muat ulang"; permainan tidak hilang |
| Penyimpanan penuh atau rusak | Data rusak diabaikan dengan pesan; permainan tertua dibuang lebih dulu |
| Data browser dihapus | Semua riwayat hilang (diberitahukan di Pengaturan) |

## 8. Pengujian

- **Uji unit (vitest):** aturan nilai langkah dan ketepatan dengan angka contoh; kalimat otomatis;
  keadaan permainan (batalkan, menyerah, mat, remis, promosi); simpan/muat termasuk data rusak dan
  batas 100; penyusunan permintaan AI dan pemeriksaan jawabannya (jawaban tiruan, termasuk yang rusak).
- **Uji menyeluruh (Playwright):** mulai permainan, jalankan beberapa langkah, menyerah, buka
  ulasan, pastikan tiap langkah punya nilai dan grafik muncul. Panggilan AI ditiru: satu kali
  berhasil, satu kali gagal (pastikan ulasan tetap tampil).
- **Uji tangan:** satu ulasan sungguhan dengan kunci AI pemilik; coba di HP sungguhan.

## 9. Selesai kalau

1. Pemain bisa menyelesaikan satu permainan penuh melawan tiap tingkat tanpa langkah tidak sah.
2. Permainan yang ditutup di tengah jalan bisa dilanjutkan.
3. Ulasan menampilkan nilai untuk setiap langkah, panah, batang keunggulan, grafik, dan ketepatan.
4. Dengan kunci AI yang sah, kartu pelatih menampilkan penjelasan AI dan tiga pelajaran utama.
5. Tanpa kunci atau tanpa internet, ulasan tetap bisa dipakai dan alasannya ditampilkan.
6. Semua uji otomatis lulus dan aplikasi bisa dibangun (`npm run build`) tanpa galat.
7. Aplikasi bisa dipasang di HP dan dibuka tanpa internet (kecuali penjelasan AI).
