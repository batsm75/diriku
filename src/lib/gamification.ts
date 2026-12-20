/* ============================================================
   Gamifikasi: streak dengan jeda pemulihan (freeze), XP, level,
   dan lencana yang terikat kemajuan nyata — bukan sekadar buka app.
   ============================================================ */

import type { AppState, ISODate } from "@/lib/types";
import { addDaysISO, todayISO } from "@/lib/types";

export const XP_EVENTS = {
  habit: 10,
  twoMin: 4,
  mood: 3,
  journal: 5,
  assessment: 50,
  review: 20,
  why: 2,
} as const;

/* ---------------- level ---------------- */

export function levelOf(xp: number): {
  level: number;
  current: number;
  need: number;
  pct: number;
} {
  const level = Math.floor(Math.sqrt(Math.max(xp, 0) / 70)) + 1;
  const base = 70 * (level - 1) ** 2;
  const next = 70 * level ** 2;
  const current = xp - base;
  const need = next - base;
  return { level, current, need, pct: Math.min(100, Math.round((current / need) * 100)) };
}

/* ---------------- aktivitas & streak ---------------- */

export function activeOn(s: AppState, iso: ISODate): boolean {
  if (s.activityDates.includes(iso)) return true;
  if (s.habitLogs.some((l) => l.date === iso)) return true;
  if (s.moods.some((m) => m.date === iso)) return true;
  if (s.journals.some((j) => j.date === iso)) return true;
  return false;
}

/**
 * Streak murni (tanpa efek samping): mundur dari hari ini.
 * Hari ini belum aktif → mulai dari kemarin. Hari bolong ditutup
 * freeze yang tercatat di usedDates.
 */
export function currentStreak(s: AppState): number {
  const used = new Set(s.gamification.usedDates);
  let cursor = todayISO();
  if (!activeOn(s, cursor)) cursor = addDaysISO(cursor, -1);
  let streak = 0;
  let guard = 0;
  while (guard++ < 3660) {
    if (activeOn(s, cursor)) {
      streak++;
      cursor = addDaysISO(cursor, -1);
      continue;
    }
    if (used.has(cursor)) {
      cursor = addDaysISO(cursor, -1);
      continue;
    }
    break;
  }
  return streak;
}

/**
 * Catat aktivitas hari ini: menambah tanggal, mengonsumsi freeze
 * untuk hari bolong yang lewat, memperbarui rekor & memberi freeze
 * baru tiap kelipatan 7 hari.
 */
export function recordActivity(s: AppState): void {
  const today = todayISO();
  if (!s.activityDates.includes(today)) s.activityDates.push(today);

  const used = new Set(s.gamification.usedDates);
  let cursor = today;
  if (!activeOn(s, cursor)) cursor = addDaysISO(cursor, -1);
  let streak = 0;
  let guard = 0;
  while (guard++ < 3660) {
    if (activeOn(s, cursor)) {
      streak++;
      cursor = addDaysISO(cursor, -1);
      continue;
    }
    if (used.has(cursor)) {
      cursor = addDaysISO(cursor, -1);
      continue;
    }
    // hari yang sudah lewat masih punya freeze? pakai satu
    if (s.gamification.freezes > 0 && cursor !== today) {
      s.gamification.freezes -= 1;
      s.gamification.usedDates.push(cursor);
      used.add(cursor);
      cursor = addDaysISO(cursor, -1);
      continue;
    }
    break;
  }

  if (streak > s.gamification.bestStreak) {
    const prevBest = s.gamification.bestStreak;
    s.gamification.bestStreak = streak;
    const grantAt = Math.floor(streak / 7) * 7;
    if (grantAt >= 7 && grantAt > (s.gamification.lastFreezeGrant ?? 0)) {
      s.gamification.lastFreezeGrant = grantAt;
      if (s.gamification.freezes < 3) s.gamification.freezes += 1;
    }
    void prevBest;
  }
}

export function addXP(s: AppState, amount: number): void {
  s.gamification.xp = Math.max(0, s.gamification.xp + amount);
}

/* ---------------- lencana ---------------- */

export interface BadgeDef {
  id: string;
  name: string;
  desc: string;
  glyph: string;
}

