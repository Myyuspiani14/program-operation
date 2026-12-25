(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var PROGRAMS = [
    {
      key: "desa-berkarya",
      num: "01",
      name: "Desa Berkarya",
      nameHtml: "Desa <span>Berkarya</span>",
      short: "Pangan, peternakan, bahari, dan wisata. Ekonomi desa yang berputar dari potensi sendiri.",
      mtSub: "Pangan & ekowisata",
      tagline: "Satu desa, seribu karya.",
      taglineEn: "One village, a thousand creations",
      lead: "Kami tidak datang membawa bantuan yang habis. Kami datang membawa keterampilan, modal yang berputar, dan pasar yang membeli — agar warga desa bisa berkarya dan bertahan tanpa kami.",
      image: "assets/desa-berkarya-hero.jpg",
      imageAlt: "Petani muda memeriksa hasil panen, pengrajin perempuan mengemas karya, dan kedai kopi komunitas di latar belakang",
      imageCaption: "Ilustrasi suasana pendampingan: kebun, kriya, dan kedai komunitas warga.",
      statLabel: "program desa",
      about: {
        eyebrow: "Tentang Desa Berkarya",
        heading: "Bantuan bisa habis. Karya bisa bertahan.",
        paras: [
          "Di banyak desa, yang kurang bukan semangat. Yang kurang adalah jembatan — antara keterampilan warga dan pembeli, antara hasil panen dan harga yang layak, antara ide pemuda dan modal pertama.",
          "Desa Berkarya membangun jembatan itu. Potensi desa dipetakan, warga dilatih di tempat kerja nyata, modal diputar, dan produk dihubungkan ke pasar. Pendampingan berjalan 24 bulan; setelah itu, usaha berjalan tanpa kami.",
          "Kami menyebutnya karya, bukan bantuan. Karena yang kami tinggalkan bukan paket yang habis, melainkan kemampuan yang tinggal."
        ]
      },
      promises: [
        { title: "Potensi, bukan template.", text: "Rencana disusun dari komoditas, cerita, dan ritme desa — bukan dari daftar program seragam." },
        { title: "Dari bantuan ke kemandirian.", text: "Modal bergulir, fasilitas bersama, dan pendampingan yang sengaja dilepas." },
        { title: "Diukur, bukan diklaim.", text: "Pendapatan, legalitas, serapan kerja, dan pertumbuhan unit usaha dicatat dari baseline." }
      ],
      subHeading: "Empat program, satu ekonomi desa.",
      subIntro: "Dari kebun sampai meja tamu: setiap program memasok yang lain.",
      subs: [
        { name: "Kebun Raya Desa", en: "Smart Farming & Hortikultura", desc: "Modernisasi pertanian desa lewat smart farming dan hortikultura presisi: lahan lebih produktif, panen lebih terencana, pasokan lebih stabil.", focus: "Lahan produktif & panen terjadwal" },
        { name: "Green-Livestock", en: "Peternakan Terpadu Zero Waste", desc: "Peternakan berkelanjutan dengan limbah yang tidak dibuang: kotoran diolah menjadi pupuk organik dan energi terbarukan.", focus: "Pupuk organik & energi terbarukan" },
        { name: "Bahari Tumbuh", en: "Ekonomi Pesisir & Akuakultur", desc: "Budidaya perikanan modern yang ramah lingkungan dan bernilai jual tinggi untuk nelayan serta pembudidaya.", focus: "Tambak produktif & hasil bernilai" },
        { name: "Desa Wisata Berkarya", en: "Ekowisata & Produk Lokal", desc: "Alam, budaya, dan komoditas unggulan dirangkai menjadi destinasi ekowisata yang membuka kerja bagi warga.", focus: "Kunjungan, paket wisata & produk khas" }
      ],
      integration: {
        heading: "Empat program inti, lima divisi di sekelilingnya.",
        intro: "Desa tidak tumbuh dari satu program. Sumur, dapur gizi, kelas, pengelolaan sampah, dan rumah ibadah masuk ke rencana yang sama — lalu diikat oleh model ekonomi warga.",
        items: [
          { division: "Economic Empowerment", title: "Simpul model desa", desc: "Menyusun rantai usaha, mengukur pendapatan, dan memastikan program saling memasok." },
          { division: "Health", title: "Air bersih & posyandu", desc: "Sumur, sanitasi, dan layanan kesehatan dasar menjaga warga tetap sehat dan produktif." },
          { division: "Food Security", title: "Dapur gizi & cadangan pangan", desc: "Pasokan pangan dan gizi menopang kedai, katering, serta ketahanan keluarga." },
          { division: "Education", title: "Kelas literasi & keterampilan", desc: "Literasi keuangan dan pelatihan kerja menyiapkan warga mengelola usaha sendiri." },
          { division: "Environment", title: "Sampah & energi bersih", desc: "Limbah ternak dan rumah tangga diolah menjadi pupuk, energi, dan bahan bernilai." },
          { division: "Dunia Islam", title: "Rumah ibadah & pusat belajar", desc: "Masjid dan TPQ menjadi ruang koordinasi, penguatan sosial, dan pembelajaran warga." }
        ],
        note: "Contoh rantai: sumur dari Health membuka lahan kebun; panen masuk dapur gizi Food Security; kelas Education menyiapkan pengelolanya; TPQ Dunia Islam menjaga ruang sosialnya. Economic Empowerment yang menyusun dan mengukur rantai ini."
      },
      outcomes: [
        { title: "Pendapatan rumah tangga", text: "Pendapatan dari panen, ternak, dan jasa wisata tercatat naik dibanding baseline." },
        { title: "Pangan desa", text: "Pasokan pangan lokal lebih stabil, dengan rantai nilai yang menyerap tenaga kerja warga." },
        { title: "Unit usaha hidup", text: "BUMDes atau koperasi mengelola aset produktif dan modal bergulir." },
        { title: "Desa jadi tujuan", text: "Kunjungan dan pembelian wisata menambah pembeli baru bagi produk desa." }
      ],
      sdgs: [1, 2, 8, 12, 13, 14, 15, 17],
      partnerIntro: "Dukungan bisa diarahkan ke satu program atau satu siklus desa penuh. Setiap paket dilaporkan dengan baseline dan capaian per tahap.",
      table: [
        { name: "Kebun Raya Desa", location: "Wilayah agraris & pedesaan", target: "100 petani / pemuda desa", range: "Rp75–120 juta" },
        { name: "Green-Livestock", location: "Sentra peternakan rakyat", target: "75 peternak / kelompok", range: "Rp150–500 juta" },
        { name: "Bahari Tumbuh", location: "Pesisir & perairan darat", target: "60 nelayan / pembudidaya", range: "Rp150–400 juta" },
        { name: "Desa Wisata Berkarya", location: "Desa dengan potensi alam & budaya", target: "60 warga / pelaku wisata", range: "Rp100–250 juta" }
      ],
      cta: {
        eyebrow: "Mulai dari satu desa",
        heading: "Satu desa bisa berubah karena satu keputusan.",
        text: "Mulai dari pemetaan potensi, satu program, atau satu komitmen pembelian. Kami menyusun rencana bersama — terukur, bertahap, dan bisa dipertanggungjawabkan."
      }
    },
    {
      key: "pemuda-bertumbuh",
      num: "02",
      name: "Pemuda Bertumbuh",
      nameHtml: "Pemuda <span>Bertumbuh</span>",
      short: "Barista, vokasi, dan talenta digital. Pemuda berlatih di tempat kerja nyata.",
      mtSub: "Vokasi & digital",
      tagline: "Muda, terampil, berpenghasilan.",
      taglineEn: "Young, skilled, earning",
      lead: "Pemuda desa tidak kekurangan ide. Yang sering kurang adalah tempat pertama untuk mencoba, mentor yang membetulkan kesalahan, dan pembeli pertama. Program ini menyediakan ketiganya.",
      image: "assets/pemuda-bertumbuh-hero.jpg",
      imageAlt: "Barista muda meracik kopi di kedai komunitas sambil ditemani dua rekan yang mencatat",
      imageCaption: "Ilustrasi suasana pendampingan: kedai kopi sebagai ruang belajar pemuda.",
      statLabel: "program pemuda",
      about: {
        eyebrow: "Tentang Pemuda Bertumbuh",
        heading: "Keterampilan dulu. Pilihan menyusul.",
        paras: [
          "Tidak semua pemuda harus merantau untuk berpenghasilan. Sebagian bisa membangun karier dari kampung: meracik kopi, menjahit, mengelola toko daring, atau bekerja untuk klien di kota lain.",
          "Pemuda Bertumbuh melatih keterampilan di tempat kerja nyata — kedai, workshop, dan proyek digital — lalu membuka tiga jalan: bekerja, berwirausaha, atau bekerja jarak jauh.",
          "Yang kami tinggalkan adalah portofolio, sertifikat, dan pengalaman pertama yang membuat pemuda percaya diri masuk ke pasar."
        ]
      },
      promises: [
        { title: "Belajar sambil menghasilkan.", text: "Pelatihan menempel pada unit usaha nyata, bukan simulasi di ruang kelas." },
        { title: "Tiga jalur, bukan satu.", text: "Bekerja, berwirausaha, atau remote — setiap pemuda memilih jalur yang cocok." },
        { title: "Portofolio, bukan janji.", text: "Yang dibawa pulang adalah karya, sertifikat, dan pengalaman yang bisa ditunjukkan." }
      ],
      subHeading: "Tiga ruang latihan, tiga jalur karier.",
      subIntro: "Kedai, workshop, dan laptop menjadi kelas. Hasilnya harus terlihat di portofolio dan pendapatan.",
      subs: [
        { name: "Singgah Kopi", en: "Praktik Barista & Kedai Kopi Pemuda", desc: "Kedai kopi komunitas yang menjadi laboratorium bisnis: barista, layanan pelanggan, dan manajemen operasional F&B.", focus: "Barista tersertifikat & kedai berjalan" },
        { name: "Rumah Karya Muda", en: "Pelatihan Vokasi, Digital & Kriya", desc: "Pusat keterampilan teknis dan kreatif untuk menghasilkan karya siap kerja atau siap usaha.", focus: "Vokasi terapan & produk kriya" },
        { name: "Digital Talent Incubator", en: "Freelance, Admin & AI Tools", desc: "Akselerasi talenta digital: freelance, marketplace, dan AI tools untuk menembus pekerjaan jarak jauh.", focus: "Portofolio digital & klien pertama" }
      ],
      integration: {
        heading: "Satu pemuda, ekosistem yang menopang.",
        intro: "Vokasi tidak cukup jika kesehatan, karakter, dan pasar tidak ikut siap. Divisi lain mengisi bagian yang tidak bisa disediakan satu kelas.",
        items: [
          { division: "Economic Empowerment", title: "Jalur pendapatan", desc: "Kurikulum diarahkan ke pendapatan pertama: upah, omzet, atau honor freelance." },
          { division: "Education", title: "Kurikulum & sertifikasi", desc: "Modul literasi, numerasi, dan sertifikasi memperkuat pelatihan vokasi pemuda." },
          { division: "Health", title: "Kesehatan fisik & mental", desc: "Skrining dan pendampingan menjaga pemuda siap belajar, bekerja, dan beradaptasi." },
          { division: "Food Security", title: "Pasokan kedai praktik", desc: "Bahan baku dan menu bergizi menopang Singgah Kopi serta kelas F&B." },
          { division: "Environment", title: "Kedai minim sampah", desc: "Pemisahan sampah dan kemasan guna ulang menjadi standar kedai praktik." },
          { division: "Dunia Islam", title: "Pendampingan karakter", desc: "Mentoring etika kerja dan ruang ibadah menemani pemuda di kota baru." }
        ]
      },
      outcomes: [
        { title: "Keterampilan terpakai", text: "Peserta menguasai satu keahlian yang dibutuhkan pasar, bukan hanya teori." },
        { title: "Pendapatan pertama", text: "Upah, omzet, atau honor freelance pertama tercatat selama program." },
        { title: "Portofolio siap", text: "Karya dan sertifikat menjadi modal untuk melamar atau membuka usaha." },
        { title: "Karier berlanjut", text: "Peserta bekerja, berwirausaha, atau melanjutkan proyek remote setelah pendampingan." }
      ],
      sdgs: [1, 4, 8, 9, 10],
      partnerIntro: "Dukungan bisa berupa satu kelas vokasi, satu kedai praktik, atau satu siklus penuh untuk satu angkatan pemuda.",
      table: [
        { name: "Singgah Kopi", location: "Pusat komunitas & kota kabupaten", target: "20 pemuda", range: "Rp75–150 juta" },
        { name: "Rumah Karya Muda", location: "Sentra vokasi & kriya", target: "40 pemuda", range: "Rp60–120 juta" },
        { name: "Digital Talent Incubator", location: "Kota & desa dengan internet stabil", target: "30 pemuda", range: "Rp50–100 juta" }
      ],
      cta: {
        eyebrow: "Mulai dari satu angkatan",
        heading: "Satu pemuda cukup untuk mengubah arah satu keluarga.",
        text: "Mulai dari satu kelas barista, satu workshop vokasi, atau satu proyek digital. Kami menyusun kurikulum dan indikator lulus bersama mitra."
      }
    },
    {
      key: "umkm-berkembang",
      num: "03",
      name: "UMKM Berkembang",
      nameHtml: "UMKM <span>Berkembang</span>",
      short: "Warung naik kelas, modal bergulir, kemasan yang layak rak.",
      mtSub: "Ritel & modal",
      tagline: "Dari lapak ke merek.",
      taglineEn: "From stall to brand",
      lead: "UMKM bukan usaha kecil yang dibiarkan kecil. Dengan kasir digital, modal yang berputar, dan kemasan yang layak rak, warung dan usaha rumahan bisa naik kelas tanpa kehilangan pemiliknya.",
      image: "assets/umkm-berkembang-hero.jpg",
      imageAlt: "Pemilik warung melayani pembayaran QRIS dengan tablet di toko kelontong",
      imageCaption: "Ilustrasi suasana pendampingan: warung modern dengan pembayaran digital.",
      statLabel: "program UMKM",
      about: {
        eyebrow: "Tentang UMKM Berkembang",
        heading: "Naik kelas, bukan sekadar bertahan.",
        paras: [
          "Banyak usaha mikro berhenti di titik yang sama: pembukuan di kepala, stok tidak tercatat, dan produk tidak dilirik karena kemasan.",
          "UMKM Berkembang merapikan tiga hal itu — ritel digital, permodalan inklusif, dan identitas produk — agar usaha bisa tumbuh tanpa meninggalkan cara kerja warga.",
          "Kami tidak mengganti usaha warga dengan model besar. Kami memberi alat dan standar agar usaha kecil bisa bermain di pasar yang lebih luas."
        ]
      },
      promises: [
        { title: "Alat dulu, bukan utang.", text: "Digitalisasi dan pembukuan sederhana sebelum modal besar." },
        { title: "Modal berputar.", text: "Dana bergulir membantu kapasitas produksi, bukan menambah beban konsumtif." },
        { title: "Layak rak.", text: "Merek dan kemasan dirancang agar produk bisa masuk ritel dan pesanan korporasi." }
      ],
      subHeading: "Tiga langkah naik kelas.",
      subIntro: "Rapikan transaksi, tambah kapasitas, lalu tampil dengan identitas yang dipercaya pembeli.",
      subs: [
        { name: "LapakMandiri", en: "Ritel Kelontong & Digital Payment", desc: "Modernisasi warung lewat kasir digital, QRIS, dan manajemen inventaris agar mampu bersaing di ritel modern.", focus: "Kasir digital, QRIS & stok rapi" },
        { name: "SeedCircle", en: "Inkubasi Usaha & Dana Bergulir", desc: "Inkubasi bisnis dengan dana bergulir untuk memperluas kapasitas produksi secara berkelanjutan.", focus: "Rencana usaha & modal berputar" },
        { name: "Kemasan Hijau", en: "Re-branding & Kemasan Lestari", desc: "Pembaruan identitas merek dan kemasan estetik yang ramah lingkungan agar produk layak bersaing.", focus: "Merek baru & kemasan lestari" }
      ],
      integration: {
        heading: "Warung naik kelas karena rantainya ikut rapi.",
        intro: "Ritel dan modal hanya sebagian. Pasokan, higiene, kemasan, dan literasi keuangan menentukan apakah usaha bertahan setelah pendampingan.",
        items: [
          { division: "Economic Empowerment", title: "Model naik kelas", desc: "Menyusun urutan pembenahan: transaksi, kapasitas, lalu identitas produk." },
          { division: "Food Security", title: "Pasokan & olahan pangan", desc: "Pasokan rutin dan olahan lokal menjaga stok warung serta dapur UMKM." },
          { division: "Health", title: "Higiene & sertifikasi", desc: "Sanitasi, PIRT, dan higiene pangan membuka akses ritel serta institusi." },
          { division: "Education", title: "Literasi keuangan", desc: "Pembukuan, penetapan harga, dan rencana usaha diajarkan lewat kelas praktik." },
          { division: "Environment", title: "Kemasan lestari", desc: "Bahan kemasan dan pengelolaan limbah menekan biaya sekaligus membuka pasar baru." },
          { division: "Dunia Islam", title: "Pembiayaan & pasar halal", desc: "Skema pembiayaan syariah dan pasar halal memperluas jangkauan produk." }
        ]
      },
      outcomes: [
        { title: "Omzet tercatat", text: "Transaksi dan stok terpantau, sehingga keputusan usaha tidak lagi berdasarkan perkiraan." },
        { title: "Akses modal", text: "Usaha mendapat dana bergulir dengan rencana penggunaan yang jelas." },
        { title: "Produk layak rak", text: "Merek dan kemasan meningkatkan kepercayaan pembeli dan membuka kanal ritel." },
        { title: "Pesanan berulang", text: "Pelanggan dan mitra kembali membeli karena mutu dan pasokan lebih stabil." }
      ],
      sdgs: [1, 8, 9, 12, 17],
      partnerIntro: "Dukungan bisa diarahkan ke satu warung, satu kelompok usaha, atau satu program naik kelas untuk satu sentra UMKM.",
      table: [
        { name: "LapakMandiri", location: "Sentra ritel & permukiman", target: "60 warung", range: "Rp60–120 juta" },
        { name: "SeedCircle", location: "Sentra UMKM & pasar lokal", target: "40 usaha mikro", range: "Rp75–150 juta" },
        { name: "Kemasan Hijau", location: "Sentra produksi & kriya", target: "50 produk UMKM", range: "Rp40–80 juta" }
      ],
      cta: {
        eyebrow: "Mulai dari satu warung",
        heading: "Usaha kecil tidak harus tetap kecil.",
        text: "Mulai dari satu warung, satu produk, atau satu pasar. Kami menyusun rencana naik kelas yang sesuai dengan kapasitas pemiliknya."
      }
    },
    {
      key: "rumah-karya-kriya",
      num: "04",
      name: "Rumah Karya Kriya",
      nameHtml: "Rumah Karya <span>Kriya</span>",
      short: "Kriya, busana, dan dapur halal. Perempuan memimpin produksi rumahan.",
      mtSub: "Kriya & kuliner",
      tagline: "Karya rumahan, pasar yang lebih luas.",
      taglineEn: "Home-made, market-ready",
      lead: "Di banyak rumah, perempuan sudah memproduksi: menjahit, membuat kriya, memasak. Yang belum ada adalah standar, sertifikasi, dan pembeli yang datang rutin. Program ini menyambungkan itu.",
      image: "assets/rumah-karya-kriya-hero.jpg",
      imageAlt: "Perempuan bekerja di workshop rumahan: menjahit, menganyam, dan menata kain",
      imageCaption: "Ilustrasi suasana pendampingan: kriya, busana, dan produksi rumahan.",
      statLabel: "program kriya",
      about: {
        eyebrow: "Tentang Rumah Karya Kriya",
        heading: "Dari meja makan ke pasar.",
        paras: [
          "Kriya dan kuliner rumahan sering dianggap pekerjaan sambilan. Padahal di dalamnya ada keterampilan, rasa, dan pasar yang bisa tumbuh.",
          "Rumah Karya Kriya menata produksi rumahan: keterampilan kriya dan tata busana, dapur bergizi halal, serta fasilitas bersama yang menekan biaya.",
          "Perempuan memimpin produksi, mengatur keuangan, dan bernegosiasi dengan pembeli. Pendapatan yang tumbuh di rumah biasanya tinggal lebih lama di keluarga."
        ]
      },
      promises: [
        { title: "Produksi rumahan, standar pasar.", text: "Mutu, sanitasi, dan sertifikasi disiapkan agar produk diterima pembeli." },
        { title: "Fasilitas dibagi.", text: "Dapur dan alat produksi bersama menurunkan biaya individu." },
        { title: "Perempuan di depan.", text: "Kelompok perempuan mengelola produksi dan keputusan usaha." }
      ],
      subHeading: "Tiga ruang produksi, satu rantai nilai.",
      subIntro: "Kriya, busana, dan kuliner berbagi fasilitas, standar, dan pasar yang sama.",
      subs: [
        { name: "Perempuan Bergerak", en: "Kriya, Penjahit & Merchandise", desc: "Penguatan kelompok perempuan dalam kriya, tata busana, dan merchandise bernilai estetika serta komersial.", focus: "Kriya, busana & merchandise" },
        { name: "Dapur Pangan Lokal", en: "Pangan Nutrisi & Sertifikasi Halal", desc: "Pendampingan kuliner rumahan: olahan lokal bergizi, sanitasi, dan sertifikasi Halal resmi.", focus: "Produk bergizi & sertifikat Halal" },
        { name: "Ruang Kreasi Komunal", en: "Dapur Bersama & Maklon Mikro", desc: "Fasilitas produksi bersama dan layanan maklon mikro untuk menekan biaya dan menambah pesanan.", focus: "Shared kitchen & maklon mikro" }
      ],
      integration: {
        heading: "Kriya tumbuh dari bahan, desain, dan pasar.",
        intro: "Produksi rumahan memerlukan lebih dari mesin jahit: bahan yang bertanggung jawab, desain yang menjual, dan ruang kerja yang sehat.",
        items: [
          { division: "Economic Empowerment", title: "Rantai nilai rumahan", desc: "Menyusun alur produksi, harga, dan pasar agar karya rumahan berputar." },
          { division: "Environment", title: "Bahan baku & limbah", desc: "Kain perca dan bahan lokal diolah kembali menjadi produk bernilai jual." },
          { division: "Education", title: "Desain & pemasaran digital", desc: "Pelatihan desain, fotografi produk, dan kanal digital untuk pengrajin." },
          { division: "Health", title: "Ergonomi & sanitasi dapur", desc: "Ruang kerja dan dapur bersama ditata aman, bersih, dan sehat." },
          { division: "Food Security", title: "Bahan & sertifikasi pangan", desc: "Pasokan bahan lokal dan sertifikasi halal menopang dapur produksi bersama." },
          { division: "Dunia Islam", title: "Motif & pasar syariah", desc: "Nilai budaya dan pasar halal memperluas penerimaan produk kriya." }
        ]
      },
      outcomes: [
        { title: "Pendapatan perempuan", text: "Penghasilan dari kriya, busana, dan kuliner tercatat sebagai pendapatan tetap." },
        { title: "Produk bersertifikat", text: "Sanitasi, PIRT, dan Halal membuka akses ke ritel dan pesanan institusi." },
        { title: "Biaya turun", text: "Fasilitas bersama mengurangi pengeluaran alat dan dapur per usaha." },
        { title: "Pesanan tumbuh", text: "Maklon dan co-branding mendatangkan pesanan yang lebih besar." }
      ],
      sdgs: [1, 2, 5, 8, 10, 12],
      partnerIntro: "Dukungan bisa berupa satu kelompok kriya, satu dapur bersama, atau satu siklus penuh untuk satu sentra produksi rumahan.",
      table: [
        { name: "Perempuan Bergerak", location: "Pemukiman & kelompok perempuan", target: "80 pengrajin", range: "Rp60–120 juta" },
        { name: "Dapur Pangan Lokal", location: "Sentra kuliner rumahan", target: "40 dapur", range: "Rp50–100 juta" },
        { name: "Ruang Kreasi Komunal", location: "Sentra produksi bersama", target: "60 pelaku", range: "Rp80–150 juta" }
      ],
      cta: {
        eyebrow: "Mulai dari satu kelompok",
        heading: "Yang dibuat di rumah bisa sampai jauh.",
        text: "Mulai dari satu kelompok kriya, satu dapur, atau satu katalog produk. Kami menyiapkan standar, sertifikasi, dan jalur pasarnya."
      }
    },
    {
      key: "inklusi-mandiri",
      num: "05",
      name: "Inklusi Mandiri",
      nameHtml: "Inklusi <span>Mandiri</span>",
      short: "Vokasi ramah disabilitas, pasar B2B, dan karier digital jarak jauh.",
      mtSub: "Vokasi inklusif",
      tagline: "Karya tanpa batas.",
      taglineEn: "Work without limits",
      lead: "Penyandang disabilitas tidak kekurangan kemampuan. Yang sering hilang adalah akses: ruang latihan yang ramah, pasar yang mau membeli, dan pekerjaan yang bisa dijangkau dari rumah.",
      image: "assets/inklusi-mandiri-hero.jpg",
      imageAlt: "Pemuda pengguna kursi roda bekerja di meja kriya didampingi mentor di workshop inklusif",
      imageCaption: "Ilustrasi suasana pendampingan: workshop inklusif dengan pendampingan langsung.",
      statLabel: "program inklusi",
      about: {
        eyebrow: "Tentang Inklusi Mandiri",
        heading: "Akses, bukan belas kasih.",
        paras: [
          "Inklusi bukan menempatkan penyandang disabilitas di ruang yang sama. Inklusi adalah memastikan ruang itu bisa dipakai: alat, waktu, dan cara kerja yang menyesuaikan.",
          "Inklusi Mandiri menyiapkan vokasi barrier-free, menghubungkan produk ke pasar B2B, dan membuka karier digital yang bisa dijalankan dari rumah.",
          "Ukuran keberhasilannya sederhana: pendapatan sendiri, keputusan sendiri, dan tempat kerja yang tidak lagi meminta mereka menyesuaikan diri sendirian."
        ]
      },
      promises: [
        { title: "Ramah, bukan tempelan.", text: "Ruang, alat, dan pendampingan dirancang sejak awal untuk berbagai kebutuhan." },
        { title: "Pasar, bukan panggung.", text: "Produk masuk ke pembeli nyata melalui co-branding dan kontrak B2B." },
        { title: "Mandiri, bukan ketergantungan.", text: "Peserta mengelola pekerjaan dan pendapatan sendiri setelah pendampingan." }
      ],
      subHeading: "Tiga jalur, satu hak yang sama.",
      subIntro: "Vokasi, pasar, dan kerja digital disiapkan agar kemampuan bisa dipakai tanpa hambatan.",
      subs: [
        { name: "Rumah Karya Inklusi", en: "Vokasi Mandiri Disabilitas", desc: "Ruang pelatihan barrier-free untuk kriya, garmen, dan manufaktur ringan.", focus: "Vokasi ramah & produksi mandiri" },
        { name: "Karya Tanpa Batas", en: "Akses Pasar & Co-Branding B2B", desc: "Menghubungkan produk penyandang disabilitas ke korporasi lewat kemitraan dan co-branding.", focus: "Kontrak B2B & co-branding" },
        { name: "Difabel Digipreneur", en: "Talenta Digital & Remote Work", desc: "Pelatihan desain grafis, administrasi digital, dan AI untuk bekerja fleksibel dari rumah.", focus: "Karier digital & kerja remote" }
      ],
      integration: {
        heading: "Inklusi bekerja saat layanan dan pasar terbuka bersama.",
        intro: "Vokasi ramah disabilitas tidak berdiri sendiri. Kesehatan, pendidikan, akses ibadah, dan ruang kerja yang aman menentukan apakah kemampuan bisa dipakai.",
        items: [
          { division: "Economic Empowerment", title: "Jalur kerja & pendapatan", desc: "Menyiapkan vokasi, kontrak, dan pasar yang sesuai kemampuan peserta." },
          { division: "Health", title: "Terapi & alat bantu", desc: "Pendampingan kesehatan dan alat bantu menyesuaikan kerja dengan kebutuhan peserta." },
          { division: "Education", title: "Pendidikan inklusif", desc: "Kelas literasi dan keterampilan dirancang untuk berbagai gaya belajar." },
          { division: "Dunia Islam", title: "Ibadah yang aksesibel", desc: "Ruang ibadah dan pembinaan agama disiapkan ramah disabilitas." },
          { division: "Environment", title: "Ruang kerja aman", desc: "Workshop ditata aksesibel: jalur, pencahayaan, dan tata letak yang aman." },
          { division: "Food Security", title: "Dapur & katering inklusif", desc: "Unit katering bersama membuka pekerjaan ramah mobilitas." }
        ]
      },
      outcomes: [
        { title: "Keterampilan kerja", text: "Peserta menguasai keterampilan produksi atau digital yang dibutuhkan pasar." },
        { title: "Pendapatan sendiri", text: "Upah atau omzet pertama tercatat selama program." },
        { title: "Pasar lebih luas", text: "Produk masuk ke kanal B2B dan co-branding, bukan hanya pasar lokal." },
        { title: "Kerja berlanjut", text: "Peserta bekerja, berwirausaha, atau mengambil proyek remote setelah program." }
      ],
      sdgs: [1, 8, 10, 12, 17],
      partnerIntro: "Dukungan bisa berupa satu kelas vokasi, satu kontrak pembelian, atau satu siklus penuh untuk satu kelompok inklusi.",
      table: [
        { name: "Rumah Karya Inklusi", location: "Perkotaan & sentra inklusi", target: "50 peserta", range: "Rp60–120 juta" },
        { name: "Karya Tanpa Batas", location: "Jaringan korporasi & mitra B2B", target: "30 usaha", range: "Rp50–100 juta" },
        { name: "Difabel Digipreneur", location: "Kota & desa dengan internet stabil", target: "40 talenta", range: "Rp40–90 juta" }
      ],
      cta: {
        eyebrow: "Mulai dari satu kelompok",
        heading: "Kemampuan tidak perlu izin untuk bekerja.",
        text: "Mulai dari satu kelas vokasi, satu kontrak pembelian, atau satu proyek digital. Kami menyiapkan akses dan pendampingan yang sesuai."
      }
    }
  ];

  var TIMELINE = [
    { time: "Bulan 3–6", title: "Induksi & Fondasi", desc: "Pemetaan sosial, pemilihan local hero, penyediaan aset dasar, dan pergeseran pola pikir dari penerima bantuan menjadi wirausaha.", pass: "Kelompok terbentuk, aset terpasang, komitmen ditandatangani." },
    { time: "Bulan 6–12", title: "Inkubasi & Uji Coba", desc: "Pelatihan teknis intensif, siklus produksi pertama, dan simulasi rantai pasok dengan vendor lokal.", pass: "Produksi dasar berjalan dan produk percontohan lahir." },
    { time: "Bulan 13–18", title: "Stabilisasi & Legalitas", desc: "Standar mutu, SOP, pembukuan, dan pengurusan NIB, PIRT, serta sertifikasi Halal.", pass: "Izin dasar terbit dan usaha mencapai titik impas." },
    { time: "Bulan 19–24", title: "Integrasi Pasar & B2B", desc: "Korporasi mitra beralih dari pendana menjadi pembeli. Pesanan rutin mulai masuk, pendampingan dikurangi bertahap.", pass: "1–2 kontrak rutin berjalan tanpa subsidi donor." },
    { time: "Bulan 24+", title: "Mandiri & Bertumbuh", desc: "Kelompok menjadi koperasi atau BUMDes, dana abadi komunitas dibentuk, dan model direplikasi ke desa lain.", pass: "Berjalan 100% mandiri secara manajerial dan finansial." }
  ];

  var SDGS = {
    1: { label: "Tanpa Kemiskinan", color: "#E5243B" },
    2: { label: "Tanpa Kelaparan", color: "#DDA63A" },
    3: { label: "Hidup Sehat", color: "#4C9F38" },
    4: { label: "Pendidikan", color: "#C5192D" },
    5: { label: "Kesetaraan Gender", color: "#FF3A21" },
    8: { label: "Pekerjaan Layak", color: "#A21942" },
    9: { label: "Industri & Inovasi", color: "#FD6925" },
    10: { label: "Tanpa Kesenjangan", color: "#DD1367" },
    12: { label: "Konsumsi Bijak", color: "#BF8B2E" },
    13: { label: "Aksi Iklim", color: "#3F7E44" },
    14: { label: "Ekosistem Laut", color: "#0A97D9" },
    15: { label: "Ekosistem Darat", color: "#56C02B" },
    17: { label: "Kemitraan", color: "#19486A" }
  };
  var ALL_SDGS = [1, 2, 3, 4, 5, 8, 9, 10, 12, 13, 14, 15, 17];

  var ICONS = {
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M17 7h4v4"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5"/><path d="M9 14l2 2 3.5-3.5"/></svg>',
    work: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.3a3.2 3.2 0 0 1 0 5.4"/><path d="M18 20c0-2.6-1.4-4.9-3.5-5.7"/></svg>'
  };
  var ICON_KEYS = ["chart", "doc", "work", "users"];

  var viewRoot = document.getElementById("viewRoot");
  var homeTpl = document.getElementById("homeTemplate");
  var modal = document.getElementById("programModal");
  var modalGrid = document.getElementById("modalPrograms");
  var head = document.querySelector(".site-head");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");

  function esc(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function timelineHTML() {
    return '<ol class="steps">' + TIMELINE.map(function (step, index) {
      return '<li class="step reveal">' +
        '<span class="step-num" aria-hidden="true">' + (index + 1) + '</span>' +
        '<span class="step-time">' + esc(step.time) + '</span>' +
        '<h3>' + esc(step.title) + '</h3>' +
        '<p>' + esc(step.desc) + '</p>' +
        '<p class="pass"><b>Lulus jika:</b> ' + esc(step.pass) + '</p>' +
      '</li>';
    }).join("") + '</ol>';
  }

  function sdgHTML(numbers) {
    return '<div class="sdg reveal" aria-label="Tujuan Pembangunan Berkelanjutan yang didukung">' +
      '<span class="sdg-label">Selaras dengan</span>' +
      numbers.map(function (number) {
        var sdg = SDGS[number];
        var file = ("0" + number).slice(-2);
        return '<span><img src="assets/sdg/sdg-' + file + '.jpg" alt="SDG ' + number + ': ' + esc(sdg.label) + '" width="46" height="46" loading="lazy">' + esc(sdg.label) + '</span>';
      }).join("") +
    '</div>';
  }

  function mosaicTile(program) {
    return '<button class="mosaic-tile" type="button" data-program-link="' + program.key + '" aria-label="Buka program ' + esc(program.name) + '">' +
      '<img src="' + program.image + '" alt="" loading="lazy">' +
      '<span class="mt-num">PILAR ' + program.num + '</span>' +
      '<b>' + esc(program.name) + '</b>' +
      '<span class="mt-sub">' + esc(program.mtSub) + '</span>' +
    '</button>';
  }

  function programSection(program, index) {
    var dark = index % 2 === 1;
    var flip = index % 2 === 1;
    var subs = program.subs.map(function (sub) {
      return '<span>' + esc(sub.name) + '</span>';
    }).join("");
    return '<article class="ow-program reveal' + (dark ? ' is-dark' : '') + (flip ? ' is-flip' : '') + '">' +
      '<div class="wrap ow-row">' +
        '<div class="ow-copy">' +
          '<p class="ow-kicker">Pilar ' + program.num + ' &middot; ' + program.subs.length + ' program</p>' +
          '<h2 class="ow-title prog-name">' + program.nameHtml + '</h2>' +
          '<p class="ow-desc">' + esc(program.short) + '</p>' +
          '<p class="ow-motto">' + esc(program.tagline) + '</p>' +
          '<div class="ow-subs">' + subs + '</div>' +
          '<div class="ow-actions">' +
            '<button class="btn btn-outline" type="button" data-program-link="' + program.key + '">Selengkapnya</button>' +
            '<a class="btn btn-gold" href="#mitra" data-scroll="mitra">Dukung</a>' +
          '</div>' +
        '</div>' +
        '<div class="ow-media">' +
          '<img src="' + program.image + '" alt="' + esc(program.imageAlt) + '" loading="lazy" width="1536" height="1024">' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  var DIVISION_INTEGRATION = [
    { division: "Economic Empowerment", title: "Simpul rencana", desc: "Memetakan potensi, menyusun model usaha, dan mengukur pendapatan warga." },
    { division: "Health", title: "Sumur & posyandu", desc: "Air bersih, sanitasi, dan layanan kesehatan dasar menjadi prasyarat produktivitas." },
    { division: "Food Security", title: "Dapur & cadangan pangan", desc: "Pasokan pangan dan gizi menopang kedai, katering, serta ketahanan keluarga." },
    { division: "Education", title: "Kelas & sertifikasi", desc: "Literasi keuangan dan keterampilan kerja menyiapkan warga mengelola usaha." },
    { division: "Environment", title: "Sampah & energi", desc: "Limbah diolah menjadi pupuk dan energi, sekaligus membuka unit usaha baru." },
    { division: "Dunia Islam", title: "Rumah ibadah & TPQ", desc: "Masjid dan pusat belajar menjadi ruang koordinasi serta penguatan sosial." }
  ];

  var DIVISION_TONES = {
    "Economic Empowerment": "blue",
    "Health": "teal",
    "Food Security": "gold",
    "Education": "violet",
    "Environment": "green",
    "Dunia Islam": "navy"
  };

  function divisionTone(name) {
    return DIVISION_TONES[name] || "blue";
  }

  function integrationCard(item, index) {
    return '<article class="integration-card reveal tone-' + divisionTone(item.division) + '">' +
      '<span class="ic-num" aria-hidden="true">' + ("0" + (index + 1)).slice(-2) + '</span>' +
      '<span class="ic-div">' + esc(item.division) + '</span>' +
      '<h3>' + esc(item.title) + '</h3>' +
      '<p>' + esc(item.desc) + '</p>' +
    '</article>';
  }

  function integrationGrid(items) {
    return '<div class="integration-grid">' + items.map(integrationCard).join("") + '</div>';
  }

  function modalCard(program) {
    return '<button class="modal-card" type="button" data-program-link="' + program.key + '">' +
      '<span class="mc-top"><span class="mc-num">PILAR ' + program.num + '</span><span class="mc-count">' + program.subs.length + ' program</span></span>' +
      '<span class="mc-name">' + esc(program.name) + '</span>' +
      '<span class="mc-desc">' + esc(program.short) + '</span>' +
      '<span class="mc-subs">' + program.subs.map(function (sub) { return '<span>' + esc(sub.name) + '</span>'; }).join("") + '</span>' +
      '<span class="mc-go">Buka program →</span>' +
    '</button>';
  }

  function programHTML(program) {
    var promises = program.promises.map(function (item, index) {
      return '<li>' +
        '<span class="p-ico" aria-hidden="true">' + ("0" + (index + 1)).slice(-2) + '</span>' +
        '<div><strong>' + esc(item.title) + '</strong><p>' + esc(item.text) + '</p></div>' +
      '</li>';
    }).join("");

    var subs = program.subs.map(function (sub, index) {
      return '<article class="sp-card reveal">' +
        '<span class="sp-num" aria-hidden="true">' + ("0" + (index + 1)).slice(-2) + '</span>' +
        '<span class="sp-en">' + esc(sub.en) + '</span>' +
        '<h3>' + esc(sub.name) + '</h3>' +
        '<p>' + esc(sub.desc) + '</p>' +
        '<span class="sp-focus"><b>Fokus</b>' + esc(sub.focus) + '</span>' +
      '</article>';
    }).join("");

    var outcomes = program.outcomes.map(function (item, index) {
      return '<article class="impact reveal">' +
        '<span class="icon" aria-hidden="true">' + ICONS[ICON_KEYS[index % ICON_KEYS.length]] + '</span>' +
        '<h3>' + esc(item.title) + '</h3>' +
        '<p>' + esc(item.text) + '</p>' +
      '</article>';
    }).join("");

    var rows = program.table.map(function (row) {
      return '<tr>' +
        '<td data-label="Program"><strong>' + esc(row.name) + '</strong></td>' +
        '<td data-label="Lokasi sasaran">' + esc(row.location) + '</td>' +
        '<td data-label="Jumlah sasaran">' + esc(row.target) + '</td>' +
        '<td class="num" data-label="Rentang dukungan">' + esc(row.range) + '</td>' +
      '</tr>';
    }).join("");

    var siblings = PROGRAMS.map(function (item) {
      return '<button class="sib-link' + (item.key === program.key ? ' current' : '') + '" type="button" data-program-link="' + item.key + '">' + esc(item.name) + '</button>';
    }).join("");

    return '<div class="pv-breadcrumb wrap">' +
        '<button type="button" data-home-link>Beranda</button>' +
        '<span class="sep" aria-hidden="true">/</span>' +
        '<button type="button" data-open-programs aria-haspopup="dialog">Program</button>' +
        '<span class="sep" aria-hidden="true">/</span>' +
        '<span class="current" aria-current="page">' + esc(program.name) + '</span>' +
      '</div>' +

      '<section class="ow-hero ow-hero--program" aria-labelledby="programTitle">' +
        '<div class="ow-hero-media">' +
          '<img src="' + program.image + '" alt="' + esc(program.imageAlt) + '" width="1536" height="1024">' +
        '</div>' +
        '<div class="wrap ow-intro">' +
          '<p class="eyebrow">Economic Empowerment &middot; Pilar ' + program.num + ' dari 5</p>' +
          '<h1 id="programTitle" class="prog-name" tabindex="-1">' + program.nameHtml + '</h1>' +
          '<p class="ow-intro-tagline">' + esc(program.tagline) + '</p>' +
          '<p class="ow-intro-lead">' + esc(program.lead) + '</p>' +
          '<div class="ow-intro-meta">' +
            '<span><b>' + program.subs.length + '</b> ' + esc(program.statLabel) + '</span>' +
            '<span><b>24</b> bulan pendampingan</span>' +
            '<span><b>5</b> tahap menuju mandiri</span>' +
            '<span><b>100</b>% diserahkan ke warga</span>' +
          '</div>' +
          '<div class="ow-intro-actions">' +
            '<button class="btn btn-gold" type="button" data-open-programs aria-haspopup="dialog">Program lain</button>' +
            '<a class="btn btn-outline" href="#subprogram" data-scroll="subprogram">Lihat Program</a>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section" id="tentang">' +
        '<div class="wrap intro-grid">' +
          '<div class="intro-copy reveal">' +
            '<p class="eyebrow">' + esc(program.about.eyebrow) + '</p>' +
            '<h2>' + esc(program.about.heading) + '</h2>' +
            program.about.paras.map(function (text) { return '<p>' + esc(text) + '</p>'; }).join("") +
          '</div>' +
          '<ul class="promises reveal" aria-label="Prinsip program">' + promises + '</ul>' +
        '</div>' +
      '</section>' +

      '<section class="section soft" id="subprogram">' +
        '<div class="wrap">' +
          '<div class="sec-head reveal">' +
            '<p class="eyebrow">Program</p>' +
            '<h2>' + esc(program.subHeading) + '</h2>' +
            '<p>' + esc(program.subIntro) + '</p>' +
          '</div>' +
          '<div class="subprogram-grid cols-' + program.subs.length + '">' + subs + '</div>' +
          '<div class="integration-band reveal" id="integrasi">' +
            '<div class="sec-head">' +
              '<p class="eyebrow">Integrasi Lintas Divisi</p>' +
              '<h2>' + esc(program.integration.heading) + '</h2>' +
              '<p>' + esc(program.integration.intro) + '</p>' +
            '</div>' +
            integrationGrid(program.integration.items) +
            (program.integration.note ? '<p class="integration-note">' + esc(program.integration.note) + '</p>' : '') +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section" id="alur">' +
        '<div class="wrap">' +
          '<div class="sec-head reveal">' +
            '<p class="eyebrow">Alur Pendampingan</p>' +
            '<h2>24 bulan, lima tahap, satu tujuan: mandiri.</h2>' +
            '<p>Setiap tahap punya indikator lulus. Kami tidak berpindah tahap hanya karena jadwal, tetapi karena kelompoknya siap.</p>' +
          '</div>' +
          timelineHTML() +
          '<p class="steps-foot reveal"><b>Bulan 24 bukan akhir.</b> Itu titik ketika komunitas mengambil alih — dan kami mulai menyiapkan komunitas berikutnya.</p>' +
        '</div>' +
      '</section>' +

      '<section class="section soft" id="dampak">' +
        '<div class="wrap">' +
          '<div class="sec-head reveal">' +
            '<p class="eyebrow">Dampak yang Diukur</p>' +
            '<h2>Yang berubah karena ' + esc(program.name) + '.</h2>' +
            '<p>Setiap indikator dimulai dari baseline dan diakhiri dengan angka yang bisa diperiksa. Bukan hanya jumlah peserta, tetapi perubahan yang bertahan.</p>' +
          '</div>' +
          '<div class="impact-grid">' + outcomes + '</div>' +
          sdgHTML(program.sdgs) +
        '</div>' +
      '</section>' +

      '<section class="section" id="mitra">' +
        '<div class="wrap">' +
          '<div class="sec-head reveal">' +
            '<p class="eyebrow">Untuk Mitra & Donor</p>' +
            '<h2>Dukungan yang meninggalkan bekas.</h2>' +
            '<p>' + esc(program.partnerIntro) + '</p>' +
          '</div>' +
          '<div class="donor-grid">' +
            '<article class="donor reveal"><span class="tag">Adopsi · satu siklus</span><h3>Danai satu program</h3><p>Danai ' + esc(program.name) + ' selama satu siklus. Anda menerima laporan ESG, data baseline, dan capaian di setiap tahap pendampingan.</p></article>' +
            '<article class="donor reveal"><span class="tag">PO rutin · co-branding</span><h3>Jadi off-taker</h3><p>Beli produk atau jasa yang dihasilkan warga, bukan hanya mendanainya. Komitmen pembelian rutin menjaga usaha tetap hidup.</p></article>' +
            '<article class="donor reveal"><span class="tag">Mentor · pro bono</span><h3>Kirim pendamping</h3><p>Mentor vokasi, desainer kemasan, atau praktisi digital. Keahlian tim Anda menjadi percepatan yang tidak bisa dibeli dengan uang.</p></article>' +
          '</div>' +
          '<div class="table-wrap reveal">' +
            '<table>' +
              '<caption class="visually-hidden" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">Rentang dukungan dan sasaran program ' + esc(program.name) + '</caption>' +
              '<thead><tr><th scope="col">Program</th><th scope="col">Lokasi sasaran</th><th scope="col">Jumlah sasaran</th><th scope="col">Rentang dukungan</th></tr></thead>' +
              '<tbody>' + rows + '</tbody>' +
            '</table>' +
          '</div>' +
          '<p class="source">Rentang biaya bersifat ilustratif untuk perencanaan kemitraan, dihitung per program untuk satu siklus pendampingan. Angka final disesuaikan dengan hasil pemetaan lapangan.</p>' +
        '</div>' +
      '</section>' +

      '<section class="pv-siblings" aria-label="Program lain">' +
        '<div class="wrap">' +
          '<h2>Program lain dalam ekosistem</h2>' +
          '<p>Lima pilar berjalan bersama. Pindah program tanpa kehilangan konteks.</p>' +
          '<div class="sib-links">' + siblings + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="cta-wrap" id="ajak">' +
        '<div class="wrap">' +
          '<div class="cta reveal">' +
            '<div>' +
              '<p class="eyebrow">' + esc(program.cta.eyebrow) + '</p>' +
              '<h2>' + esc(program.cta.heading) + '</h2>' +
              '<p>' + esc(program.cta.text) + '</p>' +
            '</div>' +
            '<div class="cta-actions">' +
              '<button class="btn btn-gold" type="button" data-open-programs aria-haspopup="dialog">Lihat Program Lain</button>' +
              '<button class="btn btn-outline" type="button" data-print>Cetak Ringkasan Program</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  function initReveal(root) {
    var elements = root.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reduce) {
      Array.prototype.forEach.call(elements, function (el) { el.classList.add("in"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    Array.prototype.forEach.call(elements, function (el) { observer.observe(el); });
  }

  function formatNumber(number) {
    return number.toLocaleString("id-ID");
  }

  var sheetMeta = document.querySelector('meta[name="ee-stats-sheet"]');
  var LIVE_STATS = { sheetUrl: sheetMeta ? sheetMeta.content : "" };
  var liveValues = null;
  var liveRequested = false;
  var MONTHS_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var STAT_ALIASES = {
    pilar: "pillars", pilar_program: "pillars", jumlah_pilar: "pillars", pillars: "pillars",
    sub_program: "subprograms", sub_program_berjalan: "subprograms", jumlah_sub_program: "subprograms", subprograms: "subprograms",
    bulan: "months", bulan_pendampingan: "months", months: "months",
    serah_terima: "handover", penyerahan: "handover", penyerahan_ke_warga: "handover", diserahkan_ke_warga: "handover", handover: "handover",
    program: "programs", program_berjalan: "programs", jumlah_program: "programs", programs: "programs",
    penerima: "beneficiaries", penerima_manfaat: "beneficiaries", penerima_manfaat_tercatat: "beneficiaries", total_penerima_manfaat: "beneficiaries", beneficiaries: "beneficiaries",
    relawan: "volunteers", relawan_aktif: "volunteers", volunteers: "volunteers",
    divisi: "divisions", divisi_kemanusiaan: "divisions", divisions: "divisions",
    kegiatan_ekonomi: "ecoPrograms", kegiatan_kategori_ekonomi: "ecoPrograms", jumlah_kegiatan_ekonomi: "ecoPrograms",
    penerima_ekonomi: "ecoBeneficiaries", penerima_kegiatan_ekonomi: "ecoBeneficiaries", penerima_manfaat_ekonomi: "ecoBeneficiaries",
    diperbarui: "updated", tanggal: "updated", tanggal_diperbarui: "updated", terakhir_diperbarui: "updated", updated: "updated",
    sumber: "source", source: "source"
  };

  function normaliseKey(value) {
    return String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  }

  function formatLiveDate(value) {
    var match = String(value).match(/^Date\((\d+),(\d+),(\d+)/);
    if (!match) return String(value);
    return parseInt(match[3], 10) + " " + MONTHS_ID[parseInt(match[2], 10)] + " " + match[1];
  }

  function excelDate(serial) {
    var date = new Date(Date.UTC(1899, 11, 30) + Math.round(serial) * 86400000);
    return date.getUTCDate() + " " + MONTHS_ID[date.getUTCMonth()] + " " + date.getUTCFullYear();
  }

  function cellNumber(cell) {
    if (!cell || cell.v == null) return 0;
    if (typeof cell.v === "number") return cell.v;
    var parsed = parseInt(String(cell.v).replace(/[^\d]/g, ""), 10);
    return isNaN(parsed) ? 0 : parsed;
  }

  function parseFlatStats(rows) {
    var values = {};
    rows.forEach(function (row) {
      var cells = row.c || [];
      var pair = [];
      for (var i = 0; i < cells.length && pair.length < 2; i++) {
        if (cells[i] && cells[i].v != null && String(cells[i].v).trim() !== "") pair.push(cells[i]);
      }
      if (pair.length < 2) return;
      var key = STAT_ALIASES[normaliseKey(pair[0].v)];
      if (!key) return;
      if (key !== "source" && key !== "updated" && !String(pair[1].v).replace(/[^\d]/g, "")) return;
      values[key] = pair[1].v;
    });
    return values;
  }

  function parsePillarTable(rows) {
    var result = {};
    var start = -1;
    rows.forEach(function (row, index) {
      if (start >= 0) return;
      (row.c || []).forEach(function (cell) {
        if (start < 0 && cell && cell.v != null && normaliseKey(cell.v) === "rekap_per_pilar_program") start = index;
      });
    });
    if (start < 0) return result;

    var header = -1;
    var pilarCol = 0;
    for (var i = start + 1; i < rows.length && header < 0; i++) {
      var cells = rows[i].c || [];
      for (var j = 0; j < cells.length; j++) {
        if (cells[j] && cells[j].v != null && normaliseKey(cells[j].v) === "pilar_program") {
          header = i;
          pilarCol = j;
          break;
        }
      }
    }
    if (header < 0) return result;

    var totals = { programs: 0, beneficiaries: 0, volunteers: 0 };
    for (var r = header + 1; r < rows.length; r++) {
      var rowCells = rows[r].c || [];
      var nameCell = rowCells[pilarCol];
      var name = nameCell && nameCell.v != null ? String(nameCell.v) : "";
      var key = normaliseKey(name);
      if (!key) continue;
      if (key === "total") break;
      var programCount = cellNumber(rowCells[pilarCol + 1]);
      totals.programs += programCount;
      totals.beneficiaries += cellNumber(rowCells[pilarCol + 2]);
      totals.volunteers += cellNumber(rowCells[pilarCol + 3]);
      if (key.indexOf("economic") === 0 || key.indexOf("ekonomi") === 0) {
        result.ecoPrograms = programCount;
        result.ecoBeneficiaries = cellNumber(rowCells[pilarCol + 2]);
      }
    }
    if (totals.programs) result.programs = totals.programs;
    if (totals.beneficiaries) result.beneficiaries = totals.beneficiaries;
    if (totals.volunteers) result.volunteers = totals.volunteers;
    return result;
  }

  function labelIndex(labels, names, except) {
    for (var i = 0; i < labels.length; i++) {
      var key = normaliseKey(labels[i]);
      if (!key) continue;
      if (except && key.indexOf(except) !== -1) continue;
      if (names.indexOf(key) !== -1) return i;
    }
    return -1;
  }

  function parseLogDate(cell) {
    if (!cell || cell.v == null) return null;
    var value = String(cell.v);
    var gviz = value.match(/^Date\((\d+),(\d+),(\d+)/);
    if (gviz) {
      var gvizYear = +gviz[1];
      if (gvizYear < 2000 || gvizYear > 2100) return null;
      return new Date(Date.UTC(gvizYear, +gviz[2], +gviz[3]));
    }
    var parts = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!parts) return null;
    var year = +parts[3];
    if (year < 2000 || year > 2100) return null;
    return new Date(Date.UTC(year, +parts[2] - 1, +parts[1]));
  }

  // Layout "log aktivitas": satu baris per kegiatan, total dihitung di klien.
  function parseActivityLog(rows, cols) {
    if (!rows || !rows.length) return null;
    var labels = [];
    (cols || []).forEach(function (col) { labels.push(col && col.label != null ? String(col.label) : ""); });
    var pilarCol = labelIndex(labels, ["pilar_program"]);
    var nameCol = labelIndex(labels, ["nama_program"]);
    var benCol = labelIndex(labels, ["beneficiaries_per_jiwa", "beneficiaries", "penerima_manfaat"], "keterangan");
    var relCol = labelIndex(labels, ["relawan", "volunteers"]);
    var dateCol = labelIndex(labels, ["tanggal", "tanggal_kegiatan"]);
    if (pilarCol < 0 || nameCol < 0 || benCol < 0) return null;

    var values = { programs: 0, beneficiaries: 0, volunteers: 0, ecoPrograms: 0, ecoBeneficiaries: 0 };
    var latest = null;
    rows.forEach(function (row) {
      var cells = row.c || [];
      var nameCell = cells[nameCol];
      if (!nameCell || nameCell.v == null) return;
      var name = normaliseKey(nameCell.v);
      if (!name || name === "nama_program") return;
      values.programs += 1;
      var ben = cellNumber(cells[benCol]);
      values.beneficiaries += ben;
      if (relCol >= 0) values.volunteers += cellNumber(cells[relCol]);
      var pilarCell = cells[pilarCol];
      if (pilarCell && pilarCell.v != null) {
        var pilar = normaliseKey(pilarCell.v);
        if (pilar.indexOf("economic") === 0 || pilar.indexOf("ekonomi") === 0) {
          values.ecoPrograms += 1;
          values.ecoBeneficiaries += ben;
        }
      }
      if (dateCol >= 0) {
        var date = parseLogDate(cells[dateCol]);
        if (date && (!latest || date > latest)) latest = date;
      }
    });
    if (values.programs < 5) return null;
    if (latest) values.updated = latest.getUTCDate() + " " + MONTHS_ID[latest.getUTCMonth()] + " " + latest.getUTCFullYear();
    return values;
  }

  function parseSheetDate(rows) {
    var serial = null;
    var rawDate = "";
    rows.forEach(function (row) {
      var cells = row.c || [];
      for (var i = 0; i < cells.length; i++) {
        var cell = cells[i];
        if (!cell || cell.v == null || normaliseKey(cell.v) !== "tanggal_data_otomatis") continue;
        for (var j = i + 1; j < cells.length; j++) {
          if (cells[j] && cells[j].v != null && String(cells[j].v).trim() !== "") {
            var numeric = Number(cells[j].v);
            if (typeof cells[j].v === "number" || (!isNaN(numeric) && numeric > 20000 && numeric < 80000)) serial = numeric;
            else rawDate = String(cells[j].v);
            break;
          }
        }
        return;
      }
    });
    return serial !== null ? excelDate(serial) : rawDate;
  }

  function applyLiveStats() {
    if (!liveValues) return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-live]"), function (el) {
      var key = el.getAttribute("data-live");
      if (!(key in liveValues)) return;
      var value = liveValues[key];
      if (key === "updated") {
        el.textContent = formatLiveDate(value);
        return;
      }
      var number = parseInt(String(value).replace(/[^\d]/g, ""), 10);
      if (isNaN(number)) {
        el.textContent = String(value);
        return;
      }
      el.setAttribute("data-count", String(number));
      el.textContent = formatNumber(number);
    });
    var source = document.querySelector("[data-live-source]");
    if (source) source.textContent = liveValues.source ? String(liveValues.source) : "spreadsheet program — otomatis";
    var dot = document.getElementById("liveDot");
    if (dot) dot.hidden = false;
  }

  function sheetEndpoint() {
    var raw = (LIVE_STATS.sheetUrl || "").trim();
    if (!raw) return "";
    var idMatch = raw.match(/\/spreadsheets\/d\/([A-Za-z0-9_-]+)/);
    var id = idMatch ? idMatch[1] : raw;
    var gidMatch = raw.match(/[?&#]gid=(\d+)/);
    var url = "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(id) + "/gviz/tq?tqx=responseHandler:__eeStats";
    if (gidMatch) url += "&gid=" + gidMatch[1];
    return url;
  }

  function loadLiveStats() {
    if (liveRequested) return;
    var url = sheetEndpoint();
    if (!url) return;
    liveRequested = true;
    var script = document.createElement("script");
    var timer = setTimeout(cleanup, 10000);
    function cleanup() {
      clearTimeout(timer);
      if (script.parentNode) script.parentNode.removeChild(script);
      try { delete window.__eeStats; } catch (error) { window.__eeStats = undefined; }
    }
    window.__eeStats = function (payload) {
      var table = payload && payload.table;
      var rows = table && table.rows;
      if (!rows) { cleanup(); return; }
      var values = parseActivityLog(rows, table.cols);
      if (!values) {
        values = parseFlatStats(rows);
        var pillarStats = parsePillarTable(rows);
        Object.keys(pillarStats).forEach(function (key) { values[key] = pillarStats[key]; });
        if (pillarStats.programs) values.source = "tab Dashboard spreadsheet";
        var sheetDate = parseSheetDate(rows);
        if (sheetDate) values.updated = sheetDate;
      }
      cleanup();
      if (!Object.keys(values).length) return;
      liveValues = values;
      applyLiveStats();
    };
    script.src = url;
    script.async = true;
    script.onerror = cleanup;
    document.head.appendChild(script);
  }

  function animateCounter(el) {
    var end = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(end)) return;
    if (reduce) { el.textContent = formatNumber(end); return; }
    var start = null;
    var duration = 1100;
    el.textContent = "0";
    function tick(now) {
      if (start === null) start = now;
      var progress = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatNumber(Math.round(end * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = formatNumber(end);
    }
    requestAnimationFrame(tick);
  }

  function initCounters(root) {
    var counters = root.querySelectorAll("[data-count]");
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      Array.prototype.forEach.call(counters, function (el) { observer.observe(el); });
    } else {
      Array.prototype.forEach.call(counters, function (el) {
        el.textContent = formatNumber(parseInt(el.getAttribute("data-count"), 10));
      });
    }
  }

  function renderHome() {
    if (!homeTpl || !viewRoot) return;
    viewRoot.replaceChildren(homeTpl.content.cloneNode(true));

    var mosaic = document.getElementById("homeMosaic");
    if (mosaic) mosaic.innerHTML = PROGRAMS.map(mosaicTile).join("");

    var list = document.getElementById("homeProgramList");
    if (list) list.innerHTML = PROGRAMS.map(programSection).join("");

    var timeline = document.getElementById("homeTimeline");
    if (timeline) timeline.innerHTML = timelineHTML();

    var integration = document.getElementById("homeIntegration");
    if (integration) integration.innerHTML = DIVISION_INTEGRATION.map(integrationCard).join("");

    var sdgs = document.getElementById("homeSdgs");
    if (sdgs) sdgs.innerHTML = sdgHTML(ALL_SDGS);

    applyLiveStats();
    initReveal(viewRoot);
    initCounters(viewRoot);
    document.title = "Economic Empowerment — Lima Pilar, Satu Ekosistem";
  }

  function renderProgram(program) {
    if (!viewRoot) return;
    viewRoot.innerHTML = programHTML(program);
    initReveal(viewRoot);
    initCounters(viewRoot);
    document.title = program.name + " — Economic Empowerment";
  }

  function closeNav() {
    if (!nav) return;
    nav.classList.remove("open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Buka menu navigasi");
    }
  }

  function openPrograms() {
    if (!modal) return;
    if (!modal.open) modal.showModal();
    document.documentElement.classList.add("modal-open");
    var first = modal.querySelector(".modal-card");
    if (first) first.focus();
  }

  function closePrograms() {
    if (modal && modal.open) modal.close();
  }

  function scrollToSection(id) {
    var target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  function goHome() {
    if (location.hash === "#beranda" || location.hash === "") {
      renderHome();
      window.scrollTo(0, 0);
    } else {
      location.hash = "beranda";
    }
  }

  function goProgram(key) {
    var exists = PROGRAMS.some(function (program) { return program.key === key; });
    if (!exists) return;
    if (location.hash === "#" + key) {
      var program = PROGRAMS.filter(function (item) { return item.key === key; })[0];
      renderProgram(program);
      window.scrollTo(0, 0);
    } else {
      location.hash = key;
    }
  }

  function route() {
    var raw = location.hash.replace(/^#\/?/, "");
    var key = "";
    try { key = decodeURIComponent(raw); } catch (error) { key = raw; }
    var program = PROGRAMS.filter(function (item) { return item.key === key; })[0];

    if (program) {
      renderProgram(program);
      window.scrollTo(0, 0);
    } else {
      renderHome();
      if (key && key !== "beranda") {
        requestAnimationFrame(function () { scrollToSection(key); });
      } else {
        window.scrollTo(0, 0);
      }
    }
    closePrograms();
  }

  if (head) {
    var onScroll = function () { head.classList.toggle("scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      nav.classList.toggle("open", !open);
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Buka menu navigasi" : "Tutup menu navigasi");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
  }

  if (modal) {
    modal.addEventListener("close", function () {
      document.documentElement.classList.remove("modal-open");
    });
    modal.addEventListener("click", function (event) {
      if (event.target !== modal) return;
      var rect = modal.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
        modal.close();
      }
    });
    if (modalGrid) modalGrid.innerHTML = PROGRAMS.map(modalCard).join("");
  }

  document.addEventListener("click", function (event) {
    var target = event.target;

    var scrollLink = target.closest("[data-scroll]");
    if (scrollLink) {
      event.preventDefault();
      closeNav();
      scrollToSection(scrollLink.getAttribute("data-scroll"));
      return;
    }

    var openButton = target.closest("[data-open-programs]");
    if (openButton) {
      event.preventDefault();
      closeNav();
      openPrograms();
      return;
    }

    var programLink = target.closest("[data-program-link]");
    if (programLink) {
      event.preventDefault();
      closeNav();
      closePrograms();
      goProgram(programLink.getAttribute("data-program-link"));
      return;
    }

    var homeLink = target.closest("[data-home-link]");
    if (homeLink) {
      event.preventDefault();
      closeNav();
      closePrograms();
      goHome();
      return;
    }

    var closeButton = target.closest("[data-close-modal]");
    if (closeButton) {
      event.preventDefault();
      closePrograms();
      return;
    }

    var printButton = target.closest("[data-print]");
    if (printButton) {
      event.preventDefault();
      window.print();
    }
  });

  window.addEventListener("hashchange", route);
  loadLiveStats();
  route();
})();
