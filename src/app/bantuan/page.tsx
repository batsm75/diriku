import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/logo";
import { IconPhone, IconShield } from "@/components/icons";

export const metadata: Metadata = {
  title: "Pusat Bantuan & Kontak Darurat",
  description:
    "Pusat bantuan Diriku: kontak darurat 112, Healing119 Kemenkes (119 ekstensi 8), Halo Kemenkes 1500-567, cara mengunci aplikasi, lupa kata sandi, dan pertanyaan umum.",
  alternates: { canonical: "/bantuan" },
};

const emergencies = [
  {
    t: "Darurat nasional",
    n: "112",
    d: "Situasi mengancam jiwa atau keadaan darurat lainnya.",
    href: "tel:112",
  },
  {
    t: "Healing119 — Kemenkes",
    n: "119 ext. 8",
    d: "Hotline pencegahan bunuh diri, gratis & anonim. Situs: healing119.id",
    href: "tel:119",
  },
  {
    t: "Halo Kemenkes",
    n: "1500-567",
    d: "Informasi layanan kesehatan, termasuk Layanan Sehat Jiwa.",
    href: "tel:1500567",
  },
];

const faqs = [
  {
    q: "Aplikasinya terkunci dan saya lupa kata sandi.",
    a: "Mode lokal tidak menyimpan salinan kata sandi — itu demi keamanan data Anda. Pilihan satu-satunya adalah memulai ulang dari nol (data lama di perangkat akan dihapus). Gunakan tautan “Lupa kata sandi?” pada layar kunci.",
  },
  {
    q: "Bagaimana cara mengunci aplikasi cepat?",
    a: "Tutup tab peramban — kunci sesi ikut terhapus. Anda juga bisa memakai Pengaturan → Keluar. Saat dibuka lagi, Diriku meminta kata sandi.",
  },
  {
    q: "Di mana data saya disimpan?",
    a: "Di peramban Anda sendiri (IndexedDB), terenkripsi. Buka Kebijakan Privasi untuk detail teknisnya.",
  },
  {
    q: "Saya merasa tidak enak membaca hasil asesmen.",
    a: "Hasil asesmen adalah gambaran, bukan vonis — dan hasilnya bisa berubah. Jika perasaan berat berlanjut, bicaralah dengan orang tepercaya atau tenaga profesional. Diriku akan mengingatkan hal yang sama dengan lembut.",
  },
  {
    q: "Apakah Diriku bisa menyembuhkan saya?",
    a: "Tidak. Diriku adalah teman pengenalan diri dan pendamping kebiasaan — bukan alat diagnosis, terapi, atau layanan kesehatan mental profesional.",
  },
];

export default function BantuanPage() {
  return (
    <div className="mx-auto min-h-dvh max-w-3xl px-5 py-10">
      <Link href="/" aria-label="Beranda">
        <Wordmark />
      </Link>

      <article className="slide-up mt-8">
        <h1 className="display text-3xl">Pusat Bantuan</h1>

        {/* ---- darurat ---- */}
        <section className="crisis-pulse glass mt-7 border-[color:color-mix(in_srgb,var(--danger)_45%,transparent)] p-6">
          <h2 className="flex items-center gap-2 font-semibold text-[color:var(--danger)]">
            <IconShield width="18" height="18" /> Butuh bantuan sekarang?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-muted)]">
            Jika Anda berpikir untuk menyakiti diri sendiri atau berada dalam bahaya,
            hentikan aplikasi dan hubungi salah satu kontak di bawah. Mereka buka untuk
            semua orang, gratis, dan tidak menghakimi.
          </p>
          <div className="mt-4 space-y-2.5">
            {emergencies.map((e) => (
              <a
                key={e.n}
                href={e.href}
                className="flex items-center gap-4 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3.5 transition-transform hover:-translate-y-0.5"
              >
                <span className="inline-flex h-10 w-10 shrink-0 place-items-center rounded-xl bg-[color:var(--danger-soft)] text-[color:var(--danger)]">
                  <IconPhone width="18" height="18" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{e.t}</span>
                  <span className="block text-[0.8rem] text-[color:var(--text-muted)]">
                    {e.d}
                  </span>
                </span>
                <span className="display shrink-0 text-lg text-[color:var(--danger)]">
                  {e.n}
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* ---- FAQ ---- */}
        <section className="mt-9">
          <h2 className="display text-2xl">Pertanyaan umum</h2>
          <div className="mt-4 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="glass-quiet group px-5 py-4">
                <summary className="cursor-pointer list-none text-[0.95rem] font-semibold marker:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {f.q}
                    <span className="text-[color:var(--text-faint)] transition-transform duration-500 group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[color:var(--text-muted)]">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/syarat" className="btn btn-quiet">
            Syarat Penggunaan
          </Link>
          <Link href="/privasi" className="btn btn-quiet">
            Kebijakan Privasi
          </Link>
          <Link href="/" className="btn btn-ghost">
            Kembali ke beranda
          </Link>
        </div>
      </article>
    </div>
  );
}
