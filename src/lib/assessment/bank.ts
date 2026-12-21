/* ============================================================
   Bank refleksi eksperimen Diriku — enam bagian singkat, bukan instrumen klinis tervalidasi
   (PRD §7 & §6.2). Dipadatkan dengan pendekatan ala psikolog:
   instrumen bentuk pendek — Big Five 10 butir buatan sendiri dan RIASEC satu butir per tipe,
   pilihan paksa sedikit, tanpa kolom teks opsional yang
   tidak terpakai. Butir disusun sendiri sebagai inspirasi
   kerangka ilmiah — bukan tes psikologi baku, bukan diagnosis.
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

export const BANK_VERSION = 2;

/** Skala seragam semua pernyataan setuju: 1 = kiri, 5 = kanan. */
const SCALE_1_5: Question["scaleLabels"] = ["Sangat tidak setuju", "Sangat setuju"];

export const BANK: Step[] = [
  /* ---------- 1. Minat, hobi & nilai (WAJIB) ---------- */
  {
    id: "minat",
    title: "Minat, hobi & nilai",
    subtitle: "Aktivitas yang bikin lupa waktu, dan hal yang kamu pegang.",
    minutes: 1,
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
        hint: "Pilih sampai lima. Ini minat yang kamu laporkan sendiri, bukan ukuran bakat objektif.",
        required: true,
        max: 5,
        options: [
          { value: "membaca", label: "Membaca" },
          { value: "menulis", label: "Menulis" },
          { value: "diskusi", label: "Berdiskusi & berdebat sehat" },
          { value: "desain", label: "Menggambar & desain" },
          { value: "musik", label: "Musik" },
          { value: "olahraga", label: "Olahraga" },
          { value: "teknologi", label: "Teknologi & coding" },
          { value: "memasak", label: "Memasak" },
          { value: "fotografi", label: "Fotografi & video" },
          { value: "mengajar", label: "Mengajar & membimbing" },
          { value: "jalan", label: "Jalan-jalan & petualangan" },
          { value: "film", label: "Film & cerita" },
        ],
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

  /* ---------- 2. Kepribadian (Big Five — bentuk pendek) ---------- */
  {
    id: "kepribadian",
    title: "Kepribadian",
    subtitle: "Lima dimensi besar — sepuluh ketukan singkat, jujur saja.",
    minutes: 1,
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
        scaleLabels: SCALE_1_5,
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
        scaleLabels: SCALE_1_5,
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
        scaleLabels: SCALE_1_5,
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
        scaleLabels: SCALE_1_5,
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
        scaleLabels: SCALE_1_5,
      },
    ],
  },

  /* ---------- 3. Minat karier (RIASEC) & kekuatan ---------- */
  {
    id: "karier",
    title: "Minat karier & kekuatan",
    subtitle: "Gaya aktivitasmu (RIASEC) dan tiga kekuatan utama.",
    minutes: 1,
    required: false,
    questions: [
      {
        id: "riasec_R",
        type: "scale",
        title: "Memperbaiki alat, berkebun, atau bekerja dengan tangan di lapangan.",
        scaleLabels: ["Tidak tertarik", "Sangat tertarik"],
      },
      {
        id: "riasec_I",
        type: "scale",
        title: "Menyelidiki sebab-sebab sesuatu dan memecahkan teka-teki analitis.",
        scaleLabels: ["Tidak tertarik", "Sangat tertarik"],
      },
      {
        id: "riasec_A",
        type: "scale",
        title: "Membuat karya, menulis, atau mendesain sesuatu yang baru.",
        scaleLabels: ["Tidak tertarik", "Sangat tertarik"],
      },
      {
        id: "riasec_S",
        type: "scale",
        title: "Membantu orang lain belajar, menyemangati, atau merawat.",
        scaleLabels: ["Tidak tertarik", "Sangat tertarik"],
      },
      {
        id: "riasec_E",
        type: "scale",
        title: "Memimpin tim, meyakinkan orang, atau membangun usaha.",
        scaleLabels: ["Tidak tertarik", "Sangat tertarik"],
      },
      {
        id: "riasec_C",
        type: "scale",
        title: "Menata data, mengatur detail, dan mengikuti prosedur yang rapi.",
        scaleLabels: ["Tidak tertarik", "Sangat tertarik"],
      },
      {
        id: "strengths",
        type: "multi",
        title: "Kekuatan mana yang paling terasa dirimu?",
        hint: "Pilih tiga untuk membantu refleksi kekuatan yang kamu rasakan.",
        max: 3,
        options: [
          { value: "ingin_tahu", label: "Rasa ingin tahu" },
          { value: "ketekunan", label: "Ketekunan" },
          { value: "kebaikan", label: "Kebaikan" },
          { value: "keberanian", label: "Keberanian" },
          { value: "kreativitas", label: "Kreativitas" },
          { value: "kepemimpinan", label: "Kepemimpinan" },
          { value: "empati", label: "Empati" },
          { value: "optimisme", label: "Optimisme" },
          { value: "disiplin", label: "Disiplin" },
          { value: "bangkit", label: "Bangkit dari kegagalan" },
        ],
      },
    ],
  },

  /* ---------- 4. Skrining singkat & minat karier terbuka ---------- */
  {
    id: "refleksi",
    title: "Refleksi diri & arah minat",
    subtitle: "Jawaban ini membantu bahan diskusi; bukan diagnosis atau tes baku.",
    minutes: 1,
    required: true,
    questions: [
      {
        id: "hobby_text",
        type: "text",
        title: "Hobi atau kegiatan apa yang paling kamu nikmati?",
        hint: "Boleh tulis beberapa, termasuk kegiatan yang ingin dicoba.",
        placeholder: "Misalnya: menggambar, merawat tanaman, mengutak-atik komputer…",
      },
      {
        id: "dream_job",
        type: "text",
        title: "Pekerjaan atau bidang impianmu apa?",
        hint: "Tulis bebas; tidak harus sudah yakin atau realistis saat ini.",
        placeholder: "Misalnya: dokter hewan, animator, pengusaha kuliner…",
      },
      {
        id: "low_interest_2w",
        type: "single",
        title: "Dalam dua minggu terakhir, seberapa sering kamu kehilangan minat atau kesenangan melakukan sesuatu?",
        hint: "Pertanyaan skrining singkat bergaya PHQ-2; bukan diagnosis. Pilih frekuensi yang paling mendekati.",
        options: [
          { value: "0", label: "Tidak pernah" },
          { value: "1", label: "Beberapa hari" },
          { value: "2", label: "Lebih dari separuh hari" },
          { value: "3", label: "Hampir setiap hari" },
        ],
      },
      {
        id: "low_mood_2w",
        type: "single",
        title: "Dalam dua minggu terakhir, seberapa sering kamu merasa sedih, murung, atau putus asa?",
        hint: "Pertanyaan skrining singkat bergaya PHQ-2; bukan diagnosis. Pilih frekuensi yang paling mendekati.",
        options: [
          { value: "0", label: "Tidak pernah" },
          { value: "1", label: "Beberapa hari" },
          { value: "2", label: "Lebih dari separuh hari" },
          { value: "3", label: "Hampir setiap hari" },
        ],
      },
    ],
  },

  /* ---------- 4. Kondisi emosi & pola kebiasaan ---------- */
  {
    id: "emosi",
    title: "Kondisi emosi & pola",
    subtitle: "Gambaran ringan tentang kondisimu belakangan ini — bukan diagnosis.",
    minutes: 0.5,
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
    ],
  },

  /* ---------- 5. Hambatan, alasan & kesiapan (WAJIB) ---------- */
  {
    id: "hambatan",
    title: "Hambatan & alasan terbesar",
    subtitle: "Jujur saja di sini — tidak ada jawaban yang salah.",
    minutes: 1,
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
        id: "motivation",
        type: "single",
        title: "Apa yang paling memantikmu bertahan?",
        hint: "Satu gaya motivasi yang paling terasa padamu.",
        required: true,
        options: [
          { value: "tujuan", label: "Tujuan besar di depan mata" },
          { value: "bukti", label: "Bukti pada diri sendiri" },
          { value: "dukungan", label: "Dukungan orang lain" },
          { value: "hadiah", label: "Hadiah & hasil kecil" },
          { value: "bersalah", label: "Agar tidak mengecewakan" },
        ],
      },
      {
        id: "ready",
        type: "scale",
        title: "Saya siap memulai perubahan mulai minggu ini.",
        required: true,
        scaleLabels: SCALE_1_5,
      },
      {
        id: "confident",
        type: "scale",
        title: "Saya yakin bisa menjaga perubahan ini.",
        required: true,
        scaleLabels: SCALE_1_5,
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
