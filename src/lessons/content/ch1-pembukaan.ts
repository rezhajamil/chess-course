import type { Chapter } from '../lesson'

// Every position below was built by replaying the moves in the comment above it with chess.js,
// and every `move` step was checked with scripts/check-lessons.mjs.

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
// 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
const ITALIA = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4'
// 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4
const PUSAT_PUTIH = 'r1bqk2r/pppp1ppp/2n2n2/2b5/2BPP3/5N2/PP3PPP/RNBQK2R b KQkq - 0 6'

const p = (...paragraphs: string[]) => paragraphs.join('\n\n')

export const chapter: Chapter = {
  id: 'pembukaan',
  title: 'Prinsip pembukaan',
  summary: 'Cara memulai permainan dengan benar.',
  lessons: [
    {
      id: 'pembukaan-pusat',
      title: 'Menguasai pusat',
      summary: 'Mengapa empat petak di tengah papan menentukan jalannya permainan.',
      steps: [
        {
          kind: 'text',
          fen: START,
          marks: ['d4', 'e4', 'd5', 'e5'],
          text: p(
            'Pusat adalah empat petak di tengah papan: d4, e4, d5 dan e5 (dilingkari kuning).',
            'Siapa yang menguasai pusat, bidaknya leluasa bergerak ke segala arah. Lawan jadi sempit dan sulit menyusun serangan. Banyak permainan dimenangkan hanya karena satu pihak lebih kuat di tengah.',
            'Karena itu langkah pertama yang paling umum adalah memajukan pion ke e4 atau d4.',
          ),
        },
        {
          kind: 'text',
          fen: '4k3/8/8/8/4N3/8/8/N3K3 w - - 0 1',
          marks: ['d2', 'f2', 'c3', 'g3', 'c5', 'g5', 'd6', 'f6'],
          arrows: [['a1', 'b3'], ['a1', 'c2']],
          text: p(
            'Bidak di tengah lebih kuat daripada bidak di pinggir.',
            'Lihat dua Kuda putih ini. Kuda di e4 bisa melompat ke delapan petak (dilingkari kuning). Kuda di pojok a1 hanya punya dua petak (panah biru).',
            'Hal yang sama berlaku untuk Gajah dan Menteri: dari tengah, jangkauannya paling jauh. Jadi arahkan bidak Anda ke pusat, jangan ke tepi papan.',
          ),
        },
        {
          kind: 'text',
          fen: PUSAT_PUTIH,
          orientation: 'w',
          marks: ['d4', 'e4'],
          arrows: [['d4', 'c5']],
          text: p(
            'Pusat paling kuat dibangun dengan pion. Di posisi ini Putih punya dua pion berdampingan di d4 dan e4 (dilingkari).',
            'Kedua pion itu menjaga petak c5, d5, e5 dan f5, sehingga bidak Hitam tidak bisa menetap di sana. Pion d4 bahkan sedang menyerang Gajah Hitam di c5 (panah).',
            'Pion pusat juga bisa maju untuk mengusir bidak lawan. Itu yang akan Anda coba sebentar lagi.',
          ),
        },
        {
          // 1.e4 e5 2.Nf3 Bd6 3.d4 Nf6
          kind: 'move',
          fen: 'rnbqk2r/pppp1ppp/3b1n2/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 1 4',
          accept: ['d4e5'],
          prompt: 'Anda bermain Putih. Hitam menaruh Gajah di d6 dan Kuda di f6, tepat di depan pusat Anda. Temukan langkah pion yang menyerang kedua bidak itu sekaligus.',
          hint: 'Salah satu pion pusat Anda bisa memakan pion Hitam. Dari petak barunya, pion itu menyerang dua bidak.',
          explain: 'Pion memakan di e5 (dxe5) dan dari sana menyerang Gajah di d6 serta Kuda di f6. Hitam tidak bisa menyelamatkan keduanya, jadi Anda menang satu bidak. Serangan ke dua bidak sekaligus seperti ini disebut garpu. Pusat pion yang kuat sering menghasilkannya.',
        },
        {
          // 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb6
          kind: 'move',
          fen: 'r1bqk2r/pppp1ppp/1bn2n2/8/2BPP3/5N2/PP3PPP/RNBQK2R w KQkq - 1 7',
          accept: ['e4e5', 'd4d5'],
          prompt: 'Ini posisi dua pion pusat tadi, tetapi Hitam baru saja memundurkan Gajah ke b6. Pusat Anda (Putih) bebas bergerak. Majukan satu pion pusat untuk mengusir Kuda Hitam.',
          hint: 'Pion d4 dan pion e4 masing-masing bisa maju satu petak dan langsung menyerang seekor Kuda.',
          explain: 'Pion pusat maju sambil menyerang Kuda. Kuda itu harus pindah, lalu pion Anda yang satu lagi siap maju mengusir Kuda berikutnya. Bidak Hitam terdorong mundur, sementara Putih merebut ruang tanpa kehilangan langkah. Inilah keuntungan punya pusat yang kuat.',
        },
        {
          // 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nxe4 4.Nxe4
          kind: 'move',
          fen: 'rnbqkb1r/pppp1ppp/8/4p3/2B1N3/8/PPPP1PPP/R1BQK1NR b KQkq - 0 4',
          accept: ['d7d5'],
          prompt: 'Sekarang Anda bermain Hitam. Kuda Anda memakan pion di e4, lalu Putih memakan Kuda itu. Rebut kembali satu bidak dengan satu langkah pion ke pusat.',
          hint: 'Cari pion yang bisa maju dua petak dan menyerang Gajah serta Kuda Putih sekaligus.',
          explain: 'Pion ke d5 menyerang Gajah di c4 dan Kuda di e4 sekaligus. Putih hanya bisa menyelamatkan satu, jadi bidak Anda kembali. Selain itu pion Anda kini berdiri di pusat dan jalan Gajah Anda di c8 terbuka. Hitam pun boleh merebut pusat, bukan hanya Putih.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Pusat adalah petak d4, e4, d5 dan e5. Rebut dengan pion sejak langkah pertama.',
            '2. Arahkan bidak ke tengah. Dari sana jangkauannya paling luas.',
            '3. Pion pusat yang kuat bisa maju, mengusir bidak lawan, bahkan menyerang dua bidak sekaligus.',
          ),
        },
      ],
    },
    {
      id: 'pembukaan-perkembangan',
      title: 'Mengembangkan bidak',
      summary: 'Keluarkan Kuda dan Gajah secepatnya supaya semua bidak ikut bermain.',
      steps: [
        {
          kind: 'text',
          fen: START,
          marks: ['b1', 'c1', 'f1', 'g1'],
          text: p(
            'Mengembangkan bidak berarti memindahkan Kuda dan Gajah dari baris belakang ke petak tempat mereka bisa bekerja.',
            'Di awal permainan, bidak-bidak itu (dilingkari) belum berbuat apa-apa. Pihak yang lebih cepat mengeluarkannya punya lebih banyak bidak untuk menyerang dan bertahan. Rasanya seperti bertanding dengan jumlah pemain lebih banyak.',
            'Patokan mudahnya: pada sepuluh langkah pertama, usahakan hampir setiap langkah mengeluarkan satu bidak baru.',
          ),
        },
        {
          kind: 'text',
          fen: ITALIA,
          arrows: [['g1', 'f3'], ['f1', 'c4']],
          text: p(
            'Beginilah perkembangan yang sehat. Kedua pihak baru bermain tiga langkah.',
            'Putih memajukan pion ke e4, lalu mengeluarkan Kuda (♘f3) dan Gajah (♗c4) seperti ditunjukkan panah. Hitam melakukan hal serupa.',
            'Perhatikan tiga hal. Kuda keluar lebih dulu, baru Gajah. Setiap bidak cukup digerakkan satu kali. Semuanya mengarah ke pusat. Menteri dan Benteng menunggu dulu, karena mudah diserang kalau keluar terlalu awal.',
          ),
        },
        {
          // 1.e4 e5 2.Nc3 Qh4
          kind: 'move',
          fen: 'rnb1kbnr/pppp1ppp/8/4p3/4P2q/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 3',
          accept: ['g1f3'],
          prompt: 'Anda bermain Putih. Hitam mengeluarkan Menteri terlalu awal ke h4. Kembangkan satu bidak yang sekaligus menyerang Menteri itu.',
          hint: 'Bidak yang paling dekat dengan Menteri Hitam masih berdiri di petak awalnya, di samping Benteng Anda.',
          explain: 'Kuda keluar ke f3 sambil menyerang Menteri. Hitam terpaksa memindahkan Menteri lagi, sedangkan Anda sudah punya dua Kuda di luar. Inilah berkembang sambil mengancam: Anda maju, lawan hanya menghindar.',
        },
        {
          // 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4
          kind: 'move',
          fen: PUSAT_PUTIH,
          accept: ['c5b4'],
          prompt: 'Sekarang Anda bermain Hitam. Pion Putih di d4 menyerang Gajah Anda di c5. Pindahkan Gajah itu ke petak yang membuat Putih tidak sempat meneruskan serangan pionnya.',
          hint: 'Cari petak tempat Gajah menyerang Raja Putih. Serangan langsung ke Raja disebut skak, dan lawan wajib menanggapinya.',
          explain: 'Gajah pindah ke b4 sambil memberi skak (♗b4+). Putih harus menutup skak itu dulu, jadi pionnya belum sempat maju mengusir Kuda Anda. Kalau Gajah hanya mundur ke b6, pion Putih langsung maju dan bidak Anda terdorong ke belakang. Bidak yang diserang sebaiknya pindah sambil mengancam.',
        },
        {
          // 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.Nc3 d6 6.Be3 Bb6 7.Qd2 O-O 8.O-O
          kind: 'text',
          fen: 'r1bq1rk1/ppp2ppp/1bnp1n2/4p3/2B1P3/2NPBN2/PPPQ1PPP/R4RK1 b - - 5 8',
          orientation: 'w',
          marks: ['a1', 'f1'],
          text: p(
            'Kapan perkembangan selesai? Lihat bidak Putih di posisi ini.',
            'Kedua Kuda dan kedua Gajah sudah keluar. Raja sudah diamankan di sudut dengan rokade (dibahas di pelajaran berikutnya). Menteri cukup maju satu petak, sehingga kedua Benteng (dilingkari) saling menjaga di baris belakang.',
            'Baru setelah semua ini beres, saatnya memulai serangan. Menyerang dengan dua atau tiga bidak saja biasanya gagal.',
          ),
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Keluarkan Kuda dan Gajah lebih dulu, arahkan ke pusat. Satu bidak, satu langkah.',
            '2. Kalau bisa, kembangkan bidak sambil mengancam supaya lawan sibuk menghindar.',
            '3. Jangan menyerang sebelum semua bidak keluar dan Raja aman.',
          ),
        },
      ],
    },
    {
      id: 'pembukaan-rokade',
      title: 'Mengamankan Raja dengan rokade',
      summary: 'Satu langkah khusus yang menyembunyikan Raja dan mengeluarkan Benteng.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Di awal permainan, Raja berdiri di tengah baris belakang. Begitu pion-pion pusat maju dan saling memakan, lajur (deretan petak dari bawah ke atas papan) di depan Raja terbuka, dan bidak lawan bisa masuk menyerang.',
            'Rokade adalah langkah khusus untuk mengatasinya. Dalam satu langkah, Raja pindah ke sudut di belakang pion-pionnya, dan Benteng keluar ke tengah.',
            'Pemain yang lupa rokade sering kalah cepat. Bukan karena kalah bidak, tetapi karena Rajanya diserang.',
          ),
        },
        {
          kind: 'text',
          fen: ITALIA,
          arrows: [['e1', 'g1'], ['h1', 'f1']],
          text: p(
            'Rokade pendek: Raja melangkah dua petak ke arah Benteng terdekat, lalu Benteng itu melompat ke sisi sebelahnya (panah).',
            'Di papan ini Putih sudah boleh melakukannya, karena Kuda dan Gajah yang tadinya berdiri di antara Raja dan Benteng sudah keluar.',
            'Cara menjalankannya: pindahkan Raja dari e1 ke g1. Benteng akan ikut pindah sendiri ke f1.',
          ),
        },
        {
          // 1.d4 d5 2.Nc3 Nf6 3.Bf4 e6 4.Qd2 Be7
          kind: 'text',
          fen: 'rnbqk2r/ppp1bppp/4pn2/3p4/3P1B2/2N5/PPPQPPPP/R3KBNR w KQkq - 2 5',
          arrows: [['e1', 'c1'], ['a1', 'd1']],
          text: p(
            'Rokade panjang dilakukan ke sisi Menteri: Raja ke c1, Benteng dari a1 ke d1 (panah). Jaraknya lebih jauh, jadi Kuda, Gajah dan Menteri di sisi itu harus keluar dulu.',
            'Syarat rokade: Raja dan Benteng itu belum pernah bergerak, petak di antara keduanya kosong, Raja tidak sedang diserang, dan Raja tidak melewati petak yang diserang lawan.',
            'Jadi jangan menggerakkan Raja tanpa perlu sebelum rokade.',
          ),
        },
        {
          // 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.Ng5
          kind: 'move',
          fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/3P4/PPP2PPP/RNBQK2R b KQkq - 2 5',
          accept: ['e8g8'],
          prompt: 'Anda bermain Hitam. Gajah Putih di c4 dan Kuda Putih di g5 sama-sama mengincar pion f7, yang hanya dijaga Raja Anda. Temukan satu langkah yang menambah penjaga f7 sekaligus mengamankan Raja.',
          hint: 'Raja Anda dan Benteng terdekatnya belum pernah bergerak, dan petak di antara keduanya kosong.',
          explain: 'Dengan rokade, Benteng pindah ke f8 dan ikut menjaga pion f7, sementara Raja aman di sudut. Sekarang f7 diserang dua bidak dan dijaga dua bidak, jadi Putih tidak bisa memakannya dengan untung. Kuda Putih di g5 sudah melangkah dua kali tanpa hasil.',
        },
        {
          // 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 d6 5.Bxc6+ bxc6 6.d4 f6 7.Nc3 Rb8 8.Qd3 Ne7 9.h4 h5
          // 10.Be3 Rxb2 11.dxe5 dxe5 12.Qxd8+ Kxd8
          kind: 'move',
          fen: '2bk1b1r/2p1n1p1/p1p2p2/4p2p/4P2P/2N1BN2/PrP2PP1/R3K2R w KQ - 0 13',
          accept: ['e1c1'],
          prompt: 'Anda bermain Putih. Benteng Hitam masuk ke b2, dan Raja Hitam berdiri di d8, di lajur yang terbuka. Ada satu langkah yang mengamankan Raja Anda sambil menyerang keduanya.',
          hint: 'Ingat rokade panjang: Raja ke c1 dan Benteng ke d1. Lihat apa yang diserang masing-masing dari petak barunya.',
          explain: 'Rokade panjang! Benteng tiba di d1 dan memberi skak, yaitu menyerang Raja Hitam. Pada saat yang sama Raja Anda di c1 menyerang Benteng di b2. Hitam wajib menyelamatkan Rajanya dulu, lalu Anda memakan Benteng itu. Rokade bukan hanya langkah bertahan: Benteng langsung ikut bermain.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Rokade menyembunyikan Raja di sudut dan mengeluarkan Benteng dalam satu langkah.',
            '2. Lakukan lebih awal, biasanya sebelum langkah kesepuluh dan sebelum pusat terbuka.',
            '3. Syaratnya: Raja dan Benteng belum pernah bergerak, jalan di antaranya kosong, dan Raja tidak sedang diserang maupun melewati petak yang diserang.',
          ),
        },
      ],
    },
    {
      id: 'pembukaan-kesalahan',
      title: 'Kesalahan umum di pembukaan',
      summary: 'Tiga kebiasaan yang paling sering merugikan pemula, dan cara memanfaatkannya.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Tiga kesalahan ini paling sering muncul di permainan pemula:',
            '1. Satu bidak digerakkan berulang kali, sementara bidak lain masih di petak awal.\n2. Menteri keluar terlalu awal.\n3. Mengejar pion lawan padahal bidak sendiri belum berkembang.',
            'Ketiganya membuang langkah. Di pembukaan, setiap langkah yang terbuang membuat lawan selangkah lebih siap.',
            'Kenali kesalahan ini supaya Anda tidak melakukannya, dan tahu cara memanfaatkannya saat lawan yang melakukannya.',
          ),
        },
        {
          kind: 'text',
          fen: ITALIA,
          arrows: [['f3', 'g5']],
          text: p(
            'Kesalahan pertama: menggerakkan bidak yang sama dua kali.',
            'Di posisi ini Putih tergoda melompatkan Kuda sekali lagi, dari f3 ke g5 (panah), untuk menyerang pion f7. Padahal Kuda dan Gajah Putih di sisi Menteri masih di petak awal.',
            'Serangan dengan satu atau dua bidak hampir selalu mudah ditangkis. Lebih buruk lagi, bidak yang maju sendirian sering tidak terjaga.',
          ),
        },
        {
          // 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.Ng5
          kind: 'move',
          fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4',
          accept: ['d8g5'],
          prompt: 'Anda bermain Hitam. Putih benar-benar melompat ke g5. Periksa dulu: adakah bidak Putih yang menjaga Kuda itu? Lalu jalankan langkah terbaik Anda.',
          hint: 'Menteri Anda di d8 bisa bergerak miring sampai ke petak Kuda itu.',
          explain: 'Menteri memakan Kuda di g5 dengan cuma-cuma (♕xg5). Gajah Putih di c1 seharusnya bisa menjaga petak itu, tetapi jalannya tertutup pion d2. Putih kehilangan satu bidak hanya karena menggerakkan Kuda yang sama dua kali sebelum bidak lain keluar.',
        },
        {
          // 1.e4 d5 2.exd5 Qxd5 3.Nc3
          kind: 'text',
          fen: 'rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 3',
          orientation: 'w',
          arrows: [['c3', 'd5']],
          text: p(
            'Kesalahan kedua: Menteri keluar terlalu awal.',
            'Menteri adalah bidak paling berharga, jadi ia harus lari setiap kali diserang bidak yang lebih kecil. Di sini Menteri Hitam sudah berdiri di d5 pada langkah kedua. Putih mengeluarkan Kuda ke c3 dan langsung menyerangnya (panah).',
            'Hitam terpaksa memindahkan Menteri lagi. Putih mendapat satu langkah perkembangan dengan cuma-cuma.',
          ),
        },
        {
          // 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qc6
          kind: 'move',
          fen: 'rnb1kbnr/ppp1pppp/2q5/8/8/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 4',
          accept: ['f1b5'],
          prompt: 'Anda bermain Putih. Menteri Hitam mundur ke c6, tepat di garis miring yang sama dengan Rajanya di e8. Kembangkan satu bidak untuk memanfaatkannya.',
          hint: 'Gajah Anda di f1 bisa menyerang Menteri itu. Perhatikan siapa yang berdiri di belakang Menteri.',
          explain: 'Gajah ke b5 menyerang Menteri (♗b5). Menteri tidak boleh menyingkir dari garis itu, sebab Raja Hitam di belakangnya akan diserang Gajah. Hitam paling banyak mendapat Gajah sebagai ganti Menterinya. Menteri yang berkeliaran di awal permainan mudah terjebak seperti ini.',
        },
        {
          // 1.e4 e5 2.Nf3 Nc6 3.Bc4 Qf6 4.O-O Qg6 5.d4 exd4 6.Nxd4 Qxe4
          kind: 'move',
          fen: 'r1b1kbnr/pppp1ppp/2n5/8/2BNq3/8/PPP2PPP/RNBQ1RK1 w kq - 0 7',
          accept: ['f1e1'],
          prompt: 'Kesalahan ketiga: mengejar pion. Menteri Hitam baru saja memakan pion di e4, padahal Raja Hitam masih di e8 dan lajur e (petak e1 sampai e8) di antara keduanya kosong. Anda bermain Putih dan sudah rokade. Manfaatkan Benteng Anda.',
          hint: 'Menteri dan Raja Hitam berdiri di lajur yang sama. Bidak Anda yang mana bisa menyerang sepanjang lajur itu?',
          explain: 'Benteng ke e1 menyerang Menteri (♖e1). Menteri tidak boleh keluar dari lajur e, karena Raja Hitam berdiri tepat di belakangnya. Hitam kehilangan Menteri dan paling banyak mendapat Benteng. Demi satu pion, Hitam lupa mengembangkan bidak dan mengamankan Raja. Anda yang sudah rokade tinggal memetik hasilnya.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Jangan gerakkan satu bidak berulang kali sebelum bidak lain keluar. Bidak yang maju sendirian mudah hilang.',
            '2. Jangan keluarkan Menteri terlalu awal. Ia akan dikejar, dan lawan berkembang dengan cuma-cuma.',
            '3. Jangan mengejar pion kalau Raja belum aman. Kalau lawan yang melakukannya, kembangkan bidak Anda sambil mengancam.',
          ),
        },
      ],
    },
  ],
}
