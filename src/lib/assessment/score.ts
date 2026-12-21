import type {
  AnswerValue,
  AssessmentResult,
  BigFive,
  Riasec,
} from "@/lib/types";

const num = (a: AnswerValue | undefined): number =>
  typeof a === "number" ? a : Number(a) || 0;

const str = (a: AnswerValue | undefined): string =>
  typeof a === "string" ? a : "";

const arr = (a: AnswerValue | undefined): string[] =>
  Array.isArray(a) ? a.map(String) : [];

/** Skala 1..5 → 0..100. */
const pct5 = (v: number) => Math.round(((v - 1) / 4) * 100);

/**
 * Gabungkan satu item langsung + satu item terbalik.
 * Skala seragam (1 = sangat tidak setuju … 5 = sangat setuju):
 * pada item terbalik, makin tinggi nilai = makin setuju dengan
 * pernyataan kebalikan, jadi nilainya dibalik (6 − v) dulu.
 */
function dim(answers: Record<string, AnswerValue>, direct: string, reverse: string): number {
  const d = num(answers[direct]);
  const rRaw = num(answers[reverse]);
  const values: number[] = [];
  if (d > 0) values.push(d);
  if (rRaw > 0) values.push(6 - rRaw);
  if (values.length === 0) return 50;
  const avg = values.reduce((s, v) => s + v, 0) / values.length;
  return pct5(avg);
}

const RIASEC_LABELS: Record<keyof Riasec, string> = {
  R: "Realistis — tangan, alat, alam",
  I: "Investigatif — riset & analisis",
  A: "Artistik — karya & ekspresi",
  S: "Sosial — membantu & mengajar",
  E: "Enterprising — memimpin & meyakinkan",
  C: "Konvensional — tertata & detail",
};

const RIASEC_FIELDS: Record<string, string[]> = {
  R: ["teknik", "pertanian", "kesehatan fisik", "craft"],
  I: ["riset", "data & analisis", "teknologi", "kedokteran"],
  A: ["desain", "penulisan", "media", "seni pertunjukan"],
  S: ["pengajaran", "konseling", "kesehatan", "layanan publik"],
  E: ["wirausaha", "penjualan", "manajemen", "hukum & politik"],
  C: ["akuntansi", "administrasi", "logistik", "perbankan"],
};

export function scoreAssessment(
  answers: Record<string, AnswerValue>
): AssessmentResult {
  /* --- Big Five --- */
  const bigFive: BigFive = {
    openness: dim(answers, "o1", "o2r"),
    conscientiousness: dim(answers, "c1", "c2r"),
    extraversion: dim(answers, "e1", "e2r"),
    agreeableness: dim(answers, "a1", "a2r"),
    stability: dim(answers, "s1", "s2r"),
  };

  /* --- RIASEC --- */
  const riasec = {} as Riasec;
  (["R", "I", "A", "S", "E", "C"] as (keyof Riasec)[]).forEach((k) => {
    const v = num(answers[`riasec_${k}`]);
    riasec[k] = v > 0 ? pct5(v) : 30; // tidak dijawab → netral rendah
  });
  const riasecCode = (["R", "I", "A", "S", "E", "C"] as (keyof Riasec)[])
    .sort((a, b) => riasec[b] - riasec[a])
    .slice(0, 3)
    .join("");

  /* --- Emosi --- */
  const mood = num(answers.mood) || 3;
  const energy = num(answers.energy) || 3;
  const sleep = num(answers.sleep) || 3;
  const stress = num(answers.stress) || 3;
  // Ambang PHQ-2 >=3 adalah penanda skrining untuk tindak lanjut, bukan diagnosis.
  const frequency = (id: string): number | null => {
    const value = Number(answers[id]);
    return Number.isInteger(value) && value >= 0 && value <= 3 ? value : null;
  };
  const interestFrequency = frequency("low_interest_2w");
  const moodFrequency = frequency("low_mood_2w");
  const depressionScreenScore = (interestFrequency ?? 0) + (moodFrequency ?? 0);
  const riskFlag = interestFrequency !== null && moodFrequency !== null && depressionScreenScore >= 3;

  /* --- Pola --- */
  const peakRaw = str(answers.peak);
  const peak = (["pagi", "siang", "sore", "malam"].includes(peakRaw)
    ? peakRaw
    : "pagi") as AssessmentResult["patterns"]["peak"];

  const barriers = arr(answers.barriers);
  const motivationMap: Record<string, string> = {
    hadiah: "hadiah & hasil",
    bersalah: "rasa tidak ingin mengecewakan",
    dukungan: "dukungan orang lain",
    tujuan: "tujuan besar di depan mata",
    bukti: "bukti pada diri sendiri",
  };
  const motivationRaw = str(answers.motivation);
  const motivation = motivationMap[motivationRaw] ?? motivationRaw ?? "tujuan besar di depan mata";

  const readinessVal = num(answers.ready) || 3;
  const confidentVal = num(answers.confident) || 3;

  return {
    interests: arr(answers.interests),
    values: arr(answers.values),
    bigFive,
    riasec,
    riasecCode,
    strengths: arr(answers.strengths),
    emotion: { mood, energy, sleep, stress },
    patterns: {
      peak,
      procrastinate: arr(answers.procrastinate),
      motivationStyle: motivation,
      energyNote: str(answers.energy_note),
    },
    barriers,
    motivation,
    readiness: {
      ready: pct5(readinessVal || 3),
      confident: pct5(confidentVal || 3),
    },
    riskFlag,
    depressionScreenScore,
  };
}

