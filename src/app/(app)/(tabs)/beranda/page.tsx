"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import {
  currentStreak,
  doneToday,
  levelOf,
  markHabit,
  unmarkHabit,
  XP_EVENTS,
} from "@/lib/gamification";
import { getDailyQuote } from "@/lib/quotes";
import { todayISO } from "@/lib/types";
import { Reveal } from "@/components/reveal";
import { BreathingButton } from "@/components/experimental/breathing";

const greetings = [
  { until: 10, text: "Selamat pagi" },
  { until: 15, text: "Selamat siang" },
  { until: 18, text: "Selamat sore" },
  { until: 24, text: "Selamat malam" },
];

const MOODS = [
  { v: 1, label: "Berat", mouth: "M6 15 Q10 11.5 14 15", color: "#e2685c" },
  { v: 2, label: "Lelah", mouth: "M6 14.5 Q10 12.5 14 14.5", color: "#d98e6a" },
  { v: 3, label: "Biasa", mouth: "M6.5 14 H13.5", color: "#e9a23b" },
  { v: 4, label: "Lumayan", mouth: "M6 13 Q10 15.5 14 13", color: "#9ccbb4" },
  { v: 5, label: "Baik", mouth: "M5.8 12.5 Q10 16.5 14.2 12.5", color: "#7fc8a0" },
];

