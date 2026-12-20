"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import {
  BADGES,
  addXP,
  currentStreak,
  evaluateBadges,
  levelOf,
  recordActivity,
  XP_EVENTS,
} from "@/lib/gamification";
import { draftWeeklyReview, weekStats } from "@/lib/ai/weekly";
import type { WeeklyReview } from "@/lib/types";
import { addDaysISO, todayISO } from "@/lib/types";
import { randomId } from "@/lib/crypto";
import { Reveal } from "@/components/reveal";
import { CrisisPanel } from "@/components/crisis-panel";
import { detectCrisis } from "@/lib/ai/crisis";
import {
  IconChart,
  IconMoon,
  IconSpark,
  IconQuote,
} from "@/components/icons";

const JOURNAL_PROMPTS = [
  "Apa yang paling ingin kamu ucapkan terima kasih hari ini?",
  "Apa satu hal kecil yang hari ini berjalan lebih baik dari kemarin?",
  "Perasaan apa yang paling menemani kamu hari ini — dan dari mana datangnya?",
  "Jika besok dimulai dari satu hal, apa yang ingin kamu sentuh?",
  "Apa yang sedang kamu hindari, dan apa yang sebenarnya kamu butuhkan?",
];

function Heatmap({ days }: { days: { date: string; count: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <div
      className="grid grid-flow-col grid-rows-7 gap-[3px]"
      role="img"
      aria-label="Peta konsistensi 12 minggu terakhir"
    >
      {days.map((d) => {
        const intensity = d.count === 0 ? 0 : Math.ceil((d.count / max) * 3);
        const colors = [
          "var(--surface-strong)",
          "color-mix(in srgb, var(--accent) 30%, transparent)",
          "color-mix(in srgb, var(--accent) 60%, transparent)",
          "var(--accent)",
        ];
        return (
          <span
            key={d.date}
            title={`${d.date}: ${d.count} aktivitas`}
            className="heat-cell h-3 w-3 rounded-[3px]"
            style={{ background: colors[intensity] }}
          />
        );
      })}
    </div>
  );
}

function MoodSpark({ values }: { values: { date: string; mood: number }[] }) {
  const w = 320;
  const h = 76;
  if (values.length < 2) {
    return (
      <p className="py-6 text-center text-[0.83rem] text-[color:var(--text-faint)]">
        Butuh minimal dua check-in untuk membentuk grafik.
      </p>
    );
  }
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * (w - 16) + 8;
    const y = h - 10 - ((v.mood - 1) / 4) * (h - 24);
    return [x, y] as const;
  });
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Grafik mood 14 hari terakhir">
      <line x1="8" y1={h - 10} x2={w - 8} y2={h - 10} stroke="var(--border)" strokeWidth="1" />
      <polyline
        points={line}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="spark-path"
      />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" fill="var(--accent)" className="pop" style={{ animationDelay: `${0.4 + i * 0.05}s` }} />
      ))}
    </svg>
  );
}

