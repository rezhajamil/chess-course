import type { Chapter } from '../lesson'

// Every position below was printed with chess.js and compared with the text that describes it,
// and every `move` step was checked with scripts/check-lessons.mjs (king-and-pawn verdicts
// were confirmed again at a higher depth).

const p = (...paragraphs: string[]) => paragraphs.join('\n\n')

// Both kings still on their castled squares.
const RAJA_DI_SUDUT = '6k1/pp3ppp/8/8/8/8/PP3PPP/6K1 w - - 0 1'
// Equal pawns; the white king is two moves closer to b6 than the black king.
const RAJA_DEKAT = '8/8/1p2k1p1/p4p2/P1K2P2/1P4P1/8/8 w - - 0 1'
// Same pawns, both kings further away: only Kd4 (heading for e5) wins.
const RAJA_KE_TENGAH = '8/6k1/1p4p1/p4p2/P4P2/1P2K1P1/8/8 w - - 0 1'

// Kings facing each other on the e-file, White to move, so Black has the opposition.
const OPOSISI = '8/8/4k3/8/4K3/8/8/8 w - - 0 1'
// Ke5 takes the opposition; e5 (the pawn move) only draws.
const REBUT_OPOSISI = '8/4k3/8/5K2/4P3/8/8/8 w - - 0 1'
// After Ke5 Kd7: the white king goes round with Kf6.
const MELINGKAR = '8/3k4/8/4K3/4P3/8/8/8 w - - 0 1'
// Defending: Ke1 is the only move that draws.
const MUNDUR_LURUS = '8/8/8/8/4k3/4p3/4K3/8 w - - 0 1'
// King on the sixth rank in front of its pawn: wins even without the opposition.
const BARIS_KEENAM = '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1'

// Pawn a4, black king f5. Black to move steps into the square a4-e4-e8-a8.
const KOTAK_HITAM_JALAN = '8/8/8/5k2/P7/8/8/7K b - - 0 1'
// The same position with White to move: a5 and the king is outside the smaller square.
const KOTAK_PUTIH_JALAN = '8/8/8/5k2/P7/8/8/7K w - - 0 1'
// Black pawn h5 runs to h1: its square is h5-d5-d1-h1 and only Kd5 steps into it.
const MASUK_KOTAK = 'k7/8/2K5/7p/8/8/8/8 w - - 0 1'
// Pawn still on a2: count from a3. a4 wins, a3 lets the king in.
const DUA_PETAK = '8/8/8/8/6k1/8/P7/7K w - - 0 1'

// Three locked pawns each on the kingside, and White's a4 pawn far away.
const UMPAN = '8/8/6p1/3k1p1p/P4P1P/4K1P1/8/8 w - - 0 1'
// One move earlier: Rxd5 Kxd5 gives exactly UMPAN.
const TUKAR_BENTENG = '8/8/4k1p1/3r1p1p/P4P1P/3RK1P1/8/8 w - - 0 1'
// The a7 pawn is lost. Kd3-e4-f5-g6xh6-g7 wins by one move; a8=Q+ throws that move away.
const BALAPAN = '8/Pk6/7p/7P/8/8/2K5/8 w - - 0 1'

// White rook behind its passed pawn, black rook in front of it.
const BELAKANG_DEPAN = '8/5pk1/r5p1/P6p/7P/6P1/5PK1/R7 w - - 0 1'
// The black rook attacks a5 from the side: Ra1 guards it from behind.
const JAGA_DARI_BELAKANG = '8/5pk1/6p1/P1r4p/7P/6P1/5PK1/4R3 w - - 0 1'
// Black pawn on a2 with its rook in front on a1: Ra5 is the only move that holds.
const DI_BELAKANG_PION_LAWAN = '8/5pk1/6p1/3R3p/7P/6P1/p4PK1/r7 w - - 0 1'

