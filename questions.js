/* =========================================================
   CHIBI FARM ADVENTURE – Bank Soal Evaluasi & Data Wilayah
   ========================================================= */

window.GAME_LEVELS = [
  {
    id: 1,
    name: "Desa Tanaman Padi",
    icon: "🌱",
    material: "Tanaman padi, bagian tanaman padi, dan hasil panen.",
    companion: "Kakek Tani & Piko",
    companionEmoji: "👨‍🌾",
    questionIndices: [0, 1, 2]
  },
  {
    id: 2,
    name: "Lembah Pengolahan Gabah",
    icon: "☀️",
    material: "Pengeringan gabah, penggilingan, dan pengolahan beras.",
    companion: "Kakek Tani & Piko",
    companionEmoji: "👨‍🌾",
    questionIndices: [3, 4, 5]
  },
  {
    id: 3,
    name: "Desa Petani",
    icon: "🏡",
    material: "Peran petani dan urutan proses padi menjadi nasi.",
    companion: "Kakek Tani & Piko",
    companionEmoji: "👨‍🌾",
    questionIndices: [6, 7, 8]
  },
  {
    id: 4,
    name: "Istana Beras",
    icon: "🏯",
    material: "Pengolahan beras, pemanfaatan hasil alam, dan hubungan padi, beras, serta nasi.",
    companion: "Putri Padi & Piko",
    companionEmoji: "🧚‍♀️",
    questionIndices: [9, 10, 11]
  },
  {
    id: 5,
    name: "Kerajaan Nasi",
    icon: "🍚",
    material: "Kebutuhan pangan, menghargai makanan, dan menghargai kerja petani.",
    companion: "Putri Padi & Piko",
    companionEmoji: "🧚‍♀️",
    questionIndices: [12, 13, 14]
  }
];

