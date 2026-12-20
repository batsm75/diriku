"use client";

import { Reveal } from "@/components/reveal";
import { IconCalendar } from "@/components/icons";

export default function JadwalPage() {
  return (
    <div className="space-y-5">
      <Reveal>
        <h1 className="display text-3xl">Jadwal</h1>
        <p className="mt-2 text-sm text-[color:var(--text-muted)]">
          Blok waktu harian &amp; mingguan, kebiasaan beserta versi 2 menitnya.
        </p>
      </Reveal>

      <Reveal delay={120} className="glass grid place-items-center px-6 py-14 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-[color:var(--accent)]">
          <IconCalendar width="26" height="26" />
        </span>
        <p className="display mt-4 text-xl">Jadwal disusun setelah asesmen</p>
        <p className="mt-2 max-w-sm text-sm text-[color:var(--text-muted)]">
          AI akan menyusun blok waktu berdasarkan minat, jam produktif, dan batasan
          kuliah/kerjamu — lalu kamu bebas menggeser atau menghapusnya.
        </p>
      </Reveal>
    </div>
  );
}