export const BADGES: BadgeDef[] = [
  { id: "kenal_diri", name: "Kenal Diri", desc: "Menyelesaikan asesmen pengenalan diri", glyph: "✦" },
  { id: "langkah_pertama", name: "Langkah Pertama", desc: "Kebiasaan pertama dicentang", glyph: "◆" },
  { id: "versi_2menit", name: "Versi 2 Menit", desc: "Memakai mode 2 menit sebanyak 5 kali", glyph: "⚡" },
  { id: "streak_3", name: "Tiga Hari", desc: "Streak 3 hari berturut-turut", glyph: "▲" },
  { id: "streak_7", name: "Seminggu", desc: "Streak 7 hari berturut-turut", glyph: "★" },
  { id: "streak_14", name: "Dua Minggu", desc: "Streak 14 hari berturut-turut", glyph: "✧" },
  { id: "streak_30", name: "Sebulan", desc: "Streak 30 hari berturut-turut", glyph: "☀" },
  { id: "gelar_10", name: "Sepuluh Kali", desc: "10 kebiasaan tercatat selesai", glyph: "✓" },
  { id: "jurnalis", name: "Jurnalis", desc: "7 entri jurnal tertulis", glyph: "✎" },
  { id: "pantau_diri", name: "Pantau Diri", desc: "7 check-in mood tercatat", glyph: "☾" },
  { id: "bangkit", name: "Bangkit", desc: "Streak pulih memakai jeda pemulihan", glyph: "♻" },
];

function hasLogs(s: AppState, n: number, mode?: "dua-menit"): boolean {
  return (
    s.habitLogs.filter((l) => !mode || l.mode === mode).length >= n
  );
}

function logsLastDays(s: AppState, days: number, n: number): boolean {
  const limit = addDaysISO(todayISO(), -(days - 1));
  return s.habitLogs.filter((l) => l.date >= limit).length >= n;
}

export function evaluateBadges(s: AppState): BadgeDef[] {
  const owned = new Set(s.gamification.badges);
  const streak = currentStreak(s);
  const candidates: [string, boolean][] = [
    ["kenal_diri", s.profile.onboardingDone],
    ["langkah_pertama", s.habitLogs.length >= 1],
    ["versi_2menit", hasLogs(s, 5, "dua-menit")],
    ["streak_3", streak >= 3],
    ["streak_7", streak >= 7],
    ["streak_14", streak >= 14],
    ["streak_30", streak >= 30],
    ["gelar_10", hasLogs(s, 10)],
    ["jurnalis", s.journals.length >= 7],
    ["pantau_diri", s.moods.length >= 7],
    ["bangkit", s.gamification.usedDates.length >= 1],
  ];
  const earned: BadgeDef[] = [];
  for (const [id, ok] of candidates) {
    if (ok && !owned.has(id)) {
      owned.add(id);
      s.gamification.badges.push(id);
      const def = BADGES.find((b) => b.id === id);
      if (def) earned.push(def);
    }
  }
  void logsLastDays;
  return earned;
}

/* ---------------- centang kebiasaan ---------------- */

export function markHabit(
  s: AppState,
  habitId: string,
  mode: "penuh" | "dua-menit"
): { toasts: string[] } {
  const today = todayISO();
  const existing = s.habitLogs.find(
    (l) => l.habitId === habitId && l.date === today
  );
  if (existing) return { toasts: [] };

  s.habitLogs.push({
    id: `${habitId}-${today}`,
    habitId,
    date: today,
    mode,
    at: Date.now(),
  });

  const xp = mode === "dua-menit" ? XP_EVENTS.twoMin : XP_EVENTS.habit;
  addXP(s, xp);
  recordActivity(s);
  const newBadges = evaluateBadges(s);

  const toasts = [`+${xp} XP${mode === "dua-menit" ? " · versi 2 menit" : ""}`];
  for (const b of newBadges) toasts.push(`Lencana baru: ${b.name} ${b.glyph}`);
  return { toasts };
}

export function unmarkHabit(s: AppState, habitId: string): void {
  const today = todayISO();
  const idx = s.habitLogs.findIndex(
    (l) => l.habitId === habitId && l.date === today
  );
  if (idx < 0) return;
  const log = s.habitLogs[idx];
  addXP(s, -(log.mode === "dua-menit" ? XP_EVENTS.twoMin : XP_EVENTS.habit));
  s.habitLogs.splice(idx, 1);
}

export function doneToday(s: AppState, habitId: string) {
  return s.habitLogs.find((l) => l.habitId === habitId && l.date === todayISO());
}
