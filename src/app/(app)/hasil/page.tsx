"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import {
  explainProfile,
  riasecFields,
  riasecLabel,
} from "@/lib/assessment/score";
import type { BigFive } from "@/lib/types";
import { Reveal } from "@/components/reveal";
import {
  IconSpark,
  IconShield,
} from "@/components/icons";

/* ---------------- radar Big Five ---------------- */

function Radar({ bigFive }: { bigFive: BigFive }) {
  const dims: [string, number][] = [
    ["Keterbukaan", bigFive.openness],
    ["Kehati-hatian", bigFive.conscientiousness],
    ["Ekstroversi", bigFive.extraversion],
    ["Keramahan", bigFive.agreeableness],
    ["Stabilitas", bigFive.stability],
  ];
  const cx = 110;
  const cy = 104;
  const R = 70;

  const pt = (i: number, r: number): [number, number] => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const poly = (scale: number) =>
    dims
      .map((_, i) => pt(i, R * scale).map((n) => n.toFixed(1)).join(","))
      .join(" ");
  const dataPoly = dims
    .map(([_, v], i) => pt(i, R * Math.max(v, 6) / 100).map((n) => n.toFixed(1)).join(","))
    .join(" ");

  return (
    <svg viewBox="0 0 220 208" className="w-full max-w-[330px]" role="img" aria-label="Grafik radar lima dimensi kepribadian">
      {[1, 0.75, 0.5, 0.25].map((s) => (
        <polygon
          key={s}
          points={poly(s)}
          fill="none"
          stroke="var(--border)"
          strokeWidth="1"
        />
      ))}
      {dims.map((_, i) => {
        const [x, y] = pt(i, R);
        return (
          <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border)" strokeWidth="1" />
        );
      })}
      <g
        className="pop"
        style={{
          transformBox: "fill-box",
          transformOrigin: "center",
          animationDelay: "0.35s",
        }}
      >
        <polygon
          points={dataPoly}
          fill="color-mix(in srgb, var(--accent) 22%, transparent)"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {dims.map(([_, v], i) => {
          const [x, y] = pt(i, R * Math.max(v, 6) / 100);
          return <circle key={i} cx={x} cy={y} r="3.4" fill="var(--accent)" />;
        })}
      </g>
      {dims.map(([label, v], i) => {
        const [x, y] = pt(i, R + 24);
        return (
          <g key={label}>
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="9.5"
              fill="var(--text-muted)"
              fontFamily="var(--font-body)"
            >
              {label}
            </text>
            <text
              x={x}
              y={y + 11}
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="var(--accent)"
              fontFamily="var(--font-body)"
            >
              {v}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------- meter emosi (lima titik) ---------------- */

function Dots({ value, danger = false }: { value: number; danger?: boolean }) {
  return (
    <span className="flex gap-1.5" aria-label={`${value} dari 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className="h-2.5 w-2.5 rounded-full transition-all duration-500"
          style={{
            background:
              n <= value
                ? danger
                  ? "var(--danger)"
                  : "var(--accent)"
                : "var(--surface-strong)",
            transform: n <= value ? "scale(1)" : "scale(0.8)",
          }}
        />
      ))}
    </span>
  );
}

const DIM_LABELS: [keyof BigFive, string][] = [
  ["openness", "Keterbukaan"],
  ["conscientiousness", "Kehati-hatian"],
  ["extraversion", "Ekstroversi"],
  ["agreeableness", "Keramahan"],
  ["stability", "Stabilitas emosi"],
];

/* ---------------- halaman hasil ---------------- */

export default function HasilPage() {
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
        Menyiapkan hasil…
      </div>
    );
  }

  const narrative = explainProfile(result);
  const fields = riasecFields(result.riasecCode);

  return (
    <div className="mx-auto max-w-2xl pb-12">
      {/* ---- judul ---- */}
      <Reveal>
        <p className="text-[0.75rem] uppercase tracking-[0.2em] text-[color:var(--amber)]">
          Hasil pengenalan diri
        </p>
        <h1 className="display mt-2 text-3xl sm:text-4xl">
          Ini gambaran dirimu,
          <br />
          <span className="display-italic text-[color:var(--accent)]">
            {state.profile.nickname}.
          </span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[color:var(--text-muted)]">
          Bukan vonis, bukan label — sebuah peta yang bisa berubah seiring kamu
          bergerak. Baca pelan-pelan saja.
        </p>
      </Reveal>

      {result.riskFlag && (
        <Reveal delay={80} className="crisis-pulse mt-6 rounded-2xl border border-[color:color-mix(in_srgb,var(--danger)_45%,transparent)] bg-[color:var(--danger-soft)] p-5">
          <p className="flex items-center gap-2 font-semibold text-[color:var(--danger)]">
            <IconShield width="17" height="17" /> Catatan lembut untukmu
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-muted)]">
            Tingkat stresmu terlihat tinggi belakangan ini. Diriku bukan alat
            diagnosis — jika kondisi ini berlangsung lama atau memberat, bicaralah
            dengan profesional. Kamu juga bisa menghubungi Healing119 (119 ekstensi 8,
            gratis &amp; anonim).
          </p>
        </Reveal>
      )}

      {/* ---- RIASEC ---- */}
      <Reveal delay={120} className="glass mt-6 p-6">
        <span className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
          Minat karier · kode tiga huruf
        </span>
        <div className="mt-3 flex flex-wrap items-end gap-4">
          <div className="flex gap-2" aria-label={`Kode ${result.riasecCode}`}>
            {result.riasecCode.split("").map((c, i) => (
              <span
                key={i}
                className="display pop grid h-16 w-16 place-items-center rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface-strong)] text-3xl text-[color:var(--accent)]"
                style={{ animationDelay: `${0.15 + i * 0.12}s` }}
              >
                {c}
              </span>
            ))}
          </div>
          <p className="min-w-[220px] flex-1 text-sm leading-relaxed text-[color:var(--text-muted)]">
            {riasecLabel(result.riasecCode)}
          </p>
        </div>
        {fields.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {fields.map((f) => (
              <span
                key={f}
                className="rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-1 text-[0.78rem] capitalize text-[color:var(--text-muted)]"
              >
                {f}
              </span>
            ))}
          </div>
        )}
        {/* bar per huruf */}
        <div className="mt-5 space-y-2.5">
          {(Object.keys(result.riasec) as (keyof typeof result.riasec)[]).map((k) => (
            <div key={k} className="flex items-center gap-3 text-[0.8rem]">
              <span className="w-4 font-bold text-[color:var(--text)]">{k}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[color:var(--surface-strong)]">
                <div
                  className="h-full rounded-full transition-[width] duration-1000"
                  style={{
                    width: mounted ? `${result.riasec[k]}%` : "0%",
                    background: "linear-gradient(90deg, var(--accent), var(--amber))",
                    transitionTimingFunction: "var(--ease-expo)",
                    transitionDelay: "0.3s",
                  }}
                />
              </div>
              <span className="w-8 text-right text-[color:var(--text-faint)]">
                {result.riasec[k]}
              </span>
            </div>
          ))}
        </div>
      </Reveal>

      {/* ---- Big Five ---- */}
      <Reveal delay={180} className="glass mt-5 p-6">
        <span className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
          Kepribadian · lima dimensi
        </span>
        <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
          <Radar bigFive={result.bigFive} />
          <div className="w-full flex-1 space-y-3.5">
            {DIM_LABELS.map(([key, label]) => (
              <div key={key}>
                <div className="flex justify-between text-[0.82rem]">
                  <span className="text-[color:var(--text-muted)]">{label}</span>
                  <span className="font-semibold">{result.bigFive[key]}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[color:var(--surface-strong)]">
                  <div
                    className="h-full rounded-full transition-[width] duration-1000"
                    style={{
                      width: mounted ? `${result.bigFive[key]}%` : "0%",
                      background: "var(--accent)",
                      transitionTimingFunction: "var(--ease-expo)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ---- kekuatan & nilai ---- */}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Reveal delay={220} className="glass p-6">
          <span className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
            Kekuatan utama
          </span>
          <ul className="mt-3.5 space-y-2">
            {result.strengths.length > 0 ? (
              result.strengths.map((s, i) => (
                <li key={s} className="flex items-center gap-3 text-sm">
                  <span
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--accent)_15%,transparent)] text-[0.75rem] font-bold text-[color:var(--accent)]"
                    style={{ animation: "pop .5s var(--ease-spring) both", animationDelay: `${i * 0.07}s` }}
                  >
                    {i + 1}
                  </span>
                  <span className="capitalize">{s.replace(/_/g, " ")}</span>
                </li>
              ))
            ) : (
              <li className="text-sm text-[color:var(--text-faint)]">
                Belum dipilih — bisa dilengkapi saat asesmen ulang.
              </li>
            )}
          </ul>
        </Reveal>

        <Reveal delay={260} className="glass p-6">
          <span className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
            Nilai hidup (berurutan)
          </span>
          <ol className="mt-3.5 space-y-2">
            {result.values.length > 0 ? (
              result.values.map((v, i) => (
                <li key={v} className="flex items-center gap-3 text-sm">
                  <span className="display w-6 text-[color:var(--amber)]">{i + 1}.</span>
                  <span className="capitalize">{v.replace(/_/g, " ")}</span>
                </li>
              ))
            ) : (
              <li className="text-sm text-[color:var(--text-faint)]">Belum dijawab.</li>
            )}
          </ol>
        </Reveal>
      </div>

      {/* ---- kondisi & pola ---- */}
      <Reveal delay={300} className="glass mt-5 p-6">
        <span className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
          Kondisi emosi &amp; pola energi
        </span>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(
            [
              ["Mood", result.emotion.mood, false],
              ["Energi", result.emotion.energy, false],
              ["Tidur", result.emotion.sleep, false],
              ["Stres", result.emotion.stress, true],
            ] as [string, number, boolean][]
          ).map(([label, val, danger]) => (
            <div key={label} className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-3.5">
              <p className="text-[0.78rem] text-[color:var(--text-muted)]">{label}</p>
              <div className="mt-2">
                <Dots value={val} danger={danger && val >= 4} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[0.85rem] text-[color:var(--text-muted)]">
          <span>
            Puncak semangat:{" "}
            <strong className="text-[color:var(--text)]">{result.patterns.peak}</strong>
          </span>
          <span>
            Gaya motivasi:{" "}
            <strong className="text-[color:var(--text)]">{result.motivation}</strong>
          </span>
          <span>
            Kesiapan berubah:{" "}
            <strong className="text-[color:var(--text)]">{result.readiness.ready}%</strong>
          </span>
        </div>
        {result.patterns.procrastinate.length > 0 && (
          <p className="mt-3 text-[0.85rem] text-[color:var(--text-muted)]">
            Pemicu menunda:{" "}
            <span className="text-[color:var(--text)]">
              {result.patterns.procrastinate.map((p) => p.replace(/_/g, " ")).join(", ")}
            </span>
          </p>
        )}
      </Reveal>

      {/* ---- hambatan ---- */}
      <Reveal delay={340} className="glass mt-5 p-6">
        <span className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
          Peta hambatan
        </span>
        <div className="mt-3.5 flex flex-wrap gap-2">
          {result.barriers.length > 0 ? (
            result.barriers.map((b) => (
              <span
                key={b}
                className="rounded-full border border-[color:color-mix(in_srgb,var(--clay)_45%,transparent)] bg-[color-mix(in_srgb,var(--clay)_12%,transparent)] px-3.5 py-1.5 text-[0.8rem] font-medium"
              >
                {b.replace(/_/g, " ")}
              </span>
            ))
          ) : (
            <span className="text-sm text-[color:var(--text-faint)]">Belum dijawab.</span>
          )}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[color:var(--text-muted)]">
          Hambatan ini bukan aib — justru bahan bakar. AI akan menyiapkan rencana
          “jika…maka” untuk tiap poin di atas.
        </p>
      </Reveal>

      {/* ---- narasi ---- */}
      <Reveal delay={380} className="glass mt-5 p-6">
        <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">
          <IconSpark width="15" height="15" /> Dibaca dengan bahasa sehari-hari
        </p>
        <div className="mt-3 space-y-3.5">
          {narrative.map((p, i) => (
            <p
              key={i}
              className="text-[0.93rem] leading-relaxed text-[color:var(--text-muted)]"
              style={{
                animation: "slide-up .7s var(--ease-expo) both",
                animationDelay: `${0.4 + i * 0.12}s`,
              }}
            >
              {p}
            </p>
          ))}
        </div>
      </Reveal>

      {/* ---- CTA ---- */}
      <Reveal delay={440} className="mt-8 text-center">
        <Link href="/jadwal" className="btn btn-primary">
          Susun jadwal &amp; kebiasaanku
        </Link>
        <p className="mt-3 text-[0.8rem] text-[color:var(--text-faint)]">
          Semua jawaban tersimpan terenkripsi di perangkatmu. Ulang asesmen kapan saja
          untuk melihat perubahannya.
        </p>
      </Reveal>
    </div>
  );
}