export const chapter: Chapter = {
  id: 'akhir',
  title: 'Dasar akhir permainan',
  summary: 'Prinsip yang menentukan menang atau remis saat bidak tinggal sedikit.',
  lessons: [
    {
      id: 'akhir-raja-aktif',
      title: 'Raja aktif',
      summary: 'Di akhir permainan Raja berhenti bersembunyi dan menjadi bidak penyerang.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Selama Menteri dan banyak bidak masih di papan, Raja harus bersembunyi. Begitu sebagian besar bidak bertukar, bahaya skakmat hampir hilang, dan peran Raja berubah total.',
            'Di akhir permainan Raja adalah bidak kuat: ia menyerang pion lawan, menjaga pion sendiri, dan mengawal pion sampai menjadi Menteri. Kekuatannya kira-kira setara Kuda atau Gajah.',
            'Pemain yang Rajanya lebih dulu sampai di tengah papan sering menang, walau jumlah pion sama.',
          ),
        },
        {
          kind: 'text',
          fen: RAJA_DI_SUDUT,
          arrows: [['g1', 'f1'], ['f1', 'e2'], ['e2', 'd3']],
          text: p(
            'Akhir permainan baru saja dimulai dan kedua Raja masih di tempat rokade.',
            'Langkah pertama hampir selalu sama: bawa Raja ke tengah (panah). Dari tengah ia bisa menuju sayap mana pun yang membutuhkannya, dan Raja lawan yang terlambat hanya bisa bertahan.',
            'Jangan menunda dengan langkah pion yang tidak perlu. Setiap langkah yang terbuang memberi Raja lawan waktu untuk datang lebih dulu.',
          ),
        },
        {
          kind: 'move',
          fen: RAJA_DEKAT,
          prompt: 'Anda bermain Putih. Jumlah pion sama, tetapi Raja Anda sudah di c4, dekat pion-pion Hitam di sisi kiri. Serang pion yang tidak bisa dijaga.',
          accept: ['c4b5'],
          hint: 'Pion a5 dijaga pion b6. Siapa yang menjaga b6?',
          explain: '♔b5! Raja menyerang b6, pion yang menopang a5. Raja Hitam butuh dua langkah untuk menjaganya, jadi ia terlambat. Setelah ♔xb6, pion a5 ikut jatuh dan pion b Putih bebas berlari. Hitam bisa membalas dengan menyerbu pion g3, tetapi Putih lebih cepat. Raja yang lebih aktif menang.',
        },
        {
          kind: 'move',
          fen: RAJA_KE_TENGAH,
          prompt: 'Pion-pionnya sama, tetapi kedua Raja masih jauh. Anda bermain Putih. Hanya satu langkah Raja yang menang: pilih petak yang membawanya ke tengah papan secepat mungkin.',
          accept: ['e3d4'],
          hint: 'Raja Anda ingin sampai di e5. Dari sana ia bisa belok ke kiri atau ke kanan.',
          explain: '♔d4! Berikutnya ♔e5, dan dari sana Raja mengancam dua arah: ke f6 untuk memakan g6, atau ke d6 dan c6 untuk memakan b6. Raja Hitam tidak bisa menjaga kedua sisi. Langkah lain terlalu lambat: bila Raja Anda berjalan memutar lewat d3, Raja Hitam sempat menyerbu pion g3 dan hasilnya remis.',
        },
        {
          kind: 'text',
          text: p(
            'Dua hal yang membuat Raja aktif berhasil:',
            'Ia berangkat lebih dulu. Hitung langkahnya: Raja siapa yang lebih cepat sampai di pion-pion yang lemah?',
            'Ia berdiri di tengah. Dari tengah, Raja bisa mengancam dua sisi papan sekaligus, sedangkan Raja lawan hanya bisa menjaga satu.',
            'Satu peringatan: selama lawan masih punya Menteri atau dua Benteng, Raja di tengah papan masih bisa diserang. Majulah dengan berani setelah bidak-bidak berat itu bertukar.',
          ),
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Di akhir permainan, Raja adalah bidak penyerang. Begitu Menteri bertukar, bawa ia ke tengah.',
            '2. Raja yang lebih dekat ke pion lawan memenangkan pion itu. Serang pion yang menopang pion lain dan tidak dijaga pion mana pun.',
            '3. Jangan membuang langkah. Di akhir permainan, selisih satu langkah sering memisahkan menang dari remis.',
          ),
        },
      ],
    },
    {
      id: 'akhir-oposisi',
      title: 'Oposisi',
      summary: 'Dua Raja berhadapan: siapa yang harus melangkah, dia yang mengalah.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Dua Raja tidak boleh berdiri bersebelahan. Karena itu, saat keduanya berhadapan dengan satu petak kosong di antaranya, mereka saling menutup jalan.',
            'Keadaan ini disebut oposisi. Pihak yang tidak sedang melangkah dikatakan memegang oposisi, sebab lawannya terpaksa bergerak dan memberi jalan.',
            'Di akhir permainan Raja dan pion, oposisi sering menjadi satu-satunya hal yang menentukan apakah pion Anda menjadi Menteri atau permainan berakhir remis (seri).',
          ),
        },
        {
          kind: 'text',
          fen: OPOSISI,
          marks: ['d5', 'e5', 'f5'],
          text: p(
            'Kedua Raja berhadapan di lajur e, dengan satu petak di antara mereka. Tiga petak di tengah (dilingkari) dijaga oleh kedua Raja, jadi tidak ada yang boleh menginjaknya.',
            'Sekarang giliran Putih, berarti Hitam memegang oposisi. Raja Putih harus melangkah ke samping atau mundur, dan Raja Hitam bisa mengikutinya atau maju.',
            'Seandainya giliran Hitam, keadaannya terbalik: Raja Hitam yang harus menyingkir dan Raja Putih yang maju.',
          ),
        },
        {
          kind: 'move',
          fen: REBUT_OPOSISI,
          prompt: 'Anda bermain Putih dengan satu pion lebih. Untuk menang, Raja Anda harus berdiri di depan pion dan merebut oposisi. Petak mana?',
          accept: ['f5e5'],
          hint: 'Berdirilah berhadapan dengan Raja Hitam, dengan satu petak di antara kalian.',
          explain: '♔e5! Kedua Raja berhadapan dan sekarang giliran Hitam: Anda memegang oposisi. Raja Hitam harus menyingkir ke satu sisi, dan Raja Anda maju lewat sisi yang lain. Memajukan pion lebih dulu ke e5 adalah kesalahan yang umum: Raja Hitam lalu bertahan di depan pion dan permainan remis.',
        },
        {
          kind: 'text',
          fen: MELINGKAR,
          arrows: [['e5', 'f6']],
          marks: ['e6', 'e7'],
          text: p(
            'Hitam terpaksa menyingkir, misalnya ke d7. Jangan ikuti dia. Raja Anda maju menyerong ke sisi yang ditinggalkan: f6 (panah).',
            'Dari sana Raja Anda menguasai petak-petak di depan pion (e6 dan e7, dilingkari), dan pion tinggal berjalan di belakangnya sampai e8.',
            'Urutannya selalu sama: rebut oposisi, tunggu Raja lawan menyingkir, lalu maju melewatinya. Raja berjalan di depan, pion mengikuti.',
          ),
        },
        {
          kind: 'move',
          fen: MUNDUR_LURUS,
          prompt: 'Sekarang Anda yang bertahan dengan Putih. Raja dan pion Hitam sudah dekat. Hanya satu langkah mundur yang menyelamatkan remis.',
          accept: ['e2e1'],
          hint: 'Mundurlah lurus, supaya Anda bisa berhadapan dengan Raja Hitam ke mana pun ia melangkah.',
          explain: '♔e1! Mundur lurus. Ke mana pun Raja Hitam maju, Anda berdiri berhadapan dengannya: bila ia ke d3, Anda ke d1; bila ke f3, Anda ke f1. Saat pion maju ke e2 dengan skak, Raja Anda kembali ke e1. Hitam lalu harus melepas pionnya atau membuat pat: Putih tidak punya langkah sah dan tidak sedang diskak, sehingga hasilnya remis.',
        },
        {
          kind: 'move',
          fen: BARIS_KEENAM,
          prompt: 'Satu pengecualian yang perlu diingat. Raja Anda (Putih) sudah berdiri di baris keenam, tepat di depan pionnya. Sekarang giliran Anda, jadi Hitam memegang oposisi. Tetap ada jalan menang.',
          accept: ['e6d6', 'e6f6'],
          hint: 'Raja Anda tidak perlu mundur. Geser ke samping agar pion bisa maju.',
          explain: 'Raja ke d6 atau ke f6, dua-duanya menang. Hitam menjawab dengan berhadapan lagi, tetapi kali ini Putih punya langkah pion sebagai cadangan: e6, lalu e7, dan Raja Hitam terpaksa meninggalkan petak e8. Aturannya: Raja di baris keenam di depan pionnya selalu menang, siapa pun yang melangkah. Pion di lajur a dan h adalah pengecualian.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Oposisi: dua Raja berhadapan dengan satu petak di antaranya. Yang harus melangkah, dialah yang mengalah.',
            '2. Menyerang: Raja berjalan di depan pion, rebut oposisi, lalu maju melewati sisi Raja lawan. Jangan buru-buru memajukan pion.',
            '3. Bertahan: mundur lurus di depan pion, dan berhadapanlah dengan Raja lawan setiap kali ia maju.',
          ),
        },
      ],
    },
    {
      id: 'akhir-aturan-kotak',
      title: 'Aturan kotak',
      summary: 'Cara cepat mengetahui apakah Raja masih bisa mengejar pion yang berlari.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Sebuah pion berlari menuju baris terakhir dan Raja lawan mengejarnya dari jauh. Terkejar atau tidak?',
            'Anda bisa menghitung langkah satu per satu, tetapi itu lambat dan mudah salah. Ada cara yang jauh lebih cepat, disebut aturan kotak: cukup bayangkan sebuah kotak di papan dan lihat apakah Raja berada di dalamnya.',
            'Aturan ini dipakai di hampir setiap akhir permainan pion, baik untuk memutuskan kapan berlari maupun apakah masih sempat mengejar.',
          ),
        },
        {
          kind: 'text',
          fen: KOTAK_HITAM_JALAN,
          orientation: 'w',
          marks: ['a4', 'e4', 'e8', 'a8'],
          arrows: [['a4', 'e8']],
          text: p(
            'Cara menggambar kotaknya: tarik garis miring dari pion sampai baris terakhir (panah, dari a4 ke e8). Garis itu membelah sebuah kotak dengan sudut a4, e4, e8 dan a8 (dilingkari).',
            'Aturannya: bila Raja yang mengejar bisa masuk ke dalam kotak pada gilirannya, pion terkejar. Bila tidak, pion lolos.',
            'Di sini giliran Hitam. Raja f5 berdiri tepat di luar kotak dan bisa melangkah masuk, misalnya ke e5. Pion a4 akan tertangkap.',
          ),
        },
        {
          kind: 'move',
          fen: KOTAK_PUTIH_JALAN,
          prompt: 'Posisi yang sama, tetapi sekarang giliran Anda (Putih). Raja Anda terlalu jauh untuk membantu. Bisakah pion lolos?',
          accept: ['a4a5'],
          hint: 'Setiap kali pion maju, kotaknya mengecil. Gambar kotak baru dari petak yang dituju pion.',
          explain: 'a5! Kotaknya kini bersudut a5, d5, d8 dan a8. Raja Hitam di f5 hanya bisa mencapai lajur e, masih di luar kotak, jadi pion tidak terkejar lagi dan menjadi Menteri. Langkah lain memberi Raja Hitam waktu untuk masuk ke kotak. Pelajarannya: bila Raja lawan berada di luar kotak, larilah sekarang juga.',
        },
        {
          kind: 'move',
          fen: MASUK_KOTAK,
          prompt: 'Sekarang Anda yang mengejar. Pion Hitam di h5 akan berlari ke h1. Anda bermain Putih: masukkan Raja ke dalam kotak pion itu.',
          accept: ['c6d5'],
          hint: 'Garis miringnya dari h5 ke d1. Sudut kotak yang terdekat dengan Raja Anda adalah d5.',
          explain: '♔d5! Kotak pion h5 bersudut h5, d5, d1 dan h1, dan hanya dengan langkah ini Raja Anda masuk ke dalamnya. Selanjutnya Raja turun menyerong mengikuti pion: e4, f3, g2, dan pion tertangkap di ujung jalannya. Langkah Raja yang lain tertinggal satu langkah dan pion menjadi Menteri.',
        },
        {
          kind: 'text',
          fen: DUA_PETAK,
          marks: ['a3', 'f3', 'f8', 'a8'],
          arrows: [['a3', 'f8']],
          text: p(
            'Satu jebakan: pion yang masih di petak awalnya boleh maju dua petak sekaligus.',
            'Untuk pion seperti itu, gambarlah kotaknya seolah-olah pion sudah maju satu petak. Pion a2 dihitung dari a3: sudut kotaknya a3, f3, f8 dan a8 (dilingkari).',
            'Raja Hitam di g4 berada di luar kotak itu. Kalau sekarang giliran Hitam, ia masuk dan pion tertangkap. Tetapi sekarang giliran Putih.',
          ),
        },
        {
          kind: 'move',
          fen: DUA_PETAK,
          prompt: 'Anda bermain Putih. Raja Hitam berdiri tepat di luar kotak. Larilah dengan cara yang tidak memberinya kesempatan masuk.',
          accept: ['a2a4'],
          hint: 'Pion di petak awal punya dua pilihan langkah. Yang mana yang membuat kotaknya paling kecil?',
          explain: 'a4! Dengan maju dua petak, kotaknya langsung menjadi a4, e4, e8 dan a8. Raja Hitam di g4 hanya bisa mencapai lajur f dan tetap di luar, jadi pion lolos. Kalau Anda maju satu petak saja ke a3, Raja Hitam melangkah ke lajur f, masuk ke kotak, dan menangkap pion tepat waktu.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Tarik garis miring dari pion ke baris terakhir untuk mendapatkan kotaknya. Raja yang bisa masuk ke kotak pada gilirannya akan menangkap pion.',
            '2. Pion di petak awal dihitung seolah-olah sudah maju satu petak.',
            '3. Punya pion yang berlari dan Raja lawan di luar kotak: maju sekarang. Mengejar pion: masuk kotak dulu, urusan lain belakangan.',
          ),
        },
      ],
    },
    {
      id: 'akhir-pion-bebas-jauh',
      title: 'Pion bebas jauh',
      summary: 'Pion bebas di sisi papan yang jauh memancing Raja lawan pergi, lalu Raja Anda memakan sisanya.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Pion bebas adalah pion yang tidak bisa lagi dihalangi pion lawan. Pion bebas jauh adalah pion bebas yang berdiri jauh dari pion-pion lainnya, biasanya di lajur a atau h, saat pion yang lain berkumpul di sisi seberang.',
            'Pion ini jarang menjadi Menteri sendiri. Tugasnya sebagai umpan: Raja lawan harus pergi jauh untuk menangkapnya. Sementara itu Raja Anda masuk ke sisi seberang dan memakan pion-pion yang ditinggalkan.',
            'Dalam akhir permainan Raja dan pion, pion bebas jauh hampir selalu berarti menang.',
          ),
        },
        {
          kind: 'text',
          fen: UMPAN,
          marks: ['a4', 'g6'],
          arrows: [['d5', 'a5'], ['e3', 'e5'], ['e5', 'f6']],
          text: p(
            'Di sisi kanan, tiga pion Putih berhadapan dengan tiga pion Hitam. Selisihnya ada di kiri: pion a4 Putih (dilingkari), pion bebas jauh.',
            'Putih mendorongnya maju. Raja Hitam terpaksa berjalan ke lajur a untuk menangkapnya (panah), sebab kalau tidak, pion itu menjadi Menteri.',
            'Begitu Raja Hitam pergi, Raja Putih masuk lewat e5 ke f6 dan memakan pion g6 (dilingkari), lalu f5 dan h5. Putih kehilangan satu pion dan mendapat tiga.',
          ),
        },
        {
          kind: 'move',
          fen: TUKAR_BENTENG,
          prompt: 'Bagaimana mencapai posisi seperti tadi? Anda bermain Putih. Kedua Benteng berhadapan di lajur d. Tukar, atau simpan Benteng Anda?',
          accept: ['d3d5'],
          hint: 'Dengan Benteng di papan, Hitam masih bisa menjaga dan mengganggu. Tanpa Benteng, siapa yang menghentikan pion a?',
          explain: '♖xd5! Setelah Raja Hitam memakan balik, muncul persis posisi tadi: akhir permainan Raja dan pion dengan pion bebas jauh di a4, dan Putih menang dengan rencana umpan. Kalau Benteng tetap di papan, Benteng Hitam bisa menghadang pion a dan permainan masih panjang. Punya pion bebas jauh? Tukarlah bidak dan masuk ke akhir permainan pion.',
        },
        {
          kind: 'text',
          text: p(
            'Satu hal menentukan dalam rencana umpan: waktu.',
            'Pion bebas jauh itu boleh hilang. Yang penting, Raja lawan menghabiskan banyak langkah untuk memakannya dan untuk kembali. Selama itu Raja Anda harus sudah bekerja di sisi seberang.',
            'Kesalahan yang sering terjadi: Raja ikut menjaga pion umpan, atau pion itu dimajukan sekali lagi padahal sudah pasti hilang. Dua-duanya membuang langkah. Hitung dulu: siapa yang tiba lebih cepat?',
          ),
        },
        {
          kind: 'move',
          fen: BALAPAN,
          prompt: 'Anda bermain Putih. Pion a7 pasti hilang, karena Raja Hitam menjaga petak a8. Manfaatkan waktu yang dihabiskan Raja Hitam di pojok itu. Ke mana Raja Anda harus melangkah?',
          accept: ['c2d3'],
          hint: 'Sasaran Anda pion h6. Jalan terpendek ke sana adalah garis miring, dan tidak ada satu langkah pun yang boleh terbuang.',
          explain: '♔d3! Raja berjalan menyerong: e4, f5, g6, lalu memakan h6 dan melangkah ke g7. Raja Hitam, yang harus memakan a7 dulu, terlambat tepat satu langkah untuk mencapai pojok kanan, dan pion h menjadi Menteri. Memajukan pion ke a8 hanya membuang satu langkah: Raja Hitam memakannya dan masih sempat kembali, sehingga hasilnya remis.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Pion bebas jauh adalah umpan: ia menyeret Raja lawan ke tepi papan, dan Raja Anda memakan pion-pion di sisi seberang.',
            '2. Punya pion bebas jauh? Tukar bidak dan masuk ke akhir permainan Raja dan pion.',
            '3. Jangan membuang langkah untuk menjaga umpan. Hitung waktunya, lalu kirim Raja ke tempat pion lawan berada.',
          ),
        },
      ],
    },
    {
      id: 'akhir-benteng-belakang',
      title: 'Benteng di belakang pion bebas',
      summary: 'Tempat terbaik Benteng di akhir permainan: di belakang pion bebas, milik Anda atau milik lawan.',
      steps: [
        {
          kind: 'text',
          text: p(
            'Akhir permainan dengan Benteng adalah yang paling sering muncul. Satu aturan sederhana menyelesaikan banyak di antaranya: Benteng paling kuat di belakang pion bebas, yaitu pion yang tidak bisa lagi dihalangi pion lawan.',
            'Di belakang pion bebas sendiri, Benteng mendorongnya maju. Di belakang pion bebas lawan, Benteng mengancamnya dari jarak aman.',
            'Yang hampir selalu salah adalah Benteng di depan pion: ia menghalangi pionnya sendiri, atau menjadi penjaga yang tidak bisa bergerak.',
          ),
        },
        {
          kind: 'text',
          fen: BELAKANG_DEPAN,
          marks: ['a6'],
          arrows: [['a1', 'a5']],
          text: p(
            'Benteng Putih di a1 berdiri di belakang pion bebasnya (panah). Setiap kali pion maju, lajur di belakangnya makin panjang dan Benteng makin leluasa.',
            'Benteng Hitam di a6 (dilingkari) berdiri di depan pion sebagai penghalang. Ia tidak bisa pergi tanpa membiarkan pion maju, dan setiap langkah pion mempersempit ruangnya.',
            'Benteng Putih aktif, Benteng Hitam pasif. Raja Putih bebas berjalan membantu, sedangkan Raja Hitam harus memilih sisi mana yang dijaganya.',
          ),
        },
        {
          kind: 'move',
          fen: JAGA_DARI_BELAKANG,
          prompt: 'Anda bermain Putih. Benteng Hitam menyerang pion bebas a5 dari samping. Jagalah pion itu dari tempat yang paling baik.',
          accept: ['e1a1'],
          hint: 'Benteng paling kuat di belakang pion bebas. Petak mana di lajur a yang bisa dicapai Benteng Anda?',
          explain: '♖a1! Benteng menjaga pion dari belakang dan siap mendorongnya. Untuk menghentikan pion, Benteng Hitam terpaksa berdiri di depannya dan menjadi pasif. Memajukan pion lebih dulu ke a6 adalah kesalahan: Benteng Hitam pindah ke a5, ke belakang pion, dan pion itu hilang.',
        },
        {
          kind: 'text',
          text: p(
            'Aturan yang sama berlaku bila pion bebas itu milik lawan.',
            'Benteng Anda di belakang pion lawan mengancamnya terus-menerus. Makin jauh pion itu maju, makin sedikit petak di depannya, dan bidak yang menjaganya makin sulit bergerak. Paling bagus bila Benteng lawan terpaksa berdiri di depan pionnya sendiri: ia tidak bisa pergi tanpa kehilangan pion.',
            'Menghadang dari depan dengan Benteng Anda sendiri hanyalah pilihan terakhir, karena Benteng Anda yang menjadi pasif.',
          ),
        },
        {
          kind: 'move',
          fen: DI_BELAKANG_PION_LAWAN,
          prompt: 'Anda bermain Putih dan tertinggal satu pion. Pion a2 tinggal selangkah lagi, dan Hitam mengancam memindahkan Bentengnya dari a1 lalu menjadikan pion itu Menteri. Di mana Benteng Anda harus berdiri?',
          accept: ['d5a5'],
          hint: 'Di lajur a, di belakang pion. Dari sana Benteng Anda mengawasi a2 dan a1 sekaligus.',
          explain: '♖a5! Dari belakang, Benteng mengincar a2. Kalau Benteng Hitam meninggalkan a1, pion langsung dimakan, jadi ia terkurung di depan pionnya sendiri. Raja Anda cukup diam di g2 dan h2, dan posisi ini bisa ditahan remis. Menyerang pion dari samping lewat d2 gagal: Benteng Hitam memberi skak di g1, dan apa pun jawaban Raja Anda, pion menjadi Menteri di a1.',
        },
        {
          kind: 'text',
          text: p(
            'Ringkasan',
            '1. Benteng paling kuat di belakang pion bebas, baik pion sendiri maupun pion lawan.',
            '2. Pion bebas Anda diserang? Jaga dari belakang, jangan dari depan atau samping, dan jangan buru-buru memajukannya.',
            '3. Benteng yang berdiri di depan pion menjadi pasif. Paksalah Benteng lawan ke tempat itu, dan hindarkan Benteng Anda sendiri darinya.',
          ),
        },
      ],
    },
  ],
}
