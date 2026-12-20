/* ============================================================
   Bank asesmen Diriku — 6 sesi pendek (PRD §7 & §6.2)
   Butir disusun sendiri sebagai inspirasi kerangka ilmiah
   (Big Five OCEAN, RIASEC/Holland, kekuatan karakter, nilai).
   Bukan tes psikologi baku — lihat disclaimer di tiap sesi.
   ============================================================ */

export type QuestionType =
  | "scale"
  | "multi"
  | "single"
  | "order"
  | "text"
  | "time"
  | "days";

export interface Choice {
  value: string;
  label: string;
  sub?: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  hint?: string;
  required?: boolean;
  /** multi: batas pilihan; order: wajib pilih tepat sebanyak ini */
  max?: number;
  minChars?: number;
  placeholder?: string;
  options?: Choice[];
  scaleLabels?: [string, string]; // ujung kiri & kanan
}

export interface Step {
  id: string;
  title: string;
  subtitle: string;
  minutes: number;
  required: boolean;
  questions: Question[];
}

export const BANK_VERSION = 1;

const SCALE_1_5: Question["scaleLabels"] = ["Sangat tidak setuju", "Sangat setuju"];

export const BANK: Step[] = [
  /* ---------- 1. Minat, hobi & nilai (WAJIB) ---------- */
  {
    id: "minat",
    title: "Minat, hobi & nilai",
    subtitle: "Aktivitas yang bikin lupa waktu, dan hal yang kamu pegang.",
    minutes: 3,
    required: true,
    questions: [
      {
        id: "change_areas",
        type: "multi",
        title: "Area apa yang ingin kamu ubah?",
        hint: "Pilih satu sampai empat. Ini jadi fokus pendampinganmu.",
        required: true,
        max: 4,
        options: [
          { value: "disiplin_belajar", label: "Disiplin belajar" },
          { value: "olahraga", label: "Olahraga & kesehatan" },
          { value: "karier", label: "Karier & studi" },
          { value: "keuangan", label: "Keuangan" },
          { value: "sosial", label: "Hubungan sosial" },
          { value: "mental", label: "Kesehatan mental & tidur" },
          { value: "kreativitas", label: "Kreativitas" },
          { value: "digital", label: "Kebiasaan digital (gadget)" },
        ],
      },
      {
        id: "interests",
        type: "multi",
        title: "Aktivitas mana yang bikin kamu lupa waktu?",
        hint: "Pilih sampai enam.",
        required: true,
        max: 6,
        options: [
          { value: "membaca", label: "Membaca" },
          { value: "menulis", label: "Menulis" },
          { value: "diskusi", label: "Berdiskusi & berdebat sehat" },
          { value: "desain", label: "Menggambar & desain" },
          { value: "musik", label: "Musik" },
          { value: "olahraga", label: "Olahraga" },
          { value: "teknologi", label: "Teknologi & coding" },
          { value: "memasak", label: "Memasak" },
          { value: "berkebun", label: "Berkebun" },
          { value: "fotografi", label: "Fotografi & video" },
          { value: "bisnis", label: "Berjualan & bisnis" },
          { value: "meneliti", label: "Meneliti & mengulik" },
          { value: "mengajar", label: "Mengajar & membimbing" },
          { value: "jalan", label: "Jalan-jalan & petualangan" },
          { value: "organisasi", label: "Berorganisasi" },
          { value: "film", label: "Film & cerita" },
          { value: "refleksi", label: "Meditasi & refleksi diri" },
          { value: "game", label: "Bermain game" },
        ],
      },
      {
        id: "interest_topics",
        type: "text",
        title: "Topik apa yang paling ingin kamu dalami tahun ini?",
        hint: "Satu atau dua kalimat sudah cukup.",
        placeholder: "Mis. psikologi perilaku, desain produk, atau bahasa Jepang…",
      },
      {
        id: "values",
        type: "order",
        title: "Urutkan lima nilai yang paling kamu pegang",
        hint: "Ketuk untuk memilih — urutan pilihanmu jadi prioritas.",
        required: true,
        max: 5,
        options: [
          { value: "kebebasan", label: "Kebebasan" },
          { value: "keluarga", label: "Keluarga" },
          { value: "prestasi", label: "Prestasi" },
          { value: "kesehatan", label: "Kesehatan" },
          { value: "keamanan", label: "Keamanan finansial" },
          { value: "tumbuh", label: "Pertumbuhan diri" },
          { value: "koneksi", label: "Koneksi sosial" },
          { value: "kreativitas", label: "Kreativitas" },
          { value: "kontribusi", label: "Kontribusi sosial" },
          { value: "disiplin", label: "Kedisiplinan" },
          { value: "kedamaian", label: "Kedamaian batin" },
          { value: "petualangan", label: "Petualangan" },
        ],
      },
    ],
  },

  /* ---------- 2. Kepribadian (Big Five) ---------- */
  {
    id: "kepribadian",
    title: "Kepribadian",
    subtitle: "Lima dimensi besar — lima menit, jujur saja.",
    minutes: 5,
    required: false,
    questions: [
      {
        id: "o1",
        type: "scale",
        title: "Saya senang mencoba hal baru yang belum pernah saya coba.",
        scaleLabels: SCALE_1_5,
      },
      {
        id: "o2r",
        type: "scale",
        title: "Saya lebih suka rutinitas yang sudah terbukti daripada ide baru.",
        scaleLabels: ["Sangat setuju", "Sangat tidak setuju"],
      },
      {
        id: "c1",
        type: "scale",
        title: "Saya menyelesaikan apa yang saya mulai, meski tidak menyenangkan.",
        scaleLabels: SCALE_1_5,
      },
      {
        id: "c2r",
        type: "scale",
        title: "Saya sering menunda pekerjaan sampai mendekati tenggat.",
        scaleLabels: ["Sangat setuju", "Sangat tidak setuju"],
      },
      {
        id: "e1",
        type: "scale",
        title: "Saya mendapat energi saat bertemu banyak orang baru.",
        scaleLabels: SCALE_1_5,
      },
      {
        id: "e2r",
        type: "scale",
        title: "Sendirian mengisi ulang tenaga saya lebih baik daripada ramai.",
        scaleLabels: ["Sangat setuju", "Sangat tidak setuju"],
      },
      {
        id: "a1",
        type: "scale",
        title: "Saya mudah memaafkan dan melihat sisi baik orang lain.",
        scaleLabels: SCALE_1_5,
      },
      {
        id: "a2r",
        type: "scale",
        title: "Saya cepat menilai ketika orang lain tidak berlaku adil.",
        scaleLabels: ["Sangat setuju", "Sangat tidak setuju"],
      },
      {
        id: "s1",
        type: "scale",
        title: "Saya tetap tenang saat rencana tiba-tiba berubah.",
        scaleLabels: SCALE_1_5,
      },
      {
        id: "s2r",
        type: "scale",
        title: "Hal kecil bisa membuat saya stres berhari-hari.",
        scaleLabels: ["Sangat setuju", "Sangat tidak setuju"],
      },
    ],
  },

  /* ---------- 3. Minat karier (RIASEC) & kekuatan ---------- */
  {
    id: "karier",
    title: "Minat karier & kekuatan",
    subtitle: "Gaya aktivitasmu (RIASEC) dan lima kekuatan utama.",
    minutes: 5,
    required: false,
    questions: [
      {
        id: "riasec_R",
        type: "scale",
        title: "Memperbaiki alat, berkebun, atau bekerja dengan tangan di lapangan.",
        hint: "Seberapa tertarik kamu pada aktivitas seperti ini?",
        scaleLabels: ["Tidak tertarik", "Sangat tertarik"],
      },
      {
        id: "riasec_I",
        type: "scale",
        title: "Menyelidiki sebab-sebab sesuatu dan memecahkan teka-teki analitis.",
        hint: "Seberapa tertarik kamu pada aktivitas seperti ini?",
        scaleLabels: ["Tidak tertarik", "Sangat tertarik"],
      },
      {
        id: "riasec_A",
        type: "scale",
        title: "Membuat karya, menulis, atau mendesain sesuatu yang baru.",
        hint: "Seberapa tertarik kamu pada aktivitas seperti ini?",
        scaleLabels: ["Tidak tertarik", "Sangat tertarik"],
      },
      {
        id: "riasec_S",
        type: "scale",
        title: "Membantu orang lain belajar, menyemangati, atau merawat.",
        hint: "Seberapa tertarik kamu pada aktivitas seperti ini?",
        scaleLabels: ["Tidak tertarik", "Sangat tertarik"],
      },
      {
        id: "riasec_E",
        type: "scale",
        title: "Memimpin tim, meyakinkan orang, atau membangun usaha.",
        hint: "Seberapa tertarik kamu pada aktivitas seperti ini?",
        scaleLabels: ["Tidak tertarik", "Sangat tertarik"],
      },
      {
        id: "riasec_C",
        type: "scale",
        title: "Menata data, mengatur detail, dan mengikuti prosedur yang rapi.",
        hint: "Seberapa tertarik kamu pada aktivitas seperti ini?",
        scaleLabels: ["Tidak tertarik", "Sangat tertarik"],
      },
      {
        id: "strengths",
        type: "multi",
        title: "Kekuatan mana yang paling terasa dirimu?",
        hint: "Pilih lima — ini yang akan dipakai AI untuk membangun jadwalmu.",
        max: 5,
        options: [
          { value: "ingin_tahu", label: "Rasa ingin tahu" },
          { value: "ketekunan", label: "Ketekunan" },
          { value: "kebaikan", label: "Kebaikan" },
          { value: "keberanian", label: "Keberanian" },
          { value: "kreativitas", label: "Kreativitas" },
          { value: "kepemimpinan", label: "Kepemimpinan" },
          { value: "humor", label: "Humor" },
          { value: "apresiasi", label: "Apresiasi keindahan" },
          { value: "pengampunan", label: "Pengampunan" },
          { value: "bangkit", label: "Bangkit dari kegagalan" },
          { value: "empati", label: "Empati" },
          { value: "optimisme", label: "Optimisme" },
          { value: "disiplin", label: "Disiplin" },
          { value: "penghargaan", label: "Menghargai orang lain" },
        ],
      },
    ],
  },

  /* ---------- 4. Kondisi emosi & pola kebiasaan ---------- */
  {
    id: "emosi",
    title: "Kondisi emosi & pola",
    subtitle: "Gambaran ringan tentang kondisimu belakangan ini — bukan diagnosis.",
    minutes: 3,
    required: false,
    questions: [
      {
        id: "mood",
        type: "scale",
        title: "Belakangan ini, perasaan saya…",
        scaleLabels: ["Sangat berat", "Sangat baik"],
      },
      {
        id: "energy",
        type: "scale",
        title: "Energi saya sehari-hari…",
        scaleLabels: ["Hampir selalu habis", "Penuh"],
      },
      {
        id: "sleep",
        type: "scale",
        title: "Kualitas tidur saya…",
        scaleLabels: ["Buruk", "Nyenjak & pulih"],
      },
      {
        id: "stress",
        type: "scale",
        title: "Tingkat stres saya…",
        scaleLabels: ["Tenang", "Sangat tinggi"],
      },
      {
        id: "peak",
        type: "single",
        title: "Kapan kamu paling bersemangat?",
        required: true,
        options: [
          { value: "pagi", label: "Pagi hari", sub: "05.00–10.00" },
          { value: "siang", label: "Siang hari", sub: "10.00–14.00" },
          { value: "sore", label: "Sore hari", sub: "14.00–18.00" },
          { value: "malam", label: "Malam hari", sub: "18.00–24.00" },
        ],
      },
      {
        id: "procrastinate",
        type: "multi",
        title: "Apa pemicu kamu menunda?",
        hint: "Pilih sampai tiga.",
        max: 3,
        options: [
          { value: "banyak", label: "Pekerjaan menumpuk" },
          { value: "bingung", label: "Tidak tahu mulai dari mana" },
          { value: "sempurna", label: "Takut hasilnya tidak sempurna" },
          { value: "lelah", label: "Lelah fisik" },
          { value: "gadget", label: "Notifikasi & gadget" },
          { value: "suasana", label: "Suasana tidak kondusif" },
          { value: "mood", label: "Mood rendah" },
        ],
      },
      {
        id: "energy_note",
        type: "text",
        title: "Kapan biasanya tenagamu paling cepat habis?",
        placeholder: "Mis. setelah makan siang, atau jam 21.00…",
      },
    ],
  },

  /* ---------- 5. Hambatan & alasan terbesar (WAJIB) ---------- */
  {
    id: "hambatan",
    title: "Hambatan & alasan terbesar",
    subtitle: "Jujur saja di sini — tidak ada jawaban yang salah.",
    minutes: 3,
    required: true,
    questions: [
      {
        id: "barriers",
        type: "multi",
        title: "Apa yang paling sering membuatmu berhenti sebelumnya?",
        hint: "Pilih sampai tiga.",
        required: true,
        max: 3,
        options: [
          { value: "malas_awal", label: "Malas di menit-menit pertama" },
          { value: "lupa", label: "Lupa / keburu sibuk" },
          { value: "berat", label: "Target terlalu berat" },
          { value: "motivasi", label: "Motivasi hilang setelah beberapa hari" },
          { value: "tagih", label: "Tidak ada yang menagih" },
          { value: "lingkungan", label: "Lingkungan tidak mendukung" },
          { value: "hasil", label: "Tidak melihat hasil cepat" },
        ],
      },
      {
        id: "why",
        type: "text",
        title: "Tulis alasan terbesarmu berubah",
        hint: "Kenapa ini penting bagimu? Kalimat ini akan kembali kepadamu saat semangat menurun.",
        required: true,
        minChars: 15,
        placeholder:
          "Mis. Aku ingin lulus tepat waktu dan tidak lagi mengecewakan orang tuaku…",
      },
      {
        id: "ifthen",
        type: "text",
        title: "Rencana jika…maka (opsional)",
        hint: "Pola: “Jika [hambatan] terjadi, maka saya akan [aksi kecil]”.",
        placeholder: "Jika malas muncul, maka saya akan mulai 2 menit dulu.",
      },
      {
        id: "before_quit",
        type: "text",
        title: "Kenapa dulu kamu berhenti? (opsional)",
        placeholder: "Ceritakan singkat — ini membantu AI tidak mengulang pola yang sama.",
      },
    ],
  },

  /* ---------- 6. Batasan jadwal ---------- */
  {
    id: "batasan",
    title: "Batasan jadwal",
    subtitle: "Agar jadwal yang disusun muat di hidup nyata.",
    minutes: 2,
    required: false,
    questions: [
      {
        id: "wake",
        type: "time",
        title: "Jam kamu biasanya bangun?",
        placeholder: "06:30",
      },
      {
        id: "sleep_time",
        type: "time",
        title: "Jam kamu ingin tidur?",
        placeholder: "22:30",
      },
      {
        id: "busy_days",
        type: "days",
        title: "Hari apa yang paling sibuk?",
        hint: "Ketuk untuk memilih.",
      },
      {
        id: "fixed",
        type: "multi",
        title: "Jam tetap apa yang wajib ada?",
        hint: "Boleh lebih dari satu.",
        max: 5,
        options: [
          { value: "kuliah", label: "Kuliah" },
          { value: "kerja", label: "Kerja" },
          { value: "les", label: "Kelas / les tambahan" },
          { value: "olahraga", label: "Olahraga rutin" },
          { value: "ibadah", label: "Ibadah" },
          { value: "commute", label: "Perjalanan (commute)" },
          { value: "none", label: "Tidak ada — fleksibel" },
        ],
      },
      {
        id: "free_hours",
        type: "single",
        title: "Rata-rata jam bebas per hari?",
        options: [
          { value: "lt2", label: "Kurang dari 2 jam" },
          { value: "2_4", label: "2–4 jam" },
          { value: "4_6", label: "4–6 jam" },
          { value: "gt6", label: "Lebih dari 6 jam" },
        ],
      },
    ],
  },
];

export const TOTAL_MINUTES = BANK.reduce((sum, s) => sum + s.minutes, 0);

export function stepAnswered(
  step: Step,
  answers: Record<string, unknown>
): boolean {
  const requireds = step.questions.filter((q) => q.required);
  return requireds.every((q) => {
    const a = answers[q.id];
    if (q.type === "text") {
      return typeof a === "string" && a.trim().length >= (q.minChars ?? 1);
    }
    if (q.type === "multi" || q.type === "order") return Array.isArray(a) && a.length > 0;
    if (q.type === "days") return Array.isArray(a) && a.length > 0;
    return a !== undefined && a !== null && a !== "";
  });
}
