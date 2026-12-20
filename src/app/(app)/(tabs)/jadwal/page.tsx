"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { generatePlan } from "@/lib/ai/schedule";
import type { BlockKind, ScheduleBlock } from "@/lib/types";
import { randomId } from "@/lib/crypto";
import { Reveal } from "@/components/reveal";
import { IconCalendar, IconSpark } from "@/components/icons";

const KIND_STYLE: Record<BlockKind, { label: string; color: string }> = {
  belajar: { label: "Belajar", color: "var(--accent)" },
  kebiasaan: { label: "Kebiasaan", color: "var(--amber)" },
  istirahat: { label: "Istirahat", color: "var(--text-faint)" },
  hobi: { label: "Hobi", color: "var(--clay)" },
  tetap: { label: "Tetap", color: "var(--text-muted)" },
  lainnya: { label: "Lainnya", color: "var(--text-muted)" },
};

const GEN_MESSAGES = [
  "Membaca hasil asesmenmu…",
  "Menyesuaikan jam produktifmu…",
  "Memasang versi 2 menit…",
  "Menyusun urutan harimu…",
];

const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export default function JadwalPage() {
  const { state, patch } = useApp();
  const [generating, setGenerating] = useState(false);
  const [msgIdx, setMsgIdx] = useState(0);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({
    title: "",
    start: "19:00",
    end: "19:30",
    kind: "lainnya" as BlockKind,
  });

  const hasAssessment = !!state.assessment?.completedAt;
  const busyDays = useMemo(() => {
    const bd = state.assessment?.answers.busy_days;
    return (Array.isArray(bd) ? bd : []).map(Number);
  }, [state.assessment?.answers.busy_days]);

  const blocks = useMemo(
    () => [...state.schedule].sort((a, b) => a.start.localeCompare(b.start)),
    [state.schedule]
  );

  const today = new Date().getDay();

  async function runGenerate() {
    if (generating) return;
    setGenerating(true);
    setMsgIdx(0);
    const timers = GEN_MESSAGES.map((_, i) =>
      setTimeout(() => setMsgIdx(i), i * 620)
    );
    await new Promise((r) => setTimeout(r, GEN_MESSAGES.length * 620 + 350));
    timers.forEach(clearTimeout);
    const plan = generatePlan(state);
    patch((s) => {
      s.schedule = plan.schedule;
      s.habits = plan.habits;
    });
    setGenerating(false);
  }

  function regenerate() {
    if (
      !window.confirm(
        "Susun ulang seluruh jadwal & daftar kebiasaan dengan AI? Catatan progres lama tetap tersimpan."
      )
    )
      return;
    void runGenerate();
  }

  function deleteBlock(b: ScheduleBlock) {
    if (!window.confirm(`Hapus blok “${b.title}”?`)) return;
    patch((s) => {
      s.schedule = s.schedule.filter((x) => x.id !== b.id);
    });
  }

  function addBlock() {
    if (!draft.title.trim()) return;
    const block: ScheduleBlock = {
      id: randomId(),
      days: [0, 1, 2, 3, 4, 5, 6],
      start: draft.start,
      end: draft.end,
      title: draft.title.trim(),
      kind: draft.kind,
      source: "user",
    };
    patch((s) => {
      s.schedule = [...s.schedule, block].sort((a, b) =>
        a.start.localeCompare(b.start)
      );
    });
    setDraft({ ...draft, title: "" });
    setAdding(false);
  }

  /* ---------- belum asesmen & belum ada jadwal ---------- */
  if (!hasAssessment && blocks.length === 0 && !generating) {
    return (
      <div className="space-y-5">
        <Reveal>
          <h1 className="display text-3xl">Jadwal</h1>
        </Reveal>
        <Reveal delay={100} className="glass grid place-items-center px-6 py-14 text-center">
          <IconCalendar width="26" height="26" className="text-[color:var(--accent)]" />
          <p className="display mt-4 text-xl">Mulai dari asesmen dulu</p>
          <p className="mt-2 max-w-sm text-sm text-[color:var(--text-muted)]">
            AI menyusun jadwal dari jawaban asesmenmu — minat, jam produktif, dan
            hambatanmu.
          </p>
          <Link href="/onboarding" className="btn btn-primary mt-5">
            Kerjakan asesmen
          </Link>
        </Reveal>
      </div>
    );
  }

  /* ---------- sedang menyusun / perlu disusun ---------- */
  if (generating || blocks.length === 0) {
    return (
      <div className="space-y-5">
        <Reveal>
          <h1 className="display text-3xl">Jadwal</h1>
          <p className="mt-2 text-sm text-[color:var(--text-muted)]">
            {generating
              ? "AI sedang menyusun — sesuaikan hasil asesmenmu."
              : "Belum ada jadwal. Biarkan AI menyusun yang pertama."}
          </p>
        </Reveal>

        <Reveal delay={100} className="glass grid place-items-center px-6 py-16 text-center">
          <span className={generating ? "breathe" : ""}>
            <IconSpark
              width="34"
              height="34"
              className="text-[color:var(--accent)]"
            />
          </span>
          <div className="mt-5 min-h-[2rem]" aria-live="polite">
            {generating ? (
              <p
                key={msgIdx}
                className="slide-up display text-lg text-[color:var(--text)]"
              >
                {GEN_MESSAGES[msgIdx]}
              </p>
            ) : (
              <p className="display text-lg">Jadwal pertamamu menunggu</p>
            )}
          </div>
          {!generating && (
            <>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[color:var(--text-muted)]">
                Berdasarkan {state.habits.length > 0 ? "hasil" : ""} asesmenmu: puncak
                semangat, batasan jam, dan hambatan yang kamu catat — plus versi 2 menit
                untuk hari-hari malas.
              </p>
              <button onClick={() => void runGenerate()} className="btn btn-primary mt-6">
                Susun dengan AI
              </button>
            </>
          )}
        </Reveal>
      </div>
    );
  }

  /* ---------- jadwal tersedia ---------- */
  return (
    <div className="space-y-6">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="display text-3xl">Jadwal</h1>
            <p className="mt-1.5 text-sm text-[color:var(--text-muted)]">
              {blocks.length} blok hari ini · ketuk blok untuk melihat alasan AI
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={regenerate} className="btn btn-quiet !py-2 !px-4 text-sm">
              Susun ulang AI
            </button>
            <button
              onClick={() => setAdding((a) => !a)}
              className="btn btn-primary !py-2 !px-4 text-sm"
            >
              {adding ? "Batal" : "+ Blok"}
            </button>
          </div>
        </div>
      </Reveal>

      {/* ---- strip minggu ---- */}
      <Reveal delay={80} className="glass-quiet flex items-center justify-between gap-1.5 px-4 py-3">
        {DAY_LABELS.map((label, idx) => {
          const isToday = idx === today;
          const isBusy = busyDays.includes(idx);
          return (
            <div
              key={label}
              className="flex-1 rounded-xl px-1 py-1.5 text-center"
              style={{
                background: isToday ? "color-mix(in srgb, var(--accent) 14%, transparent)" : "transparent",
                border: isToday ? "1px solid color-mix(in srgb, var(--accent) 45%, transparent)" : "1px solid transparent",
              }}
            >
              <p className="text-[0.7rem] font-semibold" style={{ color: isToday ? "var(--accent)" : "var(--text-faint)" }}>
                {label}
              </p>
              <p className="mt-0.5 text-[0.62rem]" style={{ color: isBusy ? "var(--clay)" : "var(--text-faint)", opacity: isBusy ? 1 : 0.55 }}>
                {isBusy ? "sibuk" : "luang"}
              </p>
            </div>
          );
        })}
      </Reveal>

      {/* ---- tambah blok ---- */}
      {adding && (
        <div className="sheet-in glass p-5">
          <h2 className="font-semibold">Tambah blok sendiri</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
            <input
              className="field"
              placeholder="Judul blok, mis. Magrib jalan kaki"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && addBlock()}
            />
            <input
              type="time"
              className="field !w-[9.5rem]"
              value={draft.start}
              onChange={(e) => setDraft({ ...draft, start: e.target.value })}
            />
            <input
              type="time"
              className="field !w-[9.5rem]"
              value={draft.end}
              onChange={(e) => setDraft({ ...draft, end: e.target.value })}
            />
            <select
              className="field !w-[9rem] appearance-none"
              value={draft.kind}
              onChange={(e) => setDraft({ ...draft, kind: e.target.value as BlockKind })}
            >
              {(Object.keys(KIND_STYLE) as BlockKind[]).map((k) => (
                <option key={k} value={k} style={{ background: "var(--bg-2)", color: "var(--text)" }}>
                  {KIND_STYLE[k].label}
                </option>
              ))}
            </select>
          </div>
          <button onClick={addBlock} className="btn btn-primary mt-3 !py-2.5">
            Tambahkan ke jadwal
          </button>
        </div>
      )}

      {/* ---- garis waktu ---- */}
      <div className="relative">
        <span
          aria-hidden="true"
          className="absolute bottom-4 left-[4.6rem] top-4 w-px bg-[linear-gradient(180deg,transparent,var(--border-strong)_8%,var(--border-strong)_92%,transparent)] sm:left-[5.4rem]"
        />
        <div className="space-y-3.5">
          {blocks.map((b, i) => {
            const style = KIND_STYLE[b.kind];
            const isToday = b.days.includes(today);
            return (
              <Reveal key={b.id} delay={Math.min(i * 70, 420)} className="relative flex gap-3 sm:gap-4">
                <div className="w-[3.9rem] shrink-0 pt-3.5 text-right sm:w-[4.7rem]">
                  <p
                    className="text-[0.82rem] font-semibold tabular-nums"
                    style={{ color: isToday ? "var(--text)" : "var(--text-faint)" }}
                  >
                    {b.start}
                  </p>
                  <p className="text-[0.68rem] tabular-nums text-[color:var(--text-faint)]">{b.end}</p>
                </div>
                <span
                  aria-hidden="true"
                  className="relative z-10 mt-5 h-2.5 w-2.5 shrink-0 rounded-full ring-4"
                  style={{ background: style.color, boxShadow: "0 0 0 4px var(--bg)" }}
                />
                <div className="timeline-item glass min-w-0 flex-1 px-4 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider"
                          style={{
                            background: `color-mix(in srgb, ${style.color} 16%, transparent)`,
                            color: style.color,
                          }}
                        >
                          {style.label}
                        </span>
                        {b.source === "user" && (
                          <span className="text-[0.66rem] text-[color:var(--text-faint)]">
                            darimu
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 truncate font-semibold leading-snug">{b.title}</p>
                      {b.reason && (
                        <p className="display-italic mt-1 text-[0.83rem] leading-relaxed text-[color:var(--text-muted)]">
                          “{b.reason}”
                        </p>
                      )}
                      {b.twoMinute && (
                        <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[color:var(--amber-soft)] px-2.5 py-1 text-[0.74rem] font-medium text-[color:var(--amber)]">
                          ⚡ versi 2 menit: {b.twoMinute}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteBlock(b)}
                      aria-label={`Hapus ${b.title}`}
                      className="shrink-0 rounded-lg p-1.5 text-[color:var(--text-faint)] transition-colors hover:text-[color:var(--danger)]"
                    >
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                        <path d="M3 4.5h10M6.5 4.5v-1a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1M5 4.5l.6 7a1 1 0 0 0 1 .9h2.8a1 1 0 0 0 1-.9l.6-7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* ---- kebiasaan awal ---- */}
      {state.habits.length > 0 && (
        <Reveal delay={150} className="glass p-6">
          <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--amber)]">
            <IconSpark width="15" height="15" /> Kebiasaan yang disusun AI
          </p>
          <ul className="mt-4 space-y-3.5">
            {state.habits.map((h) => (
              <li
                key={h.id}
                className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{h.name}</p>
                  <span className="rounded-full bg-[color:var(--amber-soft)] px-2.5 py-0.5 text-[0.7rem] font-bold text-[color:var(--amber)]">
                    ⚡ {h.twoMinute}
                  </span>
                </div>
                {h.reason && (
                  <p className="display-italic mt-1.5 text-[0.82rem] text-[color:var(--text-muted)]">
                    “{h.reason}”
                  </p>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[0.78rem] text-[color:var(--text-faint)]">
            Centang kebiasaan dari Beranda — progresnya mengisi streak dan poinmu.
          </p>
        </Reveal>
      )}
    </div>
  );
}
