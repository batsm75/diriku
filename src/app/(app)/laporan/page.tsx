"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { currentStreak, levelOf } from "@/lib/gamification";
import { weekStats } from "@/lib/ai/weekly";
import { explainProfile, riasecLabel } from "@/lib/assessment/score";
import { exportJSON } from "@/lib/export";
import { Radar } from "@/components/radar";
import { Wordmark } from "@/components/logo";

/**
 * Laporan pengenalan diri — tampilan ramah cetak.
 * Tombol “Cetak / Simpan PDF” memakai dialog cetak peramban (FR-18).
 */
export default function LaporanPage() {
  const router = useRouter();
  const { state } = useApp();
  const [mounted, setMounted] = useState(false);
  const result = state.assessment?.result;

  useEffect(() => {
    setMounted(true);
    if (!state.assessment?.completedAt) router.replace("/onboarding");
  }, [state.assessment?.completedAt, router]);

  const stats = useMemo(() => weekStats(state), [state]);
  const streak = useMemo(() => currentStreak(state), [state]);

  if (!result) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-[color:var(--text-muted)]">
        Menyiapkan laporan…
      </div>
    );
  }

  const narrative = explainProfile(result);
  const today = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-2xl pb-14">
      {/* ---- aksi (tidak ikut tercetak) ---- */}
      <div className="no-print mb-6 flex flex-wrap gap-2.5">
        <button onClick={() => window.print()} className="btn btn-primary !py-2.5">
          ⬗ Cetak / Simpan PDF
        </button>
        <button onClick={() => exportJSON(state)} className="btn btn-quiet !py-2.5">
          ⬇ Unduh data (JSON)
        </button>
        <Link href="/beranda" className="btn btn-ghost !py-2.5">
          Kembali
        </Link>
      </div>

      {/* ---- kepala laporan ---- */}
      <header className="border-b border-[color:var(--border-strong)] pb-6">
        <Wordmark />
        <h1 className="display mt-5 text-3xl">Laporan Pengenalan Diri</h1>
        <p className="mt-2 text-sm text-[color:var(--text-muted)]">
          Untuk: <strong className="text-[color:var(--text)]">{state.profile.nickname}</strong>{" "}
          · Disusun {today} · Diriku v{process.env.NEXT_PUBLIC_APP_VERSION ?? ""}
        </p>
      </header>

      {/* ---- ringkasan eksekutif ---- */}
      <section className="mt-7">
        <h2 className="display text-xl">Ringkasan</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              ["Kode minat", result.riasecCode],
              ["Streak kini", `${streak} hari`],
              ["Rekor", `${state.gamification.bestStreak} hari`],
              ["Level", `${levelOf(state.gamification.xp).level}`],
            ] as [string, string][]
          ).map(([k, v]) => (
            <div key={k} className="rounded-xl border border-[color:var(--border)] px-3.5 py-3">
              <p className="text-[0.68rem] uppercase tracking-wider text-[color:var(--text-faint)]">
                {k}
              </p>
              <p className="display mt-1 text-lg">{v}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[color:var(--text-muted)]">
          {riasecLabel(result.riasecCode)} · Konsistensi 7 hari: {stats.doneCount}/
          {stats.possibleCount} ({stats.pct}%) · Mood rata-rata:{" "}
          {stats.moodAvg ?? "—"}
          {stats.moodAvg !== null && "/5"}
        </p>
      </section>

      {/* ---- kepribadian ---- */}
      <section className="mt-7">
        <h2 className="display text-xl">Kepribadian (Big Five)</h2>
        <div className="mt-3 flex flex-col items-center gap-5 sm:flex-row">
          <Radar bigFive={result.bigFive} />
          <ul className="w-full flex-1 space-y-2 text-sm">
            {(
              [
                ["Keterbukaan", result.bigFive.openness],
                ["Kehati-hatian", result.bigFive.conscientiousness],
                ["Ekstroversi", result.bigFive.extraversion],
                ["Keramahan", result.bigFive.agreeableness],
                ["Stabilitas emosi", result.bigFive.stability],
              ] as [string, number][]
            ).map(([label, v]) => (
              <li key={label} className="flex items-center gap-3">
                <span className="w-40 text-[color:var(--text-muted)]">{label}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-[color:var(--surface-strong)]">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${v}%`, background: "var(--accent)" }}
                  />
                </span>
                <span className="w-8 text-right font-semibold">{v}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---- minat, kekuatan, nilai ---- */}
      <section className="mt-7 grid gap-5 sm:grid-cols-2">
        <div>
          <h2 className="display text-xl">Kekuatan utama</h2>
          <ol className="mt-2.5 space-y-1.5 text-sm">
            {result.strengths.length > 0 ? (
              result.strengths.map((s, i) => (
                <li key={s}>
                  {i + 1}. <span className="capitalize">{s.replace(/_/g, " ")}</span>
                </li>
              ))
            ) : (
              <li className="text-[color:var(--text-faint)]">—</li>
            )}
          </ol>
        </div>
        <div>
          <h2 className="display text-xl">Nilai hidup</h2>
          <ol className="mt-2.5 space-y-1.5 text-sm">
            {result.values.length > 0 ? (
              result.values.map((v, i) => (
                <li key={v}>
                  {i + 1}. <span className="capitalize">{v.replace(/_/g, " ")}</span>
                </li>
              ))
            ) : (
              <li className="text-[color:var(--text-faint)]">—</li>
            )}
          </ol>
        </div>
      </section>

      {/* ---- kondisi & hambatan ---- */}
      <section className="mt-7">
        <h2 className="display text-xl">Kondisi &amp; peta hambatan</h2>
        <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-muted)]">
          Mood {result.emotion.mood}/5 · Energi {result.emotion.energy}/5 · Tidur{" "}
          {result.emotion.sleep}/5 · Stres {result.emotion.stress}/5 · Puncak energi:{" "}
          {result.patterns.peak} · Gaya motivasi: {result.motivation}
        </p>
        <p className="mt-2 text-sm">
          <span className="text-[color:var(--text-muted)]">Hambatan:</span>{" "}
          {result.barriers.length > 0
            ? result.barriers.map((b) => b.replace(/_/g, " ")).join(", ")
            : "—"}
        </p>
      </section>

      {/* ---- alasan terbesar ---- */}
      {state.why && (
        <section className="mt-7">
          <h2 className="display text-xl">Alasan terbesar</h2>
          <p className="display-italic mt-2 border-l-2 border-[color:var(--amber)] pl-4 text-base leading-relaxed">
            “{state.why}”
          </p>
        </section>
      )}

      {/* ---- narasi ---- */}
      <section className="mt-7">
        <h2 className="display text-xl">Penjelasan</h2>
        <div className="mt-2 space-y-3">
          {narrative.map((p, i) => (
            <p key={i} className="text-sm leading-relaxed text-[color:var(--text-muted)]">
              {p}
            </p>
          ))}
        </div>
      </section>

      {/* ---- evaluasi terakhir ---- */}
      {state.weeklyReviews[0] && (
        <section className="mt-7">
          <h2 className="display text-xl">Evaluasi mingguan terakhir</h2>
          <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-muted)]">
            {state.weeklyReviews[0].summary}
          </p>
          <p className="mt-2 text-sm leading-relaxed">
            <span className="font-semibold">Rekomendasi:</span>{" "}
            {state.weeklyReviews[0].recommendation}
          </p>
        </section>
      )}

      {/* ---- disclaimer ---- */}
      <footer className="mt-10 border-t border-[color:var(--border-strong)] pt-5 text-[0.75rem] leading-relaxed text-[color:var(--text-faint)]">
        <p>
          <strong>Disclaimer:</strong> Laporan ini adalah gambaran diri, bukan diagnosis,
          vonis, atau pengganti psikolog/psikiater. Hasil dapat berubah seiring waktu —
          disarankan mengulang asesmen setiap ±3 bulan. Kerangka Big Five &amp; RIASEC
          dipakai sebagai inspirasi, bukan tes psikologi baku.
        </p>
        <p className="mt-2">
          Diriku · Bukan layanan darurat · Darurat: 112 · Healing119: 119 ekstensi 8
        </p>
      </footer>
    </div>
  );
}
