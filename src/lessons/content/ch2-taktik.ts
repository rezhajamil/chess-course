import type { Chapter } from '../lesson'

// Every position below was printed with chess.js and read against its text, and every `move`
// step was checked with scripts/check-lessons.mjs. Positions marked "built" are constructed,
// the others are reached by the moves in the comment above them.

// built: Knight on d5 can check on e7 and hit the Queen on c6
const GARPU_KUDA = '5rk1/pp3ppp/2q5/n2N4/8/8/PP2QPPP/3R2K1 w - - 0 1'
// built: Rook e1 pins the Knight e5 to the King e8; the pawn d6 guards the Knight
const IKATAN_KUDA = 'r3k3/ppp3pp/3p4/4n3/8/2N5/PPP2PPP/4R1K1 w - - 0 1'
// built: the classic Rook ending trick, Rook a8 in front of its own pawn a7, Black King on f7
const TUSUKAN_BENTENG = 'R7/P4k2/8/8/8/6K1/r7/8 w - - 0 1'
// 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Qd3 e5 6.dxe5 Qa5+ 7.Bd2 Qxe5 8.O-O-O Nxe4 9.Qd8+ Kxd8
const SKAK_GANDA = 'rnbk1b1r/pp3ppp/2p5/4q3/4n3/8/PPPB1PPP/2KR1BNR w - - 0 10'
// built: only the Queen f8 stops Qg7 mate (the Queen would be guarded by the pawn h6)
const PENGALIHAN = '5qk1/pp3p1p/1n4pP/8/8/2Q5/PP2rPP1/3R2K1 w - - 0 1'
// built: with the Black King on h8 the Knight e5 would fork King and Queen from f7
const UMPAN = 'r5k1/pp3pp1/2pq4/4N3/3P4/8/PPP5/1K1R3R w - - 0 1'
// built: Queen e2 and Rook e1 both aim at e8, guarded only by the Rook a8
const BARIS_BELAKANG = 'r5k1/pp3ppp/1q6/8/8/7P/4QPPK/4R3 w - - 0 1'

const p = (...paragraphs: string[]) => paragraphs.join('\n\n')