function FaceIcon({ mood }: { mood: number }) {
  const m = MOODS.find((x) => x.v === mood) ?? MOODS[2];
  return (
    <svg width="30" height="30" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="8.4" stroke={m.color} strokeWidth="1.5" />
      <circle cx="7.2" cy="8.2" r="1.05" fill={m.color} />
      <circle cx="12.8" cy="8.2" r="1.05" fill={m.color} />
      <path d={m.mouth} stroke={m.color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function Toasts({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4">
      {items.map((t, i) => (
        <p
          key={`${t}-${i}`}
          className="pop glass-quiet max-w-xs px-4 py-2.5 text-center text-[0.83rem] font-medium"
          style={{ animationDelay: `${i * 0.1}s` }}
        >
          {t}
        </p>
      ))}
    </div>
  );
}

export default function BerandaPage() {
  const { state, patch } = useApp();
  const [toasts, setToasts] = useState<string[]>([]);
  const [moodHover, setMoodHover] = useState<number | null>(null);

  const today = todayISO();
  const streak = useMemo(() => currentStreak(state), [state]);
  const level = levelOf(state.gamification.xp);
  const quote = useMemo(() => getDailyQuote(state), [state]);
  const todayMood = state.moods.find((m) => m.date === today);

  const activeHabits = state.habits.filter((h) => !h.paused);
  const doneCount = activeHabits.filter((h) => doneToday(state, h.id)).length;
  const progressPct =
    activeHabits.length > 0
      ? Math.round((doneCount / activeHabits.length) * 100)
      : 0;

  const nextBlock = useMemo(() => {
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const day = now.getDay();
    return state.schedule
      .filter((b) => b.days.includes(day))
      .sort((a, b) => a.start.localeCompare(b.start))
      .find((b) => {
        const [h, m] = b.start.split(":").map(Number);
        return h * 60 + m >= nowMin;
      });
  }, [state.schedule]);

  const lastActive = state.activityDates.length
    ? state.activityDates[state.activityDates.length - 1]
    : null;
  const daysIdle = lastActive
    ? Math.round((new Date(today).getTime() - new Date(lastActive).getTime()) / 86_400_000)
    : 99;
  const showRecovery = state.profile.onboardingDone && daysIdle >= 2;

  function flash(items: string[]) {
    setToasts(items);
    setTimeout(() => setToasts([]), 2600);
  }

  function checkHabit(habitId: string, twoMin = false) {
    let result = { toasts: [] as string[] };
    patch((s) => {
      const done = doneToday(s, habitId);
      if (done) {
        unmarkHabit(s, habitId);
        result = { toasts: ["Dibatalkan — tidak apa-apa, mulai lagi kapan saja."] };
      } else {
        result = markHabit(s, habitId, twoMin ? "dua-menit" : "penuh");
      }
    });
    flash(result.toasts);
  }

  function setMood(v: number) {
    patch((s) => {
      const idx = s.moods.findIndex((m) => m.date === today);
      const entry = {
        id: idx >= 0 ? s.moods[idx].id : `mood-${today}`,
        date: today,
        mood: v,
        energy: idx >= 0 ? s.moods[idx].energy : 3,
        at: Date.now(),
      };
      if (idx >= 0) s.moods[idx] = entry;
      else {
        s.moods.push(entry);
        s.gamification.xp += XP_EVENTS.mood;
      }
      s.activityDates = Array.from(new Set([...s.activityDates, today]));
    });
    flash([`Mood ${v}/5 tercatat · +${XP_EVENTS.mood} XP`]);
  }

  const dateStr = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <Toasts items={toasts} />

      {/* ---- sapaan ---- */}
      <Reveal>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.75rem] uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
              {dateStr}
            </p>
            <h1 className="display mt-1.5 text-3xl">
              {greetings.find((g) => new Date().getHours() < g.until)?.text ?? "Halo"},{" "}
              <span className="display-italic text-[color:var(--accent)]">
                {state.profile.nickname}.
              </span>
            </h1>
          </div>
          <BreathingButton />
        </div>
      </Reveal>

      {/* ---- check-in mood ---- */}
      <Reveal delay={90} className="glass p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold">
            {todayMood ? "Mood hari ini" : "Bagaimana perasaanmu hari ini?"}
          </p>
          {todayMood && (
            <p className="text-[0.78rem] text-[color:var(--text-faint)]">
              boleh diubah kapan saja
            </p>
          )}
        </div>
        <div className="mt-3.5 flex justify-between gap-2">
          {MOODS.map((m) => {
            const active = (todayMood?.mood ?? 0) === m.v;
            return (
              <button
                key={m.v}
                onClick={() => setMood(m.v)}
                onMouseEnter={() => setMoodHover(m.v)}
                onMouseLeave={() => setMoodHover(null)}
                className="scale-btn flex flex-1 flex-col items-center gap-1.5 rounded-2xl border px-1 py-3"
                style={{
                  borderColor: active ? m.color : "var(--border)",
                  background: active
                    ? `color-mix(in srgb, ${m.color} 14%, transparent)`
                    : moodHover === m.v
                      ? "var(--surface-strong)"
                      : "var(--surface)",
                  transform: active ? "translateY(-3px) scale(1.04)" : undefined,
                }}
                aria-pressed={active}
                aria-label={`Mood ${m.v}: ${m.label}`}
              >
                <FaceIcon mood={m.v} />
                <span
                  className="text-[0.68rem] font-semibold"
                  style={{ color: active ? m.color : "var(--text-faint)" }}
                >
                  {m.label}
                </span>
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* ---- progres + streak ---- */}
      <div className="grid grid-cols-2 gap-4">
        <Reveal delay={140} className="glass flex items-center gap-4 p-5">
          <span className="relative inline-grid h-16 w-16 shrink-0 place-items-center">
            <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90">
              <circle cx="20" cy="20" r="16" fill="none" stroke="var(--surface-strong)" strokeWidth="4" />
              <circle
                cx="20"
                cy="20"
                r="16"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 16}
                strokeDashoffset={
                  2 * Math.PI * 16 * (1 - progressPct / 100)
                }
                className="ring-progress"
              />
            </svg>
            <span className="text-[0.8rem] font-bold">{progressPct}%</span>
          </span>
          <div className="min-w-0">
            <p className="text-[0.72rem] uppercase tracking-wider text-[color:var(--text-faint)]">
              Hari ini
            </p>
            <p className="display text-lg leading-tight">
              {doneCount}/{activeHabits.length || 0}
            </p>
            <p className="text-[0.74rem] text-[color:var(--text-muted)]">kebiasaan</p>
          </div>
        </Reveal>

        <Reveal delay={180} className="glass flex items-center gap-4 p-5">
          <span className="flame inline-grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[color:var(--amber-soft)]">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3.5c.6 3-1.7 4.4-3.4 6.3C6.7 11.9 6 13.7 6 15.6 6 18.7 8.7 21 12 21s6-2.3 6-5.4c0-2.6-1.4-4.4-2.8-6.1-.5 1-1.3 1.7-2.3 2.1.6-2.8-.2-6.1-2.9-8.1Z"
                stroke="var(--amber)"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="text-[0.72rem] uppercase tracking-wider text-[color:var(--text-faint)]">
              Streak
            </p>
            <p className="display text-lg leading-tight">{streak} hari</p>
            <p className="text-[0.74rem] text-[color:var(--text-muted)]">
              {state.gamification.freezes} jeda siap · Lv {level.level}
            </p>
          </div>
        </Reveal>
      </div>

      {/* ---- pemulihan cepat (bila sempat bolong) ---- */}
      {showRecovery && (
        <Reveal
          delay={200}
          className="rounded-2xl border border-[color:color-mix(in_srgb,var(--amber)_45%,transparent)] bg-[color:var(--amber-soft)] p-5"
        >
          <p className="font-semibold text-[color:var(--amber)]">
            Mulai ulang kecil — tidak apa-apa.
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[color:var(--text-muted)]">
            Sudah {Math.max(daysIdle - 1, 1)} hari tidak ada aktivitas. Daripada
            mengejar semuanya sekarang, pilih satu kebiasaan versi 2 menit. Alasanmu
            tetap di sini menunggu.
          </p>
        </Reveal>
      )}

      {/* ---- aktivitas hari ini ---- */}
      <Reveal delay={220} className="glass p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
            Aktivitas hari ini
          </p>
          <Link href="/jadwal" className="link-draw text-[0.78rem] font-semibold text-[color:var(--accent)]">
            Lihat jadwal
          </Link>
        </div>

        {activeHabits.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[color:var(--border-strong)] px-4 py-8 text-center">
            <p className="text-sm font-medium">Belum ada kebiasaan</p>
            <p className="mt-1 text-[0.82rem] text-[color:var(--text-muted)]">
              Biarkan AI menyusun kebiasaan pertamamu dari hasil asesmen.
            </p>
            <Link href="/jadwal" className="btn btn-primary mt-4 !py-2.5 text-sm">
              Susun sekarang
            </Link>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {activeHabits.map((h) => {
              const log = doneToday(state, h.id);
              return (
                <li
                  key={h.id}
                  className="flex items-start gap-3.5 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3.5"
                >
                  <button
                    onClick={() => checkHabit(h.id)}
                    aria-pressed={!!log}
                    aria-label={`${log ? "Batalkan" : "Centang"} ${h.name}`}
                    className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition-all duration-300"
                    style={{
                      borderColor: log ? "var(--good)" : "var(--border-strong)",
                      background: log ? "var(--good)" : "transparent",
                      transform: log ? "scale(1.05)" : "scale(1)",
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M2.5 6.2 5 8.7 9.5 3.8"
                        stroke={log ? "#0a1a14" : "transparent"}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="tick-path"
                        style={{
                          strokeDasharray: 28,
                          strokeDashoffset: log ? 0 : 28,
                          transition: "stroke-dashoffset .5s var(--ease-expo)",
                        }}
                      />
                    </svg>
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className="text-[0.95rem] font-semibold leading-snug transition-all duration-500"
                      style={{
                        color: log ? "var(--text-faint)" : "var(--text)",
                        textDecoration: log ? "line-through" : "none",
                      }}
                    >
                      {h.name}
                    </p>
                    {h.reason && !log && (
                      <p className="display-italic mt-0.5 text-[0.8rem] leading-relaxed text-[color:var(--text-muted)]">
                        “{h.reason}”
                      </p>
                    )}
                    {log && (
                      <p className="mt-0.5 text-[0.76rem] text-[color:var(--good)]">
                        {log.mode === "dua-menit"
                          ? "selesai lewat versi 2 menit — tetap dihitung ✓"
                          : "selesai hari ini ✓"}
                      </p>
                    )}
                  </div>

                  {!log && (
                    <button
                      onClick={() => checkHabit(h.id, true)}
                      className="shrink-0 rounded-xl bg-[color:var(--amber-soft)] px-2.5 py-1.5 text-[0.72rem] font-bold text-[color:var(--amber)] transition-transform hover:-translate-y-0.5"
                      title={`Versi 2 menit: ${h.twoMinute}`}
                    >
                      ⚡ 2 mnt
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Reveal>

      {/* ---- blok berikutnya ---- */}
      {nextBlock && (
        <Reveal delay={260} className="glass-quiet flex items-center gap-4 px-5 py-4">
          <div className="w-14 shrink-0 text-center">
            <p className="display text-lg leading-none tabular-nums">{nextBlock.start}</p>
            <p className="text-[0.66rem] text-[color:var(--text-faint)]">berikutnya</p>
          </div>
          <div className="min-w-0 flex-1 border-l border-[color:var(--border)] pl-4">
            <p className="truncate text-sm font-semibold">{nextBlock.title}</p>
            {nextBlock.reason && (
              <p className="display-italic truncate text-[0.78rem] text-[color:var(--text-muted)]">
                “{nextBlock.reason}”
              </p>
            )}
          </div>
          <Link href="/jadwal" aria-label="Buka jadwal" className="shrink-0 text-[color:var(--text-faint)] hover:text-[color:var(--accent)]">
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
              <path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </Reveal>
      )}

      {/* ---- alasan terbesar ---- */}
      <Reveal delay={300} className="glass relative overflow-hidden p-6">
        <span
          className="breathe pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(233,162,59,0.22),transparent_70%)]"
          aria-hidden="true"
        />
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--amber)]">
          Alasan terbesar saya
        </p>
        {state.why ? (
          <p className="display-italic relative mt-3 text-[1.15rem] leading-relaxed sm:text-[1.3rem]">
            “{state.why}”
          </p>
        ) : (
          <div className="relative mt-3">
            <p className="text-sm text-[color:var(--text-muted)]">
              Tulis alasan terbesarmu berubah — kalimat ini yang akan kembali kepadamu
              saat semangat menurun.
            </p>
            <Link href="/onboarding" className="btn btn-quiet mt-4 !py-2.5 text-sm">
              Tulis sekarang
            </Link>
          </div>
        )}
      </Reveal>

      {/* ---- kutipan harian ---- */}
      <Reveal delay={340} className="glass-quiet p-6">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
          Kata hari ini
        </p>
        <blockquote className="display mt-3 text-[1.05rem] leading-relaxed">
          “{quote.text}”
        </blockquote>
        <p className="mt-2.5 text-[0.8rem] text-[color:var(--text-muted)]">
          — {quote.author}
          {quote.translated && (
            <span className="ml-1.5 text-[color:var(--text-faint)]">(terjemahan)</span>
          )}
        </p>
      </Reveal>

      {/* ---- level ---- */}
      <Reveal delay={380} className="glass-quiet px-5 py-4">
        <div className="flex items-center justify-between text-[0.8rem]">
          <span className="font-semibold">Level {level.level}</span>
          <span className="text-[color:var(--text-faint)]">
            {level.current}/{level.need} XP ke level berikutnya
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[color:var(--surface-strong)]">
          <div
            className="h-full rounded-full transition-[width] duration-1000"
            style={{
              width: `${level.pct}%`,
              background: "linear-gradient(90deg, var(--amber), var(--accent))",
              transitionTimingFunction: "var(--ease-expo)",
            }}
          />
        </div>
      </Reveal>
    </div>
  );
}