window.GAME_QUESTIONS = [
  {
    id: 1,
    level: 1,
    topic: "SOAL 1 – TANAMAN PADI",
    question: "Tanaman yang menghasilkan bulir dan dapat diolah menjadi beras adalah ....",
    options: { A: "Jagung", B: "Padi", C: "Kedelai", D: "Singkong" },
    answer: "B",
    points: 7,
    explanation: "Tanaman padi menghasilkan bulir padi yang setelah dipanen dan diolah akan menjadi beras."
  },
  {
    id: 2,
    level: 1,
    topic: "SOAL 2 – BAGIAN TANAMAN PADI",
    question: "Bagian tanaman padi yang menghasilkan bulir padi disebut ....",
    options: { A: "Akar", B: "Batang", C: "Malai", D: "Daun" },
    answer: "C",
    points: 7,
    explanation: "Malai adalah bagian ujung tangkai tanaman padi tempat tumbuhnya bulir-bulir padi."
  },
  {
    id: 3,
    level: 1,
    topic: "SOAL 3 – HASIL PANEN PADI",
    question: "Bulir padi yang telah dirontokkan dari tangkainya disebut ....",
    options: { A: "Gabah", B: "Nasi", C: "Tepung", D: "Jagung" },
    answer: "A",
    points: 7,
    explanation: "Setelah dipanen dan dirontokkan dari tangkainya, bulir padi yang masih berkulit disebut gabah."
  },
  {
    id: 4,
    level: 2,
    topic: "SOAL 4 – PROSES PADI MENJADI NASI",
    question: "Mengapa gabah perlu dikeringkan sebelum digiling?",
    options: {
      A: "Agar gabah berubah menjadi nasi",
      B: "Agar gabah siap untuk proses penggilingan",
      C: "Agar gabah tumbuh kembali",
      D: "Agar kulit gabah berubah menjadi air"
    },
    answer: "B",
    points: 7,
    explanation: "Gabah yang kering lebih mudah dipisahkan dari kulitnya (sekam) saat masuk ke mesin penggilingan."
  },
  {
    id: 5,
    level: 2,
    topic: "SOAL 5 – PROSES PADI MENJADI NASI",
    question: "Setelah gabah digiling untuk memisahkan kulitnya, hasil yang diperoleh adalah ....",
    options: { A: "Nasi", B: "Tepung", C: "Beras", D: "Batang padi" },
    answer: "C",
    points: 7,
    explanation: "Penggilingan memisahkan kulit gabah sehingga menghasilkan butiran beras."
  },
  {
    id: 6,
    level: 2,
    topic: "SOAL 6 – PROSES PADI MENJADI NASI",
    question: "Sebelum dimasak, beras biasanya ....",
    options: {
      A: "Ditanam kembali",
      B: "Dicuci dan diberi air",
      C: "Dijemur bersama nasi",
      D: "Dipanen dari sawah"
    },
    answer: "B",
    points: 7,
    explanation: "Beras dicuci agar bersih lalu diberi air secukupnya sebelum dimasak menjadi nasi."
  },
  {
    id: 7,
    level: 3,
    topic: "SOAL 7 – PERAN ORANG DALAM PENYEDIAAN PANGAN",
    question: "Berdasarkan bacaan \"Dari Padi Menjadi Nasi\", orang yang menanam dan merawat tanaman padi adalah ....",
    options: { A: "Nelayan", B: "Petani", C: "Penjahit", D: "Pedagang pakaian" },
    answer: "B",
    points: 7,
    explanation: "Petani berjasa besar menanam, mengairi, merawat, dan memanen tanaman padi di sawah."
  },
  {
    id: 8,
    level: 3,
    topic: "SOAL 8 – URUTAN PENGOLAHAN PADI",
    question: "Urutan sederhana proses padi menjadi nasi yang benar adalah ....",
    options: {
      A: "Padi → beras → gabah → nasi",
      B: "Gabah → padi → nasi → beras",
      C: "Padi → panen dan perontokan → gabah → pengeringan dan penggilingan → beras → dimasak → nasi",
      D: "Beras → padi → gabah → nasi"
    },
    answer: "C",
    points: 7,
    explanation: "Proses yang tepat dimulai dari padi dipanen dan dirontokkan menjadi gabah, lalu dikeringkan dan digiling menjadi beras, kemudian dimasak menjadi nasi."
  },
  {
    id: 9,
    level: 3,
    topic: "SOAL 9 – URUTAN PENGOLAHAN PADI",
    question: "Setelah padi dipanen, bulir padi dirontokkan. Tahap berikutnya adalah memperoleh ....",
    options: { A: "Gabah", B: "Nasi", C: "Tepung", D: "Lauk-pauk" },
    answer: "A",
    points: 7,
    explanation: "Perontokan bulir padi dari tangkainya menghasilkan gabah yang siap dikeringkan."
  },
  {
    id: 10,
    level: 4,
    topic: "SOAL 10 – PENGOLAHAN BERAS",
    question: "Siti akan memasak beras menjadi nasi. Kegiatan yang tepat dilakukan sebelum beras dimasak adalah ....",
    options: {
      A: "Menggiling beras kembali menjadi gabah",
      B: "Mencuci beras dan memberinya air",
      C: "Memanen beras di sawah",
      D: "Merontokkan beras dari tangkainya"
    },
    answer: "B",
    points: 7,
    explanation: "Sebelum dimasak di panci atau penanak nasi, beras dicuci bersih dan diberi air secukupnya."
  },
  {
    id: 11,
    level: 4,
    topic: "SOAL 11 – PEMANFAATAN HASIL ALAM",
    question: "Pernyataan yang tepat tentang hubungan padi, beras, dan nasi adalah ....",
    options: {
      A: "Nasi diolah menjadi padi",
      B: "Beras berasal dari gabah yang diolah dari hasil tanaman padi",
      C: "Padi berasal dari nasi yang ditanam",
      D: "Gabah berasal dari nasi yang dikeringkan"
    },
    answer: "B",
    points: 6,
    explanation: "Tanaman padi menghasilkan gabah, kemudian gabah diolah (dikeringkan dan digiling) menjadi beras."
  },
  {
    id: 12,
    level: 4,
    topic: "SOAL 12 – HUBUNGAN PADI, BERAS, DAN NASI",
    question: "Padi tidak langsung dimasak menjadi nasi. Alasan yang paling tepat adalah ....",
    options: {
      A: "Padi perlu dipanen dan diolah hingga menjadi beras, kemudian beras dimasak",
      B: "Padi sudah berupa nasi ketika masih di sawah",
      C: "Padi harus dicampur dengan tanaman lain agar menjadi nasi",
      D: "Beras tidak berasal dari tanaman padi"
    },
    answer: "A",
    points: 6,
    explanation: "Padi masih memiliki tangkai dan kulit gabah sehingga harus dipanen, dirontokkan, dikeringkan, dan digiling menjadi beras terlebih dahulu."
  },
  {
    id: 13,
    level: 5,
    topic: "SOAL 13 – PEMENUHAN KEBUTUHAN PANGAN",
    question: "Tanaman padi penting bagi kehidupan manusia karena ....",
    options: {
      A: "Hanya digunakan sebagai tanaman hias",
      B: "Menjadi salah satu sumber bahan pangan pokok",
      C: "Tidak dapat dimanfaatkan setelah dipanen",
      D: "Hanya tumbuh untuk memperindah halaman"
    },
    answer: "B",
    points: 6,
    explanation: "Beras yang diolah menjadi nasi merupakan makanan pokok sebagian besar masyarakat Indonesia."
  },
  {
    id: 14,
    level: 5,
    topic: "SOAL 14 – MENGHARGAI MAKANAN",
    question: "Saat makan, Dito melihat nasi di piringnya masih banyak karena ia mengambil terlalu banyak. Sikap yang sebaiknya dilakukan Dito pada waktu makan berikutnya adalah ....",
    options: {
      A: "Mengambil nasi lebih banyak lagi",
      B: "Membuang nasi yang tersisa",
      C: "Mengambil nasi secukupnya sesuai kebutuhan",
      D: "Mengajak teman membuang nasi"
    },
    answer: "C",
    points: 6,
    explanation: "Mengambil nasi secukupnya sesuai kebutuhan membantu mencegah pemborosan makanan."
  },
  {
    id: 15,
    level: 5,
    topic: "SOAL 15 – MENGHARGAI KERJA PETANI",
    question: "Ibu mengingatkan bahwa nasi yang dimakan berasal dari tanaman padi yang ditanam dan dirawat petani. Sikap yang menunjukkan penghargaan terhadap kerja petani adalah ....",
    options: {
      A: "Menyisakan nasi dengan sengaja",
      B: "Mengambil makanan secukupnya dan tidak membuangnya",
      C: "Menganggap nasi tersedia tanpa proses",
      D: "Menolak mengetahui asal makanan"
    },
    answer: "B",
    points: 6,
    explanation: "Menghabiskan makanan dan mengambilnya secukupnya adalah wujud terima kasih atas kerja keras petani."
  }
];
