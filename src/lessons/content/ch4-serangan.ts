import type { Chapter } from '../lesson'

// Every position below was printed with chess.js and read against its text, and every `move`
// step was checked with scripts/check-lessons.mjs. Positions marked "built" are constructed,
// the others are reached by the moves in the comment above them.

// built: White pawn h5 touches the pawn g6, Queen h6 and Rook h1 wait behind it
const PENGAIT = '5rk1/ppq1pp1p/3p2pQ/7P/2n3P1/8/PPP5/1K5R w - - 0 1'
// built: Knight e7 covers g8 and g6, only the pawn h7 keeps the h-file closed
const ROBEK_H7 = 'r4r1k/pb2Nppp/1p6/2p4Q/8/4R3/Pq3PPP/6K1 w - - 0 1'
// built: Bishop d3, Knight f3 and Queen d1 are ready, no Black Knight can hold f6
const GAJAH_H7 = 'r1bq1rk1/pp1n1ppp/2n1p3/2ppP3/1b1P4/2NB1N2/PPP2PPP/R1BQ1RK1 w - - 0 1'

const p = (...paragraphs: string[]) => paragraphs.join('\n\n')

export const chapter: Chapter = {
  id: 'serangan',
  title: 'Menyerang raja',
  summary: 'Cara membangun dan menuntaskan serangan ke raja lawan.',
  lessons: [
    {
      id: 'serangan-raja-di-tengah',
      title: 'Raja lawan tertahan di tengah',
      summary: 'Cara menghukum lawan yang terlambat rokade.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Raja yang belum rokade berdiri di lajur e, tepat di tengah papan. Lajur adalah deretan petak dari bawah ke atas papan. Di sanalah pion paling cepat bertukar dan lajur paling cepat terbuka.',
            'Selama Raja tertahan di tengah, kedua Bentengnya juga tidak bisa bekerja sama. Lawan Anda seolah bermain dengan bidak yang lebih sedikit.',
            'Resepnya tiga langkah: keluarkan semua bidak Anda secepat mungkin, buka lajur di tengah, lalu serang sebelum ia sempat rokade. Di sini kecepatan lebih penting daripada jumlah pion.',
          ),
        },
        {
          // Morphy v Duke of Brunswick and Count Isouard, Paris 1858:
          // 1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5
          // 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O
          kind: 'text',
          fen: 'r3kb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R b kq - 2 12',
          orientation: 'w',
          arrows: [['b5', 'e8'], ['d1', 'd7']],
          marks: ['d7', 'f8', 'h8'],
          text: p(
            'Posisi ini berasal dari partai terkenal Paul Morphy pada tahun 1858. Putih sudah mengorbankan satu Kuda, tetapi lihat hasilnya.',
            'Putih sudah rokade dan hampir semua bidaknya bermain. Raja Hitam masih di e8. Gajah f8 dan Benteng h8 belum pernah bergerak.',
            'Kuda Hitam di d7 tidak boleh pindah, karena Gajah b5 akan menyerang Raja. Benteng d1 ikut menekan Kuda itu. Hitam memang punya satu Kuda lebih, tetapi bidak-bidaknya terkunci.',
          ),
        },
        {
          // 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Qe2 Ngf6
          kind: 'move',
          fen: 'r1bqkb1r/pp1npppp/2p2n2/8/3PN3/8/PPP1QPPP/R1B1KBNR w KQkq - 3 6',
          accept: ['e4d6'],
          prompt: 'Anda bermain Putih. Raja Hitam masih di e8, dikelilingi bidaknya sendiri. Menteri Anda di e2 berdiri di lajur e, di belakang Kuda e4. Temukan mat dalam satu langkah.',
          hint: 'Kuda bisa memberi skak dari petak yang tampaknya dijaga pion e7. Tetapi setelah Kuda pergi dari e4, apakah pion itu masih boleh bergerak?',
          explain: '♘d6 mat. Pion e7 tidak boleh memakan Kuda, karena itu membuka lajur e untuk Menteri Anda. Raja tidak punya petak kosong: ia terkurung bidaknya sendiri yang belum keluar.',
        },
        {
          // the Morphy game after 12...Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7
          kind: 'move',
          fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16',
          accept: ['b3b8'],
          prompt: 'Kembali ke partai Morphy, beberapa langkah kemudian. Raja Hitam masih di e8, dan Gajah f8 serta Benteng h8 masih belum bermain. Benteng Anda ingin masuk ke d8 dengan dukungan Gajah g5, tetapi Kuda d7 menutup lajur d. Anda bermain Putih: paksa Kuda itu pergi.',
          hint: 'Tawarkan bidak dengan skak, pada petak yang hanya bisa dimakan oleh Kuda d7.',
          explain: '♕b8+ adalah pengorbanan Menteri. Raja tidak punya petak untuk lari, jadi Kuda terpaksa memakan Menteri dan meninggalkan lajur d.',
        },
        {
          // ... 16.Qb8+ Nxb8
          kind: 'move',
          fen: '1n2kb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4 w k - 0 17',
          accept: ['d1d8'],
          prompt: 'Hitam memakan Menteri: ♘xb8. Lajur d sekarang terbuka. Anda bermain Putih.',
          hint: 'Benteng masuk ke baris paling belakang, pada petak yang dijaga Gajah.',
          explain: '♖d8 mat. Benteng dijaga Gajah g5, jadi Raja tidak bisa memakannya. Putih tinggal punya Benteng dan Gajah, tetapi itu cukup, karena Gajah f8 dan Benteng h8 milik Hitam tidak pernah ikut bermain.',
        },
        {
          kind: 'text',
          text: p(
            'Bagaimana menahan Raja lawan tetap di tengah?',
            'Tukar pion tengah supaya lajur e atau d terbuka, lalu tempatkan Benteng di lajur itu.',
            'Keluarkan bidak sambil mengancam. Setiap ancaman memaksa lawan menjawab, sehingga ia tidak sempat rokade.',
            'Jangan tergoda memakan pion di pinggir papan. Itu memberi lawan waktu untuk mengamankan Rajanya.',
            'Hal yang sama berlaku untuk Anda: rokadelah lebih awal, sebelum tengah papan terbuka.',
          ),
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Raja yang belum rokade adalah sasaran. Kalau bidak Anda lebih cepat keluar, bukalah tengah papan.',
            '2. Kerahkan semua bidak. Serangan berhasil bila bidak Anda yang ikut bermain lebih banyak daripada bidak lawan yang bertahan.',
            '3. Dalam serangan seperti ini, kecepatan lebih berharga daripada bidak. Jangan ragu berkorban kalau jalan ke Raja terbuka.',
          ),
        },
      ],
    },
    {
      id: 'serangan-buka-lajur',
      title: 'Membuka lajur ke Raja yang sudah rokade',
      summary: 'Menembus tiga pion pelindung dengan dorongan pion atau pengorbanan.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Raja yang sudah rokade berlindung di belakang tiga pion. Selama pion-pion itu utuh dan lajur di depannya tertutup, Benteng dan Menteri Anda tidak bisa mendekat. Lajur adalah deretan petak dari bawah ke atas papan.',
            'Maka tugas pertama penyerang adalah membuka jalan. Ada dua cara.',
            'Pertama, dorong pion Anda sampai bertemu pion lawan, lalu bertukar. Lajur tempat pion itu berdiri menjadi terbuka.',
            'Kedua, korbankan satu bidak untuk merobek pion pelindung. Cara ini lebih cepat, tetapi hanya benar kalau bidak penyerang Anda sudah siap di dekat Raja lawan.',
          ),
        },
        {
          kind: 'text',
          fen: PENGAIT,
          arrows: [['h5', 'g6']],
          marks: ['g6', 'h1'],
          text: p(
            'Hitam pernah memajukan pion ke g6 (dilingkari). Pion pelindung yang sudah maju seperti ini menjadi pengait: pion Anda bisa menabraknya dan memaksa pertukaran.',
            'Pion Putih sudah sampai di h5 dan bersentuhan dengan pion g6. Menteri sudah berdiri di h6, dan Benteng menunggu di h1.',
            'Begitu pion h5 memakan di g6 (panah), lajur h terbuka. Benteng h1 lalu mendukung Menteri dari belakang, dan pion h7 tidak bisa dipertahankan.',
          ),
        },
        {
          kind: 'move',
          fen: PENGAIT,
          accept: ['h5g6'],
          prompt: 'Anda bermain Putih. Hitam unggul bidak, jadi Anda harus bertindak sekarang. Buka lajur h.',
          hint: 'Pion Anda sudah bersentuhan dengan pengait di g6.',
          explain: 'hxg6 membuka lajur h dan mengancam ♕xh7 mat. Pion mana pun yang memakan balik di g6, Menteri tetap masuk dengan dukungan Benteng: ke h7 kalau pion f yang memakan, ke h8 kalau pion h yang memakan.',
        },
        {
          // the position above after 1.hxg6 fxg6
          kind: 'move',
          fen: '5rk1/ppq1p2p/3p2pQ/8/2n3P1/8/PPP5/1K5R w - - 0 2',
          accept: ['h6h7'],
          prompt: 'Hitam memakan balik dengan pion f: fxg6. Lajur h terbuka lebar. Anda bermain Putih.',
          hint: 'Menteri dan Benteng berdiri di lajur yang sama, dan pion h7 hanya dijaga Raja.',
          explain: '♕xh7 mat. Raja tidak bisa memakan Menteri, karena Benteng h1 menjaganya dari ujung lajur. Itulah hasil membuka lajur: Benteng yang tadinya diam di sudut ikut memberi mat.',
        },
        {
          kind: 'text',
          fen: ROBEK_H7,
          arrows: [['e3', 'h3']],
          marks: ['g8', 'g6', 'h7'],
          text: p(
            'Kadang tidak ada waktu untuk mendorong pion. Di sini Hitam unggul banyak bidak, dan Menterinya sudah mengancam Raja Anda.',
            'Tetapi lihat Raja Hitam di h8. Kuda Anda di e7 menguasai g8 dan g6. Pion g7 miliknya sendiri menutup petak g7. Raja itu terjepit di lajur h.',
            'Kalau lajur h terbuka dan Benteng memberi skak di sana, itu mat. Benteng e3 bisa sampai ke h3 dalam satu langkah (panah). Yang menghalangi hanya pion h7.',
          ),
        },
        {
          kind: 'move',
          fen: ROBEK_H7,
          accept: ['h5h7'],
          prompt: 'Anda bermain Putih. Robek pion h7 supaya lajur h terbuka. Jangan takut pada harga yang harus dibayar.',
          hint: 'Hanya satu bidak Anda yang bisa memakan pion h7, dan Raja terpaksa memakan balik.',
          explain: '♕xh7+ mengorbankan Menteri. Raja terpaksa memakannya, karena ia tidak punya petak lain. Pion h7 sudah hilang, dan lajur h terbuka untuk Benteng Anda.',
        },
        {
          // the position above after 1.Qxh7+ Kxh7
          kind: 'move',
          fen: 'r4r2/pb2Nppk/1p6/2p5/8/4R3/Pq3PPP/6K1 w - - 0 2',
          accept: ['e3h3'],
          prompt: 'Hitam memakan Menteri: ♔xh7. Raja Hitam berdiri sendirian di lajur h yang terbuka. Anda bermain Putih.',
          hint: 'Benteng Anda bisa pindah ke lajur h dalam satu langkah.',
          explain: '♖h3 mat. Kuda e7 menjaga g8 dan g6, pion g7 menutup jalan, dan tidak ada bidak Hitam yang bisa menghalangi di lajur h. Benteng dan Kuda mengalahkan pasukan yang jauh lebih besar.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Benteng dan Menteri perlu lajur terbuka. Tanpa itu, serangan ke Raja yang sudah rokade tidak akan tembus.',
            '2. Pion lawan yang sudah maju di depan Rajanya adalah pengait. Dorong pion Anda ke sana, lalu bertukarlah.',
            '3. Pengorbanan untuk merobek pion pelindung hanya benar kalau bidak penyerang Anda di dekat Raja lebih banyak daripada penjaganya. Hitung dulu sampai mat.',
          ),
        },
      ],
    },
    {
      id: 'serangan-gajah-h7',
      title: 'Pengorbanan Gajah di h7',
      summary: 'Serangan klasik Gajah, Kuda, dan Menteri terhadap Raja yang sudah rokade.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Ini pengorbanan paling terkenal terhadap Raja yang sudah rokade pendek. Usianya ratusan tahun, dan ia masih memenangkan partai setiap hari.',
            'Urutannya selalu sama. Gajah memakan pion h7 dengan skak. Raja memakan Gajah. Kuda melompat ke g5 dengan skak. Lalu Menteri datang ke h5 dan mengancam mat di h7.',
            'Tiga bidak Anda menyerang Raja yang hanya dijaga pionnya. Tetapi pengorbanan ini tidak selalu benar. Anda perlu mengenali syarat-syaratnya.',
          ),
        },
        {
          kind: 'text',
          fen: GAJAH_H7,
          arrows: [['d3', 'h7'], ['f3', 'g5'], ['d1', 'h5']],
          marks: ['f6'],
          text: p(
            'Periksa empat syarat di posisi ini.',
            'Gajah Anda di d3 mengincar h7, dan pion itu hanya dijaga Raja.',
            'Kuda Anda di f3 bisa melompat ke g5, dan petak itu dijaga Gajah c1.',
            'Menteri Anda di d1 bisa mencapai h5 begitu Kuda meninggalkan f3.',
            'Tidak ada Kuda Hitam di f6 (dilingkari). Dari sana Kuda akan menjaga h7. Kuda d7 pun tidak bisa ke f6 dengan aman, karena pion e5 Anda menguasai petak itu.',
          ),
        },
        {
          kind: 'move',
          fen: GAJAH_H7,
          accept: ['d3h7'],
          prompt: 'Anda bermain Putih. Semua syarat terpenuhi. Mulailah pengorbanannya.',
          hint: 'Gajah d3 mengincar pion yang hanya dijaga Raja.',
          explain: '♗xh7+ merobek pelindung Raja. Kalau Raja menolak dan mundur ke h8, Anda sudah untung satu pion dan serangan berlanjut. Biasanya Raja memakan Gajah.',
        },
        {
          // the position above after 1.Bxh7+ Kxh7
          kind: 'move',
          fen: 'r1bq1r2/pp1n1ppk/2n1p3/2ppP3/1b1P4/2N2N2/PPP2PPP/R1BQ1RK1 w - - 0 2',
          accept: ['f3g5'],
          prompt: 'Hitam memakan Gajah: ♔xh7. Anda bermain Putih. Datangkan penyerang kedua dengan skak.',
          hint: 'Kuda f3 punya satu lompatan yang memberi skak.',
          explain: '♘g5+ memberi skak dan sekaligus membuka diagonal untuk Menteri d1. Kuda dijaga Gajah c1. Kalau Menteri Hitam memakannya, Gajah memakan balik dan Hitam rugi besar.',
        },
        {
          // ... 2.Ng5+ Kg8
          kind: 'move',
          fen: 'r1bq1rk1/pp1n1pp1/2n1p3/2ppP1N1/1b1P4/2N5/PPP2PPP/R1BQ1RK1 w - - 2 3',
          accept: ['d1h5'],
          prompt: 'Raja Hitam mundur: ♔g8. Anda bermain Putih. Datangkan penyerang ketiga.',
          hint: 'Menteri perlu sampai ke lajur h untuk mengancam mat di h7.',
          explain: '♕h5 mengancam ♕h7 mat. Kuda Hitam yang datang ke f6 untuk menjaga h7 langsung dimakan pion e5. Hitam tinggal punya dua pilihan buruk: menyerahkan Menterinya untuk Kuda g5, atau membiarkan Rajanya diburu sampai mat.',
        },
        {
          // ... 3.Qh5 Re8
          kind: 'text',
          fen: 'r1bqr1k1/pp1n1pp1/2n1p3/2ppP1NQ/1b1P4/2N5/PPP2PPP/R1B2RK1 w - - 4 4',
          arrows: [['h5', 'f7']],
          marks: ['h7'],
          text: p(
            'Misalkan Hitam memindahkan Benteng ke e8 supaya Rajanya punya jalan lari. Menteri lalu memakan pion f7 dengan skak, dan Raja diburu: ♕xf7+ ♔h8, ♕h5+ ♔g8, ♕h7+ ♔f8, ♕h8+ ♔e7, ♕xg7 mat.',
            'Ada satu pertahanan lain yang perlu Anda kenal. Setelah skak Kuda, Raja bisa maju ke g6 alih-alih mundur ke g8. Menteri lalu memberi skak dari d3. Serangan tetap sangat kuat, tetapi Anda harus menghitung lebih teliti.',
          ),
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Urutannya: ♗xh7+, ♘g5+, lalu ♕h5. Tiga bidak menyerang Raja yang kehilangan pion pelindungnya.',
            '2. Syaratnya: Gajah mengincar h7, Kuda bisa ke g5 dengan aman, Menteri bisa ke h5, dan tidak ada Kuda lawan yang bisa menjaga dari f6.',
            '3. Jangan lakukan kalau lawan bisa menjaga h7 dengan bidak lain, atau kalau Kuda Anda di g5 bisa dimakan tanpa balasan.',
          ),
        },
      ],
    },
    {
      id: 'serangan-pola-mat',
      title: 'Pola mat yang wajib dikenal',
      summary: 'Gambar mat yang muncul berulang kali, supaya Anda langsung mengenalinya.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Pemain kuat tidak menghitung setiap mat dari nol. Mereka mengenali gambarnya: susunan bidak yang sudah pernah mereka lihat, dan yang selalu berakhir dengan mat.',
            'Kalau Anda hafal gambar akhirnya, Anda tahu ke mana serangan harus diarahkan, dan Anda berani berkorban untuk mencapainya.',
            'Pelajaran ini memperkenalkan tiga pola yang sangat sering muncul: Menteri yang dijaga di samping Raja, mat tercekik, serta Benteng dan Kuda di pojok.',
          ),
        },
        {
          // built
          kind: 'text',
          fen: 'r4rk1/ppp2ppp/2n5/7Q/8/3B4/PPP2PPP/R4RK1 w - - 0 1',
          arrows: [['h5', 'h7'], ['d3', 'h7']],
          marks: ['h7'],
          text: p(
            'Pola pertama: Menteri menempel pada Raja, dijaga bidak lain.',
            'Menteri Putih di h5 dan Gajah di d3 sama-sama mengincar h7 (dilingkari). Pion itu hanya dijaga Raja. Menteri memakannya: ♕xh7 mat.',
            'Raja tidak bisa memakan Menteri, karena Gajah menjaganya. Ia juga tidak bisa lari, karena Benteng f8 dan pion f7 miliknya sendiri menutup jalan.',
            'Penjaga Menteri bisa apa saja: Gajah, Kuda, Benteng, atau pion. Yang penting, Menteri mendarat tepat di samping Raja, pada petak yang dijaga.',
          ),
        },
        {
          // built: Black threatens ...Re1+ and mate on the back rank
          kind: 'move',
          fen: '4r1k1/pp3p1p/5PpQ/8/8/8/PP3qPP/3R3K w - - 0 1',
          accept: ['h6g7'],
          prompt: 'Anda bermain Putih. Hitam mengancam mat di baris belakang Anda, jadi tidak ada waktu. Menteri Anda di h6 dan pion Anda di f6 sudah mengepung Raja Hitam. Temukan matnya.',
          hint: 'Pion f6 menjaga satu petak tepat di samping Raja.',
          explain: '♕g7 mat. Menteri berdiri di samping Raja dan dijaga pion f6. Pion yang berhasil maju sampai f6 atau h6 hampir sama berbahayanya dengan satu bidak penyerang.',
        },
        {
          // built: the mate itself
          kind: 'text',
          fen: '6rk/5Npp/8/8/8/8/6PP/6K1 b - - 0 1',
          orientation: 'w',
          arrows: [['f7', 'h8']],
          marks: ['g8', 'g7', 'h7'],
          text: p(
            'Pola kedua: mat tercekik. Raja terkurung rapat oleh bidaknya sendiri, lalu Kuda memberi skak.',
            'Raja Hitam di h8 dikelilingi Benteng g8, pion g7, dan pion h7 (dilingkari). Tidak ada satu pun petak kosong. Kuda Putih di f7 memberi skak.',
            'Skak Kuda tidak bisa ditutup, karena Kuda melompat. Kalau tidak ada yang bisa memakan Kuda itu, permainan selesai.',
            'Lawan tentu tidak mengurung Rajanya dengan sukarela. Anda yang memaksanya, dengan pengorbanan.',
          ),
        },
        {
          // built
          kind: 'move',
          fen: 'r4r1k/pp4pp/1q5N/8/2Q5/8/PP4PP/7K w - - 0 1',
          accept: ['c4g8'],
          prompt: 'Anda bermain Putih. Hitam unggul jauh. Raja Hitam di h8 terkurung pion g7 dan h7, dan hanya petak g8 yang masih kosong. Kuda Anda di h6 menjaga petak itu. Paksa Hitam menutup g8 dengan bidaknya sendiri.',
          hint: 'Beri skak di g8. Raja tidak boleh memakan di sana, jadi bidak lain yang harus melakukannya.',
          explain: '♕g8+ adalah pengorbanan Menteri. Raja tidak bisa memakannya, karena Kuda h6 menjaga g8. Benteng terpaksa memakan, dan dengan begitu ia menutup petak terakhir di samping Rajanya sendiri.',
        },
        {
          // the position above after 1.Qg8+ Rxg8
          kind: 'move',
          fen: 'r5rk/pp4pp/1q5N/8/8/8/PP4PP/7K w - - 0 2',
          accept: ['h6f7'],
          prompt: 'Hitam memakan Menteri: ♖xg8. Raja Hitam kini terkurung penuh. Anda bermain Putih.',
          hint: 'Kuda bisa memberi skak yang tidak bisa ditutup.',
          explain: '♘f7 mat. Satu Kuda mengalahkan Menteri dan dua Benteng, karena semua petak di sekitar Raja ditempati bidaknya sendiri.',
        },
        {
          // built
          kind: 'move',
          fen: 'r6k/pp4pp/5N2/8/8/7R/1q3PP1/6K1 w - - 0 1',
          accept: ['h3h7'],
          prompt: 'Pola ketiga: Benteng dan Kuda di pojok. Kuda Anda di f6 menguasai g8 dan h7, sehingga Raja Hitam di h8 tidak bisa bergerak. Anda bermain Putih: temukan matnya.',
          hint: 'Benteng boleh memakan pion di samping Raja, asalkan petak itu dijaga.',
          explain: '♖xh7 mat. Benteng dijaga Kuda f6, jadi Raja tidak bisa memakannya, dan Kuda yang sama menutup petak g8. Ingat susunannya: Kuda di f6, Benteng di lajur h, Raja lawan di pojok.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Menteri di samping Raja pada petak yang dijaga. Cari bidak atau pion Anda yang menguasai petak di sebelah Raja lawan.',
            '2. Mat tercekik: Raja terkurung bidaknya sendiri, lalu Kuda memberi skak. Sering didahului pengorbanan Menteri.',
            '3. Benteng dan Kuda di pojok: Kuda menjaga Benteng dan menutup petak pelarian sekaligus.',
            'Pada setiap serangan, biasakan bertanya: gambar mat mana yang paling dekat dengan posisi ini?',
          ),
        },
      ],
    },
  ],
}
