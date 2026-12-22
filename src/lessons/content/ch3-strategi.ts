import type { Chapter } from '../lesson'

// Every position below was printed with chess.js and compared with the text that describes it,
// and every `move` step was checked with scripts/check-lessons.mjs.

const p = (...paragraphs: string[]) => paragraphs.join('\n\n')

// Black's d5 pawn has no pawn on the c or e file. Attacked by Nc3 + Rd1, guarded by Nf6 + Rd8.
const TERISOLASI = '3r2k1/pp2bppp/5n2/3p4/8/2N1P3/PP2BPPP/3R2K1 w - - 0 1'
// Black's c5 and c6 pawns: doubled, and isolated too (no b or d pawn). Rc1 looks at c5.
const GANDA = 'r5k1/p3bppp/2p5/2p5/8/1P2P1N1/P4PPP/2R3K1 w - - 0 1'
// The Nc6 is the only guard of e5; b7 is the only thing that can take back on c6.
const BUAT_GANDA = '6k1/ppp2ppp/2n5/1Bb1p3/4P3/5N2/PPP2PPP/6K1 w - - 0 1'
// Black's d6 pawn: e-pawn already on e5, no c-pawn, d5 covered by c4, e4, Nc3 and the rooks.
const TERBELAKANG = '3r2k1/pp1r1ppp/3pb3/4p3/2P1P3/1PN2P2/P2R2PP/3R2K1 w - - 0 1'

// White's d5 pawn: no black pawn on the c, d or e file.
const BEBAS = '6k1/pp3ppp/8/3P4/8/8/PP3PPP/6K1 w - - 0 1'
// The same pawn stopped by a knight on d6, with the white rook behind it.
const BLOKADE = '3r2k1/pp3ppp/3n4/3P4/8/4B3/PP3PPP/3R2K1 w - - 0 1'
// d6-d7 attacks the Nc8 and the Re8.
const GARPU_PION = '2n1r1k1/pp3ppp/3P4/8/5B2/8/PP3PPP/3R2K1 w - - 0 1'
// Three against three, black king too far: b6 breaks through.
const TEROBOSAN = '8/ppp5/6k1/PPP5/8/8/6K1/8 w - - 0 1'

// Both bishops on light squares. Black's pawns all on light squares, White's all on dark ones.
const GAJAH_BURUK = '2b5/1p6/p2kp1p1/5p1p/BP1K1P1P/P3P1P1/8/8 w - - 0 1'
// White's Bc1 behind c3, d4, e5, f4 (all dark). The a3-f8 diagonal holds Qe7 and Rf8.
const GAJAH_KELUAR = 'r4rk1/pp1bqppp/4p3/3pP3/3P1P2/1PP5/3Q2PP/R1B2RK1 w - - 0 1'

// d5: guarded by c4 and e4, no black c or e pawn can hit it, black has no knight or light bishop.
const POS_D5 = '3r2k1/p1r1qpbp/1p1p2p1/2p1p3/2P1P3/1PN2P2/P2Q2PP/3R1RK1 w - - 0 1'
// The same structure with the knight still on f1: route f1-e3-d5.
const RUTE_KUDA = '3r2k1/p1r1qpbp/1p1p2p1/2p1p3/2P1P3/1P3P2/P2Q2PP/3RRNK1 w - - 0 1'
// d6: guarded by e5, no black c7 or e7 pawn, black's bishop is light-squared. Nd6 hits c8 and e8.
const POS_D6 = '2r1r1k1/pb3ppp/1p2p3/2p1P3/2P1NP2/1P6/P5PP/3R1RK1 w - - 0 1'

// Only the d-file has no pawns.
const LAJUR_D = 'r4rk1/pp3ppp/2p1p3/8/8/2P1P3/PP3PPP/R4RK1 w - - 0 1'
// Open e-file, Ne5 unguarded, Ra8 shut in by Bc8, f7 pinned by Bb3.
const REBUT_LAJUR = 'r1b3k1/ppp2ppp/8/4n3/8/1BN5/PPP2PPP/R5K1 w - - 0 1'
// A white rook already on the seventh rank.
const BARIS_TUJUH = '5rk1/1R3ppp/p7/8/8/1P5P/P4PP1/6K1 w - - 0 1'
// Rd7 attacks the unguarded Be7 and the unguarded b7 pawn.
const MASUK_TUJUH = '5rk1/1p2bppp/p7/8/8/1P2B2P/P4PP1/3R2K1 w - - 0 1'

