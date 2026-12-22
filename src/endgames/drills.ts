// Data only, no imports: scripts/check-endgames.mjs loads this file directly in Node.
// Every position here must pass `node scripts/check-endgames.mjs` (the engine plays both sides).

export interface Drill {
  id: string
  group: string
  title: string
  /** The player is the side to move here. */
  fen: string
  goal: 'mate' | 'promote' | 'draw'
  intro: string
  hint: string
  /** draw drills: after this many moves by the player the engine judges whether the position still holds */
  holdMoves?: number
  /** how far behind (centipawns) the engine may put the player at that check; only for a known fortress the engine misjudges */
  holdMargin?: number
}

export const DRILLS: Drill[] = [
  // ---- Mat dasar ----
  {
    id: 'mat-dua-benteng', group: 'Mat dasar', title: 'Tangga dua Benteng', goal: 'mate',
    fen: '8/8/6k1/R7/1R6/8/8/6K1 w - - 0 1',
    intro: 'Dua Benteng bisa menggiring Raja lawan ke tepi papan seperti menaiki anak tangga. Satu Benteng menjaga satu baris supaya Raja lawan tidak bisa kembali, dan Benteng yang lain memberi skak di baris berikutnya. Begitu terus bergantian sampai Raja lawan terdesak di baris paling ujung.',
    hint: 'Benteng di a5 sudah menjaga baris ke-5. Beri skak dengan Benteng satunya: ♖b6+. Setelah Raja lawan mundur, giliran Benteng a5 yang memberi skak di baris ke-7.',
  },
  {
    id: 'mat-menteri', group: 'Mat dasar', title: 'Skakmat dengan Menteri', goal: 'mate',
    fen: '8/8/8/3k4/8/8/8/Q3K3 w - - 0 1',
    intro: 'Menteri tidak bisa memberi skakmat sendirian; ia butuh bantuan Raja Anda. Persempit ruang gerak Raja lawan dengan Menteri sampai ia terdesak ke tepi papan, lalu dekatkan Raja Anda. Hati-hati: kalau Raja lawan tidak punya langkah padahal tidak sedang diskak, hasilnya remis.',
    hint: 'Jangan memberi skak terus-menerus. Mulai dengan ♕c3, lalu ikuti Raja lawan dengan Menteri supaya ruangnya makin sempit. Setelah Raja lawan di tepi papan, bawa Raja Anda mendekat, dan selalu sisakan satu petak untuk Raja lawan sampai skakmatnya siap.',
  },
  {
    id: 'mat-benteng', group: 'Mat dasar', title: 'Skakmat dengan Benteng', goal: 'mate',
    fen: '8/8/8/3k4/8/8/8/R3K3 w - - 0 1',
    intro: 'Benteng dan Raja Anda harus bekerja sama. Benteng membuat pagar yang tidak bisa dilewati Raja lawan, dan Raja Anda maju mendesak. Setiap kali kedua Raja berhadapan lurus dengan satu petak di antaranya, skak dari Benteng memaksa Raja lawan mundur satu baris.',
    hint: 'Mulai dengan ♖a4: Raja lawan sekarang tidak bisa turun melewati baris ke-4. Lalu bawa Raja Anda naik mendekat. Kalau Benteng diserang, pindahkan jauh ke sisi lain di baris yang sama.',
  },
  {
    id: 'mat-menteri-jauh', group: 'Mat dasar', title: 'Menteri dengan Raja yang jauh', goal: 'mate',
    fen: '8/8/8/4k3/8/8/8/K6Q w - - 0 1',
    intro: 'Sekarang Raja Anda berada jauh di pojok dan Raja lawan bebas di tengah papan. Caranya tetap sama: kurung dulu Raja lawan dengan Menteri, baru panggil Raja Anda. Di sini Anda perlu lebih sabar karena Raja Anda harus berjalan jauh.',
    hint: 'Mulai dengan ♕f3 untuk mengurung Raja lawan di separuh papan. Persempit terus dengan Menteri sampai Raja lawan di tepi, lalu jalankan Raja Anda dari pojok ke arah Raja lawan.',
  },
  {
    id: 'mat-dua-gajah', group: 'Mat dasar', title: 'Skakmat dengan dua Gajah', goal: 'mate',
    fen: '8/8/8/3k4/8/8/8/2B1KB2 w - - 0 1',
    intro: 'Dua Gajah yang berdiri bersebelahan membentuk pagar miring yang tidak bisa ditembus Raja lawan. Geser pagar itu sedikit demi sedikit dengan bantuan Raja Anda sampai Raja lawan terdesak ke pojok, karena skakmatnya hanya bisa terjadi di pojok papan. Latihan ini panjang, jadi sabar saja.',
    hint: 'Bawa dulu kedua Gajah dan Raja Anda ke tengah papan. Usahakan kedua Gajah selalu bersebelahan, dan Raja Anda berdiri dekat di belakangnya supaya Gajah tidak bisa dimakan.',
  },

  // ---- Akhir pion ----
  {
    id: 'pion-aturan-kotak', group: 'Akhir pion', title: 'Adu lari: aturan kotak', goal: 'promote',
    fen: '8/8/8/8/1P4k1/8/8/7K w - - 0 1',
    intro: 'Bisakah Raja lawan mengejar pion Anda? Bayangkan sebuah kotak dari petak pion sampai baris terakhir, dengan lebar yang sama ke samping. Kalau Raja lawan tidak bisa masuk ke kotak itu pada gilirannya, pion Anda tidak terkejar dan Raja Anda tidak perlu membantu.',
    hint: 'Majukan pion sekarang juga: b5. Raja lawan selalu tertinggal satu langkah, jadi terus majukan pion sampai b8. Kalau Anda membuang satu langkah saja, pion itu terkejar.',
  },
  {
    id: 'pion-petak-kunci', group: 'Akhir pion', title: 'Raja dulu, pion belakangan', goal: 'promote',
    fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',
    intro: 'Pion tidak bisa menang sendirian; Raja Anda harus membuka jalan di depannya. Kalau Raja Anda berhasil berdiri dua baris di depan pion, pion itu pasti bisa menjadi Menteri. Jadi jangan buru-buru memajukan pion: jalankan Raja lebih dulu.',
    hint: 'Jalankan Raja ke depan pion lebih dulu: ♔d2, lalu terus naik sampai baris ke-4. Simpan langkah pion untuk saat kedua Raja berhadapan dan Anda ingin lawan yang menyingkir.',
  },
  {
    id: 'pion-oposisi', group: 'Akhir pion', title: 'Menang dengan oposisi', goal: 'promote',
    fen: '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1',
    intro: 'Dua Raja yang berhadapan lurus dengan satu petak di antaranya disebut oposisi. Siapa yang harus melangkah pada saat itu, dialah yang rugi, karena terpaksa menyingkir dan memberi jalan. Di posisi ini giliran Anda, tetapi Anda punya satu langkah pion cadangan untuk membalik keadaan.',
    hint: 'Mainkan e3. Sekarang lawan yang harus melangkah, dan Rajanya terpaksa menyingkir. Majukan Raja Anda ke sisi yang ditinggalkan, dan jaga supaya Raja Anda selalu berada di depan pion.',
  },
  {
    id: 'pion-terlindung', group: 'Akhir pion', title: 'Pion bebas yang terlindung', goal: 'promote',
    fen: '8/8/8/1Pk5/P7/8/8/7K w - - 0 1',
    intro: 'Pion b5 Anda dijaga oleh pion a4. Raja lawan tidak berani memakan pion a4, sebab begitu ia menjauh, pion b langsung lari menjadi Menteri. Karena kedua pion itu aman dengan sendirinya, Raja Anda punya waktu untuk berjalan jauh dan membantu.',
    hint: 'Biarkan kedua pion di tempatnya dan bawa Raja Anda mendekat: ♔g2, ♔f3, lalu ♔e4. Setelah Raja Anda di samping pion, barulah majukan pion dengan aman.',
  },
  {
    id: 'pion-terobosan', group: 'Akhir pion', title: 'Terobosan tiga pion', goal: 'promote',
    fen: '8/ppp5/8/PPP5/8/7k/8/7K w - - 0 1',
    intro: 'Tiga pion Anda berhadapan dengan tiga pion lawan, dan kedua Raja terlalu jauh untuk membantu. Kelihatannya buntu, tetapi dengan mengorbankan dua pion Anda bisa membuka jalan untuk pion ketiga. Kuncinya: mulai dari pion yang di tengah.',
    hint: 'Mainkan b6. Kalau lawan memakannya dengan pion c, jawab a6. Kalau lawan memakannya dengan pion a, jawab c6. Setelah itu satu pion Anda lolos sampai baris terakhir.',
  },
  {
    id: 'pion-bebas-jauh', group: 'Akhir pion', title: 'Pion bebas di sisi yang jauh', goal: 'promote',
    fen: '8/6p1/4k2p/8/P3K2P/6P1/8/8 w - - 0 1',
    intro: 'Pion a Anda tidak dihalangi pion lawan, dan letaknya jauh dari pion-pion lain. Pion seperti ini umpan yang bagus: Raja lawan terpaksa pergi jauh untuk menghentikannya. Saat itulah Raja Anda memakan pion lawan di sisi lain, lalu salah satu pion Anda di sana menjadi Menteri.',
    hint: 'Majukan pion a supaya Raja lawan pergi mengejarnya. Begitu Raja lawan menjauh, bawa Raja Anda ke f5 lalu g6 untuk memakan pion g7 dan h6. Pion a boleh dikorbankan.',
  },
  {
    id: 'pion-bertahan', group: 'Akhir pion', title: 'Bertahan melawan satu pion', goal: 'draw', holdMoves: 12,
    fen: '8/4k3/8/3KP3/8/8/8/8 b - - 0 1',
    intro: 'Anda hanya punya Raja, sedangkan lawan punya Raja dan satu pion. Posisi ini tetap bisa remis asalkan Raja Anda tidak mau disingkirkan dari depan pion. Aturannya: tetap di depan pion, dan kalau harus mundur ke baris terakhir, mundurlah lurus ke belakang.',
    hint: 'Mainkan ♔d7 supaya berhadapan langsung dengan Raja lawan. Kalau pion maju memberi skak, kembalilah ke depan pion. Kalau harus mundur ke baris terakhir, pilih petak yang lurus di depan pion, bukan yang menyamping.',
  },
  {
    id: 'pion-tepi', group: 'Akhir pion', title: 'Pion tepi: lari ke pojok', goal: 'draw', holdMoves: 10,
    fen: '8/8/2k5/8/PK6/8/8/8 b - - 0 1',
    intro: 'Pion di lajur paling tepi adalah pion yang paling sulit dijadikan Menteri. Kalau Raja Anda sampai di pojok tujuan pion itu, lawan tidak bisa mengusir Anda: Raja Anda cukup bolak-balik di pojok. Paling jauh, Raja Anda terkurung tanpa langkah dan tanpa skak, dan itu juga remis.',
    hint: 'Bawa Raja Anda ke depan pion: ♔b6, lalu menuju pojok a8. Sesampainya di sana, cukup bolak-balik di sekitar pojok dan jangan pernah meninggalkannya.',
  },

  // ---- Akhir benteng ----
  {
    id: 'benteng-di-belakang', group: 'Akhir benteng', title: 'Benteng di belakang pion bebas', goal: 'promote',
    fen: '8/r5k1/P7/8/3K4/8/8/3R4 w - - 0 1',
    intro: 'Pion Anda di a6 sedang diserang Benteng lawan. Tempat terbaik untuk Benteng Anda adalah di belakang pion itu: dari sana ia menjaga pion sampai ke baris terakhir, dan makin maju pionnya, makin luas ruang gerak Benteng Anda. Benteng lawan yang menghadang di depan justru terkunci.',
    hint: 'Mainkan ♖a1 untuk menjaga pion dari belakang. Lalu bawa Raja Anda ke b6 lewat c5 untuk mengusir Benteng lawan, dan majukan pion sampai menjadi Menteri.',
  },
  {
    id: 'benteng-memotong', group: 'Akhir benteng', title: 'Memotong jalan Raja lawan', goal: 'promote',
    fen: 'r7/5k2/8/2P5/2K5/8/8/7R w - - 0 1',
    intro: 'Raja lawan ingin berlari ke depan pion Anda. Benteng Anda bisa menutup satu lajur penuh sehingga Raja lawan tidak bisa menyeberang. Selama Raja lawan terpotong, Raja dan pion Anda bisa maju bersama dengan tenang.',
    hint: 'Mainkan ♖e1: Raja lawan sekarang tidak bisa melewati lajur e. Setelah itu majukan Raja Anda lebih dulu (♔b5, lalu ♔b6), baru pion menyusul.',
  },
  {
    id: 'benteng-lucena', group: 'Akhir benteng', title: 'Membangun jembatan', goal: 'promote',
    fen: '1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1',
    intro: 'Pion Anda tinggal selangkah lagi, tetapi Raja Anda sendiri menghalanginya, dan begitu Raja keluar, Benteng lawan akan terus memberi skak. Jalan keluarnya disebut membangun jembatan: Benteng Anda naik ke baris ke-4 supaya nanti bisa menutup skak dari Benteng lawan.',
    hint: 'Usir dulu Raja lawan dengan ♖d1+, lalu mainkan ♖d4. Setelah itu keluarkan Raja Anda lewat c7. Saat Benteng lawan terus memberi skak, turunkan Raja Anda sampai baris ke-5, lalu tutup skaknya dengan ♖b4.',
  },
  {
    id: 'benteng-philidor', group: 'Akhir benteng', title: 'Bertahan di baris ke-6', goal: 'draw', holdMoves: 12,
    fen: '4k3/7R/8/3KP3/8/8/8/r7 b - - 0 1',
    intro: 'Lawan unggul satu pion dan ingin membawa Rajanya maju ke baris ke-6. Cegah itu dengan menaruh Benteng Anda di baris ke-6. Kalau lawan lalu memajukan pionnya ke baris itu, Raja lawan kehilangan tempat berlindung: saat itu turunkan Benteng jauh ke belakang dan beri skak terus dari sana.',
    hint: 'Mainkan ♖a6 dan biarkan Benteng mondar-mandir di baris ke-6. Begitu pion lawan maju ke e6, langsung turunkan Benteng ke baris pertama (♖a1) dan beri skak Raja lawan dari belakang.',
  },

  // ---- Menteri lawan pion ----
  {
    id: 'menteri-lawan-pion', group: 'Menteri lawan pion', title: 'Menteri melawan pion di baris ke-7', goal: 'mate',
    fen: '8/6K1/8/8/1Q6/8/3pk3/8 w - - 0 1',
    intro: 'Pion lawan tinggal selangkah lagi menjadi Menteri, dan Raja Anda masih jauh. Triknya: beri skak sampai Raja lawan terpaksa berdiri di depan pionnya sendiri. Selama pion itu terhalang, Raja Anda mendapat satu langkah gratis untuk mendekat. Ulangi terus sampai Raja Anda cukup dekat untuk skakmat.',
    hint: 'Dekati dengan skak, misalnya ♕e4+, lalu taruh Menteri di d3 atau e3 sehingga Raja lawan terpaksa masuk ke d1, di depan pionnya. Saat itu majukan Raja Anda satu langkah, lalu ulangi.',
  },
  {
    id: 'pion-tepi-lawan-menteri', group: 'Menteri lawan pion', title: 'Pion tepi melawan Menteri', goal: 'draw', holdMoves: 8,
    fen: '7K/8/8/8/8/1Q6/p7/1k6 b - - 0 1',
    intro: 'Biasanya Menteri menang melawan satu pion. Pion di lajur tepi adalah pengecualian kalau Raja lawan masih jauh. Saat diskak, Raja Anda bersembunyi di pojok, di depan pionnya sendiri. Di sana Raja Anda tidak punya langkah lagi, sehingga lawan harus melepas kepungannya atau permainan remis.',
    hint: 'Mainkan ♔a1. Raja Anda sekarang tidak punya langkah, jadi lawan terpaksa menjauhkan Menterinya. Setelah itu keluar lagi ke b1 atau b2 untuk mengancam menjadikan pion Menteri, dan kembali ke a1 setiap kali diskak dari lajur b.',
  },
  {
    id: 'pion-gajah-lawan-menteri', group: 'Menteri lawan pion', title: 'Pion lajur c melawan Menteri', goal: 'draw', holdMoves: 8,
    fen: '7K/8/8/8/8/1Q6/2p5/1k6 b - - 0 1',
    intro: 'Pion di lajur c atau f juga bisa menahan remis melawan Menteri, dengan trik yang berbeda. Saat diskak, Raja Anda masuk ke pojok dan meninggalkan pionnya. Kalau Menteri memakan pion itu, Raja Anda tidak punya langkah padahal tidak sedang diskak, dan permainan remis.',
    hint: 'Mainkan ♔a1. Kalau Menteri memakan pion c2, Raja Anda tidak punya langkah dan permainan remis. Kalau Menteri pergi, kembali ke b1 atau b2 dan ancam lagi menjadikan pion Menteri.',
  },

  // ---- Gajah dan Kuda ----
  {
    id: 'kuda-menjaga-pion', group: 'Gajah dan Kuda', title: 'Kuda menjaga pion dari belakang', goal: 'promote',
    fen: '8/8/1Pk5/8/N7/8/8/7K w - - 0 1',
    intro: 'Kuda Anda menjaga pion b6 dari belakang. Raja lawan tidak bisa memakan pion itu, dan kalau ia mengejar Kuda, pion langsung lari menjadi Menteri. Karena penjagaan ini aman dengan sendirinya, Raja Anda bebas berjalan mendekat untuk membantu.',
    hint: 'Jangan gerakkan Kuda maupun pion dulu. Bawa Raja Anda mendekat: ♔g2, ♔f3, ♔e4, terus sampai di dekat pion. Kalau Raja lawan pindah ke b5 untuk menyerang Kuda, langsung majukan pion ke b7.',
  },
  {
    id: 'gajah-warna-tepat', group: 'Gajah dan Kuda', title: 'Gajah yang tepat warna', goal: 'promote',
    fen: '6k1/8/8/6KP/3B4/8/8/8 w - - 0 1',
    intro: 'Gajah Anda berjalan di petak gelap, sama dengan warna pojok tujuan pion (h8). Karena itu Raja lawan tidak bisa bersembunyi di pojok: Gajah Anda menguasai petak itu. Antar pion Anda dengan Raja sampai menjadi Menteri.',
    hint: 'Majukan Raja ke g6 lebih dulu, lalu pion menyusul: h6 dan h7. Biarkan Gajah tetap di garis miring panjang yang menjaga h8. Hati-hati, jangan sampai Raja lawan kehabisan langkah tanpa diskak.',
  },
  {
    id: 'gajah-salah-warna', group: 'Gajah dan Kuda', title: 'Gajah yang salah warna', goal: 'draw', holdMoves: 10,
    holdMargin: 350, // a dead draw the engine scores near +1; a real loss here means the pawn queens, far above this
    fen: '8/4k3/8/6KP/8/3B4/8/8 b - - 0 1',
    intro: 'Lawan punya Gajah dan pion tepi, tetapi Gajahnya berjalan di petak terang sedangkan pojok tujuan pion (h8) petak gelap. Gajah itu tidak akan pernah bisa mengusir Raja Anda dari pojok. Jadi tugas Anda hanya satu: masuk ke pojok h8 dan tetap di sana.',
    hint: 'Lari ke pojok: ♔f7, lalu ♔g8 dan ♔h8. Setelah sampai, cukup bolak-balik antara h8 dan g8. Jangan pernah keluar dari pojok.',
  },
  {
    id: 'gajah-beda-warna', group: 'Gajah dan Kuda', title: 'Gajah beda warna', goal: 'draw', holdMoves: 10,
    fen: '8/8/3k1b2/3P2p1/4K1P1/5B2/8/8 b - - 0 1',
    intro: 'Lawan unggul satu pion, tetapi Gajah Anda berjalan di petak gelap dan Gajah lawan di petak terang, sehingga keduanya tidak akan pernah bertemu. Selama Raja Anda berdiri di petak gelap di depan pion lawan, Gajah lawan tidak bisa mengusirnya dan pion itu tidak bisa maju.',
    hint: 'Biarkan Raja Anda tetap di d6, tepat di depan pion. Gerakkan hanya Gajah, dan selalu taruh di garis miring dari d8 sampai g5 supaya pion g5 tetap terjaga, misalnya ♗e7 lalu ♗d8. Jangan taruh Gajah di petak yang bisa dimakan Raja lawan.',
  },
]
