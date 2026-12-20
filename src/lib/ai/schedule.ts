/* ============================================================
   Mesin AI penyusun jadwal (deterministik, offline).
   Membaca hasil asesmen → menyusun blok waktu + kebiasaan awal.
   Bisa diganti model LLM lewat adapter di masa depan —
   kontrak keluarannya tetap { schedule, habits }.
   ============================================================ */

import type { AppState, Habit, PeakTime, ScheduleBlock } from "@/lib/types";
import { randomId } from "@/lib/crypto";

export interface GeneratedPlan {
  schedule: ScheduleBlock[];
  habits: Habit[];
  note: string;
}

const toMin = (t: string): number => {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

const toHHMM = (min: number): string => {
  const v = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
};

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

const HABIT_BY_AREA: Record<string, { name: string; twoMinute: string; reason: string }> = {
  disiplin_belajar: {
    name: "Belajar fokus",
    twoMinute: "Buka buku & baca 2 halaman",
    reason: "Versi 2 menit mengalahkan nol — meski cuma dua halaman.",
  },
  olahraga: {
    name: "Bergerak 20 menit",
    twoMinute: "Peregangan 2 menit di dekat jendela",
    reason: "Tubuh yang bergerak mengangkat suasana hati lebih cepat dari motivasi.",
  },
  karier: {
    name: "Kembangkan bakat karier",
    twoMinute: "Buka 1 artikel atau pelajaran singkat",
    reason: "Satu langkah kecil hari ini adalah portofolio besok.",
  },
  keuangan: {
    name: "Catat keuangan hari ini",
    twoMinute: "Catat 1 transaksi terakhir",
    reason: "Yang terlihat bisa dijaga — mulai dari satu baris.",
  },
  sosial: {
    name: "Rawat hubungan penting",
    twoMinute: "Kirim 1 pesan hangat ke orang tersayang",
    reason: "Dukungan sosial adalah bahan bakar termurah untuk konsistensi.",
  },
  mental: {
    name: "Jeda napas & refleksi",
    twoMinute: "Tarik napas 4-7-8, tiga kali",
    reason: "Dua menit menenangkan lebih baik daripada dua jam memaksa.",
  },
  kreativitas: {
    name: "Waktu kreatif",
    twoMinute: "Tulis atau gambar 1 ide jelek",
    reason: "Mulai jelek lebih baik daripada menunggu sempurna.",
  },
  digital: {
    name: "Jeda gadget",
    twoMinute: "Matikan notifikasi selama 5 menit",
    reason: "Perhatianmu adalah sumber daya — jaga sehari satu ruang kosong.",
  },
};

const PEAK_REASON: Record<PeakTime, string> = {
  pagi: "karena kamu paling bersemangat di pagi hari",
  siang: "karena energimu menemukan ritme terbaik di pertengahan hari",
  sore: "karena sore adalah jam empatmu menurut asesmenmu",
  malam: "karena kamu adalah pemikir malam — jadwalku menghormati itu",
};

const FREE_HOURS: Record<string, number> = {
  lt2: 1.5,
  "2_4": 3,
  "4_6": 5,
  gt6: 7,
};

export function generatePlan(state: AppState): GeneratedPlan {
  const assessment = state.assessment;
  const r = assessment?.result;
  if (!assessment || !r) {
    return { schedule: [], habits: [], note: "Asesmen belum selesai." };
  }

  const answers = assessment.answers;
  const wake = typeof answers.wake === "string" && answers.wake ? answers.wake : "06:30";
  const sleepT =
    typeof answers.sleep_time === "string" && answers.sleep_time
      ? answers.sleep_time
      : "22:30";
  const busyDays = (Array.isArray(answers.busy_days) ? answers.busy_days : []).map(Number);
  const freeHours = FREE_HOURS[String(answers.free_hours ?? "2_4")] ?? 3;

  const peak = r.patterns.peak;
  const peakStart =
    peak === "pagi"
      ? toMin(wake) + 30
      : peak === "siang"
        ? 10 * 60
        : peak === "sore"
          ? 15 * 60 + 30
          : 19 * 60 + 30;

  const focusDays = ALL_DAYS.filter((d) => !busyDays.includes(d));

  /* ---------- kebiasaan awal ---------- */
  const areas = state.profile.changeAreas.length
    ? state.profile.changeAreas
    : ["mental"];
  const habits: Habit[] = [];
  const now = Date.now();

  for (const area of areas.slice(0, 3)) {
    const tpl = HABIT_BY_AREA[area];
    if (!tpl) continue;
    habits.push({
      id: randomId(),
      name: tpl.name,
      target: "harian",
      perWeek: 7,
      twoMinute: tpl.twoMinute,
      createdAt: now,
      paused: false,
      reason: tpl.reason,
    });
  }

  // kebiasaan hobi dari minat utama
  if (r.interests.length > 0) {
    habits.push({
      id: randomId(),
      name: `Waktu hobi: ${r.interests[0].replace(/_/g, " ")}`,
      target: "harian",
      perWeek: 5,
      twoMinute: "Sentuh hobimu selama 2 menit",
      createdAt: now,
      paused: false,
      reason: "Hobi yang disentuh sedikit tetap hidup; yang tidak, perlahan mati.",
    });
  }

  // jurnal satu kalimat
  const journalHabit: Habit = {
    id: randomId(),
    name: "Jurnal satu kalimat",
    target: "harian",
    perWeek: 7,
    twoMinute: "Tulis satu kalimat apa saja",
    createdAt: now,
    paused: false,
    reason: "Satu kalimat menjaga benang ingatanmu tetap utuh.",
  };
  habits.push(journalHabit);

  /* ---------- blok jadwal ---------- */
  const schedule: ScheduleBlock[] = [];
  const push = (b: Omit<ScheduleBlock, "id" | "source">) =>
    schedule.push({ ...b, id: randomId(), source: "ai" });

  push({
    days: ALL_DAYS,
    start: wake,
    end: toHHMM(toMin(wake) + 10),
    title: "Bangun & rapikan napas",
    kind: "istirahat",
    reason: "Sepuluh menit pertama menentukan nada sepanjang hari.",
  });

  push({
    days: focusDays.length > 0 ? focusDays : ALL_DAYS,
    start: toHHMM(peakStart),
    end: toHHMM(peakStart + 50),
    title: "Fokus utama",
    kind: "belajar",
    reason: PEAK_REASON[peak],
    twoMinute: "Buka materinya saja — 2 menit dulu",
  });

  push({
    days: ALL_DAYS,
    start: toHHMM(peakStart + 60),
    end: toHHMM(peakStart + 75),
    title: "Sarapan & jeda",
    kind: "istirahat",
    reason: "Istirahat terjadwal mencegah kelelahan yang mencuri besok.",
  });

  if (habits[0]) {
    push({
      days: ALL_DAYS,
      start: "16:30",
      end: "17:10",
      title: habits[0].name,
      kind: "kebiasaan",
      habitId: habits[0].id,
      reason: habits[0].reason,
      twoMinute: habits[0].twoMinute,
    });
  }

  if (r.interests.length > 0) {
    push({
      days: focusDays.length > 0 ? focusDays : ALL_DAYS,
      start: "17:15",
      end: "18:00",
      title: `Hobi: ${r.interests[0].replace(/_/g, " ")}`,
      kind: "hobi",
      reason:
        "Memulihkan diri lewat yang kamu cintai — bukan lewat layar yang menguras.",
      twoMinute: "Sentuh hobimu 2 menit",
    });
  }

  push({
    days: ALL_DAYS,
    start: toHHMM(toMin(sleepT) - 40),
    end: toHHMM(toMin(sleepT) - 25),
    title: journalHabit.name,
    kind: "kebiasaan",
    habitId: journalHabit.id,
    reason: journalHabit.reason,
    twoMinute: journalHabit.twoMinute,
  });

  push({
    days: ALL_DAYS,
    start: toHHMM(toMin(sleepT) - 20),
    end: sleepT,
    title: "Persiapan tidur",
    kind: "istirahat",
    reason: "Tidur yang cukup adalah performa tanpa usaha.",
  });

  /* ---------- catatan AI ---------- */
  const noteParts = [
    `Kamu paling bersemangat di ${peak}, jadi blok fokus kuhindari dari hari sibukmu.`,
    freeHours <= 2
      ? "Jam bebasmu terbatas — karena itu semua rencana punya versi 2 menit."
      : `Dengan ±${freeHours} jam bebas per hari, kusisakan ruang untuk hobi dan jeda.`,
    r.barriers.length > 0
      ? `Hambatanmu (${r.barriers[0].replace(/_/g, " ")}) kuhadapi dengan langkah yang cukup kecil untuk tidak menakutkan.`
      : "Semua blok kubuat realistis — bukan sempurna.",
  ];

  return {
    schedule: schedule.sort((a, b) => toMin(a.start) - toMin(b.start)),
    habits,
    note: noteParts.join(" "),
  };
}

/** Penyesuaian lewat percakapan: “hari ini aku capek, ubah jadwalnya”. */
export function lightenSchedule(blocks: ScheduleBlock[]): ScheduleBlock[] {
  return blocks
    .filter((b) => b.kind !== "belajar" || b.days.length <= 3)
    .map((b) =>
      b.kind === "belajar"
        ? { ...b, end: toHHMM(toMin(b.start) + 25), twoMinute: "Cukup 2 menit — versi minimal dulu" }
        : b
    );
}
