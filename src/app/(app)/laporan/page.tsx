"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { careerSkillSuggestions, explainProfile, riasecFields, riasecLabel } from "@/lib/assessment/score";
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
          ⬇ Unduh / Simpan sebagai PDF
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
              ["Minat utama", riasecLabel(result.riasecCode).split(" · ")[0]],
              ["Asesmen", "Eksperimental"],
              ["Skrining suasana hati", state.assessment?.answers.low_interest_2w !== undefined && state.assessment?.answers.low_mood_2w !== undefined ? `${result.depressionScreenScore ?? 0}/6` : "Belum diisi"],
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
          Kode minat RIASEC {result.riasecCode}: {riasecLabel(result.riasecCode)}.
          Jawaban dicatat {state.assessment?.completedAt ? new Date(state.assessment.completedAt).toLocaleDateString("id-ID") : "—"}.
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

      <section className="mt-7">
        <h2 className="display text-xl">Minat, bakat yang dirasakan &amp; arah karier</h2>
        <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-muted)]">
          Ini hipotesis eksplorasi dari minat yang kamu pilih, bukan pengukuran bakat objektif atau rekomendasi profesi final.
        </p>
        <p className="mt-2 text-sm"><strong>Bidang yang mungkin dieksplorasi:</strong> {riasecFields(result.riasecCode).join(", ") || "Belum cukup data"}.</p>
        <p className="mt-2 text-sm"><strong>Keterampilan yang dapat dicoba:</strong> {careerSkillSuggestions(result.riasecCode).join(", ") || "Belum cukup data"}.</p>
        <p className="mt-2 text-sm"><strong>Hobi/kegiatan yang kamu tulis:</strong> {String(state.assessment?.answers.hobby_text || "Belum diisi")}</p>
        <p className="mt-2 text-sm"><strong>Pekerjaan/bidang impian:</strong> {String(state.assessment?.answers.dream_job || "Belum diisi")}</p>
        <p className="mt-2 text-sm"><strong>Kegiatan untuk dicoba:</strong> proyek mini yang menggabungkan minat teratasmu, berbicara dengan praktisi bidang, dan mencoba satu kelas/proyek pemula sebelum mengambil keputusan.</p>
      </section>

      <section className="mt-7 rounded-xl border border-[color:var(--border)] p-4">
        <h2 className="display text-xl">Skrining suasana hati (bukan diagnosis)</h2>
        <p className="mt-2 text-sm leading-relaxed">PHQ-2 gaya refleksi dua minggu: {state.assessment?.answers.low_interest_2w !== undefined && state.assessment?.answers.low_mood_2w !== undefined ? `skor ${result.depressionScreenScore ?? 0}/6` : "belum diisi"}. Skor 3 atau lebih hanya menandakan perlunya evaluasi lebih lanjut; tidak membuktikan depresi. Respons ini tidak menilai risiko bunuh diri.</p>
        {result.riskFlag && <p className="mt-3 text-sm font-semibold text-[color:var(--danger)]">Disarankan menghubungi psikolog/tenaga kesehatan jiwa untuk penilaian langsung. Jika ada bahaya segera, hubungi layanan darurat 112 atau Healing119 (119 ekstensi 8).</p>}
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
          <strong>Catatan profesional:</strong> Ini prototipe eksperimental untuk refleksi diri, bukan laporan psikologis klinis, diagnosis, atau tes bakat/kepribadian berstandar normatif. Butir Big Five dan RIASEC di sini belum tervalidasi dan tidak boleh disebut hasil tes standar. Skrining suasana hati bergaya PHQ-2 bukan diagnosis dan perlu diverifikasi psikolog; interpretasi, kesesuaian bahasa/budaya, serta kesimpulan wajib ditinjau psikolog berlisensi secara langsung sebelum dipakai untuk keputusan klinis atau karier.
        </p>
        <p className="mt-2">
          Diriku · Bukan layanan darurat · Darurat: 112 · Healing119: 119 ekstensi 8
        </p>
      </footer>
    </div>
  );
}