export const chapter: Chapter = {
  id: 'taktik',
  title: 'Taktik dasar',
  summary: 'Pola serangan yang paling sering memenangkan bidak.',
  lessons: [
    {
      id: 'taktik-garpu',
      title: 'Garpu',
      summary: 'Satu bidak menyerang dua sasaran sekaligus, dan lawan hanya bisa menyelamatkan satu.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Garpu adalah satu langkah yang menyerang dua bidak lawan sekaligus. Lawan hanya punya satu giliran, jadi ia hanya bisa menyelamatkan satu. Yang lain Anda makan.',
            'Garpu paling ampuh kalau salah satu sasarannya Raja. Skak harus dijawab lebih dulu, sehingga bidak yang kedua pasti jatuh.',
            'Kuda paling sering membuat garpu, karena lompatannya sulit diduga dan tidak bisa dihalangi. Tetapi Menteri, Gajah, Benteng, bahkan pion pun bisa.',
          ),
        },
        {
          // built: the Knight has just landed on c7
          kind: 'text',
          fen: 'r3k3/ppN2ppp/8/8/8/8/PPP2PPP/6K1 b - - 0 1',
          orientation: 'w',
          arrows: [['c7', 'e8'], ['c7', 'a8']],
          text: p(
            'Ini garpu Kuda yang paling terkenal. Kuda Putih di c7 memberi skak kepada Raja di e8 dan sekaligus menyerang Benteng di a8 (panah biru).',
            'Hitam wajib menyelamatkan Rajanya dulu. Setelah Raja pindah, Kuda memakan Benteng di a8.',
            'Perhatikan polanya: Raja dan Benteng berdiri pada dua petak yang bisa dijangkau Kuda dari satu petak yang sama. Itulah tanda yang perlu Anda cari di partai Anda sendiri.',
          ),
        },
        {
          kind: 'move',
          fen: GARPU_KUDA,
          accept: ['d5e7'],
          prompt: 'Anda bermain Putih. Kuda Anda di d5 sedang diserang Menteri Hitam. Jangan mundur: carilah lompatan yang menyerang Raja dan Menteri sekaligus.',
          hint: 'Cari petak tempat Kuda memberi skak kepada Raja di g8 dan sekaligus mengincar Menteri di c6.',
          explain: '♘e7+ memberi skak kepada Raja di g8 dan menyerang Menteri di c6. Hitam harus mengurus skak dulu, lalu Kuda memakan Menteri. Kuda Hitam di a5 memang bisa memakan balik, tetapi menukar Kuda dengan Menteri adalah untung besar.',
        },
        {
          // built: the pawn has just advanced to d5
          kind: 'text',
          fen: '4k3/ppp2ppp/2n1b3/3P4/4P3/8/PPP2PPP/4K3 b - - 0 1',
          orientation: 'w',
          arrows: [['d5', 'c6'], ['d5', 'e6']],
          marks: ['e4'],
          text: p(
            'Pion pun bisa membuat garpu. Pion Putih baru saja maju ke d5 dan kini menyerang Kuda di c6 serta Gajah di e6.',
            'Pion d5 dijaga pion e4 (dilingkari). Kalau Gajah memakannya, pion e4 memakan balik. Kalau salah satu bidak lari, bidak yang lain dimakan. Hitam pasti rugi satu bidak.',
            'Garpu pion sangat menguntungkan karena pion adalah bidak yang paling murah. Apa pun yang ditukar dengannya, Anda untung.',
          ),
        },
        {
          // built
          kind: 'move',
          fen: 'rnbq1rk1/ppp2ppp/3bpn2/8/3PP3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 1',
          accept: ['e4e5'],
          prompt: 'Anda bermain Putih. Gajah Hitam di d6 dan Kuda Hitam di f6 berdiri sebaris, hanya terpisah oleh pion e6. Temukan langkah pion yang menyerang keduanya.',
          hint: 'Pion menyerang serong ke depan. Dari petak mana sebuah pion Putih menyerang d6 dan f6 sekaligus?',
          explain: 'e5 menyerang Gajah di d6 dan Kuda di f6 sekaligus. Pion ini dijaga pion d4 dan Kuda f3, jadi Hitam tidak bisa memakannya dengan untung. Satu bidak Hitam akan jatuh.',
        },
        {
          // built
          kind: 'move',
          fen: '5rk1/ppp3pp/5q2/2b5/8/5N2/PP3PPP/3Q1RK1 w - - 0 1',
          accept: ['d1d5'],
          prompt: 'Anda bermain Putih. Menteri juga ahli membuat garpu, terutama lewat skak. Gajah Hitam di c5 tidak dijaga bidak mana pun. Temukan skak yang sekaligus menyerang Gajah itu.',
          hint: 'Pion f Hitam sudah tidak ada, jadi Raja di g8 terbuka pada satu diagonal. Dari petak mana Menteri bisa memberi skak sambil mengincar Gajah c5?',
          explain: '♕d5+ memberi skak lewat diagonal dan sekaligus menyerang Gajah di c5. Hitam harus menjawab skak, lalu Menteri memakan Gajah. Bidak yang tidak dijaga adalah sasaran empuk untuk garpu.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Garpu adalah satu bidak yang menyerang dua sasaran. Lawan hanya bisa menyelamatkan satu.',
            '2. Cari Raja, Menteri, atau bidak tak terjaga milik lawan yang bisa diserang dari satu petak yang sama. Garpu dengan skak hampir selalu berhasil.',
            '3. Periksa juga bidak Anda sendiri. Jangan biarkan dua bidak Anda berdiri dalam jangkauan satu Kuda atau satu pion lawan.',
          ),
        },
      ],
    },
    {
      id: 'taktik-ikatan',
      title: 'Ikatan',
      summary: 'Bidak yang tidak bisa pindah karena ada bidak lebih berharga di belakangnya.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Ikatan terjadi ketika sebuah bidak tidak bisa pindah tanpa membuka jalan ke bidak yang lebih berharga di belakangnya. Bidak itu seperti terpaku di tempat.',
            'Hanya Gajah, Benteng, dan Menteri yang bisa mengikat, karena mereka menyerang dalam garis lurus.',
            'Kalau di belakangnya ada Raja, bidak yang terikat sama sekali tidak boleh pindah. Kalau di belakangnya Menteri atau Benteng, ia boleh pindah, tetapi harganya mahal.',
            'Bidak yang terikat lemah dalam dua hal: ia tidak bisa lari, dan ia tidak bisa menjaga kawannya.',
          ),
        },
        {
          // 1.e4 e5 2.Nf3 Nc6 3.Bb5 d6
          kind: 'text',
          fen: 'r1bqkbnr/ppp2ppp/2np4/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',
          arrows: [['b5', 'e8']],
          marks: ['c6'],
          text: p(
            'Posisi ini muncul di banyak pembukaan. Gajah Putih di b5, Kuda Hitam di c6 (dilingkari), dan Raja Hitam di e8 berdiri pada satu diagonal, yaitu satu garis serong.',
            'Kuda c6 terikat. Kalau ia pindah, Gajah menyerang Raja, dan aturan catur melarang itu. Jadi untuk sementara Kuda itu tidak bisa bergerak sama sekali.',
            'Akibatnya Kuda c6 tidak bisa ikut menjaga pion e5. Bidak yang terikat hanya terlihat menjaga.',
          ),
        },
        {
          // built
          kind: 'move',
          fen: 'r3k3/pp3ppp/8/4q3/8/8/PP1Q1PPP/3R2K1 w - - 0 1',
          accept: ['d1e1'],
          prompt: 'Anda bermain Putih. Menteri Hitam di e5 dan Raja Hitam di e8 berdiri di lajur yang sama. Lajur adalah deretan petak dari bawah ke atas papan. Ikatlah Menteri itu.',
          hint: 'Bidak mana yang menyerang lurus sepanjang lajur? Tempatkan ia di lajur e, pada petak yang dijaga.',
          explain: '♖e1 mengikat Menteri ke Raja. Menteri tidak boleh meninggalkan lajur e. Ia memang bisa memakan Benteng, tetapi Benteng dijaga Menteri Anda di d2. Hitam kehilangan Menteri dan hanya mendapat Benteng.',
        },
        {
          kind: 'text',
          fen: IKATAN_KUDA,
          arrows: [['e1', 'e8']],
          marks: ['e5'],
          text: p(
            'Benteng Putih di e1 mengikat Kuda Hitam di e5 (dilingkari) ke Raja di e8. Kuda itu dijaga pion d6, jadi Benteng belum bisa memakannya dengan untung.',
            'Di sinilah kelemahan bidak yang terikat terlihat: ia tidak bisa lari. Maka seranglah sekali lagi, sebaiknya dengan bidak yang paling murah.',
            'Aturan praktisnya: kalau bidak lawan terikat, jangan terburu-buru memakannya. Tambah dulu penyerangnya.',
          ),
        },
        {
          kind: 'move',
          fen: IKATAN_KUDA,
          accept: ['f2f4'],
          prompt: 'Anda bermain Putih. Kuda Hitam di e5 terikat dan tidak bisa lari. Serang ia dengan bidak Anda yang paling murah.',
          hint: 'Pion menyerang serong ke depan. Pion mana yang bisa maju dan langsung mengincar petak e5?',
          explain: 'f4 menyerang Kuda yang terikat. Kuda tidak boleh pindah karena Raja ada di belakangnya. Pada langkah berikutnya pion memakan Kuda, dan Anda mendapat satu Kuda dengan harga satu pion.',
        },
        {
          // built: Bishop c4 pins the pawn f7 to the King g8
          kind: 'move',
          fen: 'r1b2rk1/ppp1qp2/2n3pp/8/2B5/3Q1N2/PPP2PPP/R4RK1 w - - 0 1',
          accept: ['d3g6'],
          prompt: 'Anda bermain Putih. Gajah Anda di c4 mengikat pion f7 ke Raja di g8. Artinya pion f7 hanya terlihat menjaga pion g6. Manfaatkan itu.',
          hint: 'Pion f7 tidak boleh meninggalkan diagonal Gajah. Jadi siapa yang sebenarnya menjaga pion g6?',
          explain: '♕xg6+ memakan pion dengan skak. Pion f7 tidak boleh memakan balik karena terikat oleh Gajah c4. Raja harus lari ke h8, lalu Menteri memakan pion h6 juga. Raja Hitam kehilangan pion pelindungnya.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Ikatan: sebuah bidak tidak bisa pindah karena ada bidak lebih berharga di belakangnya, pada garis yang sama.',
            '2. Bidak yang terikat tidak bisa lari. Seranglah lagi, paling baik dengan pion.',
            '3. Bidak yang terikat adalah penjaga palsu. Periksa apa yang sebenarnya ia jaga, lalu ambil.',
          ),
        },
      ],
    },
    {
      id: 'taktik-tusukan',
      title: 'Tusukan',
      summary: 'Kebalikan dari ikatan: bidak berharga di depan terpaksa minggir, bidak di belakangnya dimakan.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Tusukan adalah kebalikan dari ikatan. Pada ikatan, bidak yang lebih murah berdiri di depan. Pada tusukan, bidak yang lebih berharga berdiri di depan.',
            'Anda menyerang bidak berharga itu. Ia terpaksa minggir, lalu bidak di belakangnya Anda makan.',
            'Tusukan paling kuat kalau yang di depan adalah Raja. Raja wajib keluar dari skak, jadi bidak di belakangnya tidak tertolong.',
            'Seperti ikatan, tusukan hanya bisa dibuat oleh Gajah, Benteng, dan Menteri.',
          ),
        },
        {
          // built: the Bishop has just given check from b2
          kind: 'text',
          fen: '8/6r1/8/8/3k4/8/1B4PP/6K1 b - - 0 1',
          orientation: 'w',
          arrows: [['b2', 'g7']],
          marks: ['d4'],
          text: p(
            'Gajah Putih di b2 memberi skak kepada Raja Hitam di d4 (dilingkari). Di belakang Raja, pada diagonal yang sama, berdiri Benteng Hitam di g7.',
            'Raja harus keluar dari skak. Begitu ia minggir, diagonal terbuka dan Gajah memakan Benteng di g7.',
            'Tanda yang perlu dicari: Raja lawan berdiri segaris dengan bidaknya sendiri, dan di antara mereka tidak ada apa-apa.',
          ),
        },
        {
          // built
          kind: 'move',
          fen: '4q3/5p2/6p1/4k3/8/6P1/5PKP/1R6 w - - 0 1',
          accept: ['b1e1'],
          prompt: 'Anda bermain Putih. Hitam punya Menteri melawan Benteng Anda, tetapi Raja Hitam di e5 berdiri satu lajur dengan Menterinya di e8. Lajur adalah deretan petak dari bawah ke atas papan. Tusuk mereka.',
          hint: 'Beri skak dari lajur yang sama dengan Raja dan Menteri Hitam.',
          explain: '♖e1+ memberi skak di lajur e. Raja harus meninggalkan lajur itu, lalu Benteng memakan Menteri di e8. Raja Hitam terlalu jauh untuk menjaga Menterinya.',
        },
        {
          kind: 'text',
          fen: TUSUKAN_BENTENG,
          arrows: [['a2', 'a7']],
          marks: ['f7'],
          text: p(
            'Akhir permainan Benteng seperti ini sering muncul. Pion Putih di a7 tinggal selangkah lagi menjadi Menteri, tetapi Benteng Anda sendiri di a8 menghalanginya.',
            'Kalau Benteng a8 pergi begitu saja, Benteng Hitam di a2 memakan pion a7 (panah).',
            'Kuncinya ada pada Raja Hitam di f7 (dilingkari). Ia berdiri di baris ketujuh, baris yang sama dengan pion a7. Baris adalah deretan petak dari kiri ke kanan papan. Di sinilah tusukan bisa disiapkan.',
          ),
        },
        {
          kind: 'move',
          fen: TUSUKAN_BENTENG,
          accept: ['a8h8'],
          prompt: 'Anda bermain Putih. Pindahkan Benteng dari a8 ke petak yang membuat Hitam serba salah: kalau ia memakan pion a7, Anda menusuk Raja dan Bentengnya di baris ketujuh.',
          hint: 'Skak di baris ketujuh nanti harus datang dari sisi Raja yang berseberangan dengan pion a7. Petak mana di baris kedelapan yang memungkinkannya?',
          explain: '♖h8 mengancam pion maju ke a8 dan menjadi Menteri. Kalau Hitam memakan pion a7, Benteng Anda memberi skak dari h7 dan Benteng Hitam jatuh.',
        },
        {
          // the position above after 1.Rh8 Rxa7
          kind: 'move',
          fen: '7R/r4k2/8/8/8/6K1/8/8 w - - 0 2',
          accept: ['h8h7'],
          prompt: 'Hitam memakan pion: ♖xa7. Sekarang Raja Hitam di f7 dan Bentengnya di a7 berdiri di baris yang sama. Anda bermain Putih.',
          hint: 'Beri skak dari samping, di baris ketujuh.',
          explain: '♖h7+ menusuk Raja dan Benteng. Raja harus meninggalkan baris ketujuh, lalu Benteng Anda memakan Benteng di a7. Anda unggul satu Benteng penuh, dan itu cukup untuk menang.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Tusukan: serang bidak berharga di depan. Ia minggir, lalu bidak di belakangnya dimakan.',
            '2. Cari Raja atau Menteri lawan yang berdiri segaris dengan bidak lain tanpa penghalang. Skak dari garis itu biasanya memenangkan bidak.',
            '3. Jangan menaruh Raja Anda segaris dengan Menteri atau Benteng Anda sendiri selama lawan masih punya Gajah, Benteng, atau Menteri.',
          ),
        },
      ],
    },
    {
      id: 'taktik-serangan-terbuka',
      title: 'Serangan terbuka dan skak ganda',
      summary: 'Satu bidak pindah dan membuka serangan bidak di belakangnya: dua ancaman dalam satu langkah.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Serangan terbuka terjadi ketika Anda memindahkan satu bidak, dan bidak lain di belakangnya tiba-tiba menyerang sesuatu.',
            'Kekuatannya: bidak yang pindah bebas membuat ancaman kedua. Lawan menghadapi dua ancaman, padahal ia hanya punya satu langkah.',
            'Kalau bidak di belakang itu menyerang Raja, namanya skak terbuka. Kalau kedua bidak sama-sama memberi skak, namanya skak ganda. Itu senjata paling keras di catur.',
            'Carilah bidak Anda yang berdiri tepat di depan Benteng, Gajah, atau Menteri Anda sendiri.',
          ),
        },
        {
          // built
          kind: 'text',
          fen: '2b2rk1/ppp1qppp/8/8/4B3/8/PPPQ1PPP/4R1K1 w - - 0 1',
          arrows: [['e1', 'e7'], ['e4', 'h7']],
          text: p(
            'Benteng Putih di e1 mengincar Menteri Hitam di e7, tetapi Gajah Putih di e4 menghalangi.',
            'Kalau Gajah itu pindah, Benteng langsung menyerang Menteri. Maka Gajah pindah sambil membuat ancaman yang tidak bisa diabaikan: ♗xh7+, skak.',
            'Hitam harus mengurus skak dulu, misalnya dengan memakan Gajah. Lalu Benteng memakan Menteri di e7. Putih menyerahkan Gajah dan mendapat Menteri.',
          ),
        },
        {
          // 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.Bd3 cxd4 7.cxd4 Nxd4 8.Nxd4 Qxd4
          kind: 'move',
          fen: 'r1b1kbnr/pp3ppp/4p3/3pP3/3q4/3B4/PP3PPP/RNBQK2R w KQkq - 0 9',
          accept: ['d3b5'],
          prompt: 'Anda bermain Putih. Hitam baru saja memakan Kuda Anda di d4 dengan Menterinya. Menteri Anda di d1 mengincar Menteri itu, tetapi Gajah Anda di d3 menghalangi. Pindahkan Gajah dengan ancaman.',
          hint: 'Ancaman yang paling memaksa adalah skak. Ke mana Gajah bisa pergi sambil memberi skak?',
          explain: '♗b5+ memberi skak, dan pada saat yang sama Menteri d1 menyerang Menteri d4. Hitam harus menjawab skak, lalu Anda memakan Menterinya. Jebakan ini sering terjadi di pembukaan.',
        },
        {
          // 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nxe4 4.Qe2 Nf6
          kind: 'move',
          fen: 'rnbqkb1r/pppp1ppp/5n2/4N3/8/8/PPPPQPPP/RNB1KB1R w KQkq - 2 5',
          accept: ['e5c6'],
          prompt: 'Anda bermain Putih. Menteri Anda di e2 dan Raja Hitam di e8 berdiri di lajur yang sama, dan hanya Kuda Anda di e5 yang menghalangi. Ke mana pun Kuda pindah, Raja Hitam terkena skak. Pilih petak yang terbaik.',
          hint: 'Karena Hitam harus mengurus skak, Kuda boleh menyerang bidak yang paling berharga. Di mana Menteri Hitam?',
          explain: '♘c6+ adalah skak terbuka: yang memberi skak adalah Menteri di e2, sedangkan Kuda menyerang Menteri di d8. Hitam harus menutup skak, lalu Kuda memakan Menteri. Kuda di c6 sebenarnya bisa dimakan pion, tetapi Hitam tidak punya waktu untuk itu.',
        },
        {
          kind: 'text',
          fen: SKAK_GANDA,
          arrows: [['d1', 'd8']],
          marks: ['d2'],
          text: p(
            'Skak ganda: bidak yang pindah memberi skak, dan bidak di belakangnya juga memberi skak.',
            'Skak biasa bisa dijawab dengan tiga cara: memakan penyerang, menutup jalannya, atau memindahkan Raja. Terhadap skak ganda, dua cara pertama tidak mungkin, karena penyerangnya ada dua. Raja harus pindah.',
            'Di posisi ini Putih sudah tidak punya Menteri. Tetapi Benteng d1 mengincar Raja Hitam di d8, dan hanya Gajah d2 (dilingkari) yang menghalangi.',
          ),
        },
        {
          kind: 'move',
          fen: SKAK_GANDA,
          accept: ['d2g5'],
          prompt: 'Anda bermain Putih. Pindahkan Gajah d2 ke petak tempat ia sendiri juga memberi skak, sehingga Raja Hitam terkena skak dari dua bidak sekaligus.',
          hint: 'Gajah harus mendarat di diagonal yang mengarah ke d8, dan dari sana ia juga harus menguasai petak e7.',
          explain: '♗g5+ adalah skak ganda dari Gajah g5 dan Benteng d1. Raja harus pindah, dan hanya ada dua petak: ke c7 dijawab ♗d8 mat, ke e8 dijawab ♖d8 mat. Menteri Hitam tidak bisa berbuat apa-apa.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Serangan terbuka: satu bidak pindah, bidak di belakangnya menyerang. Bidak yang pindah membuat ancaman kedua.',
            '2. Pada skak terbuka, bidak yang pindah bebas pergi ke mana saja, karena lawan harus mengurus skak dulu.',
            '3. Skak ganda memaksa Raja pindah. Kalau Raja tidak punya petak aman, itu mat.',
          ),
        },
      ],
    },
    {
      id: 'taktik-pengalihan',
      title: 'Pengalihan dan umpan',
      summary: 'Memaksa penjaga meninggalkan tugasnya, atau memancing bidak lawan ke petak yang buruk.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Sering kali yang menahan kemenangan Anda hanyalah satu bidak penjaga lawan. Ada dua cara untuk mengatasinya.',
            'Pengalihan: Anda memaksa penjaga itu meninggalkan tugasnya, biasanya dengan menawarkan bidak yang terpaksa ia makan.',
            'Umpan: Anda memancing bidak lawan, sering kali Rajanya, ke petak yang buruk, tempat taktik lain sudah menunggu.',
            'Keduanya biasanya memerlukan pengorbanan, yaitu menyerahkan bidak dengan sengaja untuk mendapat sesuatu yang lebih besar.',
          ),
        },
        {
          kind: 'text',
          fen: PENGALIHAN,
          arrows: [['c3', 'g7'], ['f8', 'g7']],
          marks: ['g7'],
          text: p(
            'Menteri Putih di c3 ingin masuk ke g7 (dilingkari). Di sana ia dijaga pion h6, dan Raja Hitam tidak punya petak untuk lari: itu mat.',
            'Hanya satu bidak yang mencegahnya: Menteri Hitam di f8, yang menjaga g7.',
            'Jadi pertanyaannya bukan “bagaimana cara menyerang”, melainkan “bagaimana cara memaksa Menteri f8 meninggalkan tugasnya”.',
          ),
        },
        {
          kind: 'move',
          fen: PENGALIHAN,
          accept: ['d1d8'],
          prompt: 'Anda bermain Putih. Paksa Menteri Hitam di f8 meninggalkan penjagaan petak g7. Tawarkan sesuatu yang tidak bisa ia tolak.',
          hint: 'Serang Menteri f8 dari samping, di baris kedelapan. Raja g8 berdiri tepat di belakangnya, jadi Menteri itu tidak bebas menghindar.',
          explain: '♖d8 menyerang Menteri f8 dan mengikatnya ke Raja g8. Menteri tidak boleh meninggalkan baris kedelapan. Kalau ia memakan Benteng, ia berhenti menjaga g7. Kalau tidak, Benteng memakan Menteri.',
        },
        {
          // the position above after 1.Rd8 Qxd8
          kind: 'move',
          fen: '3q2k1/pp3p1p/1n4pP/8/8/2Q5/PP2rPP1/6K1 w - - 0 2',
          accept: ['c3g7'],
          prompt: 'Hitam memakan Benteng: ♕xd8. Menteri Hitam sudah teralihkan dari petak g7. Anda bermain Putih.',
          hint: 'Petak yang tadi dijaga Menteri Hitam sekarang tidak dijaga siapa pun.',
          explain: '♕g7 mat. Menteri dijaga pion h6, dan Raja tidak punya petak untuk lari. Anda menyerahkan Benteng dan memenangkan permainan.',
        },
        {
          kind: 'text',
          fen: UMPAN,
          arrows: [['e5', 'f7']],
          marks: ['h8', 'd6'],
          text: p(
            'Sekarang umpan. Kuda Putih di e5 bisa melompat ke f7 dan menyerang Menteri Hitam di d6. Sayangnya itu belum cukup: Raja di g8 tinggal memakan Kuda itu.',
            'Bayangkan Raja Hitam berdiri di h8. Maka Kuda di f7 memberi skak kepada Raja dan menyerang Menteri sekaligus. Itu garpu: satu bidak menyerang dua sasaran.',
            'Jadi tugas Anda adalah memancing Raja ke h8. Lajur h terbuka, dan Benteng Anda sudah berdiri di h1.',
          ),
        },
        {
          kind: 'move',
          fen: UMPAN,
          accept: ['h1h8'],
          prompt: 'Anda bermain Putih. Pancing Raja Hitam ke petak h8 dengan pengorbanan yang terpaksa ia terima.',
          hint: 'Cari skak yang hanya bisa dijawab dengan memakan bidak pemberi skak.',
          explain: '♖h8+ memaksa Raja memakan Benteng, karena ia tidak punya petak lain. Sekarang Raja berdiri tepat di petak yang Anda inginkan.',
        },
        {
          // the position above after 1.Rh8+ Kxh8
          kind: 'move',
          fen: 'r6k/pp3pp1/2pq4/4N3/3P4/8/PPP5/1K1R4 w - - 0 2',
          accept: ['e5f7'],
          prompt: 'Hitam memakan Benteng: ♔xh8. Raja sudah terpancing. Anda bermain Putih.',
          hint: 'Kuda Anda bisa memberi skak sambil menyerang Menteri.',
          explain: '♘xf7+ adalah garpu: skak kepada Raja di h8 dan serangan ke Menteri di d6. Setelah Raja pindah, Kuda memakan Menteri. Anda menyerahkan Benteng dan mendapat Menteri serta satu pion.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Pengalihan: paksa penjaga meninggalkan tugasnya. Tanyakan: bidak mana yang menahan serangan saya, dan bisakah ia dipaksa pergi?',
            '2. Umpan: pancing Raja atau bidak lawan ke petak tempat garpu, tusukan, atau mat sudah menunggu.',
            '3. Sebelum berkorban, hitung sampai tuntas. Pengorbanan hanya benar kalau jawaban lawan terpaksa dan hasil akhirnya jelas menguntungkan.',
          ),
        },
      ],
    },
    {
      id: 'taktik-baris-belakang',
      title: 'Mat baris belakang',
      summary: 'Raja yang terkurung di belakang pionnya sendiri kalah oleh satu skak Benteng atau Menteri.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Setelah rokade, Raja berlindung di belakang tiga pion. Itu aman dari depan, tetapi ada bahayanya: Raja tidak punya petak untuk maju.',
            'Kalau Benteng atau Menteri lawan mendarat di baris paling belakang dan memberi skak, Raja tidak bisa lari, karena terkurung pionnya sendiri. Itulah mat baris belakang.',
            'Pola ini menentukan sangat banyak partai, juga di tingkat tinggi. Anda perlu mengenalnya dari dua sisi: sebagai senjata, dan sebagai bahaya untuk Raja Anda sendiri.',
          ),
        },
        {
          // built: the mate itself
          kind: 'text',
          fen: '3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1',
          orientation: 'w',
          arrows: [['d8', 'g8']],
          marks: ['f7', 'g7', 'h7'],
          text: p(
            'Inilah gambar matnya. Benteng Putih di d8 memberi skak sepanjang baris kedelapan. Raja Hitam di g8 tidak bisa maju, karena pion f7, g7, dan h7 miliknya sendiri (dilingkari) menutup jalan.',
            'Tidak ada bidak Hitam yang bisa memakan Benteng atau menutup skak. Permainan selesai.',
            'Tiga tanda bahaya: Raja di baris belakang, pion di depannya belum bergerak, dan tidak ada Benteng atau Menteri kawan yang menjaga baris itu.',
          ),
        },
        {
          // built
          kind: 'move',
          fen: '6k1/p4ppp/8/8/8/7P/1r3PPK/4R3 w - - 0 1',
          accept: ['e1e8'],
          prompt: 'Anda bermain Putih. Benteng Hitam meninggalkan baris belakang untuk memakan pion di b2. Hukum kelalaian itu.',
          hint: 'Baris kedelapan tidak dijaga siapa pun. Bidak mana yang bisa mendarat di sana dengan skak?',
          explain: '♖e8 mat. Raja terkurung pion f7, g7, dan h7, dan Benteng Hitam terlalu jauh untuk menolong. Lihat juga Raja Anda sendiri: pion di h3 memberinya petak untuk lari, jadi ia aman dari nasib yang sama.',
        },
        {
          kind: 'text',
          fen: BARIS_BELAKANG,
          arrows: [['e2', 'e8'], ['a8', 'e8']],
          marks: ['e8'],
          text: p(
            'Sekarang baris belakang Hitam dijaga: Benteng a8 mengawasi petak e8 (dilingkari).',
            'Pada saat seperti ini, hitunglah. Berapa bidak Anda yang menyerang petak masuk, dan berapa bidak lawan yang menjaganya?',
            'Di sini Menteri e2 dan Benteng e1 di belakangnya sama-sama mengincar e8: dua penyerang. Penjaganya hanya satu, yaitu Benteng a8.',
            'Dua lawan satu berarti Anda boleh masuk, bahkan dengan mengorbankan Menteri.',
          ),
        },
        {
          kind: 'move',
          fen: BARIS_BELAKANG,
          accept: ['e2e8'],
          prompt: 'Anda bermain Putih. Dua penyerang melawan satu penjaga di petak e8. Mulailah dengan bidak yang berdiri di depan.',
          hint: 'Jangan takut kehilangan Menteri kalau gantinya adalah mat.',
          explain: '♕e8+ memaksa Benteng Hitam memakan Menteri, karena Raja tidak punya petak untuk lari. Penjaga terakhir baris belakang kini berdiri di e8, tepat dalam jangkauan Benteng Anda.',
        },
        {
          // the position above after 1.Qe8+ Rxe8
          kind: 'move',
          fen: '4r1k1/pp3ppp/1q6/8/8/7P/5PPK/4R3 w - - 0 2',
          accept: ['e1e8'],
          prompt: 'Hitam memakan Menteri: ♖xe8. Anda bermain Putih.',
          hint: 'Penjaga baris belakang itu bisa dimakan dengan skak.',
          explain: '♖xe8 mat. Anda menyerahkan Menteri, tetapi Raja Hitam terkurung di belakang pionnya sendiri. Menteri Hitam di b6 hanya bisa menonton.',
        },
        {
          // built: the Black Rook gives check on d1, but the pawn already stands on h3
          kind: 'text',
          fen: '6k1/5ppp/8/8/8/7P/5PP1/3r2K1 w - - 0 1',
          arrows: [['g1', 'h2']],
          marks: ['h2'],
          text: p(
            'Cara melindungi diri sangat murah: majukan satu pion di depan Raja satu petak, biasanya pion h. Raja mendapat petak untuk lari.',
            'Di posisi ini Benteng Hitam memberi skak di d1, tetapi pion Putih sudah maju ke h3. Raja cukup melangkah ke h2 (panah), dan permainan berlanjut.',
            'Lakukan langkah ini pada saat tenang, sebelum lawan mengancam. Satu langkah pion bisa menyelamatkan satu partai.',
          ),
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Mat baris belakang: Raja terkurung pionnya sendiri, lalu Benteng atau Menteri lawan memberi skak di baris paling belakang.',
            '2. Hitung penyerang dan penjaga di petak masuk. Kalau penyerang Anda lebih banyak, pengorbanan sering berakhir dengan mat.',
            '3. Beri Raja Anda petak untuk lari dengan memajukan pion h satu petak pada saat tenang.',
          ),
        },
      ],
    },
  ],
}
