/* ============================================================
   Tipe data terpusat untuk Diriku
   (PRD §10 — Model Data, disesuaikan mode local-first)
   ============================================================ */

export type ISODate = string; // "YYYY-MM-DD"
export type PeakTime = "pagi" | "siang" | "sore" | "malam";

export interface ConsentFlags {
  terms: boolean;
  privacy: boolean;
  sensitive: boolean; // persetujuan eksplisit data sensitif
  aiProcessing: boolean; // persetujuan pemrosesan AI
  at: number;
}

export interface Profile {
  nickname: string;
  birthDate?: string; // "YYYY-MM-DD" — disimpan terenkripsi lokal saja
  zodiac?: string; // hasil turunan dari tanggal lahir; bukan inferensi psikometri
  timezone: string;
  language: "id";
  consents: ConsentFlags;
  changeAreas: string[]; // mis. "disiplin belajar", "olahraga", "karier"
  onboardingDone: boolean;
}

/* ---------- Asesmen (tipe 1 & tipe 2) ---------- */

export type AnswerValue = number | string | string[] | number[];

export interface Assessment {
  bankVersion: number;
  startedAt: number;
  completedAt?: number;
  step: number; // penunjuk jeda/lanjut (FR-06)
  answers: Record<string, AnswerValue>;
  result?: AssessmentResult;
  /**
   * Skala setuju sudah seragam (1 = sangat tidak setuju … 5 = sangat setuju).
   * Jawaban item terbalik tersimpan lama (label terbalik) dibalik sekali
   * saat muat — ditandai flag ini agar tidak dua kali.
   */
  scaleUniform?: boolean;
}

export interface BigFive {
  openness: number; // 0..100
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  stability: number; // stabilitas emosi
}

export interface Riasec {
  R: number;
  I: number;
  A: number;
  S: number;
  E: number;
  C: number;
}

export interface AssessmentResult {
  interests: string[];
  values: string[]; // terurut
  bigFive: BigFive;
  riasec: Riasec;
  riasecCode: string; // tiga huruf teratas
  strengths: string[];
  emotion: { mood: number; energy: number; sleep: number; stress: number };
  patterns: {
    peak: PeakTime;
    procrastinate: string[];
    motivationStyle: string;
    energyNote: string;
  };
  barriers: string[];
  motivation: string;
  readiness: { ready: number; confident: number };
  riskFlag: boolean; // skrining reflektif positif; bukan diagnosis
  depressionScreenScore: number; // 0..6, bergaya PHQ-2; skrining, bukan diagnosis
}

/* ---------- Jadwal & kebiasaan ---------- */

export type BlockKind =
  | "kebiasaan"
  | "belajar"
  | "istirahat"
  | "hobi"
  | "tetap"
  | "lainnya";

export interface ScheduleBlock {
  id: string;
  days: number[]; // 0=Sen .. 6=Sen? → gunakan 0=Minggu..6=Sabtu (Date.getDay)
  start: string; // "HH:MM"
  end: string;
  title: string;
  kind: BlockKind;
  habitId?: string;
  reason?: string; // "karena kamu paling bersemangat di pagi hari"
  source: "ai" | "user";
  twoMinute?: string; // versi 2 menit dari blok ini
}

export interface Habit {
  id: string;
  name: string;
  target: "harian" | "mingguan";
  perWeek: number;
  twoMinute: string;
  createdAt: number;
  paused: boolean;
  reason?: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: ISODate;
  mode: "penuh" | "dua-menit";
  note?: string;
  at: number;
}

/* ---------- Mood, jurnal, percakapan ---------- */

export interface MoodEntry {
  id: string;
  date: ISODate;
  mood: number; // 1..5
  energy: number; // 1..5
  note?: string;
  at: number;
}

export interface JournalEntry {
  id: string;
  date: ISODate;
  kind: "bebas" | "terpandu";
  prompt?: string;
  text: string;
  at: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  at: number;
  crisis?: boolean;
  contextNote?: string;
  /** aksi cepat yang bisa ditekan di balasan AI */
  action?: "lighten";
  actionTaken?: boolean;
}

/* ---------- Gamifikasi ---------- */

export interface Gamification {
  xp: number;
  freezes: number; // jeda pemulihan tersedia
  usedDates: ISODate[];
  badges: string[];
  bestStreak: number;
  lastFreezeGrant?: number; // streak saat freeze terakhir diberikan
}

/* ---------- Evaluasi mingguan ---------- */

export interface WeeklyReview {
  id: string;
  weekStart: ISODate;
  weekEnd: ISODate;
  summary: string;
  wins: string[];
  obstacles: string[];
  recommendation: string;
  schedulePatch?: string;
  decision?: "setuju" | "tolak" | null;
  createdAt: number;
}

/* ---------- Pengingat & pengaturan ---------- */

export interface ReminderPrefs {
  enabled: boolean;
  maxPerDay: number;
  quietStart: string; // "22:00"
  quietEnd: string; // "06:00"
  habits: boolean;
  why: boolean;
  weekly: boolean;
}

export interface Settings {
  theme: "dark" | "light";
  aiStyle: "lembut" | "tegas" | "santai";
  reminders: ReminderPrefs;
  quoteEnabled: boolean;
}

/* ---------- Akun ---------- */

export interface AccountRecord {
  email: string;
  salt: string; // base64
  verifier: string; // base64 PBKDF2(kata sandi, salt::auth)
  createdAt: number;
  userId: string;
}

/* ---------- Dokumen state lengkap ---------- */

export interface AppState {
  v: 1;
  email: string;
  userId: string;
  profile: Profile;
  habits: Habit[];
  habitLogs: HabitLog[];
  schedule: ScheduleBlock[];
  moods: MoodEntry[];
  gamification: Gamification;
  weeklyReviews: WeeklyReview[];
  settings: Settings;
  activityDates: ISODate[];
  quoteState: { date: ISODate; index: number } | null;
  createdAt: number;
  updatedAt: number;

  /** hasil asesmen sebelumnya (untuk melihat perkembangan) */
  pastResults?: { at: number; result: AssessmentResult }[];

  /* --- bagian sensitif (di-enkripsi saat disimpan) --- */
  assessment: Assessment | null;
  journals: JournalEntry[];
  chat: ChatMessage[];
  why: string;
}

export const todayISO = (d: Date = new Date()): ISODate => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const addDaysISO = (iso: ISODate, delta: number): ISODate => {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d + delta);
  return todayISO(date);
};
