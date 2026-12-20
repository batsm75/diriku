/* ============================================================
   Pustaka kutipan harian (cadangan resmi PRD §6.13).
   Sumber dibatasi pada kutipan tokoh yang terverifikasi atau
   catatan asli Diriku — tanpa agregator, tanpa salah atribusi.
   Nanti dapat dihubungkan ke API X/Threads resmi (FR-27/28).
   ============================================================ */

import type { AppState } from "@/lib/types";
import { todayISO } from "@/lib/types";

export interface Quote {
  text: string;
  author: string;
  /** "terjemahan" bila hasil terjemahan dari kutipan asli */
  translated?: boolean;
  mood?: "tenang" | "semangat" | "sabar";
}

export const QUOTES: Quote[] = [
  {
    text: "Kamu tidak harus hebat untuk memulai — tapi kamu harus memulai untuk jadi hebat.",
    author: "Zig Ziglar",
    translated: true,
    mood: "semangat",
  },
  {
    text: "Perubahan tidak akan datang kalau kita menunggu orang lain, atau menunggu waktu lain.",
    author: "Barack Obama",
    translated: true,
    mood: "semangat",
  },
  {
    text: "Motivasi membuat kamu mulai. Kebiasaan yang membuat kamu bertahan.",
    author: "Jim Rohn",
    translated: true,
    mood: "semangat",
  },
  {
    text: "Disiplin adalah jembatan antara tujuan dan pencapaian.",
    author: "Jim Rohn",
    translated: true,
    mood: "sabar",
  },
  {
    text: "Perjalanan seribu mil dimulai dari satu langkah kecil.",
    author: "Lao Tzu",
    translated: true,
    mood: "sabar",
  },
  {
    text: "Tidak penting betapa lambat kamu melangkah, asalkan kamu tidak berhenti.",
    author: "Konfusius",
    translated: true,
    mood: "sabar",
  },
  {
    text: "Hari ini tidak harus sempurna — hari ini hanya perlu nyata.",
    author: "Catatan Diriku",
    mood: "tenang",
  },
  {
    text: "Gagal sehari bukan gagal selamanya. Yang penting benangnya tidak putus.",
    author: "Catatan Diriku",
    mood: "tenang",
  },
  {
    text: "Kamu boleh lelah. Versi 2 menit tetap boleh dijalankan — dua menit pun dihitung.",
    author: "Catatan Diriku",
    mood: "tenang",
  },
  {
    text: "Semangat itu nyala yang bisa disulut ulang, bukan bara yang harus menyala terus.",
    author: "Catatan Diriku",
    mood: "tenang",
  },
  {
    text: "Membandingkan diri dengan orang lain adalah cara tercepat melupakan arahmu sendiri.",
    author: "Catatan Diriku",
    mood: "tenang",
  },
  {
    text: "Konsisten yang kecil mengalahkan heroik yang sesekali.",
    author: "Catatan Diriku",
    mood: "semangat",
  },
];

function hashDate(iso: string): number {
  let h = 0;
  for (let i = 0; i < iso.length; i++) h = (h * 31 + iso.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Kutipan hari ini — berganti otomatis tiap hari,
 * dengan nuansa lembut bila mood hari ini rendah.
 */
export function getDailyQuote(state: AppState): Quote {
  const today = todayISO();
  const moodToday = state.moods.find((m) => m.date === today)?.mood;
  const lowMood = typeof moodToday === "number" && moodToday <= 2;

  const pool = lowMood
    ? QUOTES.filter((q) => q.mood === "tenang" || q.mood === "sabar")
    : QUOTES;

  const idx = hashDate(today) % pool.length;
  return pool[idx];
}
