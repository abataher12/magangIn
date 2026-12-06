/* Data simulasi lowongan magang (pengganti backend) */
window.MI = window.MI || {};

(function () {
  /* Tanggal deadline bergulir agar demo tidak pernah kedaluwarsa */
  function inDays(n) {
    var d = new Date(); d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  var A_UIUX = "avatar-uiux.png";
  var A_FE = "avatar-frontend.png";
  var A_DATA = "avatar-data.png";

  var defaultBenefits = [
    "Uang saku kompetitif",
    "Jadwal fleksibel menyesuaikan kuliah",
    "Mentoring langsung dari mentor berpengalaman",
    "Sertifikat magang resmi perusahaan",
    "Peluang konversi menjadi karyawan tetap"
  ];

  MI.jobs = [
    {
      id: 1, title: "UI/UX Designer Intern", company: "TechCorp Indonesia", avatar: A_UIUX,
      flex: "Fleksibel", mode: "Remote", location: "Remote", deadline: inDays(14),
      majors: ["Teknik Informatika", "Sistem Informasi", "Desain Komunikasi Visual"],
      about: "TechCorp Indonesia mencari UI/UX Designer Intern yang kreatif dan bersemangat untuk bergabung dalam tim produk kami. Kamu akan terlibat dalam seluruh proses desain dari riset pengguna hingga prototyping.",
      responsibilities: [
        "Merancang wireframe, mockup, dan prototipe UI yang interaktif",
        "Melakukan user research dan usability testing",
        "Berkolaborasi dengan developer untuk implementasi desain",
        "Membuat dan memelihara design system dan style guide",
        "Menganalisis feedback pengguna untuk meningkatkan pengalaman produk"
      ],
      requirements: [
        "Mahasiswa aktif S1 semester 4 ke atas (semua jurusan)",
        "Memiliki portofolio desain UI/UX (minimal 2 proyek)",
        "Menguasai Figma atau Adobe XD",
        "Memahami prinsip desain visual dan UX dasar",
        "Komunikatif dan mampu bekerja dalam tim"
      ],
      benefits: [
        "Uang saku kompetitif Rp 1.5 – 3 juta/bulan",
        "Jadwal fleksibel menyesuaikan kuliah",
        "Mentoring langsung dari Senior Designer",
        "Sertifikat magang resmi perusahaan",
        "Peluang konversi menjadi karyawan tetap"
      ]
    },
    {
      id: 2, title: "Frontend Developer", company: "StartupID", avatar: A_FE,
      flex: "Part Time", mode: "Hybrid", location: "Hybrid – Jakarta", deadline: inDays(21),
      majors: ["Teknik Informatika", "Sistem Informasi"],
      about: "StartupID mencari Frontend Developer magang yang antusias untuk membangun antarmuka web yang cepat, responsif, dan mudah digunakan bersama tim produk kami.",
      responsibilities: [
        "Mengembangkan antarmuka web menggunakan HTML, CSS, dan JavaScript",
        "Menerjemahkan desain Figma menjadi komponen yang responsif",
        "Berkolaborasi dengan tim backend untuk integrasi API",
        "Melakukan code review dan menjaga kualitas kode",
        "Mengoptimalkan performa dan aksesibilitas aplikasi"
      ],
      requirements: [
        "Mahasiswa aktif S1 semester 4 ke atas jurusan IT",
        "Menguasai HTML, CSS, dan JavaScript dasar",
        "Familiar dengan Git dan framework seperti Bootstrap atau React",
        "Mampu bekerja dalam tim dan menepati tenggat",
        "Memiliki portofolio atau proyek pribadi"
      ],
      benefits: [
        "Uang saku Rp 1.5 – 2.5 juta/bulan",
        "Jam kerja part time menyesuaikan jadwal kuliah",
        "Mentoring langsung dari Senior Developer",
        "Sertifikat magang resmi perusahaan",
        "Peluang konversi menjadi karyawan tetap"
      ]
    },
    {
      id: 3, title: "Data Analyst Intern", company: "DataMind Analytics", avatar: A_DATA,
      flex: "Weekend", mode: "Onsite", location: "Onsite – Bandung", deadline: inDays(28),
      majors: ["Teknik Informatika", "Sistem Informasi", "Statistika"],
      about: "DataMind Analytics membuka kesempatan magang akhir pekan bagi mahasiswa yang tertarik pada dunia data. Kamu akan membantu tim mengolah, memvisualisasikan, dan menafsirkan data bisnis klien.",
      responsibilities: [
        "Membersihkan dan mengolah dataset dari berbagai sumber",
        "Membuat dashboard dan visualisasi data",
        "Menyusun laporan analisis untuk tim dan klien",
        "Membantu membangun model prediksi sederhana",
        "Mendokumentasikan proses dan temuan analisis"
      ],
      requirements: [
        "Mahasiswa aktif S1 semester 4 ke atas",
        "Menguasai Excel dan dasar SQL atau Python",
        "Memahami konsep statistika dasar",
        "Teliti, analitis, dan komunikatif",
        "Bersedia onsite pada akhir pekan di Bandung"
      ],
      benefits: [
        "Uang saku Rp 1.5 – 2 juta/bulan",
        "Jadwal akhir pekan, tidak bentrok dengan kuliah",
        "Mentoring langsung dari Senior Data Analyst",
        "Sertifikat magang resmi perusahaan",
        "Peluang konversi menjadi karyawan tetap"
      ]
    },
    {
      id: 4, title: "Backend Developer Intern", company: "CloudNusa", avatar: A_FE,
      flex: "Full Time", mode: "Onsite", location: "Onsite – Jakarta", deadline: inDays(35),
      majors: ["Teknik Informatika", "Sistem Informasi"],
      about: "CloudNusa mencari Backend Developer Intern untuk membantu membangun layanan API yang andal dan aman untuk produk cloud kami.",
      responsibilities: [
        "Membangun dan memelihara REST API",
        "Merancang skema database dan query yang efisien",
        "Menulis unit test dan dokumentasi API",
        "Berkolaborasi dengan tim frontend dan DevOps",
        "Memantau dan memperbaiki bug pada layanan produksi"
      ],
      requirements: [
        "Mahasiswa aktif S1 semester 5 ke atas jurusan IT",
        "Menguasai salah satu bahasa: Node.js, Java, atau Python",
        "Memahami konsep database relasional",
        "Familiar dengan Git",
        "Bersedia magang full time"
      ],
      benefits: defaultBenefits
    },
    {
      id: 5, title: "Digital Marketing Intern", company: "BrandWave", avatar: A_UIUX,
      flex: "Part Time", mode: "Remote", location: "Remote", deadline: inDays(42),
      majors: ["Manajemen", "Ilmu Komunikasi", "Teknik Informatika"],
      about: "BrandWave mencari Digital Marketing Intern yang kreatif untuk membantu merencanakan dan menjalankan kampanye pemasaran digital klien.",
      responsibilities: [
        "Menyusun kalender konten media sosial",
        "Membantu menjalankan iklan digital",
        "Menganalisis performa kampanye",
        "Riset tren dan kompetitor",
        "Berkoordinasi dengan tim kreatif"
      ],
      requirements: [
        "Mahasiswa aktif S1 semua jurusan",
        "Aktif dan paham media sosial",
        "Kemampuan menulis yang baik",
        "Terbiasa memakai Canva atau tools desain sejenis",
        "Mampu bekerja mandiri secara remote"
      ],
      benefits: defaultBenefits
    },
    {
      id: 6, title: "Mobile Developer Intern", company: "AppForge Studio", avatar: A_DATA,
      flex: "Weekend", mode: "Hybrid", location: "Hybrid – Bandung", deadline: inDays(50),
      majors: ["Teknik Informatika", "Sistem Informasi"],
      about: "AppForge Studio membuka magang akhir pekan untuk Mobile Developer yang ingin belajar membangun aplikasi Android dan iOS lintas platform.",
      responsibilities: [
        "Mengembangkan fitur aplikasi mobile",
        "Mengimplementasikan desain UI dari tim desain",
        "Integrasi aplikasi dengan REST API",
        "Menguji aplikasi di berbagai perangkat",
        "Memperbaiki bug dan meningkatkan performa"
      ],
      requirements: [
        "Mahasiswa aktif S1 semester 4 ke atas jurusan IT",
        "Mengenal Flutter, React Native, atau Kotlin",
        "Memahami dasar pemrograman berorientasi objek",
        "Mau belajar dan terbuka terhadap masukan",
        "Tersedia pada akhir pekan"
      ],
      benefits: defaultBenefits
    },
    {
      id: 7, title: "Content Writer Intern", company: "KataKita Media", avatar: A_UIUX,
      flex: "Fleksibel", mode: "Remote", location: "Remote", deadline: inDays(58),
      majors: ["Ilmu Komunikasi", "Sastra Indonesia", "Manajemen"],
      about: "KataKita Media mencari Content Writer Intern yang gemar menulis untuk memproduksi artikel dan naskah konten yang informatif dan menarik.",
      responsibilities: [
        "Menulis artikel blog dan naskah konten sosial media",
        "Melakukan riset topik dan kata kunci",
        "Menyunting dan memeriksa tulisan",
        "Berkoordinasi dengan tim desain",
        "Memenuhi jadwal publikasi"
      ],
      requirements: [
        "Mahasiswa aktif S1 semua jurusan",
        "Kemampuan menulis bahasa Indonesia yang baik",
        "Memahami dasar SEO menjadi nilai tambah",
        "Disiplin terhadap tenggat",
        "Memiliki contoh tulisan"
      ],
      benefits: defaultBenefits
    },
    {
      id: 8, title: "Business Analyst Intern", company: "FinEdge Consulting", avatar: A_DATA,
      flex: "Full Time", mode: "Hybrid", location: "Hybrid – Jakarta", deadline: inDays(66),
      majors: ["Sistem Informasi", "Manajemen", "Akuntansi"],
      about: "FinEdge Consulting mencari Business Analyst Intern untuk membantu tim konsultan menganalisis proses bisnis dan menyusun rekomendasi bagi klien.",
      responsibilities: [
        "Mengumpulkan dan menganalisis kebutuhan bisnis",
        "Menyusun dokumentasi proses bisnis",
        "Membuat laporan dan presentasi untuk klien",
        "Membantu analisis data keuangan",
        "Berkoordinasi lintas tim"
      ],
      requirements: [
        "Mahasiswa aktif S1 semester 5 ke atas",
        "Mahir Excel dan PowerPoint",
        "Kemampuan analitis dan komunikasi baik",
        "Memahami proses bisnis dasar",
        "Bersedia magang full time"
      ],
      benefits: defaultBenefits
    },
    {
      id: 9, title: "Graphic Designer Intern", company: "Kreasi Visual", avatar: A_UIUX,
      flex: "Fleksibel", mode: "Remote", location: "Remote", deadline: inDays(75),
      majors: ["Desain Komunikasi Visual", "Teknik Informatika"],
      about: "Kreasi Visual mencari Graphic Designer Intern untuk membantu memproduksi materi visual brand, kampanye, dan media sosial klien.",
      responsibilities: [
        "Membuat desain poster, banner, dan konten sosial media",
        "Mengembangkan identitas visual brand",
        "Menyiapkan aset untuk cetak dan digital",
        "Berkolaborasi dengan tim konten",
        "Menerima dan mengerjakan revisi dengan baik"
      ],
      requirements: [
        "Mahasiswa aktif S1 semua jurusan",
        "Menguasai Adobe Illustrator/Photoshop atau Figma",
        "Memiliki portofolio desain",
        "Kreatif dan detail",
        "Mampu mengatur waktu secara mandiri"
      ],
      benefits: defaultBenefits
    },
    {
      id: 10, title: "QA Tester Intern", company: "TestLab Indonesia", avatar: A_FE,
      flex: "Part Time", mode: "Remote", location: "Remote", deadline: inDays(85),
      majors: ["Teknik Informatika", "Sistem Informasi"],
      about: "TestLab Indonesia mencari QA Tester Intern untuk memastikan kualitas produk perangkat lunak melalui pengujian manual dan otomatis.",
      responsibilities: [
        "Menyusun dan menjalankan skenario pengujian",
        "Melaporkan bug secara jelas dan terstruktur",
        "Melakukan regression testing",
        "Belajar menulis automation test dasar",
        "Berkoordinasi dengan developer"
      ],
      requirements: [
        "Mahasiswa aktif S1 jurusan IT",
        "Teliti dan sistematis",
        "Memahami siklus pengembangan perangkat lunak",
        "Mengenal tools seperti Postman atau Selenium menjadi nilai tambah",
        "Komunikasi tertulis baik"
      ],
      benefits: defaultBenefits
    },
    {
      id: 11, title: "HR Intern", company: "TalentHub", avatar: A_DATA,
      flex: "Weekend", mode: "Onsite", location: "Onsite – Jakarta", deadline: inDays(95),
      majors: ["Manajemen", "Psikologi"],
      about: "TalentHub membuka magang akhir pekan di bidang sumber daya manusia untuk membantu proses rekrutmen dan administrasi karyawan.",
      responsibilities: [
        "Membantu screening CV kandidat",
        "Menjadwalkan wawancara",
        "Mengelola administrasi dan data karyawan",
        "Membantu menyiapkan materi onboarding",
        "Mendukung kegiatan employer branding"
      ],
      requirements: [
        "Mahasiswa aktif S1 semester 4 ke atas",
        "Komunikatif dan ramah",
        "Rapi dalam administrasi",
        "Mahir Microsoft Office",
        "Tersedia pada akhir pekan"
      ],
      benefits: defaultBenefits
    },
    {
      id: 12, title: "Cyber Security Intern", company: "SecureNet", avatar: A_FE,
      flex: "Full Time", mode: "Onsite", location: "Onsite – Bandung", deadline: inDays(110),
      majors: ["Teknik Informatika", "Sistem Informasi"],
      about: "SecureNet mencari Cyber Security Intern untuk belajar langsung memantau, menganalisis, dan menangani ancaman keamanan pada infrastruktur klien.",
      responsibilities: [
        "Memantau log dan peringatan keamanan",
        "Membantu vulnerability assessment dasar",
        "Menyusun laporan temuan keamanan",
        "Mempelajari praktik hardening sistem",
        "Mendukung tim dalam penanganan insiden"
      ],
      requirements: [
        "Mahasiswa aktif S1 semester 5 ke atas jurusan IT",
        "Memahami dasar jaringan dan sistem operasi",
        "Familiar dengan Linux",
        "Etika dan integritas tinggi",
        "Bersedia magang full time"
      ],
      benefits: defaultBenefits
    }
  ];

  MI.majors = [
    "Teknik Informatika", "Sistem Informasi", "Desain Komunikasi Visual", "Manajemen",
    "Akuntansi", "Ilmu Komunikasi", "Statistika", "Psikologi", "Sastra Indonesia"
  ];
})();