/* ============================================================
   Penjelasan bahasa sehari-hari (sederhana, deterministik).
   AI percakapan (v0.8) memakai ringkasan ini sebagai konteks.
   ============================================================ */

export function riasecFields(code: string): string[] {
  return code.split("").flatMap((c) => RIASEC_FIELDS[c] ?? []).slice(0, 6);
}

const CAREER_SKILLS: Record<string, string[]> = {
  R: ["pemecahan masalah praktis", "keselamatan kerja", "keterampilan teknis sesuai bidang"],
  I: ["berpikir analitis", "riset dan literasi data", "pemecahan masalah"],
  A: ["komunikasi visual/verbal", "proses kreatif", "portofolio karya"],
  S: ["mendengar aktif", "kolaborasi", "fasilitasi dan komunikasi empatik"],
  E: ["komunikasi persuasif", "negosiasi", "perencanaan dan inisiatif"],
  C: ["ketelitian", "pengelolaan informasi", "perencanaan dan dokumentasi"],
};

export function careerSkillSuggestions(code: string): string[] {
  return [...new Set(code.split("").flatMap((letter) => CAREER_SKILLS[letter] ?? []))].slice(0, 6);
}

export function riasecLabel(code: string): string {
  return code
    .split("")
    .map((c) => RIASEC_LABELS[c as keyof Riasec] ?? c)
    .join(" · ");
}

/** Full six-type profile ordered by item response (descriptive, not normed). */
export function rankRiasec(scores: Riasec): { code: keyof Riasec; label: string; score: number; fields: string[] }[] {
  return (["R", "I", "A", "S", "E", "C"] as (keyof Riasec)[])
    .map((code) => ({ code, label: RIASEC_LABELS[code], score: scores[code], fields: RIASEC_FIELDS[code] ?? [] }))
    .sort((a, b) => b.score - a.score);
}

const band = (v: number): "rendah" | "sedang" | "tinggi" =>
  v >= 66 ? "tinggi" : v >= 34 ? "sedang" : "rendah";

export function explainProfile(r: AssessmentResult): string[] {
  const p: string[] = [];

  const topDim = (
    [
      ["Keterbukaan", r.bigFive.openness],
      ["Kehati-hatian", r.bigFive.conscientiousness],
      ["Ekstroversi", r.bigFive.extraversion],
      ["Keramahan", r.bigFive.agreeableness],
      ["Stabilitas emosi", r.bigFive.stability],
    ] as [string, number][]
  ).sort((a, b) => b[1] - a[1]);

  p.push(
    `Sisi terkuatmu tampak di ${topDim[0][0].toLowerCase()} (${topDim[0][1]}) dan ` +
      `${topDim[1][0].toLowerCase()} (${topDim[1][1]}). `
  );
  if (band(topDim[4][1]) === "rendah") {
    p.push(
      "Stabilitas emosimu terlihat sedang — kabar baiknya, ini bukan sifat tetap: pola tidur, jeda dua menit, dan lingkungan yang menenangkan bisa mengangkatnya bertahap."
    );
  } else {
    p.push(
      "Kamu punya dasar stabilitas emosi yang cukup kuat untuk membangun rutinitas baru."
    );
  }

  p.push(
    `Gaya minatmu (${r.riasecCode}) condong ke ${riasecLabel(r.riasecCode).toLowerCase()}. `
  );

  if (r.patterns.peak === "malam") {
    p.push(
      "Kamu melaporkan energi paling terasa di malam hari; gunakan ini sebagai petunjuk refleksi, bukan aturan tetap."
    );
  } else {
    p.push(
      `Kamu melaporkan energi paling terasa di ${r.patterns.peak} hari; gunakan ini sebagai petunjuk refleksi, bukan aturan tetap.`
    );
  }

  if (r.barriers.includes("motivasi")) {
    p.push(
      "Hambatan terbesarmu: motivasi yang memudar setelah beberapa hari. Karena itu Diriku menampilkan kembali alasan terbesarmu dan menjaga streak dengan jeda pemulihan."
    );
  } else if (r.barriers.includes("berat")) {
    p.push(
      "Hambatan terbesarmu: target yang terlalu berat. Aturan pertama kami — setiap kebiasaan punya versi 2 menit agar tidak pernah terasa menakutkan."
    );
  } else if (r.barriers.includes("bingung")) {
    p.push(
      "Hambatan terbesarmu: bingung harus mulai dari mana. AI akan memecah target besar jadi langkah pertama yang jelas setiap pagi."
    );
  } else if (r.barriers.length > 0) {
    p.push(
      `Hambatan yang kamu catat (${r.barriers
        .map((b) => b.replace(/_/g, " "))
        .join(", ")}) bisa menjadi bahan refleksi tentang dukungan atau strategi yang terasa cocok bagimu.`
    );
  }

  if (r.riskFlag) {
    p.push(
      "Catatan lembut: jawaban skrining suasana hati menunjukkan perlunya percakapan lebih lanjut. Ini bukan diagnosis. Sebaiknya hubungi psikolog atau tenaga kesehatan jiwa untuk evaluasi langsung. Jika kamu merasa dalam bahaya, hubungi layanan darurat setempat (112) atau Healing119 (119 ekstensi 8)."
    );
  }

  p.push(
    "Semua ini gambaran, bukan vonis — dan gambaran ini bisa berubah. Ulangi asesmen beberapa bulan lagi untuk melihat perjalanannya."
  );

  return p;
}
