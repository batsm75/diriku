/* ============================================================
   Evaluasi mingguan — ringkasan jujur & tidak menghakimi,
   dengan rekomendasi penyesuaian jadwal.
   ============================================================ */

import type { AppState, ISODate } from "@/lib/types";
import { addDaysISO, todayISO } from "@/lib/types";
import { currentStreak } from "@/lib/gamification";

export interface WeeklyStats {
  days: ISODate[];
  doneCount: number;
  possibleCount: number;
  pct: number;
  emptyDays: ISODate[];
  moodAvg: number | null;
  moodDays: number;
  journalCount: number;
  twoMinCount: number;
  streakNow: number;
}

export function weekStats(s: AppState): WeeklyStats {
  const today = todayISO();
  const days: ISODate[] = [];
  for (let i = 6; i >= 0; i--) days.push(addDaysISO(today, -i));
  const from = days[0];

  const doneCount = s.habitLogs.filter((l) => l.date >= from).length;
  const active = s.habits.filter((h) => !h.paused);
  const possibleCount = active.reduce((sum, h) => sum + (h.target === "mingguan" ? h.perWeek : 7), 0);
  const pct = possibleCount > 0 ? Math.round((doneCount / possibleCount) * 100) : 0;

  const activeDates = new Set(
    [...s.activityDates, ...s.habitLogs.map((l) => l.date), ...s.moods.map((m) => m.date)]
  );
  const emptyDays = days.filter((d) => !activeDates.has(d));

  const moods = s.moods.filter((m) => m.date >= from);
  const moodAvg =
    moods.length > 0
      ? Math.round((moods.reduce((sum, m) => sum + m.mood, 0) / moods.length) * 10) / 10
      : null;

  return {
    days,
    doneCount,
    possibleCount,
    pct,
    emptyDays,
    moodAvg,
    moodDays: moods.length,
    journalCount: s.journals.filter((j) => j.date >= from).length,
    twoMinCount: s.habitLogs.filter((l) => l.date >= from && l.mode === "dua-menit").length,
    streakNow: currentStreak(s),
  };
}

export interface WeeklyDraft {
  summary: string;
  wins: string[];
  obstacles: string[];
  recommendation: string;
}

export function draftWeeklyReview(s: AppState): WeeklyDraft {
  const st = weekStats(s);
  const barriers = s.assessment?.result?.barriers ?? [];
  const peak = s.assessment?.result?.patterns.peak ?? "pagi";

  /* ---- ringkasan ---- */
  const summary =
    st.possibleCount === 0
      ? "Belum ada kebiasaan tercatat minggu ini — waktu terbaik untuk memulai adalah sekarang, dengan versi 2 menit."
      : `Minggu ini kamu menyelesaikan ${st.doneCount} dari ${st.possibleCount} kebiasaan (${st.pct}%)` +
        (st.moodAvg !== null ? `, dengan mood rata-rata ${st.moodAvg}/5` : "") +
        `. Streak terkinimu ${st.streakNow} hari.`;

  /* ---- hal yang layak dirayakan ---- */
  const wins: string[] = [];
  if (st.pct >= 70) wins.push("Konsistensimu di atas 70% — fondasinya kuat.");
  else if (st.pct >= 40) wins.push("Lebih dari separuh rencana tercapai — itu kemajuan nyata.");
  else if (st.doneCount > 0) wins.push("Kamu tetap menyentuh kebiasaan walau minggu ini berat.");

  if (st.streakNow >= 3) wins.push(`Streak ${st.streakNow} hari berturut-turut.`);
  if (st.moodDays >= 4) wins.push("Kamu rajin check-in mood — kesadaran diri tumbuh.");
  if (st.journalCount >= 2) wins.push(`${st.journalCount} jurnal tertulis — beban di kepala jadi lebih ringan.`);
  if (st.twoMinCount >= 3) wins.push("Versi 2 menit jadi penyelamat beberapa kali — itu kecerdasan, bukan kelemahan.");
  if (wins.length === 0) wins.push("Kamu membuka aplikasi dan membaca evaluasi ini — itu langkah.");

  /* ---- hambatan ---- */
  const obstacles: string[] = [];
  if (st.emptyDays.length >= 2) {
    obstacles.push(`${st.emptyDays.length} hari kosong (${st.emptyDays.map((d) => d.slice(8)).join(", ")}) — pola bolongnya perlu dilihat, bukan dihakimi.`);
  }
  if (st.pct < 50 && barriers.length > 0) {
    obstacles.push(`Hambatan lama kembali terasa: ${barriers[0].replace(/_/g, " ")}.`);
  }
  if (st.moodAvg !== null && st.moodAvg <= 2.5) {
    obstacles.push("Mood rata-rata rendah — tubuh dan hatimu minta jeda, bukan dipaksa.");
  }
  if (st.twoMinCount > 0 && st.doneCount > 0 && st.twoMinCount / Math.max(st.doneCount, 1) > 0.6) {
    obstacles.push("Sebagian besar baru lewat versi 2 menit — sinyal bahwa versi penuh mungkin masih terlalu besar.");
  }
  if (obstacles.length === 0) obstacles.push("Tidak ada hambatan besar yang menonjol minggu ini.");

  /* ---- rekomendasi ---- */
  const recs: string[] = [];
  if (st.emptyDays.length >= 2) {
    recs.push(`Jadikan hari ${st.emptyDays[0].slice(8)} sebagai “hari minimum”: satu kebiasaan versi 2 menit saja sudah cukup agar benang tidak putus.`);
  }
  if (peak === "malam") {
    recs.push("Kamu pemikir malam — kupertahankan blok fokus di malam hari, dan pagi cukup dengan versi 2 menit.");
  } else {
    recs.push(`Blok fokus tetap di jam ${peak} hari karena di situ energimu terbaik.`);
  }
  if (st.moodAvg !== null && st.moodAvg <= 2.5) {
    recs.push("Kurangi satu blok menuntut minggu depan dan tambah 10 menit jeda setelah fokus.");
  }
  if (st.pct >= 70) {
    recs.push("Kalau minggu ini terasa ringan, boleh naikkan satu kebiasaan ke target penuh — pelan-pelan.");
  }
  const recommendation = recs.join(" ");

  return { summary, wins, obstacles, recommendation };
}