// White is a pawn up (a5). Queens face each other on the e-file; after Qxe6 fxe6 the a-pawn runs.
const TUKAR_MENTERI = '8/5pk1/4q1p1/P1p4p/2P1Q2P/6P1/5PK1/8 w - - 0 1'
// Black offers queens on c5. Qh6 threatens Qg7 mate; h5 is covered by Be2, f8 is taken by the rook.
const JANGAN_TUKAR = '2r2rk1/pp3p1p/5Pp1/2q3Q1/8/8/PP2BPPP/3R2K1 w - - 0 1'

export const chapter: Chapter = {
  id: 'strategi',
  title: 'Strategi posisi',
  summary: 'Cara menilai posisi dan menyusun rencana saat tidak ada taktik.',
  lessons: [
    {
      id: 'strategi-kelemahan-pion',
      title: 'Kelemahan pion',
      summary: 'Tiga jenis pion lemah (terisolasi, ganda, terbelakang) dan cara menyerangnya.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Pion tidak bisa mundur. Setiap langkah pion mengubah posisi untuk selamanya, dan pion yang salah tempat tetap menjadi kelemahan sampai akhir permainan.',
            'Pion disebut lemah bila tidak bisa dijaga oleh pion lain. Akibatnya bidak besar harus menjaganya, dan bidak yang sibuk menjaga tidak bisa menyerang.',
            'Rencana yang sederhana dan sering menang: temukan pion lemah lawan, serang dengan lebih banyak bidak daripada yang menjaganya, lalu ambil. Ada tiga jenis pion lemah yang perlu Anda kenali.',
          ),
        },
        {
          kind: 'text',
          fen: TERISOLASI,
          marks: ['d5'],
          arrows: [['c3', 'd5'], ['d1', 'd5']],
          text: p(
            'Pion terisolasi adalah pion yang tidak punya pion kawan di lajur kiri dan kanannya. Pion Hitam di d5 (dilingkari) contohnya: di lajur c dan lajur e sudah tidak ada pion Hitam.',
            'Tidak ada pion yang bisa menjaganya, jadi tugas itu jatuh ke bidak: Kuda f6 dan Benteng d8. Putih menyerangnya dengan Kuda c3 dan Benteng d1 (panah).',
            'Dua penyerang, dua penjaga: untuk sementara pion itu aman. Biasakan menghitung seperti ini.',
          ),
        },
        {
          kind: 'move',
          fen: TERISOLASI,
          prompt: 'Anda bermain Putih. Pion d5 diserang dua kali dan dijaga dua kali. Tambahkan penyerang ketiga.',
          accept: ['e2f3'],
          hint: 'Bidak Anda yang mana belum ikut menyerang d5? Cari diagonal yang mengarah ke pion itu.',
          explain: '♗f3! Sekarang Gajah, Kuda dan Benteng menyerang d5, melawan dua penjaga. Hitam tidak punya pion yang bisa membantu dan tidak sempat menambah penjaga, jadi pion itu jatuh pada langkah berikutnya. Begitulah cara mengalahkan pion terisolasi: tumpuk serangan sampai penjaganya kalah jumlah.',
        },
        {
          kind: 'text',
          fen: GANDA,
          marks: ['c5', 'c6'],
          arrows: [['c1', 'c5']],
          text: p(
            'Pion ganda adalah dua pion sewarna di lajur yang sama, seperti pion Hitam di c5 dan c6 (dilingkari). Keduanya tidak bisa saling menjaga, dan pion yang belakang terhalang oleh yang depan.',
            'Di sini keadaannya lebih buruk lagi: pion b dan d Hitam sudah tidak ada, sehingga pion ganda itu juga terisolasi. Benteng Putih sudah mengincar c5 (panah).',
            'Pion ganda biasanya muncul saat lawan terpaksa memakan balik dengan pion. Itu yang akan Anda paksa sekarang.',
          ),
        },
        {
          kind: 'move',
          fen: BUAT_GANDA,
          prompt: 'Anda bermain Putih. Pion e5 hanya dijaga oleh Kuda c6. Temukan pertukaran yang merusak susunan pion Hitam dan sekaligus memenangkan pion.',
          accept: ['b5c6'],
          hint: 'Singkirkan satu-satunya penjaga pion e5. Dengan apa Hitam harus memakan balik?',
          explain: '♗xc6! Hitam harus memakan balik dengan pion b, sehingga muncul pion ganda di lajur c. Penjaga e5 sudah hilang, jadi ♘xe5 memenangkan pion. Dari e5 Kuda langsung mengincar pion c6, yang kini tidak bisa dijaga pion lain. Satu pertukaran, dua keuntungan: susunan pion lawan rusak dan Anda unggul satu pion.',
        },
        {
          kind: 'text',
          fen: TERBELAKANG,
          marks: ['d6', 'd5'],
          arrows: [['d2', 'd6']],
          text: p(
            'Pion terbelakang adalah pion yang tertinggal di belakang pion kawan di sebelahnya dan tidak bisa maju dengan aman. Pion Hitam di d6 contohnya: pion e sudah di e5 dan pion c sudah tidak ada. Kalau maju ke d5, ia langsung dimakan.',
            'Di depan pion itu tidak ada pion Putih, jadi kedua Benteng Putih menumpuk di lajur d dan menekannya (panah). Kedua Benteng Hitam terikat menjaganya.',
            'Petak d5 di depannya tidak bisa lagi dijaga pion Hitam: tempat yang bagus untuk Kuda Putih.',
          ),
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Pion lemah adalah pion yang tidak bisa dijaga pion lain: terisolasi (tanpa pion kawan di lajur sebelahnya), ganda (dua pion di satu lajur), atau terbelakang (tertinggal dan tidak bisa maju).',
            '2. Hitung penyerang dan penjaga. Tambah penyerang sampai Anda unggul jumlah, baru ambil pionnya.',
            '3. Sebelum memajukan pion sendiri, ingat bahwa pion tidak bisa mundur. Jangan membuat kelemahan tanpa alasan.',
          ),
        },
      ],
    },
    {
      id: 'strategi-pion-bebas',
      title: 'Pion bebas',
      summary: 'Pion yang tidak bisa dihentikan pion lawan: cara membuatnya dan cara membawanya maju.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Pion bebas adalah pion yang tidak bisa lagi dihalangi atau dimakan oleh pion lawan: tidak ada pion lawan di depannya, baik di lajurnya sendiri maupun di dua lajur sebelahnya.',
            'Pion seperti ini berbahaya karena hanya bidak yang bisa menghentikannya. Semakin dekat ia ke baris terakhir, semakin banyak bidak lawan yang terikat menjaganya, dan di bagian papan yang lain Anda jadi unggul jumlah.',
            'Banyak permainan diputuskan oleh satu pion bebas yang berhasil menjadi Menteri.',
          ),
        },
        {
          kind: 'text',
          fen: BEBAS,
          marks: ['d6', 'd7', 'd8'],
          arrows: [['d5', 'd8']],
          text: p(
            'Pion Putih di d5 adalah pion bebas. Periksa tiga lajur: c, d dan e. Tidak ada satu pun pion Hitam di depannya, jadi jalannya ke d8 (panah) hanya bisa ditutup oleh bidak.',
            'Pion a2 dan b2 belum bebas: di depan mereka masih berdiri pion a7 dan b7.',
            'Cara memeriksa ini cepat dan berguna di setiap akhir permainan: lihat lajur pion itu dan dua lajur tetangganya.',
          ),
        },
        {
          kind: 'text',
          fen: BLOKADE,
          marks: ['d6'],
          arrows: [['d1', 'd5']],
          text: p(
            'Lawan akan berusaha memblokade pion bebas Anda, yaitu menaruh bidak tepat di depannya. Di sini Kuda Hitam berdiri di d6 (dilingkari). Kuda adalah penghalang terbaik: dari sana ia tetap menjangkau banyak petak.',
            'Tugas Anda ada dua. Pertama, jaga pion bebas itu, paling baik dengan Benteng dari belakang (panah). Kedua, usir atau tukar bidak penghalangnya.',
            'Sebaliknya, bila lawan yang punya pion bebas, hentikan di petak depannya sebelum ia maju lebih jauh.',
          ),
        },
        {
          kind: 'move',
          fen: GARPU_PION,
          prompt: 'Anda bermain Putih. Pion bebas Anda sudah sampai di d6, dijaga Gajah dan Benteng, dan Kuda Hitam menyerangnya. Cari langkah terkuat.',
          accept: ['d6d7'],
          hint: 'Pion menyerang serong ke depan. Dari petak mana pion Anda menyerang dua bidak sekaligus?',
          explain: 'd7! Pion maju sambil menyerang Kuda c8 dan Benteng e8 sekaligus, dan selangkah lagi menjadi Menteri. Hitam tidak bisa menyelamatkan semuanya dan kehilangan bidak. Pion bebas yang sudah maju jauh bukan cuma calon Menteri: ia juga menciptakan ancaman bagi bidak-bidak di baris belakang lawan.',
        },
        {
          kind: 'move',
          fen: TEROBOSAN,
          prompt: 'Bagaimana kalau belum ada pion bebas? Kadang ia bisa dibuat dengan paksa. Tiga pion Putih berhadapan dengan tiga pion Hitam, dan Raja Hitam jauh. Anda bermain Putih: korbankan pion untuk membuka jalan.',
          accept: ['b5b6'],
          hint: 'Mulailah dengan pion yang di tengah.',
          explain: 'b6! Kalau Hitam memakan dengan pion a, Anda bermain c6: Hitam memakan lagi, lalu a6 dan pion a tidak tertahan. Kalau Hitam memakan dengan pion c, Anda bermain a6, lalu c6 dan pion c yang lolos. Anda mengorbankan dua pion, tetapi pion ketiga menjadi Menteri sebelum Raja Hitam sempat datang. Cara ini disebut terobosan.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Pion bebas: tidak ada pion lawan di lajurnya dan di dua lajur sebelahnya. Hanya bidak yang bisa menghentikannya.',
            '2. Punya pion bebas? Jaga dari belakang dan dorong maju: setiap langkahnya mengikat bidak lawan. Lawan yang punya? Hentikan dengan bidak di petak depannya.',
            '3. Belum punya? Buat dengan menukar pion di sisi tempat Anda unggul jumlah pion, atau dengan terobosan.',
          ),
        },
      ],
    },
    {
      id: 'strategi-gajah',
      title: 'Gajah baik dan Gajah buruk',
      summary: 'Mengapa susunan pion menentukan kekuatan Gajah, dan apa yang harus dilakukan dengan Gajah yang terkurung.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Gajah hanya berjalan di petak satu warna seumur hidupnya. Karena itu kekuatannya sangat bergantung pada pion Anda sendiri.',
            'Bila pion-pion Anda berdiri di petak yang warnanya sama dengan Gajah, mereka menutup jalannya. Itu Gajah buruk. Bila pion Anda berdiri di warna yang lain, diagonalnya terbuka. Itu Gajah baik.',
            'Selisih ini sering cukup untuk memenangkan akhir permainan, walau jumlah bidak sama.',
          ),
        },
        {
          kind: 'text',
          fen: GAJAH_BURUK,
          marks: ['a6', 'b7', 'e6', 'f5', 'g6', 'h5'],
          arrows: [['c8', 'd7']],
          text: p(
            'Kedua pihak punya satu Gajah yang berjalan di petak putih, tetapi nilainya jauh berbeda.',
            'Pion Hitam (dilingkari) semuanya berdiri di petak putih, sewarna dengan Gajahnya. Gajah c8 terkurung: ia hanya punya satu langkah, ke d7 (panah). Itu Gajah buruk.',
            'Pion Putih semuanya di petak hitam, jadi Gajah a4 bebas bergerak. Ada bonusnya: pion-pion Hitam di petak putih adalah sasaran yang bisa diserangnya.',
          ),
        },
        {
          kind: 'move',
          fen: GAJAH_BURUK,
          prompt: 'Anda bermain Putih. Pion Hitam di sayap Raja berdiri berantai di petak putih. Bawa Gajah Anda ke belakang rantai itu dan serang pion yang menopangnya.',
          accept: ['a4e8'],
          hint: 'Pion g6 menjaga f5 dan h5, tetapi siapa yang menjaga g6? Cari diagonal panjang dari a4.',
          explain: '♗e8! Gajah menyerang g6, pion yang menopang f5 dan h5. Gajah Hitam tidak punya jalan untuk menjaganya, dan Raja Hitam terlalu jauh. Setelah ♗xg6, pion h5 ikut jatuh. Inilah hukuman untuk Gajah buruk: pionnya sendiri mengurungnya, sekaligus menjadi makanan bagi Gajah lawan.',
        },
        {
          kind: 'text',
          fen: GAJAH_KELUAR,
          marks: ['c3', 'd4', 'e5', 'f4'],
          text: p(
            'Sekarang Anda yang punya Gajah buruk. Pion c3, d4, e5 dan f4 (dilingkari) berdiri di petak hitam dan mengurung Gajah c1.',
            'Ada dua obat. Pertama, bawa Gajah itu ke luar rantai pion, ke diagonal yang tidak tertutup pion sendiri. Kedua, tukar dengan Gajah atau Kuda lawan, sehingga kelemahan Anda hilang dari papan.',
            'Yang jangan dilakukan: membiarkannya menjadi penonton di belakang pion.',
          ),
        },
        {
          kind: 'move',
          fen: GAJAH_KELUAR,
          prompt: 'Anda bermain Putih. Carikan Gajah c1 sebuah diagonal di luar rantai pion, dan perhatikan bidak Hitam mana saja yang berdiri di diagonal itu.',
          accept: ['c1a3'],
          hint: 'Pion b sudah maju ke b3. Petak mana yang kini terbuka untuk Gajah?',
          explain: '♗a3! Di diagonal dari a3 ke f8 tidak ada pion Putih, dan Gajah langsung menyerang Menteri e7. Di belakang Menteri berdiri Benteng f8: begitu Menteri menyingkir, ♗xf8 menukar Gajah dengan Benteng, untung besar bagi Putih. Gajah yang tadinya terkurung menjadi bidak yang menentukan hanya dengan satu langkah.',
        },
        {
          kind: 'text',
          text: p(
            'Tiga pegangan untuk permainan Anda sendiri:',
            'Taruh pion di warna yang berlawanan dengan Gajah Anda. Pion dan Gajah lalu saling melengkapi: pion menjaga satu warna, Gajah menjaga warna lainnya.',
            'Bila lawan punya Gajah buruk, jangan tukar Gajah itu. Tukarlah bidak-bidak yang lain: di akhir permainan kelemahannya makin terasa.',
            'Kuda sering lebih kuat daripada Gajah buruk, karena Kuda bisa berdiri di petak yang warnanya tidak pernah bisa disentuh Gajah itu.',
          ),
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Gajah buruk terkurung oleh pion sendiri yang sewarna dengannya. Gajah baik punya diagonal terbuka.',
            '2. Punya Gajah buruk: keluarkan ke luar rantai pion, atau tukar. Lawan yang punya: pertahankan di papan dan serang pion-pionnya.',
            '3. Saat memajukan pion, pikirkan Gajah Anda. Jangan menutup jalannya sendiri.',
          ),
        },
      ],
    },
    {
      id: 'strategi-pos-kuda',
      title: 'Pos kuat untuk Kuda',
      summary: 'Petak di wilayah lawan yang tidak bisa diserang pion: rumah terbaik bagi Kuda.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Jangkauan Kuda pendek. Di barisan belakang ia hampir tidak berpengaruh, sedangkan di dekat wilayah lawan ia menyerang delapan petak sekaligus.',
            'Masalahnya, Kuda yang maju mudah diusir pion. Karena itu ia butuh pos kuat: petak di wilayah lawan yang dijaga pion Anda sendiri dan tidak bisa lagi diserang pion lawan.',
            'Kuda di pos kuat tidak bisa diusir. Ia menekan posisi lawan sepanjang permainan, dan nilainya sering menyamai Benteng.',
          ),
        },
        {
          kind: 'text',
          fen: POS_D5,
          marks: ['d5'],
          arrows: [['c4', 'd5'], ['e4', 'd5']],
          text: p(
            'Petak d5 (dilingkari) adalah pos kuat bagi Putih. Periksa tiga hal.',
            'Dijaga pion sendiri? Ya, oleh c4 dan e4 (panah).',
            'Bisakah pion Hitam mengusir bidak dari sana? Tidak. Hanya pion di lajur c atau e yang bisa menyerang d5, dan keduanya sudah melewatinya: mereka berdiri di c5 dan e5.',
            'Adakah bidak kecil Hitam yang bisa menukarnya? Tidak ada Kuda, dan Gajah g7 berjalan di petak hitam sedangkan d5 petak putih.',
            'Petak seperti ini disebut juga lubang di posisi lawan.',
          ),
        },
        {
          kind: 'move',
          fen: POS_D5,
          prompt: 'Anda bermain Putih. Kuda c3 siap menempati pos kuatnya. Sebelum melangkah, lihat bidak Hitam mana saja yang akan diserangnya dari sana.',
          accept: ['c3d5'],
          hint: 'Pos kuat itu baru saja Anda periksa di langkah sebelumnya.',
          explain: '♘d5! Dari pos kuatnya Kuda menyerang Menteri e7 dan Benteng c7 sekaligus. Tidak ada bidak Hitam yang bisa memakannya, jadi Menteri harus menyingkir dan ♘xc7 menukar Kuda dengan Benteng. Kuda di pos kuat bukan hanya enak dipandang: taktik seperti ini muncul dengan sendirinya.',
        },
        {
          kind: 'text',
          fen: RUTE_KUDA,
          marks: ['d5'],
          arrows: [['f1', 'e3'], ['e3', 'd5']],
          text: p(
            'Kuda jarang sudah berdiri di sebelah pos kuatnya. Biasanya ia harus berjalan dulu.',
            'Di sini pos kuatnya sama, d5, tetapi Kuda Putih ada di f1. Rutenya: dari f1 ke e3, lalu ke d5 (panah). Rencana seperti ini layak dijalankan walau memakan dua langkah, karena hasilnya permanen.',
            'Bila lawan masih punya Kuda atau Gajah yang menjaga petak itu, tukar dulu bidak tersebut. Pos kuat baru benar-benar kuat bila tidak ada yang bisa menukar Kuda Anda.',
          ),
        },
        {
          kind: 'move',
          fen: POS_D6,
          prompt: 'Anda bermain Putih. Pion e5 menjaga sebuah petak jauh di wilayah Hitam, dan tidak ada pion Hitam yang bisa menyerang petak itu. Lompatkan Kuda ke sana.',
          accept: ['e4d6'],
          hint: 'Pion e5 menjaga d6 dan f6. Dari petak mana Kuda menyerang kedua Benteng Hitam?',
          explain: '♘d6! Pos kuat di baris keenam lebih kuat lagi. Kuda dijaga pion e5, tidak bisa diusir pion, dan Gajah Hitam berjalan di petak putih sehingga tidak bisa menyentuhnya. Dari d6 Kuda menyerang Benteng c8 dan Benteng e8 sekaligus, juga Gajah b7. Putih menukar Kuda dengan Benteng.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Pos kuat: petak di wilayah lawan, dijaga pion Anda, dan tidak bisa diserang pion lawan.',
            '2. Cari petak seperti itu setiap kali pion lawan maju atau bertukar, lalu rencanakan rute Kuda ke sana. Tukar dulu bidak lawan yang bisa mengganggunya.',
            '3. Jaga juga wilayah Anda sendiri. Sebelum memajukan pion, tanyakan: petak mana yang akan saya tinggalkan tanpa penjaga?',
          ),
        },
      ],
    },
    {
      id: 'strategi-benteng',
      title: 'Benteng di lajur terbuka dan baris ketujuh',
      summary: 'Benteng butuh jalan lurus yang kosong: cara merebutnya dan ke mana Benteng harus masuk.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Benteng adalah bidak terkuat setelah Menteri, tetapi di awal permainan ia terkurung di belakang pion sendiri. Ia baru bekerja bila punya jalan lurus yang kosong.',
            'Lajur terbuka adalah lajur tanpa pion sama sekali, milik siapa pun. Lajur setengah terbuka adalah lajur tanpa pion Anda sendiri, tetapi masih ada pion lawan: bagus untuk menekan pion itu.',
            'Rencananya selalu sama: taruh Benteng di lajur terbuka, masuk ke wilayah lawan, dan dari sana serang pion-pionnya.',
          ),
        },
        {
          kind: 'text',
          fen: LAJUR_D,
          arrows: [['a1', 'd1'], ['d1', 'd7']],
          text: p(
            'Di posisi ini hanya ada satu lajur terbuka: lajur d. Tidak ada pion Putih maupun Hitam di sana.',
            'Siapa yang lebih dulu menaruh Benteng di lajur itu akan menguasainya. Putih, yang sedang melangkah, memindahkan Benteng ke d1 dan, bila dibiarkan, masuk ke d7 (panah).',
            'Bila lawan ikut menaruh Benteng di lajur yang sama, Benteng biasanya bertukar. Karena itu sering berguna menggandakan Benteng: dua Benteng berbaris di satu lajur dan saling menjaga.',
          ),
        },
        {
          kind: 'move',
          fen: REBUT_LAJUR,
          prompt: 'Anda bermain Putih. Lajur e terbuka, dan Benteng a8 Hitam masih terkurung di belakang Gajahnya. Rebut lajur itu dengan sebuah ancaman.',
          accept: ['a1e1'],
          hint: 'Bidak Hitam mana yang berdiri tanpa penjaga di lajur terbuka?',
          explain: '♖e1! Benteng merebut lajur terbuka sambil menyerang Kuda e5 yang tidak dijaga. Kuda hampir tidak bisa lari, sebab di ujung lajur menunggu ♖e8, skakmat di baris belakang: Benteng a8 terhalang Gajah c8. Pion f7 pun tidak boleh maju menjaga Kuda, karena ia menutupi Raja dari Gajah b3. Hitam kehilangan satu bidak.',
        },
        {
          kind: 'text',
          fen: BARIS_TUJUH,
          marks: ['g8'],
          arrows: [['b7', 'f7']],
          text: p(
            'Tujuan Benteng di lajur terbuka adalah baris ketujuh, yaitu baris tempat pion-pion lawan mulai berdiri.',
            'Lihat Benteng Putih di b7. Dari samping ia menyerang pion yang tidak bisa saling menjaga (panah ke f7). Raja Hitam (dilingkari) terkurung di baris belakang, dan Benteng f8 terikat menjaga pion.',
            'Benteng di baris ketujuh sering sebanding dengan unggul satu pion. Dua Benteng di baris ketujuh hampir selalu menentukan permainan.',
          ),
        },
        {
          kind: 'move',
          fen: MASUK_TUJUH,
          prompt: 'Anda bermain Putih. Benteng Anda sudah menguasai lajur d. Masuklah ke wilayah Hitam di petak yang menyerang dua sasaran sekaligus.',
          accept: ['d1d7'],
          hint: 'Di baris ketujuh ada satu bidak dan satu pion Hitam yang tidak dijaga.',
          explain: '♖d7! Benteng menyerang Gajah e7 dan pion b7 sekaligus. Hitam hanya bisa menyelamatkan salah satunya: setelah Gajah menyingkir atau dijaga, ♖xb7 memenangkan pion, dan Benteng tetap bercokol di baris ketujuh. Perhatikan urutannya: kuasai lajur terbuka dulu, baru masuk.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Benteng butuh lajur terbuka. Begitu sebuah lajur kosong dari pion, taruh Benteng di sana sebelum lawan melakukannya, dan gandakan bila perlu.',
            '2. Dari lajur terbuka, tujuannya baris ketujuh: menyerang pion dari samping dan mengurung Raja lawan.',
            '3. Bila lawan yang menguasai lajur terbuka, tantang dengan Benteng Anda atau jaga petak-petak tempat ia bisa masuk.',
          ),
        },
      ],
    },
    {
      id: 'strategi-bertukar',
      title: 'Kapan bertukar bidak',
      summary: 'Setiap pertukaran menguntungkan salah satu pihak: cara menilai siapa.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Bertukar bidak terlihat netral: satu bidak Anda hilang, satu bidak lawan hilang. Padahal hampir setiap pertukaran menguntungkan salah satu pihak.',
            'Sebelum memakan, ajukan satu pertanyaan: setelah bidak-bidak ini hilang, posisi siapa yang membaik?',
            'Ada tiga pegangan sederhana yang menjawabnya di sebagian besar posisi. Pemain yang mengikutinya menang lebih sering tanpa harus menghitung jauh.',
          ),
        },
        {
          kind: 'text',
          text: p(
            'Pegangan pertama: bila Anda unggul materi, tukarlah bidak (bukan pion).',
            'Unggul satu pion saat papan masih penuh bidak belum terasa. Di akhir permainan, satu pion itu bisa menjadi Menteri. Makin sedikit bidak tersisa, makin besar arti keunggulan Anda dan makin kecil peluang lawan membuat serangan balasan.',
            'Tukar terutama Menteri: Menteri lawan adalah sumber skak dan ancaman yang paling merepotkan.',
            'Pionnya sendiri jangan ditukar habis. Anda butuh pion untuk dijadikan Menteri.',
          ),
        },
        {
          kind: 'move',
          fen: TUKAR_MENTERI,
          prompt: 'Anda bermain Putih dan unggul satu pion: pion a5, yang bebas. Kedua Menteri saling berhadapan di lajur e. Tukar atau hindari?',
          accept: ['e4e6'],
          hint: 'Tanpa Menteri di papan, siapa yang masih bisa menghentikan pion a5?',
          explain: '♕xe6! Setelah Hitam memakan balik, pion a berlari: a6, a7, a8. Raja Hitam terlalu jauh untuk mengejarnya. Selama Menteri masih di papan, Hitam bisa terus mengganggu dengan skak dan menyerang pion-pion Anda. Dengan satu pertukaran, semua perlawanan itu hilang dan keunggulan satu pion langsung menjadi kemenangan.',
        },
        {
          kind: 'text',
          text: p(
            'Pegangan kedua: jangan bertukar bila pertukaran itu menolong lawan.',
            'Bila Anda sedang menyerang Raja, setiap bidak penyerang berharga. Lawan yang bertahan justru ingin menukarnya, terutama Menteri.',
            'Bila Anda tertinggal materi, hindari pertukaran dan cari serangan balasan: di akhir permainan yang sederhana, kekurangan Anda akan menentukan.',
            'Bila bidak lawan sempit dan saling menghalangi, biarkan tetap begitu. Pertukaran memberi mereka ruang bernapas.',
          ),
        },
        {
          kind: 'move',
          fen: JANGAN_TUKAR,
          prompt: 'Anda bermain Putih dan sedang menyerang. Hitam punya dua Benteng melawan Benteng dan Gajah Anda, dan menawarkan pertukaran Menteri di c5. Jangan terima begitu saja: cari langkah yang lebih kuat.',
          accept: ['g5h6'],
          hint: 'Pion f6 Anda menjaga petak g7, tepat di sebelah Raja Hitam. Dari mana Menteri bisa mengancam mat di sana?',
          explain: '♕h6! Menteri menghindari pertukaran dan mengancam ♕g7 skakmat, dijaga pion f6. Hitam tidak punya penangkis: Menterinya tidak bisa berdiri di h5 karena petak itu dijaga Gajah e2, dan petak f8 ditempati Bentengnya sendiri. Kalau Anda menukar Menteri, serangan hilang dan Hitam tinggal menikmati keunggulan materinya.',
        },
        {
          kind: 'text',
          text: p(
            'Pegangan ketiga: tukar bidak Anda yang buruk dengan bidak lawan yang baik.',
            'Gajah yang terkurung pion sendiri, Kuda yang tersesat di tepi papan: bidak seperti itu layak ditukar dengan bidak lawan yang aktif. Sebaliknya, jangan menukar bidak terbaik Anda dengan bidak lawan yang tidak berbuat apa-apa.',
            'Perhatikan juga bidak lawan yang memegang tugas jaga penting, misalnya penjaga satu-satunya sebuah pion lemah atau petak di dekat Rajanya. Menukar penjaga itu sering lebih berharga daripada bidaknya sendiri.',
          ),
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Unggul materi: tukar bidak, terutama Menteri, dan simpan pion.',
            '2. Sedang menyerang, tertinggal materi, atau lawan sedang sempit: hindari pertukaran.',
            '3. Tukar bidak buruk Anda dengan bidak baik lawan, dan incar bidak lawan yang memegang tugas jaga penting. Sebelum memakan, selalu tanyakan: posisi siapa yang membaik?',
          ),
        },
      ],
    },
  ],
}
