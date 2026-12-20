"use client";

import { Reveal } from "@/components/reveal";
import { IconChart } from "@/components/icons";

export default function EvaluasiPage() {
  return (
    <div className="space-y-5">
      <Reveal>
        <h1 className="display text-3xl">Evaluasi &amp; Riwayat</h1>
        <p className="mt-2 text-sm text-[color:var(--text-muted)]">
          Evaluasi mingguan, grafik mood, jurnal, hasil tes, dan ekspor laporan.
        </p>
      </Reveal>

      <Reveal delay={120} className="glass grid place-items-center px-6 py-14 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-[color:var(--accent)]">
          <IconChart width="26" height="26" />
        </span>
        <p className="display mt-4 text-xl">Riwayat mulai terisi setelah kamu mulai</p>
        <p className="mt-2 max-w-sm text-sm text-[color:var(--text-muted)]">
          Setiap centang, mood, dan jurnal akan terakumulasi di sini — lengkap dengan
          evaluasi mingguan yang jujur dan tidak menghakimi.
        </p>
      </Reveal>
    </div>
  );
}