export default function EvaluasiPage() {
  const router = useRouter();
  const { state, patch } = useApp();
  const [busyReview, setBusyReview] = useState(false);
  const [journalText, setJournalText] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [journalCrisis, setJournalCrisis] = useState(false);

  const stats = useMemo(() => weekStats(state), [state]);
  const streak = useMemo(() => currentStreak(state), [state]);
  const level = levelOf(state.gamification.xp);

  const weekStart = addDaysISO(todayISO(), -6);
  const latestReview = state.weeklyReviews.find((r) => r.weekStart >= weekStart);

  const mood14 = useMemo(() => {
    const from = addDaysISO(todayISO(), -13);
    return [...state.moods]
      .filter((m) => m.date >= from)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((m) => ({ date: m.date, mood: m.mood }));
  }, [state.moods]);

  const heatDays = useMemo(() => {
    const out: { date: string; count: number }[] = [];
    for (let i = 83; i >= 0; i--) {
      const date = addDaysISO(todayISO(), -i);
      out.push({
        date,
        count: state.habitLogs.filter((l) => l.date === date).length,
      });
    }
    return out;
  }, [state.habitLogs]);

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }

  function generateReview() {
    if (busyReview) return;
    setBusyReview(true);
    setTimeout(() => {
      const draft = draftWeeklyReview(state);
      const review: WeeklyReview = {
        id: randomId(),
        weekStart: addDaysISO(todayISO(), -6),
        weekEnd: todayISO(),
        summary: draft.summary,
        wins: draft.wins,
        obstacles: draft.obstacles,
        recommendation: draft.recommendation,
        decision: null,
        createdAt: Date.now(),
      };
      patch((s) => {
        s.weeklyReviews = [review, ...s.weeklyReviews].slice(0, 12);
      });
      setBusyReview(false);
      flash("Evaluasi mingguan siap dibaca.");
    }, 900);
  }

  function decide(reviewId: string, decision: "setuju" | "tolak") {
    patch((s) => {
      const r = s.weeklyReviews.find((x) => x.id === reviewId);
      if (r && !r.decision) {
        r.decision = decision;
        addXP(s, XP_EVENTS.review);
        recordActivity(s);
      }
    });
    flash(decision === "setuju" ? `Rekomendasi diterima · +${XP_EVENTS.review} XP` : "Rekomendasi ditolak — tetap oke.");
  }

  function saveJournal() {
    const text = journalText.trim();
    if (text.length < 5) return;
    patch((s) => {
      s.journals.unshift({
        id: `j-${Date.now()}`,
        date: todayISO(),
        kind: s.journals.length % 2 === 0 ? "terpandu" : "bebas",
        prompt: JOURNAL_PROMPTS[s.journals.length % JOURNAL_PROMPTS.length],
        text,
        at: Date.now(),
      });
      addXP(s, XP_EVENTS.journal);
      recordActivity(s);
      const earned = evaluateBadges(s);
      void earned;
    });
    setJournalText("");
    if (detectCrisis(text)) setJournalCrisis(true);
    else flash(`Jurnal tersimpan · +${XP_EVENTS.journal} XP`);
  }

  function deleteJournal(id: string) {
    if (!window.confirm("Hapus entri jurnal ini?")) return;
    patch((s) => {
      s.journals = s.journals.filter((j) => j.id !== id);
    });
  }

  function retakeAssessment() {
    if (
      !window.confirm(
        "Mulai asesmen ulang? Hasil lama tetap tersimpan di riwayat untuk dibandingkan."
      )
    )
      return;
    patch((s) => {
      if (s.assessment?.result) {
        s.pastResults = [
          ...(s.pastResults ?? []),
          { at: s.assessment.completedAt ?? Date.now(), result: s.assessment.result },
        ];
      }
      s.assessment = null;
    });
    router.push("/onboarding");
  }

  const ownedBadges = new Set(state.gamification.badges);

  return (
    <div className="space-y-6">
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4">
          <p className="pop glass-quiet px-4 py-2.5 text-center text-[0.83rem] font-medium">
            {toast}
          </p>
        </div>
      )}

      {journalCrisis && (
        <div className="mb-2">
          <CrisisPanel compact onDismiss={() => setJournalCrisis(false)} />
        </div>
      )}

      <Reveal>
        <h1 className="display text-3xl">Evaluasi &amp; Riwayat</h1>
        <p className="mt-2 text-sm text-[color:var(--text-muted)]">
          Baca jujur, tanpa menghakimi — lalu putuskan sendiri apa yang berubah.
        </p>
      </Reveal>

      {/* ---- evaluasi mingguan ---- */}
      <Reveal delay={90} className="glass p-6">
        <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">
          <IconSpark width="15" height="15" /> Evaluasi mingguan
        </p>

        {!latestReview ? (
          <div className="mt-4">
            <p className="text-sm leading-relaxed text-[color:var(--text-muted)]">
              AI merangkum 7 hari terakirmu: kebiasaan terpenuhi, mood, hambatan yang
              muncul, dan satu rekomendasi untuk minggu depan.
            </p>
            <button
              onClick={generateReview}
              disabled={busyReview}
              className="btn btn-primary mt-4"
            >
              {busyReview ? "Membaca minggumu…" : "Buat evaluasi minggu ini"}
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <p className="text-[0.95rem] leading-relaxed text-[color:var(--text)]">
              {latestReview.summary}
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[color:color-mix(in_srgb,var(--good)_40%,transparent)] bg-[color-mix(in_srgb,var(--good)_10%,transparent)] p-4">
                <p className="text-[0.75rem] font-bold uppercase tracking-wider text-[color:var(--good)]">
                  Yang layak dirayakan
                </p>
                <ul className="mt-2 space-y-1.5 text-[0.85rem] text-[color:var(--text-muted)]">
                  {latestReview.wins.map((w, i) => (
                    <li key={i}>✓ {w}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-[color:color-mix(in_srgb,var(--clay)_40%,transparent)] bg-[color-mix(in_srgb,var(--clay)_10%,transparent)] p-4">
                <p className="text-[0.75rem] font-bold uppercase tracking-wider text-[color:var(--clay)]">
                  Yang perlu dilihat
                </p>
                <ul className="mt-2 space-y-1.5 text-[0.85rem] text-[color:var(--text-muted)]">
                  {latestReview.obstacles.map((o, i) => (
                    <li key={i}>· {o}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
              <p className="text-[0.75rem] font-bold uppercase tracking-wider text-[color:var(--text-faint)]">
                Rekomendasi minggu depan
              </p>
              <p className="display-italic mt-2 text-[0.98rem] leading-relaxed">
                {latestReview.recommendation}
              </p>
            </div>

            {!latestReview.decision ? (
              <div className="flex flex-wrap gap-3">
                <button onClick={() => decide(latestReview.id, "setuju")} className="btn btn-primary !py-2.5">
                  Terapkan rekomendasi
                </button>
                <button onClick={() => decide(latestReview.id, "tolak")} className="btn btn-ghost !py-2.5">
                  Minggu ini tidak
                </button>
              </div>
            ) : (
              <p className="text-[0.83rem] text-[color:var(--text-faint)]">
                Keputusanmu:{" "}
                <strong className="text-[color:var(--text)]">
                  {latestReview.decision === "setuju" ? "diterapkan" : "dilewatkan"}
                </strong>{" "}
                · kendali tetap di tanganmu.
              </p>
            )}
          </div>
        )}
      </Reveal>

      {/* ---- mood ---- */}
      <Reveal delay={140} className="glass p-6">
        <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
          <IconMoon width="15" height="15" /> Mood 14 hari terakhir
        </p>
        <div className="mt-3">
          <MoodSpark values={mood14} />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-6 text-[0.83rem] text-[color:var(--text-muted)]">
          <span>
            Rata-rata:{" "}
            <strong className="text-[color:var(--text)]">
              {stats.moodAvg ?? "—"}
              {stats.moodAvg !== null && "/5"}
            </strong>
          </span>
          <span>
            Check-in: <strong className="text-[color:var(--text)]">{mood14.length} hari</strong>
          </span>
          <span>
            Streak: <strong className="text-[color:var(--text)]">{streak} hari</strong>
          </span>
        </div>
        <Link href="/beranda" className="link-draw mt-3 inline-block text-[0.83rem] font-semibold text-[color:var(--accent)]">
          Check-in mood di Beranda →
        </Link>
      </Reveal>

      {/* ---- jurnal ---- */}
      <Reveal delay={180} className="glass p-6">
        <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
          <IconQuote width="15" height="15" /> Jurnal
        </p>
        <p className="mt-3 text-sm text-[color:var(--text-muted)]">
          {JOURNAL_PROMPTS[state.journals.length % JOURNAL_PROMPTS.length]}
        </p>
        <textarea
          className="field mt-3 min-h-[110px] resize-y"
          placeholder="Tulis apa pun — panjang pendek tidak masalah."
          value={journalText}
          onChange={(e) => setJournalText(e.target.value)}
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-[0.75rem] text-[color:var(--text-faint)]">
            Terenkripsi di perangkatmu
          </span>
          <button
            onClick={saveJournal}
            disabled={journalText.trim().length < 5}
            className="btn btn-primary !py-2.5 text-sm"
            style={{ opacity: journalText.trim().length < 5 ? 0.55 : 1 }}
          >
            Simpan jurnal
          </button>
        </div>

        {state.journals.length > 0 && (
          <ul className="mt-5 space-y-2.5">
            {state.journals.slice(0, 6).map((j) => (
              <li key={j.id} className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[0.74rem] font-semibold text-[color:var(--text-faint)]">
                    {j.date} · {j.kind}
                  </span>
                  <button
                    onClick={() => deleteJournal(j.id)}
                    aria-label="Hapus jurnal"
                    className="text-[color:var(--text-faint)] hover:text-[color:var(--danger)]"
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
                <p className="mt-1.5 text-[0.88rem] leading-relaxed text-[color:var(--text-muted)]">
                  {j.text.length > 220 ? j.text.slice(0, 220) + "…" : j.text}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Reveal>

      {/* ---- heatmap konsistensi ---- */}
      <Reveal delay={220} className="glass p-6">
        <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
          <IconChart width="15" height="15" /> Konsistensi 12 minggu
        </p>
        <div className="mt-4 overflow-x-auto pb-1">
          <Heatmap days={heatDays} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              ["Selesai (7 hari)", `${stats.doneCount}/${stats.possibleCount}`],
              ["Persentase", `${stats.pct}%`],
              ["Rekor streak", `${state.gamification.bestStreak}`],
              ["Level", `${level.level}`],
            ] as [string, string][]
          ).map(([label, val]) => (
            <div key={label} className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-3.5 py-3">
              <p className="text-[0.7rem] uppercase tracking-wider text-[color:var(--text-faint)]">
                {label}
              </p>
              <p className="display mt-1 text-lg">{val}</p>
            </div>
          ))}
        </div>
      </Reveal>

      {/* ---- lencana ---- */}
      <Reveal delay={260} className="glass p-6">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
          Lencana · {state.gamification.badges.length}/{BADGES.length}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {BADGES.map((b) => {
            const owned = ownedBadges.has(b.id);
            return (
              <div
                key={b.id}
                className="rounded-2xl border px-4 py-3.5 transition-all"
                style={{
                  borderColor: owned ? "color-mix(in srgb, var(--amber) 45%, transparent)" : "var(--border)",
                  background: owned ? "var(--amber-soft)" : "var(--surface)",
                  opacity: owned ? 1 : 0.55,
                }}
              >
                <p className="display text-xl" style={{ color: owned ? "var(--amber)" : "var(--text-faint)" }}>
                  {b.glyph}
                </p>
                <p className="mt-1 text-[0.85rem] font-semibold">{b.name}</p>
                <p className="mt-0.5 text-[0.72rem] leading-snug text-[color:var(--text-muted)]">
                  {b.desc}
                </p>
              </div>
            );
          })}
        </div>
      </Reveal>

      {/* ---- riwayat asesmen ---- */}
      <Reveal delay={300} className="glass p-6">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
          Perkembangan asesmen
        </p>
        <div className="mt-4 space-y-2.5">
          {state.assessment?.result && (
            <div className="flex items-center justify-between rounded-xl border border-[color:var(--accent)] bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] px-4 py-3">
              <div>
                <p className="text-sm font-semibold">
                  Hasil saat ini · kode {state.assessment.result.riasecCode}
                </p>
                <p className="text-[0.75rem] text-[color:var(--text-muted)]">
                  {state.assessment.completedAt
                    ? new Date(state.assessment.completedAt).toLocaleDateString("id-ID")
                    : "—"}
                </p>
              </div>
              <Link href="/hasil" className="link-draw text-[0.8rem] font-semibold text-[color:var(--accent)]">
                Lihat
              </Link>
            </div>
          )}
          {(state.pastResults ?? []).map((p, i) => (
            <div key={i} className="flex items-center justify-between rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3">
              <div>
                <p className="text-sm font-semibold">
                  Asesmen lama · kode {p.result.riasecCode}
                </p>
                <p className="text-[0.75rem] text-[color:var(--text-muted)]">
                  {new Date(p.at).toLocaleDateString("id-ID")} · mood{" "}
                  {p.result.emotion.mood}/5 · stres {p.result.emotion.stress}/5
                </p>
              </div>
            </div>
          ))}
          {!state.assessment?.result && (state.pastResults ?? []).length === 0 && (
            <p className="text-sm text-[color:var(--text-faint)]">Belum ada hasil tersimpan.</p>
          )}
        </div>
        <button onClick={retakeAssessment} className="btn btn-quiet mt-4 !py-2.5 text-sm">
          Ulangi asesmen (±25 menit)
        </button>
        <p className="mt-3 text-[0.76rem] text-[color:var(--text-faint)]">
          Disarankan setiap 3 bulan — hasil boleh berubah, dan itu bagus.
        </p>
      </Reveal>
    </div>
  );
}
