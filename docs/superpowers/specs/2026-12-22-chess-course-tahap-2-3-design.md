# Chess Course Tahap 2 dan 3: modul pelatihan

Tanggal: 22 Desember 2026. Pemilik meminta kedua tahap dikerjakan sekaligus ("semua tahap"), jadi
rancangannya digabung dalam satu dokumen. Tahap 1 (main lawan komputer dan ulasan per langkah) sudah jadi.

## Yang dibangun

Tombol **Latihan** di beranda membuka menu berisi empat modul. Semuanya berjalan di perangkat, tanpa
internet dan tanpa biaya. Kemajuan tersimpan di perangkat itu saja (sama seperti riwayat permainan).

| Modul | Apa yang dilakukan pemain | Isi |
|---|---|---|
| Pelajaran | Membaca penjelasan singkat lalu langsung mempraktikkan langkahnya di papan | 5 bab, sekitar 24 pelajaran, ditulis sendiri |
| Teka-teki taktik | Diberi posisi dari permainan sungguhan, mencari langkah terbaik | 1.423 teka-teki, 16 tema, 3 tingkat kesulitan |
| Latihan pembukaan | Mempelajari langkah awal yang populer beserta alasannya, lalu diuji hafalannya | sekitar 12 sampai 14 pembukaan |
| Latihan akhir permainan | Memenangkan atau menahan remis posisi akhir melawan komputer terkuat | sekitar 24 posisi dalam 5 kelompok |

### Pelajaran
Lima bab: Prinsip pembukaan, Taktik dasar, Strategi posisi, Menyerang raja, Dasar akhir permainan.
Tiap pelajaran 5 sampai 8 layar: penjelasan dengan papan dan panah, lalu soal "mainkan langkahnya".
Kalau salah, muncul petunjuk; setelah dua kali salah, pemain boleh minta langkahnya ditunjukkan.

### Teka-teki taktik
Sumber: kumpulan teka-teki gratis Lichess (lisensi CC0, bebas dipakai). Diambil dari 500 ribu baris
pertama berkas `lichess_db_puzzle.csv.zst` di database.lichess.org, lalu disaring: hanya yang populer
(disukai minimal 90%), sudah dimainkan minimal 1.000 kali, dan panjang jawabannya paling banyak 4 langkah.
Tema: mat dalam 1/2/3, mat baris belakang, mat tercekik, skak ganda, tusukan, ikatan, garpu, serangan
terbuka, pengalihan, umpan, bidak terjebak, bidak tak terjaga, promosi pion, pengorbanan.
Tingkat: Mudah (nilai 600 sampai 1199), Sedang (1200 sampai 1699), Sulit (1700 sampai 2400).
Langkah yang berbeda dari jawaban tetapi langsung skakmat tetap dihitung benar (aturan yang sama dengan Lichess).

### Latihan pembukaan
Dua cara: **Pelajari** (tiap langkah ditunjukkan dengan panah dan alasannya) dan **Uji** (pemain
memainkan langkahnya dari ingatan; nilai = persen langkah yang benar pada percobaan pertama).

### Latihan akhir permainan
Tiga jenis sasaran: skakmat, menjadikan pion menteri, atau menahan remis. Lawannya komputer pada
tingkat terkuat. Tiap posisi punya penjelasan ide dan tombol petunjuk.

## Cara memastikan isinya benar

- Semua posisi dan langkah di pelajaran, pembukaan, dan latihan akhir diperiksa otomatis: sah menurut
  aturan catur, dan dinilai oleh mesin catur (Stockfish) supaya langkah yang diajarkan memang langkah bagus.
- Semua 1.423 teka-teki dimainkan ulang otomatis untuk memastikan jawabannya sah.
- Uji otomatis per modul, ditambah uji menyeluruh di browser (ukuran HP dan komputer).

## Yang sengaja tidak dibuat

- Nilai/peringkat teka-teki pemain yang naik turun, papan peringkat, target harian, rentetan hari.
- Pengulangan terjadwal untuk pembukaan (pengingat kapan harus mengulang).
- Penjelasan AI di dalam modul pelatihan (AI hanya dipakai di ulasan permainan).
- Kemajuan yang tersambung antar perangkat, dan fitur cadangan.

## Catatan jujur

- Isi pelajaran ditulis oleh AI. Langkah-langkahnya diperiksa mesin catur, tetapi kalimat penjelasannya
  tidak diperiksa oleh pelatih catur manusia.
- Sasaran "tahan remis" yang panjang dinilai setelah sejumlah langkah dengan bantuan penilaian mesin
  catur, bukan dimainkan sampai 50 langkah.
