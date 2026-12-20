"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { Reveal } from "@/components/reveal";

const greetings = [
  { until: 10, text: "Selamat pagi" },
  { until: 15, text: "Selamat siang" },
  { until: 18, text: "Selamat sore" },
  { until: 24, text: "Selamat malam" },
];

export default function BerandaPage() {
  const router = useRouter();
  const { state, logout } = useApp();

  useEffect(() => {
    if (!state.profile.onboardingDone) router.replace("/onboarding");
  }, [state.profile.onboardingDone, router]);

  const hour = new Date().getHours();
  const greeting = greetings.find((g) => hour < g.until)?.text ?? "Halo";
  const dateStr = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  if (!state.profile.onboardingDone) {
    return (
      <div className="grid min-h-[50vh] place-items-center text-[color:var(--text-muted)]">
        Menyiapkan ruangmu…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Reveal>
        <p className="text-[0.78rem] uppercase tracking-[0.18em] text-[color:var(--text-faint)]">
          {dateStr}
        </p>
        <h1 className="display mt-1.5 text-3xl">
          {greeting}, {state.profile.nickname}.
        </h1>
        <p className="mt-2 text-sm text-[color:var(--text-muted)]">
          Ruang amanmu sudah siap. Versi berikutnya akan mengisi halaman ini dengan
          aktivitas hari ini, progres, dan alasan terbesarmu.
        </p>
      </Reveal>

      <Reveal delay={120} className="glass p-6">
        <span className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--amber)]">
          Hari ini
        </span>
        <p className="display mt-2 text-lg">Belum ada kebiasaan tercatat</p>
        <p className="mt-1.5 text-sm text-[color:var(--text-muted)]">
          Setelah asesmen selesai, AI menyusun jadwal dan kebiasaan pertamamu —
          lengkap dengan versi 2 menit untuk hari-hari malas.
        </p>
      </Reveal>

      <Reveal delay={220} className="glass-quiet flex items-center justify-between p-5">
        <div>
          <p className="font-semibold">Akun lokal</p>
          <p className="text-sm text-[color:var(--text-muted)]">{state.email}</p>
        </div>
        <button onClick={() => void logout()} className="btn btn-ghost !py-2 !px-4 text-sm">
          Keluar
        </button>
      </Reveal>
    </div>
  );
}
