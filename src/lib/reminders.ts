/* ============================================================
   Pengingat cerdas: sesuai jam kebiasaan (bukan jam acak),
   dibatasi maxPerDay, menghormati jam tenang.
   Catatan jujur: notifikasi browser hanya berbunyi selama tab
   terbuka; Web Push penuh butuh PWA + server (fase berikutnya).
   ============================================================ */

import type { AppState } from "./types";

let timers: number[] = [];

export function clearReminders(): void {
  for (const t of timers) window.clearTimeout(t);
  timers = [];
}

const toMinutes = (t: string): number => {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

function inQuiet(hhmm: string, start: string, end: string): boolean {
  const v = toMinutes(hhmm);
  const s = toMinutes(start);
  const e = toMinutes(end);
  if (s === e) return false;
  return s < e ? v >= s && v < e : v >= s || v < e; // melewati tengah malam
}

export function canNotify(): "ya" | "ditolak" | "tak-ada" | "default" {
  if (typeof window === "undefined" || !("Notification" in window)) return "tak-ada";
  if (Notification.permission === "granted") return "ya";
  if (Notification.permission === "denied") return "ditolak";
  return "default";
}

export async function askNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;
  const res = await Notification.requestPermission();
  return res === "granted";
}

/** Jadwalkan pengingat hari ini (dipanggil ulang tiap perubahan jadwal/setting). */
export function scheduleReminders(state: AppState): void {
  clearReminders();
  if (typeof window === "undefined") return;
  if (canNotify() !== "ya") return;

  const prefs = state.settings.reminders;
  if (!prefs.enabled) return;

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const day = now.getDay();

  const candidates = state.schedule
    .filter((b) => b.days.includes(day) && b.kind === "kebiasaan" && b.habitId)
    .sort((a, b) => a.start.localeCompare(b.start));

  let scheduled = 0;
  for (const block of candidates) {
    if (scheduled >= prefs.maxPerDay) break;
    if (inQuiet(block.start, prefs.quietStart, prefs.quietEnd)) continue;
    const target = toMinutes(block.start);
    if (target <= nowMin) continue;

    const delay = (target - nowMin) * 60_000 - now.getSeconds() * 1000;
    if (delay <= 0 || delay > 24 * 3600_000) continue;

    const habit = state.habits.find((h) => h.id === block.habitId);
    const id = window.setTimeout(() => {
      try {
        new Notification("Diriku", {
          body: habit
            ? `Waktunya “${habit.name}”. Versi 2 menit tetap boleh: ${habit.twoMinute}`
            : `Waktunya: ${block.title}`,
          tag: `diriku-${block.id}`,
        });
      } catch {
        /* notifikasi gagal — abaikan */
      }
    }, delay);
    timers.push(id);
    scheduled += 1;
  }
}
